// ----------------------------------------------------------------------

/*
 * Locales code
 * https://gist.github.com/raushankrjha/d1c7e35cf87e69aa8b4208a8171a8416
 */

export type InputNumberValue = string | number | null | undefined;

type Options = Intl.NumberFormatOptions | undefined;

// const DEFAULT_LOCALE = { code: "en-US", currency: "USD" };
const DEFAULT_LOCALE = { code: 'vi', currency: 'VND' };

function processInput(inputValue: InputNumberValue): number | null {
  if (inputValue == null || Number.isNaN(inputValue)) {
    return null;
  }
  return Number(inputValue);
}

// ----------------------------------------------------------------------

export function fNumber(inputValue: InputNumberValue, options?: Options) {
  const locale = DEFAULT_LOCALE;

  const number = processInput(inputValue);
  if (number === null) {
    return '';
  }

  const fm = new Intl.NumberFormat(locale.code, {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
    ...options,
  }).format(number);

  return fm;
}

// ----------------------------------------------------------------------

export function fCurrency(inputValue: InputNumberValue, options?: Options) {
  const locale = DEFAULT_LOCALE;

  const number = processInput(inputValue);
  if (number === null) {
    return '';
  }

  const fm = new Intl.NumberFormat(locale.code, {
    style: 'currency',
    currency: locale.currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
    ...options,
  }).format(number);

  return fm;
}
export function fCurrencyCustom(inputValue: string) {
  const value = inputValue.replace(/\D/g, '');

  if (value) {
    return parseInt(value, 10).toLocaleString('vi-VN');
  }

  return '';
}
// ----------------------------------------------------------------------

export function fPercent(inputValue: InputNumberValue, options?: Options) {
  const locale = DEFAULT_LOCALE;

  const number = processInput(inputValue);
  if (number === null) {
    return '';
  }

  const fm = new Intl.NumberFormat(locale.code, {
    style: 'percent',
    minimumFractionDigits: 0,
    maximumFractionDigits: 1,
    ...options,
  }).format(number / 100);

  return fm;
}

// ----------------------------------------------------------------------

export function fShortenNumber(
  inputValue: InputNumberValue,
  options?: Options,
) {
  const locale = DEFAULT_LOCALE;

  const number = processInput(inputValue);
  if (number === null) {
    return '';
  }

  const fm = new Intl.NumberFormat(locale.code, {
    notation: 'compact',
    maximumFractionDigits: 2,
    ...options,
  }).format(number);

  return fm.replace(/[A-Z]/g, match => match.toLowerCase());
}

// ----------------------------------------------------------------------

export function fData(inputValue: InputNumberValue) {
  const number = processInput(inputValue);
  if (number === null || number === 0) {
    return '0 bytes';
  }

  const units = ['bytes', 'Kb', 'Mb', 'Gb', 'Tb', 'Pb', 'Eb', 'Zb', 'Yb'];
  const decimal = 2;
  const baseValue = 1024;

  const index = Math.floor(Math.log(number) / Math.log(baseValue));
  const fm = `${parseFloat((number / baseValue ** index).toFixed(decimal))} ${
    units[index]
  }`;

  return fm;
}

// Hàm tăng số lượng
export function fIncreaseQuantity(
  quantity: number,
  amount: number = 1,
): number {
  return quantity + amount;
}

// Hàm giảm số lượng
export function fDecreaseQuantity(
  quantity: number,
  amount: number = 1,
): number {
  return quantity - amount;
}

// ----------------------------------------------------------------------
// Date & Time Format Functions

export type InputDateValue = Date | string | number | null | undefined;

type DateFormatOptions = Intl.DateTimeFormatOptions | undefined;

const DEFAULT_DATE_LOCALE = 'vi-VN';

function processDateInput(inputValue: InputDateValue): Date | null {
  if (inputValue == null) {
    return null;
  }
  if (inputValue instanceof Date) {
    return isNaN(inputValue.getTime()) ? null : inputValue;
  }
  if (typeof inputValue === 'string') {
    const date = new Date(inputValue);
    return isNaN(date.getTime()) ? null : date;
  }
  if (typeof inputValue === 'number') {
    const date = new Date(inputValue);
    return isNaN(date.getTime()) ? null : date;
  }
  return null;
}

/**
 * Format date to string
 * @param inputValue - Date value (Date, string, number, null, undefined)
 * @param options - Intl.DateTimeFormatOptions
 * @returns Formatted date string or empty string if invalid
 *
 * @example
 * fDate(new Date()) // "25/01/2025"
 * fDate(new Date(), { year: 'numeric', month: 'long' }) // "Tháng 1, 2025"
 */
