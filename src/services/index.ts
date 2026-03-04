/**
 * Services Barrel Export
 */

export { api, apiClient } from './api';
export type { ApiResponse, ApiError, RequestConfig } from '@config/api';

export { authService } from './auth';
export { userService } from './user';
export { postService } from './post';
export { transactionService } from './transaction';
export { messageService } from './message';
export { walletService } from './wallet';
export { contentService } from './content';
export { administrativeService } from './administrative';
export { uploadService } from './upload';
export { default as calendarService } from './calendar';
export { default as tarotService } from './tarot';
export { default as aiFeaturesService } from './ai-features';
export { default as subscriptionService } from './subscription';
export {
  scheduleEventNotifications,
  cancelEventNotifications,
  requestNotificationPermission,
  ensureEventChannel,
} from '../config/eventNotifications';
export type { Province, District, Ward } from './administrative';
export type { UploadFileResponse } from './upload';
export type { TarotHistoryResponse } from './tarot';
