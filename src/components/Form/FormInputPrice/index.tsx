import React from 'react';
import {
  Controller,
  Control,
  FieldErrors,
  FieldPath,
  FieldValues,
} from 'react-hook-form';
import { Input, InputProps } from '../../Input';
import { formatPrice, parsePrice } from '@utils/index';

export interface FormInputPriceProps<T extends FieldValues>
  extends Omit<InputProps, 'error' | 'value' | 'onChangeText'> {
  name: FieldPath<T>;
  control: Control<T>;
  errors?: FieldErrors<T>;
}

/**
 * FormInputPrice Component
 * Wrapper around Input component that formats price with thousand separators
 * - Displays: "1.000.000" (formatted with dots)
 * - Stores: 1000000 (number value)
 */
export function FormInputPrice<T extends FieldValues>({
  name,
  control,
  errors,
  ...inputProps
}: FormInputPriceProps<T>) {
  const error = errors?.[name]?.message as string | undefined;

  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { onChange, onBlur, value } }) => {
        // Format giá trị số thành string có dấu chấm để hiển thị
        const displayValue = formatPrice(value);

        const handleChangeText = (text: string) => {
          // Parse string về số và update form value
          const numericValue = parsePrice(text);
          onChange(numericValue);
        };

        return (
          <Input
            {...inputProps}
            value={displayValue}
            onChangeText={handleChangeText}
            onBlur={onBlur}
            error={error}
            keyboardType="numeric"
          />
        );
      }}
    />
  );
}

export default FormInputPrice;