export function fDate(
  inputValue: InputDateValue,
  options?: DateFormatOptions,
): string {
  const date = processDateInput(inputValue);
  if (date === null) {
    return '';
  }

  const defaultOptions: Intl.DateTimeFormatOptions = {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    ...options,
  };

  return new Intl.DateTimeFormat(DEFAULT_DATE_LOCALE, defaultOptions).format(
    date,
  );
}

/**
 * Format time to string
 * @param inputValue - Date value (Date, string, number, null, undefined)
 * @param options - Intl.DateTimeFormatOptions
 * @returns Formatted time string or empty string if invalid
 *
 * @example
 * fTime(new Date()) // "10:30"
 * fTime(new Date(), { hour: '2-digit', minute: '2-digit', second: '2-digit' }) // "10:30:45"
 */
export function fTime(
  inputValue: InputDateValue,
  options?: DateFormatOptions,
): string {
  const date = processDateInput(inputValue);
  if (date === null) {
    return '';
  }

  const defaultOptions: Intl.DateTimeFormatOptions = {
    hour: '2-digit',
    minute: '2-digit',
    ...options,
  };

  return new Intl.DateTimeFormat(DEFAULT_DATE_LOCALE, defaultOptions).format(
    date,
  );
}

/**
 * Format datetime to string
 * @param inputValue - Date value (Date, string, number, null, undefined)
 * @param options - Intl.DateTimeFormatOptions
 * @returns Formatted datetime string or empty string if invalid
 *
 * @example
 * fDateTime(new Date()) // "25/01/2025, 10:30"
 * fDateTime(new Date(), { dateStyle: 'full', timeStyle: 'short' }) // "Thứ Bảy, 25 tháng 1, 2025 lúc 10:30"
 */
export function fDateTime(
  inputValue: InputDateValue,
  options?: DateFormatOptions,
): string {
  const date = processDateInput(inputValue);
  if (date === null) {
    return '';
  }

  const defaultOptions: Intl.DateTimeFormatOptions = {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    ...options,
  };

  return new Intl.DateTimeFormat(DEFAULT_DATE_LOCALE, defaultOptions).format(
    date,
  );
}

/**
 * Format date to ISO string (YYYY-MM-DD)
 * @param inputValue - Date value (Date, string, number, null, undefined)
 * @returns ISO date string (YYYY-MM-DD) or empty string if invalid
 *
 * @example
 * fDateISO(new Date()) // "2025-01-25"
 */
export function fDateISO(inputValue: InputDateValue): string {
  const date = processDateInput(inputValue);
  if (date === null) {
    return '';
  }

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Format datetime to ISO string (YYYY-MM-DDTHH:mm:ss)
 * @param inputValue - Date value (Date, string, number, null, undefined)
 * @returns ISO datetime string (YYYY-MM-DDTHH:mm:ss) or empty string if invalid
 *
 * @example
 * fDateTimeISO(new Date()) // "2025-01-25T10:30:00"
 */
export function fDateTimeISO(inputValue: InputDateValue): string {
  const date = processDateInput(inputValue);
  if (date === null) {
    return '';
  }

  return date.toISOString().slice(0, 19);
}

/**
 * Format relative time (e.g., "2 giờ trước", "3 ngày trước")
 * @param inputValue - Date value (Date, string, number, null, undefined)
 * @returns Relative time string or empty string if invalid
 *
 * @example
 * fRelativeTime(new Date(Date.now() - 3600000)) // "1 giờ trước"
 */
export function fRelativeTime(inputValue: InputDateValue): string {
  const date = processDateInput(inputValue);
  if (date === null) {
    return '';
  }

  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (diffInSeconds < 60) {
    return 'Vừa xong';
  }

  const diffInMinutes = Math.floor(diffInSeconds / 60);
  if (diffInMinutes < 60) {
    return `${diffInMinutes} phút trước`;
  }

  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) {
    return `${diffInHours} giờ trước`;
  }

  const diffInDays = Math.floor(diffInHours / 24);
  if (diffInDays < 30) {
    return `${diffInDays} ngày trước`;
  }

  const diffInMonths = Math.floor(diffInDays / 30);
  if (diffInMonths < 12) {
    return `${diffInMonths} tháng trước`;
  }

  const diffInYears = Math.floor(diffInMonths / 12);
  return `${diffInYears} năm trước`;
}

