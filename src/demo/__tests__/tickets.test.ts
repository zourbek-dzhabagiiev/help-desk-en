import { describe, expect, it } from 'vitest';
import type { HistoryEventDto, TicketDetailDto, UserDto } from '@/shared/api/dto';
import { createClient } from './client';

const newTicket = {
  title: 'Не горит свет',
  description: 'Мигает лампа',
  location: 1,
  location_detail: 'у окна',
  category: null,
};

async function setup() {
  const api = createClient();
  const [applicant, executor, admin] = [
    await api.applicant(),
    await api.executor(),
    await api.admin(),
  ];
  const executorId = (await executor.call<UserDto>('GET', '/auth/me/')).id;
  const create = () => applicant.call<TicketDetailDto>('POST', '/tickets/', { body: newTicket });
  const assigned = async () => {
    const t = await create();
    const body = { assignee_id: executorId };
    return admin.call<TicketDetailDto>('POST', `/tickets/${t.id}/assign/`, { body });
  };
  return { api, applicant, executor, admin, executorId, create, assigned };
}

describe('демо-API: видимость', () => {
  it('заявки нумеруются подряд', async () => {
    const { admin, create } = await setup();
    await create();
    const ids = (await admin.tickets()).map(t => Number(t.number.split('-')[1]));
    expect(ids.sort((a, b) => a - b)).toEqual(ids.map((_, i) => i + 1));
  });

  it('каждая роль видит свои заявки', async () => {
    const { applicant, executor, admin, executorId } = await setup();
    const all = await admin.tickets();
    const mine = await applicant.tickets();
    const work = await executor.tickets();
    expect(mine.length).toBeGreaterThan(2);
    expect(mine.length).toBeLessThan(all.length);
    expect(work.every(t => t.assignee?.id === executorId)).toBe(true);
    const foreign = all.find(t => !mine.some(m => m.id === t.id));
    expect(await applicant.status('GET', `/tickets/${foreign?.id}/`)).toBe(403);
    expect(await admin.status('GET', '/tickets/9999/')).toBe(404);
  });

  it('заявитель видит службу без имени и id', async () => {
    const { applicant, assigned } = await setup();
    const t = await applicant.ticket((await assigned()).id);
    expect(t.assignee).toEqual({ full_name: 'Исполнитель', role_codes: ['executor'] });
  });
});

describe('демо-API: жизнь заявки', () => {
  it('создать → назначить → взять → завершить → принять', async () => {
    const { applicant, executor, admin, assigned } = await setup();
    const t = await assigned();
    expect(t.status).toBe('assigned');
    expect(t.due_at).not.toBeNull();
    await executor.call('POST', `/tickets/${t.id}/start/`, { body: {} });
    await executor.call('POST', `/tickets/${t.id}/complete/`, { body: { resolution: 'Готово' } });
    const closed = await applicant.call<TicketDetailDto>('POST', `/tickets/${t.id}/confirm/`, {
      body: { rating: 5, comment: 'Спасибо' },
    });
    expect(closed).toMatchObject({ status: 'closed', rating: 5, resolution: 'Готово' });
    expect(closed.history?.at(-1)).toMatchObject({ to_status: 'closed', comment: 'Спасибо' });
    const journal = await admin.call<HistoryEventDto[]>('GET', `/tickets/${t.id}/history/`);
    expect(journal.filter(e => e.action === 'status_changed')).toHaveLength(4);
  });

  it('отказ возвращает заявку в очередь, переоткрыть можно один раз', async () => {
    const { applicant, executor, admin, executorId, assigned } = await setup();
    const t = await assigned();
    const reason = { body: { reason: 'Нет деталей' } };
    const rejected = await executor.call<TicketDetailDto>(
      'POST',
      `/tickets/${t.id}/reject/`,
      reason,
    );
    expect(rejected).toMatchObject({ status: 'new', assignee: null });
    const assignment = { body: { assignee_id: executorId } };
    await admin.call('POST', `/tickets/${t.id}/assign/`, assignment);
    const finish = async () => {
      await executor.call('POST', `/tickets/${t.id}/start/`, { body: {} });
      await executor.call('POST', `/tickets/${t.id}/complete/`, { body: { resolution: 'ok' } });
    };
    await finish();
    await applicant.call('POST', `/tickets/${t.id}/reopen/`, reason);
    await finish();
    expect(await applicant.status('POST', `/tickets/${t.id}/reopen/`, reason)).toBe(409);
  });

  it('администратор меняет приоритет (сроки пересчитываются) и отменяет', async () => {
    const { applicant, admin, create } = await setup();
    const t = await create();
    const edited = await admin.call<TicketDetailDto>('PATCH', `/tickets/${t.id}/`, {
      body: { priority: 'critical' },
    });
    expect(Date.parse(edited.due_at ?? '')).toBeLessThan(Date.parse(t.due_at ?? ''));
    const reason = { body: { reason: 'Дубль' } };
    expect(await applicant.status('POST', `/tickets/${t.id}/cancel/`, reason)).toBe(403);
    const cancelled = await admin.call<TicketDetailDto>('POST', `/tickets/${t.id}/cancel/`, reason);
    expect(cancelled).toMatchObject({ status: 'cancelled', cancel_reason: 'Дубль' });
    expect(await admin.status('POST', `/tickets/${t.id}/cancel/`, reason)).toBe(409);
  });

  it('проверяет поля новой заявки и не даёт создавать её администратору', async () => {
    const { applicant, admin } = await setup();
    const bad = await applicant.raw('POST', '/tickets/', { body: { ...newTicket, title: ' ' } });
    expect(bad.status).toBe(400);
    expect(await admin.status('POST', '/tickets/', { body: newTicket })).toBe(403);
  });
});
