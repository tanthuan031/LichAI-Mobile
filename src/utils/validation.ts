import * as yup from 'yup';

/**
 * Validation Utilities
 * Create validation schemas with i18n support
 */

/**
 * Get validation schema with i18n messages
 * You can customize this function to return different schemas for different forms
 */
export const getValidationSchema = (t: (key: string) => string) => {
  return yup.object().shape({
    // email: yup
    //   .string()
    //   .required(t('validation.required'))
    //   .email(t('validation.invalid_email')),
    // password: yup
    //   .string()
    //   .required(t('validation.required'))
    //   .min(6, t('validation.password_too_short')),
    // confirmPassword: yup
    //   .string()
    //   .required(t('validation.required'))
    //   .oneOf([yup.ref('password')], t('validation.passwords_not_match')),
    // name: yup.string().required(t('validation.required')),
    // full_name: yup.string().optional(),
    // phone: yup
    //   .string()
    //   .required(t('validation.required'))
    //   .matches(/^[0-9]{10,11}$/, t('validation.invalid_phone')),
  });
};

/**
 * Create custom validation schema
 * Example usage:
 * const schema = createValidationSchema(t, {
 *   email: yup.string().required(t('validation.required')).email(),
 *   customField: yup.string().min(3),
 * });
 */
export const createValidationSchema = (
  t: (key: string) => string,
  shape: yup.ObjectShape,
) => {
  return yup.object().shape(shape);
};

/**
 * Common validation rules
 */
export const validationRules = {
  required: (t: (key: string) => string) => ({
    required: t('validation.required'),
  }),
  email: (t: (key: string) => string) => ({
    pattern: {
      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
      message: t('validation.invalid_email'),
    },
  }),
  minLength: (length: number, t: (key: string) => string) => ({
    minLength: {
      value: length,
      message: t('validation.min_length').replace(
        '{{length}}',
        length.toString(),
      ),
    },
  }),
  password: (t: (key: string) => string) => ({
    minLength: {
      value: 6,
      message: t('validation.password_too_short'),
    },
  }),
};

export default validationRules;
