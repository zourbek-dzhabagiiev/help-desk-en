import { describe, expect, it } from 'vitest';
import type { HistoryEventDto, TicketDetailDto, UserDto } from '@/shared/api';
import { createClient } from './client';

const newTicket = {
  title: 'Light is out',
  description: 'The lamp is flickering',
  location: 1,
  location_detail: 'by the window',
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

describe('demo API: visibility', () => {
  it('tickets are numbered consecutively', async () => {
    const { admin, create } = await setup();
    await create();
    const ids = (await admin.tickets()).map(t => Number(t.number.split('-')[1]));
    expect(ids.sort((a, b) => a - b)).toEqual(ids.map((_, i) => i + 1));
  });

  it('each role sees its own tickets', async () => {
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

  it('a requester sees staff without a name or id', async () => {
    const { applicant, assigned } = await setup();
    const t = await applicant.ticket((await assigned()).id);
    expect(t.assignee).toEqual({ full_name: 'Technician', role_codes: ['executor'] });
  });
});

describe('demo API: ticket lifecycle', () => {
  it('create → assign → start → complete → accept', async () => {
    const { applicant, executor, admin, assigned } = await setup();
    const t = await assigned();
    expect(t.status).toBe('assigned');
    expect(t.due_at).not.toBeNull();
    await executor.call('POST', `/tickets/${t.id}/start/`, { body: {} });
    await executor.call('POST', `/tickets/${t.id}/complete/`, { body: { resolution: 'Done' } });
    const closed = await applicant.call<TicketDetailDto>('POST', `/tickets/${t.id}/confirm/`, {
      body: { rating: 5, comment: 'Thanks' },
    });
    expect(closed).toMatchObject({ status: 'closed', rating: 5, resolution: 'Done' });
    expect(closed.history?.at(-1)).toMatchObject({ to_status: 'closed', comment: 'Thanks' });
    const journal = await admin.call<HistoryEventDto[]>('GET', `/tickets/${t.id}/history/`);
    expect(journal.filter(e => e.action === 'status_changed')).toHaveLength(4);
  });

  it('declining returns the ticket to the queue, and reopening works once', async () => {
    const { applicant, executor, admin, executorId, assigned } = await setup();
    const t = await assigned();
    const reason = { body: { reason: 'No spare parts' } };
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

  it('an administrator changes the priority (deadlines are recalculated) and cancels', async () => {
    const { applicant, admin, create } = await setup();
    const t = await create();
    const edited = await admin.call<TicketDetailDto>('PATCH', `/tickets/${t.id}/`, {
      body: { priority: 'critical' },
    });
    expect(Date.parse(edited.due_at ?? '')).toBeLessThan(Date.parse(t.due_at ?? ''));
    const reason = { body: { reason: 'Duplicate' } };
    expect(await applicant.status('POST', `/tickets/${t.id}/cancel/`, reason)).toBe(403);
    const cancelled = await admin.call<TicketDetailDto>('POST', `/tickets/${t.id}/cancel/`, reason);
    expect(cancelled).toMatchObject({ status: 'cancelled', cancel_reason: 'Duplicate' });
    expect(await admin.status('POST', `/tickets/${t.id}/cancel/`, reason)).toBe(409);
  });

  it('cancels without a reason, because the dialog marks it optional', async () => {
    const { admin, create } = await setup();
    const t = await create();
    const cancelled = await admin.call<TicketDetailDto>('POST', `/tickets/${t.id}/cancel/`, {
      body: { reason: '' },
    });
    expect(cancelled).toMatchObject({ status: 'cancelled', cancel_reason: '' });
  });

  it('validates a new ticket’s fields and doesn’t let an administrator create one', async () => {
    const { applicant, admin } = await setup();
    const bad = await applicant.raw('POST', '/tickets/', { body: { ...newTicket, title: ' ' } });
    expect(bad.status).toBe(400);
    expect(await admin.status('POST', '/tickets/', { body: newTicket })).toBe(403);
  });
});
