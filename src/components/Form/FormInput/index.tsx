import React from 'react';
import {
  Controller,
  Control,
  FieldErrors,
  FieldPath,
  FieldValues,
} from 'react-hook-form';
import { Input, InputProps } from '../../Input';

export interface FormInputProps<T extends FieldValues>
  extends Omit<InputProps, 'error'> {
  name: FieldPath<T>;
  control: Control<T>;
  errors?: FieldErrors<T>;
}

/**
 * FormInput Component
 * Wrapper around Input component that integrates with react-hook-form
 */
export function FormInput<T extends FieldValues>({
  name,
  control,
  errors,
  ...inputProps
}: FormInputProps<T>) {
  const error = errors?.[name]?.message as string | undefined;

  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { onChange, onBlur, value } }) => (
        <Input
          {...inputProps}
          value={value}
          onChangeText={onChange}
          onBlur={onBlur}
          error={error}
        />
      )}
    />
  );
}

export default FormInput;