/**
 * Format date with custom format string
 * Supports extensive format tokens for flexible date/time formatting
 *
 * @param inputValue - Date value (Date, string, number, null, undefined)
 * @param format - Format string with supported tokens
 * @returns Formatted date string or empty string if invalid
 *
 * Supported tokens:
 * - **Year**: yyyy (4-digit), yy (2-digit)
 * - **Month**: MM (2-digit), M (1-2 digit), MMM (short name), MMMM (full name)
 * - **Day**: dd (2-digit), d (1-2 digit)
 * - **Hour**: HH (24-hour, 2-digit), H (24-hour, 1-2 digit), hh (12-hour, 2-digit), h (12-hour, 1-2 digit)
 * - **Minute**: mm (2-digit), m (1-2 digit)
 * - **Second**: ss (2-digit), s (1-2 digit)
 * - **AM/PM**: A (uppercase), a (lowercase)
 * - **Day of week**: EEE (short), EEEE (full)
 *
 * @example
 * fDateFormat(new Date(), 'dd-MM-yyyy') // "25-01-2025"
 * fDateFormat(new Date(), 'dd/MM/yyyy') // "25/01/2025"
 * fDateFormat(new Date(), 'yyyy-MM-dd') // "2025-01-25"
 * fDateFormat(new Date(), 'dd MMM yyyy') // "25 Th1 2025"
 * fDateFormat(new Date(), 'dd MMMM yyyy') // "25 Tháng Một 2025"
 * fDateFormat(new Date(), 'dd/MM/yyyy HH:mm') // "25/01/2025 14:30"
 * fDateFormat(new Date(), 'dd/MM/yyyy hh:mm A') // "25/01/2025 02:30 PM"
 * fDateFormat(new Date(), 'EEEE, dd MMMM yyyy') // "Thứ Bảy, 25 Tháng Một 2025"
 * fDateFormat(new Date(), 'EEE dd/MM/yy') // "T7 25/01/25"
 */
export function fDateFormat(
  inputValue: InputDateValue,
  format: string = 'dd-MM-yyyy',
): string {
  const date = processDateInput(inputValue);
  if (date === null) {
    return '';
  }

  // Month names in Vietnamese
  const monthsShort = [
    'Th1',
    'Th2',
    'Th3',
    'Th4',
    'Th5',
    'Th6',
    'Th7',
    'Th8',
    'Th9',
    'Th10',
    'Th11',
    'Th12',
  ];
  const monthsFull = [
    'Tháng Một',
    'Tháng Hai',
    'Tháng Ba',
    'Tháng Tư',
    'Tháng Năm',
    'Tháng Sáu',
    'Tháng Bảy',
    'Tháng Tám',
    'Tháng Chín',
    'Tháng Mười',
    'Tháng Mười Một',
    'Tháng Mười Hai',
  ];

  // Day names in Vietnamese
  const daysShort = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
  const daysFull = [
    'Chủ Nhật',
    'Thứ Hai',
    'Thứ Ba',
    'Thứ Tư',
    'Thứ Năm',
    'Thứ Sáu',
    'Thứ Bảy',
  ];

  // Extract date components
  const day = date.getDate();
  const month = date.getMonth();
  const year = date.getFullYear();
  const hours24 = date.getHours();
  const hours12 = hours24 % 12 || 12;
  const minutes = date.getMinutes();
  const seconds = date.getSeconds();
  const dayOfWeek = date.getDay();
  const isPM = hours24 >= 12;

  // Padded values
  const dd = String(day).padStart(2, '0');
  const MM = String(month + 1).padStart(2, '0');
  const yyyy = String(year);
  const yy = String(year).slice(-2);
  const HH = String(hours24).padStart(2, '0');
  const H = String(hours24);
  const hh = String(hours12).padStart(2, '0');
  const h = String(hours12);
  const mm = String(minutes).padStart(2, '0');
  const m = String(minutes);
  const ss = String(seconds).padStart(2, '0');
  const s = String(seconds);

  // Month names
  const MMM = monthsShort[month];
  const MMMM = monthsFull[month];

  // Day names
  const EEE = daysShort[dayOfWeek];
  const EEEE = daysFull[dayOfWeek];

  // AM/PM
  const A = isPM ? 'PM' : 'AM';
  const a = isPM ? 'pm' : 'am';

  // Replace tokens in format string
  // Order matters! Replace longer tokens first to avoid conflicts
  return format
    .replace(/EEEE/g, EEEE)
    .replace(/EEE/g, EEE)
    .replace(/MMMM/g, MMMM)
    .replace(/MMM/g, MMM)
    .replace(/yyyy/g, yyyy)
    .replace(/yy/g, yy)
    .replace(/MM/g, MM)
    .replace(/M/g, String(month + 1))
    .replace(/dd/g, dd)
    .replace(/d/g, String(day))
    .replace(/HH/g, HH)
    .replace(/H/g, H)
    .replace(/hh/g, hh)
    .replace(/h/g, h)
    .replace(/mm/g, mm)
    .replace(/m/g, m)
    .replace(/ss/g, ss)
    .replace(/s/g, s)
    .replace(/A/g, A)
    .replace(/a/g, a);
}
