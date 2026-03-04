import type { UserEventRecurrence } from '@types';

/** Dữ liệu form tạo sự kiện */
export interface CreateEventFormData {
  title: string;
  /** ISO date string YYYY-MM-DD */
  date: string;
  /** HH:mm (có thể rỗng) */
  time: string;
  recurrence: UserEventRecurrence;
  /** "none" | "15_min" | "30_min" | "1_h" | "2_h" | "1_d" | "2_d" | "1_w" */
  reminder: string;
}

/** Option cho Select (label, value) */
export interface SelectOption<T = string> {
  value: T;
  label: string;
}
