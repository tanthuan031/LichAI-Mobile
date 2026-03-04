export interface LunarDate {
  day: number;
  month: number;
  year: number;
  isLeap: boolean;
  canChiDay: string;
  canChiMonth: string;
  canChiYear: string;
}

export interface SolarDate {
  day: number;
  month: number;
  year: number;
}

export interface FengShuiAdvice {
  auspicious_hours: string[];
  conflicting_ages: string[];
  good_direction: string;
  should_do: string[];
  should_not_do: string[];
  summary: string;
}

export interface CalendarInfo {
  solar: SolarDate;
  lunar: LunarDate;
  fengShui?: FengShuiAdvice;
  jd: number;
}

export interface MonthlyCalendarResponse {
  days: CalendarInfo[];
}

export interface CalendarEvent {
  id: string;
  title: string;
  icon: string;
  source: 'default' | 'holiday_json';
  daysLeft: number;
  date: {
    iso: string;
    solar: SolarDate;
    lunar: Pick<LunarDate, 'day' | 'month' | 'year' | 'isLeap'>;
  };
}

export interface UpcomingEventsResponse {
  events: CalendarEvent[];
}

/** Chu kỳ lặp sự kiện (lưu device, không backend) */
export type UserEventRecurrence =
  | 'once'
  | 'daily'
  | 'weekly'
  | 'monthly'
  | 'yearly';

/** Đơn vị nhắc trước */
export type UserEventReminderUnit = 'minutes' | 'hours' | 'days';

export interface UserEventReminder {
  value: number;
  unit: UserEventReminderUnit;
}

/** Sự kiện do người dùng tạo, lưu trên thiết bị */
export interface UserEvent {
  id: string;
  title: string;
  /** ISO date YYYY-MM-DD */
  date: string;
  /** HH:mm (optional) */
  time?: string;
  recurrence: UserEventRecurrence;
  /** Nhắc trước: X phút/giờ/ngày */
  reminder?: UserEventReminder;
  createdAt: string;
}
