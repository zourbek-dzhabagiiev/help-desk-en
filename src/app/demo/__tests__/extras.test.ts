import { describe, expect, it } from 'vitest';
import type {
  NotificationDto,
  NotificationPrefsDto,
  ReportsDto,
  TicketDetailDto,
  UnreadCountDto,
  UserDto,
} from '@/shared/api';
import { createClient, NOW } from './client';

async function setup() {
  const api = createClient();
  const applicant = await api.applicant();
  const executor = await api.executor();
  const admin = await api.admin();
  const [open] = (await executor.tickets()).filter(t => t.status === 'in_progress');
  if (!open) throw new Error('The demo data has no in-progress ticket for the technician');
  return { api, applicant, executor, admin, id: open.id };
}

const photo = (name: string, type = 'image/png') => {
  const form = new FormData();
  form.append('file', new Blob(['abc'], { type }), name);
  form.append('kind', 'after');
  return { form };
};

describe('demo API: comments, files, and links', () => {
  it('internal comments are hidden from the requester', async () => {
    const { applicant, admin } = await setup();
    const [own] = (await applicant.tickets()).filter(t => t.status === 'assigned');
    const path = `/tickets/${own?.id}/comments/`;
    await admin.call('POST', path, { body: { text: 'Internal note', is_internal: true } });
    await applicant.call('POST', path, { body: { text: 'Hi there', is_internal: false } });
    const texts = async (c: typeof admin) =>
      (await c.ticket(own?.id ?? 0)).comments.map(x => x.text);
    expect(await texts(admin)).toEqual(expect.arrayContaining(['Internal note', 'Hi there']));
    expect(await texts(applicant)).not.toContain('Internal note');
  });

  it('an attachment is saved and downloaded, with format and count checks', async () => {
    const { executor, id } = await setup();
    const path = `/tickets/${id}/attachments/`;
    await executor.call('POST', path, photo('after.png'));
    const file = (await executor.ticket(id)).attachments.at(-1);
    expect(file).toMatchObject({ original_name: 'after.png', kind: 'after', size: 3 });
    const download = await executor.raw('GET', file?.download_url.replace('/api/v1', '') ?? '');
    expect(await download.text()).toBe('abc');
    expect(await executor.status('POST', path, photo('a.exe', 'application/x-msdownload'))).toBe(
      400,
    );
    let last = 201;
    for (let i = 0; i < 10 && last === 201; i++) {
      last = await executor.status('POST', path, photo(`${i}.png`));
    }
    expect(last).toBe(400);
  });

  it('links tickets and finds them by number', async () => {
    const { admin, id } = await setup();
    const other = (await admin.tickets()).find(t => t.id !== id);
    const found = await admin.call<TicketDetailDto>('GET', `/tickets/by-number/${other?.number}/`);
    await admin.call('POST', `/tickets/${id}/links/`, {
      body: { target_id: found.id, kind: 'related' },
    });
    expect((await admin.ticket(id)).links.at(-1)).toMatchObject({ target_number: other?.number });
    expect(await admin.status('GET', '/tickets/by-number/CD-0/')).toBe(404);
  });
});

describe('demo API: notifications', () => {
  it('arrive on events and can be read one by one or all at once', async () => {
    const { admin, executor, id } = await setup();
    const unread = async () =>
      (await executor.call<UnreadCountDto>('GET', '/notifications/unread-count/')).unread;
    const before = await unread();
    await admin.call('POST', `/tickets/${id}/comments/`, {
      body: { text: 'How is it going?', is_internal: false },
    });
    expect(await unread()).toBe(before + 1);
    const [latest] = await executor.call<NotificationDto[]>('GET', '/notifications/');
    expect(latest).toMatchObject({ type: 'ticket_commented', ticket: id, is_read: false });
    await executor.call('POST', `/notifications/${latest?.id}/read/`);
    expect(await unread()).toBe(before);
    await executor.call('POST', '/notifications/read-all/');
    expect(await unread()).toBe(0);
  });

  it('preferences are saved', async () => {
    const { executor } = await setup();
    const prefs = { email: false, quiet_mode: true, quiet_start: '23:00', quiet_end: '07:00' };
    await executor.call('PATCH', '/notifications/preferences/', { body: prefs });
    const saved = await executor.call<NotificationPrefsDto>('GET', '/notifications/preferences/');
    expect(saved).toMatchObject(prefs);
  });
});

describe('demo API: reports', () => {
  const reports = ['summary', 'sla', 'categories', 'locations', 'executors'] as const;

  async function load(client: Awaited<ReturnType<typeof setup>>['admin'], query = '') {
    const entries = await Promise.all(
      reports.map(async k => [k, await client.call('GET', `/reports/${k}/${query}`)] as const),
    );
    return Object.fromEntries(entries) as unknown as ReportsDto;
  }

  it('are computed from tickets and filtered by date', async () => {
    const { admin, applicant } = await setup();
    const all = await load(admin);
    const total = (await admin.tickets()).length;
    expect(all.summary.total).toBe(total);
    expect(all.sla.reaction.total).toBeGreaterThan(0);
    expect(all.executors.length).toBeGreaterThan(1);
    const week = new Date(NOW - 6 * 864e5).toISOString().slice(0, 10);
    expect((await load(admin, `?date_from=${week}`)).summary.total).toBeLessThan(total);
    expect(await applicant.status('GET', '/reports/summary/')).toBe(403);
  });

  it('the CSV is comma-separated and keeps commas and quotes inside their cell', async () => {
    const { admin, applicant } = await setup();
    await applicant.call('POST', '/tickets/', {
      body: { title: 'Tap, "cold"\nleaks', description: 'd', location: 1, category: null },
    });
    const csv = await (await admin.raw('GET', '/reports/export/')).text();
    const rows = csv
      .trim()
      .split('\r\n')
      .map(line => {
        const cells = line.match(/"(?:[^"]|"")*"/g) ?? [];
        expect(cells.join(',')).toBe(line);
        return cells;
      });
    expect(rows.every(cells => cells.length === 12)).toBe(true);
    expect(rows.some(cells => cells[1] === '"Tap, ""cold"" leaks"')).toBe(true);
  });

  it('the CSV lists every ticket and doesn’t run formulas', async () => {
    const { admin, applicant } = await setup();
    await applicant.call('POST', '/tickets/', {
      body: { title: '=HYPERLINK("x")', description: 'd', location: 1, category: null },
    });
    const csv = await (await admin.raw('GET', '/reports/export/')).text();
    expect(csv.trim().split('\r\n')).toHaveLength((await admin.tickets()).length + 1);
    expect(csv).toContain(`"'=HYPERLINK(""x"")"`);
    expect(csv).toMatch(/"\d{1,2}\/\d{1,2}\/\d{2} \d{1,2}:\d{2} [AP]M"/);
    const me = await admin.call<UserDto>('GET', '/auth/me/');
    expect(me.role_codes).toContain('admin');
  });
});
