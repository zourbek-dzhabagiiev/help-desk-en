export type { CreateTicketBody, EditTicketBody, ProfilePatchBody } from './bodies';
export { setOnExpired } from './client';
export type {
  AttachmentDto,
  CategoryDto,
  CommentDto,
  ConsentDto,
  HistoryEventDto,
  LocationDto,
  LoginResponseDto,
  NotificationDto,
  NotificationPrefsDto,
  ReportsDto,
  TicketDetailDto,
  TicketLinkDto,
  TicketListDto,
  UnreadCountDto,
  UserDto,
  UserRefDto,
} from './dto';
export { fetchConsent, fetchMe, login, logout, patchMe, register } from './endpoints/auth';
export { fetchCategories, fetchLocations } from './endpoints/refs';
export { fetchReports, fetchReportsCsv } from './endpoints/reports';
export {
  addComment,
  addLink,
  assignTicket,
  cancelTicket,
  completeTicket,
  confirmTicket,
  createTicket,
  downloadAttachment,
  editTicket,
  fetchHistory,
  fetchTicket,
  fetchTicketByNumber,
  fetchTickets,
  rejectTicket,
  reopenTicket,
  startTicket,
  uploadAttachment,
} from './endpoints/tickets';
export { addUserRole, approveUser, blockUser, fetchUsers, removeUserRole } from './endpoints/users';
export { ApiError, ERROR_CODES, isApiError, isSessionExpired, sessionExpiredError } from './errors';
export { useMarkAllRead, useMarkRead, useSaveNotificationPrefs } from './notifications/mutations';
export type { AppNotification, NotificationPrefs } from './notifications/notification';
export { useNotificationPrefs, useNotifications, useUnreadCount } from './notifications/queries';
export { queryKeys } from './query-keys';
export type {
  ReportCategoryRow,
  ReportExecutorRow,
  ReportLocationRow,
  ReportPeriodQuery,
  Reports,
  ReportSla,
  ReportSummary,
  SlaBucket,
} from './reports-model';
export { POLL, STALE } from './timing';
export { tokens } from './tokens';
export { setDemoServer } from './transport';
