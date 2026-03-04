/**
 * Utils Barrel Export
 * Add your utility functions here
 */

// Example utility functions
export const formatDate = (date: Date): string => {
  return date.toLocaleDateString();
};

export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
};

/**
 * Format số tiền với dấu chấm phân cách hàng nghìn (VD: 1000000 -> "1.000.000")
 * @param amount - Số tiền cần format
 * @returns String đã được format với dấu chấm phân cách
 */
export const formatPrice = (
  amount: number | string | null | undefined,
): string => {
  if (amount === null || amount === undefined || amount === '') {
    return '';
  }

  // Chuyển về số nếu là string
  const numAmount =
    typeof amount === 'string' ? parseFloat(amount.replace(/\./g, '')) : amount;

  if (isNaN(numAmount)) {
    return '';
  }

  // Format với dấu chấm phân cách hàng nghìn
  return numAmount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
};

/**
 * Parse string đã format về số (VD: "1.000.000" -> 1000000)
 * @param formattedPrice - String đã được format với dấu chấm
 * @returns Số nguyên hoặc NaN nếu không parse được
 */
export const parsePrice = (formattedPrice: string): number => {
  if (!formattedPrice || formattedPrice.trim() === '') {
    return 0;
  }

  // Loại bỏ tất cả dấu chấm và chuyển thành số
  const cleaned = formattedPrice.replace(/\./g, '').trim();
  const parsed = parseInt(cleaned, 10);

  return isNaN(parsed) ? 0 : parsed;
};

// Validation utilities
export { getValidationSchema, validationRules } from './validation';

/* eslint-disable no-bitwise */

// ----------------------------------------------------------------------

export function uuidv4() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}
