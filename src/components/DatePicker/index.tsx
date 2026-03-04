import React, { useCallback, useMemo, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ViewStyle,
  TextStyle,
} from 'react-native';
import DatePickerLib from 'react-native-date-picker';
import { useTheme, useTranslation } from '@hooks';
import { Calendar } from 'lucide-react-native';
import { Input, InputProps } from '../Input';
import { fDateFormat } from '@config/format';

export interface DatePickerProps
  extends Omit<InputProps, 'value' | 'onChangeText' | 'editable'> {
  /** Selected date value */
  value?: Date | null;

  /** Callback when date is selected */
  onDateChange: (date: Date | null) => void;

  /** Minimum selectable date */
  minimumDate?: Date;

  /** Maximum selectable date */
  maximumDate?: Date;

  /** Date picker mode: 'date' | 'time' | 'datetime' */
  mode?: 'date' | 'time' | 'datetime';

  /** Format function to display date string */
  formatDate?: (date: Date) => string;

  /** Format string for date display (e.g., "dd-mm-yyyy", "dd/MM/yyyy", "yyyy-MM-dd")
   * If provided, will override formatDate function
   * Supported tokens: dd, MM, yyyy, HH, mm, ss
   */
  dateFormat?: string;

  /** Placeholder when no date is selected */
  placeholder?: string;

  /** Allow clearing the selected date */
  clearable?: boolean;

  /** Disabled state */
  disabled?: boolean;

  /** Custom container style */
  containerStyle?: ViewStyle;

  /** Custom input style */
  inputStyle?: TextStyle;
}

/**
 * DatePicker Component
 * A date picker component with modal picker and formatted display
 *
 * @example
 * ```tsx
 * <DatePicker
 *   label="Ngày sinh"
 *   value={selectedDate}
 *   onDateChange={setSelectedDate}
 *   mode="date"
 *   placeholder="Chọn ngày"
 * />
 * ```
 */
export const DatePicker: React.FC<DatePickerProps> = ({
  value,
  onDateChange,
  minimumDate,
  maximumDate,
  mode = 'date',
  formatDate,
  dateFormat,
  placeholder,
  clearable = true,
  label,
  error,
  helperText,
  containerStyle,
  inputStyle,
  disabled = false,
  ...inputProps
}) => {
  const theme = useTheme();
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const styles = useMemo(() => createStyles(theme), [theme]);

  // Default date formatter
  const defaultFormatDate = useCallback(
    (date: Date): string => {
      if (mode === 'time') {
        return date.toLocaleTimeString('vi-VN', {
          hour: '2-digit',
          minute: '2-digit',
        });
      }
      if (mode === 'datetime') {
        return date.toLocaleString('vi-VN', {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
        });
      }
      // Default: date mode
      return date.toLocaleDateString('vi-VN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      });
    },
    [mode],
  );

  const displayValue = useMemo(() => {
    if (!value) return placeholder || t('date_picker.select_date');

    // Priority: dateFormat > formatDate > defaultFormatDate
    if (dateFormat) {
      return fDateFormat(value, dateFormat);
    }
    if (formatDate) {
      return formatDate(value);
    }
    return defaultFormatDate(value);
  }, [value, formatDate, dateFormat, defaultFormatDate, placeholder, t]);

  const handleOpen = useCallback(() => {
    if (!disabled) {
      setIsOpen(true);
    }
  }, [disabled]);

  const handleConfirm = useCallback(
    (selectedDate: Date) => {
      setIsOpen(false);
      onDateChange(selectedDate);
    },
    [onDateChange],
  );

  const handleCancel = useCallback(() => {
    setIsOpen(false);
  }, []);

  const handleClear = useCallback(
    (e: any) => {
      e.stopPropagation();
      onDateChange(null);
    },
    [onDateChange],
  );

  return (
    <View style={[styles.container, containerStyle]}>
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={handleOpen}
        disabled={disabled}
      >
        <Input
          {...inputProps}
          label={label}
          error={error}
          helperText={helperText}
          value={displayValue}
          editable={false}
          pointerEvents="none"
          rightIcon={
            <View style={styles.iconContainer}>
              {clearable && value && !disabled && (
                <TouchableOpacity
                  onPress={handleClear}
                  style={styles.clearButton}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                  <Text style={styles.clearText}>✕</Text>
                </TouchableOpacity>
              )}
              <Calendar
                size={20}
                color={
                  disabled
                    ? theme.colors.textTertiary
                    : theme.colors.textSecondary
                }
              />
            </View>
          }
          containerStyle={containerStyle}
          inputStyle={inputStyle}
        />
      </TouchableOpacity>

      <DatePickerLib
        modal
        open={isOpen}
        date={value || new Date()}
        mode={mode}
        onConfirm={handleConfirm}
        onCancel={handleCancel}
        minimumDate={minimumDate}
        maximumDate={maximumDate}
        locale="vi"
        title={label || t('date_picker.select_date')}
        confirmText={t('common.ok')}
        cancelText={t('common.cancel')}
        theme={theme.isDarkMode ? 'dark' : 'light'}
      />
    </View>
  );
};

const createStyles = (theme: ReturnType<typeof useTheme>) =>
  StyleSheet.create({
    container: {
      marginBottom: theme.spacing.xs,
    },
    iconContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing.xs,
    },
    clearButton: {
      padding: theme.spacing.xs,
      marginRight: theme.spacing.xs,
    },
    clearText: {
      fontSize: theme.fontSize.md,
      color: theme.colors.textSecondary,
      fontWeight: theme.fontWeight.bold,
    },
  });

export default DatePicker;
