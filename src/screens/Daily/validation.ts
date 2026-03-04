import * as yup from 'yup';

/**
 * Schema validation cho form tạo sự kiện (Daily)
 * Dùng với useFormValidation qua resolver: (t) => getEventFormSchema(t)
 */
export function getEventFormSchema(t: (key: string) => string) {
  return yup.object().shape({
    title: yup
      .string()
      .required(t('calendar.event_title_required'))
      .max(200, t('calendar.event_title_max')),
    date: yup.string().required(t('calendar.event_date_required')),
    time: yup.string().optional(),
    recurrence: yup
      .string()
      .oneOf(['once', 'daily', 'weekly', 'monthly', 'yearly'])
      .required(),
    reminder: yup.string().optional(),
  });
}
