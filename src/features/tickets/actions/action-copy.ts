import type { IconName } from '@/components/icon-names';

/* Диалоги с одним полем «причина»: отказ, переоткрытие, отмена */
export type ReasonKey = 'reject' | 'reopen' | 'cancel' | 'exec_cancel';

export interface ReasonCopy {
  title: string;
  ok: string;
  okIcon?: IconName;
  cancel?: string;
  danger?: boolean;
  label: string;
  placeholder: string;
  hint: string;
  /* Пустая строка — причина необязательна */
  empty: string;
  maxLength: number;
  done: string;
}

export const REASON_COPY: Record<ReasonKey, ReasonCopy> = {
  reject: {
    title: 'Отказаться от заявки',
    ok: 'Отказаться',
    danger: true,
    label: 'Почему отказываетесь',
    placeholder: 'Например: нужен специалист с допуском',
    hint: 'Заявка вернётся администратору, он назначит другого исполнителя.',
    empty: 'Напишите причину — администратору будет проще найти замену',
    maxLength: 1000,
    done: 'Вы отказались от заявки',
  },
  /* «Отмена» у исполнителя — это отказ: по правилам бэкенда он возвращает заявку администратору */
  exec_cancel: {
    title: 'Отмена: вернуть заявку',
    ok: 'Вернуть администратору',
    cancel: 'Не отменять',
    danger: true,
    label: 'Почему отменяете',
    placeholder: 'Например: нужен другой специалист, нет запчасти',
    hint: 'Заявка уйдёт из вашего списка и вернётся администратору со статусом «Новая». Он получит уведомление.',
    empty: 'Напишите причину — администратору нужно понимать, что случилось',
    maxLength: 1000,
    done: 'Заявка возвращена администратору',
  },
  reopen: {
    title: 'Переоткрыть заявку',
    ok: 'Переоткрыть',
    label: 'Что не так',
    placeholder: 'Например: кран снова капает',
    hint: 'Переоткрыть можно один раз. Сроки начнутся заново.',
    empty: 'Опишите, что осталось не так',
    maxLength: 1000,
    done: 'Заявка переоткрыта',
  },
  cancel: {
    title: 'Отменить заявку?',
    ok: 'Отменить заявку',
    cancel: 'Не отменять',
    danger: true,
    label: 'Причина — по желанию',
    placeholder: 'Например: починили сами',
    hint: 'Отменённую заявку нельзя вернуть в работу.',
    empty: '',
    maxLength: 1000,
    done: 'Заявка отменена',
  },
};
