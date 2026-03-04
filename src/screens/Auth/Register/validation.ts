import * as yup from 'yup';

export const registerValidationSchema = (t: (key: string) => string) => {
  return yup.object().shape({
    full_name: yup.string().required(t('validation.required')),
    email: yup
      .string()
      .required(t('validation.required'))
      .email(t('validation.invalid_email')),
    password: yup
      .string()
      .required(t('validation.required'))
      .min(6, t('validation.password_too_short')),
    confirmPassword: yup
      .string()
      .required(t('validation.required'))
      .oneOf([yup.ref('password')], t('validation.passwords_not_match')),

    phone: yup
      .string()
      .required(t('validation.required'))
      .matches(/^[0-9]{10,11}$/, t('validation.invalid_phone')),
  });
};
