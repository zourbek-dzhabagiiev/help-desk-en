import { PRIORITY } from '@/domain/constants/priority';
import { STATUS } from '@/domain/constants/statuses';
import type { DbTicket } from '../db';
import type { Ctx } from '../http';
import { categoryName, locationName } from '../views';
import { selected } from './reports';

const HEADER = [
  'Номер',
  'Тема',
  'Статус',
  'Срочность',
  'Категория',
  'Помещение',
  'Заявитель',
  'Исполнитель',
  'Создана',
  'Срок',
  'Выполнена',
  'Оценка',
];

const date = (iso: string | null): string =>
  iso ? new Date(iso).toLocaleString('ru-RU', { dateStyle: 'short', timeStyle: 'short' }) : '';

/* Значение, начинающееся с =, +, - или @, табличный редактор исполнил бы как формулу */
function cell(value: string): string {
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${safe.replace(/[\r\n]+/g, ' ').replaceAll('"', '""')}"`;
}

function row(ctx: Ctx, t: DbTicket): string[] {
  const name = (id: number | null) => ctx.db.users.find(u => u.id === id)?.full_name ?? '';
  return [
    t.number,
    t.title,
    STATUS[t.status],
    PRIORITY[t.priority].l,
    categoryName(t.category),
    locationName(t.location),
    name(t.applicant),
    name(t.assignee),
    date(t.created_at),
    date(t.due_at),
    date(t.completed_at),
    String(t.rating ?? ''),
  ];
}

export function csv(ctx: Ctx): Response {
  const lines = [HEADER, ...selected(ctx).map(t => row(ctx, t))];
  const body = '﻿' + lines.map(l => l.map(cell).join(';')).join('\r\n') + '\r\n';
  return new Response(body, { headers: { 'Content-Type': 'text/csv; charset=utf-8' } });
}
