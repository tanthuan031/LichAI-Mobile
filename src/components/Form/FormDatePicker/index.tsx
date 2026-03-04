import React, { useMemo } from 'react';
import {
  Controller,
  Control,
  FieldErrors,
  FieldPath,
  FieldValues,
} from 'react-hook-form';
import { DatePicker, DatePickerProps } from '../../DatePicker';
import { fDateISO, fDateTimeISO } from '@config/format';

export interface FormDatePickerProps<T extends FieldValues>
  extends Omit<DatePickerProps, 'value' | 'onDateChange' | 'error'> {
  name: FieldPath<T>;
  control: Control<T>;
  errors?: FieldErrors<T>;
  /** Optional callback when date is selected */
  onDateChange?: (date: Date | null) => void;
  /** Format to use when storing date as string. Default: 'iso' (ISO 8601 format) */
  stringFormat?: 'iso' | 'date-only' | 'datetime';
}

/**
 * FormDatePicker Component
 * Wrapper around DatePicker component that integrates with react-hook-form
 *
 * @example
 * ```tsx
 * interface FormData {
 *   birthDate: Date;
 * }
 *
 * <FormDatePicker<FormData>
 *   name="birthDate"
 *   control={control}
 *   errors={errors}
 *   label={t('form.birth_date')}
 *   mode="date"
 *   placeholder={t('date_picker.select_date')}
 * />
 * ```
 */
export function FormDatePicker<T extends FieldValues>({
  name,
  control,
  errors,
  onDateChange,
  stringFormat = 'iso',
  ...datePickerProps
}: FormDatePickerProps<T>) {
  const error = errors?.[name]?.message as string | undefined;

  // Helper function to normalize value to Date | null
  const normalizeToDate = useMemo(
    () =>
      (value: any): Date | null => {
        if (!value) return null;
        if (value instanceof Date) return value;
        if (typeof value === 'string') {
          // Handle empty string
          if (value.trim() === '') return null;
          // Try to parse ISO string or date string
          const date = new Date(value);
          return isNaN(date.getTime()) ? null : date;
        }
        // Handle object with date properties
        if (typeof value === 'object' && value !== null) {
          // If it has getTime method, it's likely a Date-like object
          if ('getTime' in value && typeof value.getTime === 'function') {
            return value as Date;
          }
          // Try to parse as Date
          const date = new Date(value as any);
          return isNaN(date.getTime()) ? null : date;
        }
        return null;
      },
    [],
  );

  // Helper function to convert Date to string format
  const dateToString = useMemo(
    () =>
      (date: Date | null): string => {
        if (!date) return '';
        switch (stringFormat) {
          case 'date-only':
            // Format: YYYY-MM-DD using fDateISO
            return fDateISO(date);
          case 'datetime':
            // Format: YYYY-MM-DDTHH:mm:ss using fDateTimeISO
            return fDateTimeISO(date);
          case 'iso':
          default:
            // Format: ISO 8601 full string
            return date.toISOString();
        }
      },
    [stringFormat],
  );

  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { onChange, value } }) => {
        // Normalize value from form (string/Date/object) to Date | null for display
        const normalizedValue = normalizeToDate(value);

        const handleDateChange = (date: Date | null) => {
          // Convert Date to string format before storing in form
          const stringValue = dateToString(date);
          onChange(stringValue);
          onDateChange?.(date);
        };

        return (
          <DatePicker
            {...datePickerProps}
            value={normalizedValue}
            onDateChange={handleDateChange}
            error={error}
          />
        );
      }}
    />
  );
}

export default FormDatePicker;
