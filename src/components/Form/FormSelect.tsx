import React from 'react';
import {
  Controller,
  Control,
  FieldErrors,
  FieldPath,
  FieldValues,
} from 'react-hook-form';
import { Select, SelectProps } from '../Select/select';

export interface FormSelectProps<T extends FieldValues, TOption = any>
  extends Omit<SelectProps<TOption>, 'value' | 'onSelect' | 'error'> {
  name: FieldPath<T>;
  control: Control<T>;
  errors?: FieldErrors<T>;
  /** Optional callback when option is selected */
  onSelect?: (value: any, option: any) => void;
}

/**
 * FormSelect Component
 * Wrapper around Select component that integrates with react-hook-form
 *
 * @example
 * ```tsx
 * <FormSelect
 *   name="country"
 *   control={control}
 *   errors={errors}
 *   label="Quốc gia"
 *   options={countries}
 *   labelField="name"
 *   valueField="id"
 * />
 * ```
 */
export function FormSelect<
  T extends FieldValues,
  TOption extends Record<string, any> = any,
>({
  name,
  control,
  errors,
  onSelect,
  ...selectProps
}: FormSelectProps<T, TOption>) {
  const error = errors?.[name]?.message as string | undefined;
  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { onChange, value } }) => (
        <Select<TOption>
          {...selectProps}
          value={value}
          onSelect={(val, option) => {
            onChange(val);
            onSelect?.(val, option);
          }}
          error={error}
        />
      )}
    />
  );
}

export default FormSelect;
