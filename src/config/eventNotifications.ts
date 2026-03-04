/**
 * Local notifications cho sự kiện (event) do user tạo.
 * Dùng Notifee, không cần Firebase hay server.
 */

import notifee, {
  AndroidDefaults,
  AndroidImportance,
  TimestampTrigger,
  TriggerType,
} from '@notifee/react-native';
import type { UserEvent, UserEventReminder } from '@types';

const ANDROID_CHANNEL_ID = 'event-reminders';

/** Tạo channel Android (cần gọi trước khi schedule, 1 lần). */
export async function ensureEventChannel(): Promise<void> {
  await notifee.createChannel({
    id: ANDROID_CHANNEL_ID,
    name: 'Nhắc sự kiện',
    importance: AndroidImportance.HIGH,
    sound: 'default',
    vibration: true,
  });
}

/** Xin quyền hiển thị thông báo (iOS/Android). */
export async function requestNotificationPermission(): Promise<boolean> {
  const settings = await notifee.requestPermission();
  return settings.authorizationStatus >= 1; // AUTHORIZED
}

/**
 * Tính thời điểm (ms) từ event date + time.
 * Nếu không có time thì dùng 09:00.
 */
function getEventTimestamp(event: UserEvent): number {
  const dateStr = event.date.slice(0, 10);
  const timeStr = event.time || '09:00';
  const iso = `${dateStr}T${timeStr}:00.000`;
  const ts = Date.parse(iso);
  if (Number.isNaN(ts)) return 0;
  return ts;
}

/**
 * Trừ reminder (phút/giờ/ngày) từ timestamp.
 */
function subtractReminder(ts: number, reminder: UserEventReminder): number {
  const { value, unit } = reminder;
  if (unit === 'minutes') return ts - value * 60 * 1000;
  if (unit === 'hours') return ts - value * 60 * 60 * 1000;
  return ts - value * 24 * 60 * 60 * 1000;
}

const NOTIF_PREFIX = 'event-notif-';

function idAtTime(eventId: string): string {
  return `${NOTIF_PREFIX}${eventId}-at`;
}

function idReminder(eventId: string): string {
  return `${NOTIF_PREFIX}${eventId}-remind`;
}

/**
 * Lên lịch thông báo local cho 1 event:
 * - Luôn có 1 thông báo đúng giờ sự kiện (chuông + hiển thị).
 * - Nếu user chọn reminder (vd "15 phút trước"): thêm 1 thông báo nhắc trước.
 * => Khi có reminder: user nhận 2 lần (nhắc trước + đúng giờ); không chọn reminder: chỉ 1 lần (đúng giờ).
 */
export async function scheduleEventNotifications(event: UserEvent): Promise<void> {
  await ensureEventChannel();

  const eventTs = getEventTimestamp(event);
  if (eventTs <= 0) return;

  const now = Date.now();
  const title = event.title;
  const bodyAtTime = event.time
    ? `${event.date} ${event.time}`
    : event.date;

  // 1. Thông báo đúng giờ sự kiện
  if (eventTs > now) {
    const trigger: TimestampTrigger = {
      type: TriggerType.TIMESTAMP,
      timestamp: eventTs,
      // Android: dùng AlarmManager để báo đúng giờ kể cả khi app bị tắt hoàn toàn
      alarmManager: { allowWhileIdle: true },
    };
    await notifee.createTriggerNotification(
      {
        id: idAtTime(event.id),
        title: title,
        body: bodyAtTime,
        android: {
          channelId: ANDROID_CHANNEL_ID,
          sound: 'default',
          defaults: [AndroidDefaults.SOUND, AndroidDefaults.VIBRATE],
          pressAction: { id: 'default' },
        },
        ios: {
          sound: 'default',
        },
      },
      trigger,
    );
  }

  // 2. Thông báo nhắc trước (nếu có)
  if (event.reminder) {
    const reminderTs = subtractReminder(eventTs, event.reminder);
    if (reminderTs > now) {
      const trigger: TimestampTrigger = {
        type: TriggerType.TIMESTAMP,
        timestamp: reminderTs,
        alarmManager: { allowWhileIdle: true },
      };
      const reminderBody =
        event.time ? `${event.date} ${event.time}` : event.date;
      await notifee.createTriggerNotification(
        {
          id: idReminder(event.id),
          title: title,
          body: `Nhắc trước: ${reminderBody}`,
          android: {
            channelId: ANDROID_CHANNEL_ID,
            sound: 'default',
            defaults: [AndroidDefaults.SOUND, AndroidDefaults.VIBRATE],
            pressAction: { id: 'default' },
          },
          ios: {
            sound: 'default',
          },
        },
        trigger,
      );
    }
  }
}

/**
 * Hủy tất cả thông báo đã lên lịch cho event (khi user xóa event).
 */
export async function cancelEventNotifications(eventId: string): Promise<void> {
  await notifee.cancelNotification(idAtTime(eventId));
  await notifee.cancelNotification(idReminder(eventId));
}
