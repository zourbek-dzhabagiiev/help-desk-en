import { isAdmin, isApplicant, type ViewerOrNull } from '@/entities/user/model/roles';

export interface ListColumns {
  /* Приоритет и срок заявителю не показываем: у него только статус */
  priority: boolean;
  due: boolean;
  assignee: boolean;
}

export function columnsFor(me: ViewerOrNull): ListColumns {
  const staff = !isApplicant(me);
  return { priority: staff, due: staff, assignee: isAdmin(me) };
}
