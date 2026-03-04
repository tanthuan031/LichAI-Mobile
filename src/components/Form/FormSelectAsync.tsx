import React from 'react';
import {
  Controller,
  Control,
  FieldErrors,
  FieldPath,
  FieldValues,
} from 'react-hook-form';
import {
  SelectAsync,
  SelectAsyncProps,
  SelectAsyncOption,
} from '../Select/selectAsync';

export interface FormSelectAsyncProps<T extends FieldValues, TOption = any>
  extends Omit<SelectAsyncProps<TOption>, 'value' | 'onSelect' | 'error'> {
  name: FieldPath<T>;
  control: Control<T>;
  errors?: FieldErrors<T>;
  /** Optional callback when option is selected */
  onSelect?: (value: any, option: SelectAsyncOption<TOption>) => void;
}

/**
 * FormSelectAsync Component
 * Wrapper around SelectAsync component that integrates with react-hook-form
 *
 * @example
 * ```tsx
 * <FormSelectAsync
 *   name="userId"
 *   control={control}
 *   errors={errors}
 *   label="Chọn User"
 *   fetchData={(params) => userService.getUsers(params)}
 *   itemsKey="users"
 *   labelField="name"
 *   valueField="id"
 * />
 * ```
 */
export function FormSelectAsync<
  T extends FieldValues,
  TOption extends Record<string, any> = any,
>({
  name,
  control,
  errors,
  onSelect,
  ...selectProps
}: FormSelectAsyncProps<T, TOption>) {
  const error = errors?.[name]?.message as string | undefined;

  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { onChange, value } }) => (
        <SelectAsync<TOption>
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

export default FormSelectAsync;
