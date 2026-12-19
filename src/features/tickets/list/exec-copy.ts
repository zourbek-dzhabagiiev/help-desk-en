import type { IconName } from '@/components/icon-names';

export type DialogMove = 'complete' | 'exec_cancel';

export interface ExecDialogCopy {
  title: string;
  ok: string;
  okIcon?: IconName;
  cancel: string;
  danger?: boolean;
  label: string;
  placeholder: string;
  hint?: string;
  empty: string;
  maxLength: number;
  done: string;
}

export const EXEC_DIALOGS: Record<DialogMove, ExecDialogCopy> = {
  complete: {
    title: 'Готово',
    ok: 'Отметить «Готово»',
    okIcon: 'check',
    cancel: 'Отмена',
    label: 'Комментарий: что сделано',
    placeholder: 'Например: заменил картридж смесителя, протечки нет',
    empty: 'Опишите, что сделано — заявитель увидит это при приёмке',
    maxLength: 2000,
    done: 'Готово! Ждём подтверждения заявителя',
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
};
