/* Заявителю служба приходит без id, поэтому её id строится по роли: 'role:Служба' */
export type UserId = number | string;
export type TicketId = number;
/* -1 — виртуальная категория «Другое» */
export type CategoryId = number;
