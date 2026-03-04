import { useForm, UseFormProps, UseFormReturn } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { useTranslation } from './useTranslation';
import { getValidationSchema } from '@utils/validation';

/**
 * Custom hook for form validation
 * Combines react-hook-form with yup validation and i18n
 *
 * - By default, uses the global `getValidationSchema(t)` helper.
 * - Optionally accepts a `resolver` prop which is a function receiving `t`
 *   and returning a Yup schema for this specific form.
 */
export function useFormValidation<T extends Record<string, any>>(
  formProps?: Omit<UseFormProps<T>, 'resolver'> & {
    resolver?: (t: (key: string, options?: any) => string) => unknown;
  },
): UseFormReturn<T> {
  const { t } = useTranslation();

  const { resolver, ...rest } = formProps || {};
  const schema = resolver ? resolver(t) : getValidationSchema(t);

  // Casts to relax generic compatibility between our T and react-hook-form's internal types
  return useForm<any>({
    ...(rest as UseFormProps<any>),
    resolver: yupResolver(schema as any) as any,
    mode: (rest as UseFormProps<any>).mode || 'onBlur',
  }) as UseFormReturn<T>;
}

export default useFormValidation;
