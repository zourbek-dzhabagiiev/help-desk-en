import type { EditTicketBody } from '@/shared/api';
import type { Priority } from '@/shared/config';
import type { Ticket } from '@/entities/ticket';

export interface EditForm {
  title: string;
  description: string;
  priority: Priority;
  /* -1 means “Other” */
  category: number;
  location: number;
  location_detail: string;
}

export const MIN_TITLE = 5;

export const editFormOf = (t: Ticket): EditForm => ({
  title: t.title,
  description: t.description,
  priority: t.priority,
  category: t.category,
  location: t.location,
  location_detail: t.location_detail,
});

/* Error text, or an empty string if the form can be submitted */
export function editProblem(form: EditForm): string {
  if (form.title.trim().length < MIN_TITLE)
    return `Subject must be at least ${MIN_TITLE} characters`;
  if (!form.description.trim()) return 'Description can’t be empty';
  return '';
}

const categoryBody = (id: number): number | null => (id === -1 ? null : id);

/* Changed fields only; urgency is changed only by those allowed to */
export function editPatch(t: Ticket, form: EditForm, withPriority: boolean): EditTicketBody {
  const patch: EditTicketBody = {};
  const title = form.title.trim();
  const description = form.description.trim();
  const detail = form.location_detail.trim();
  if (title !== t.title) patch.title = title;
  if (description !== t.description) patch.description = description;
  if (form.category !== t.category) patch.category = categoryBody(form.category);
  if (form.location !== t.location) patch.location = form.location;
  if (detail !== t.location_detail) patch.location_detail = detail;
  if (withPriority && form.priority !== t.priority) patch.priority = form.priority;
  return patch;
}
