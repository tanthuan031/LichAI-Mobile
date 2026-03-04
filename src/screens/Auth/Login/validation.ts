import * as yup from 'yup';

export const validationSchema = (t: (key: string) => string) => {
  return yup.object().shape({
    phone: yup
      .string()
      .required(t('validation.required'))
      .matches(/^[0-9]{10,11}$/, t('validation.invalid_phone')),
    password: yup
      .string()
      .required(t('validation.required'))
      .min(6, t('validation.password_too_short')),
  });
};
