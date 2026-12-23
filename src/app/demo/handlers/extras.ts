import { LIMITS, LINK_KIND, type LinkKind } from '@/shared/config';
import { fileProblem, canComment, canSee, uploadKind } from '@/entities/ticket';
import { can, isApplicant } from '@/entities/user';
import { nextId, type DbFile } from '../db';
import { logEvent, notify } from '../events';
import { invalid, ok, refuse, required, type Ctx } from '../http';
import { findTicket } from '../views';

const changeOf = (ctx: Ctx) => ({ db: ctx.db, now: ctx.now, actor: ctx.me.id });

export function addComment(ctx: Ctx): Response {
  const t = findTicket(ctx);
  if (!canComment(t, ctx.me)) refuse(403, 'Discussion on this ticket is closed.');
  const comment = {
    id: nextId(ctx.db),
    authorId: ctx.me.id,
    text: required(ctx, 'text', 'Write a comment'),
    is_internal: ctx.body.is_internal === true && !isApplicant(ctx.me),
    created_at: new Date(ctx.now).toISOString(),
  };
  t.comments.push(comment);
  logEvent(changeOf(ctx), t, 'comment_added', { is_internal: comment.is_internal });
  notify(changeOf(ctx), t, 'ticket_commented', comment.is_internal);
  return ok(comment, 201);
}

export function addLink(ctx: Ctx): Response {
  const t = findTicket(ctx);
  if (!can.assign(ctx.me)) refuse(403, 'Only an administrator can link tickets.');
  const target = ctx.db.tickets.find(x => x.id === Number(ctx.body.target_id));
  if (!target || target.id === t.id) return invalid('target_id', 'Select another ticket');
  const kind = String(ctx.body.kind) as LinkKind;
  if (!Object.hasOwn(LINK_KIND, kind)) invalid('kind', 'No such link type');
  const link = { id: nextId(ctx.db), target: target.id, kind };
  t.links.push(link);
  logEvent(changeOf(ctx), t, 'link_added', { new_value: target.number });
  return ok(link, 201);
}

export function addFile(ctx: Ctx): Response {
  const t = findTicket(ctx);
  const upload = ctx.form?.get('file');
  if (!(upload instanceof File)) return invalid('file', 'No file received');
  const kind = uploadKind(t, ctx.me);
  if (!kind || ctx.form?.get('kind') !== kind) refuse(403, 'You can’t add this file right now.');
  const problem = fileProblem(upload);
  if (problem) invalid('file', problem);
  if (t.files.length >= LIMITS.maxFilesPerTicket) {
    invalid('file', `No more than ${LIMITS.maxFilesPerTicket} files per ticket.`);
  }
  const file: DbFile = {
    id: nextId(ctx.db),
    kind,
    name: upload.name,
    size: upload.size,
    type: upload.type,
    authorId: ctx.me.id,
    created_at: new Date(ctx.now).toISOString(),
  };
  t.files.push(file);
  ctx.files.set(file.id, upload);
  logEvent(changeOf(ctx), t, 'attachment_added', { new_value: file.name });
  notify(changeOf(ctx), t, 'file_added');
  return ok({ id: file.id }, 201);
}

const PLACEHOLDER = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="480" viewBox="0 0 640 480"><rect width="640" height="480" fill="#24352c"/><circle cx="470" cy="130" r="54" fill="#e6be75"/><path d="M0 390 200 210l130 120 90-70 220 170v50H0z" fill="#6fd09f"/></svg>`;

/* Uploaded file contents live only in tab memory: after a reload a placeholder is served */
export function download(ctx: Ctx): Response {
  const id = Number(ctx.params.id);
  const ticket = ctx.db.tickets.find(t => t.files.some(f => f.id === id));
  const file = ticket?.files.find(f => f.id === id);
  if (!ticket || !file || !canSee(ticket, ctx.me)) return refuse(404, 'File not found');
  const stored = ctx.files.get(id);
  if (stored) return new Response(stored);
  return file.type.startsWith('image/')
    ? new Response(new Blob([PLACEHOLDER], { type: 'image/svg+xml' }))
    : new Response('Demo: the file’s contents were kept only until the page reloaded.');
}
