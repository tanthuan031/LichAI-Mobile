import React, { useCallback, useMemo } from 'react';
import { View, ScrollView } from 'react-native';
import {
  Button,
  FormInput,
  FormDatePicker,
  FormSelect,
  useBottomSheet,
  Select,
} from '@components';
import { useTheme, useTranslation, useToast } from '@hooks';
import { useDeviceStore } from '@stores/deviceStore';
import { scheduleEventNotifications } from '@services';
import { fDateFormat } from '@config/format';
import type { UserEventRecurrence } from '@types';
import { useFormValidation } from '@hooks';
import { getEventFormSchema } from './validation';
import type { CreateEventFormData } from '../../types/daily';
import { createStyles } from './styles';

const RECURRENCE_OPTIONS: { value: UserEventRecurrence; label: string }[] = [
  { value: 'once', label: '' },
  { value: 'daily', label: '' },
  { value: 'weekly', label: '' },
  { value: 'monthly', label: '' },
  { value: 'yearly', label: '' },
];

const REMINDER_OPTIONS = [
  { value: 'none', label: '' },
  { value: '15_min', label: '' },
  { value: '30_min', label: '' },
  { value: '1_h', label: '' },
  { value: '2_h', label: '' },
  { value: '1_d', label: '' },
  { value: '2_d', label: '' },
  { value: '1_w', label: '' },
];

function parseReminderToEvent(
  reminder: string,
): { value: number; unit: 'minutes' | 'hours' | 'days' } | undefined {
  if (!reminder || reminder === 'none') return undefined;
  switch (reminder) {
    case '15_min':
      return { value: 15, unit: 'minutes' };
    case '30_min':
      return { value: 30, unit: 'minutes' };
    case '1_h':
      return { value: 1, unit: 'hours' };
    case '2_h':
      return { value: 2, unit: 'hours' };
    case '1_d':
      return { value: 1, unit: 'days' };
    case '2_d':
      return { value: 2, unit: 'days' };
    case '1_w':
      return { value: 7, unit: 'days' };
    default:
      return undefined;
  }
}

export function CreateEventSheet() {
  const { t } = useTranslation();
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const { closeBottomSheet } = useBottomSheet();
  const { showSuccess } = useToast();
  const addUserEvent = useDeviceStore(state => state.addUserEvent);

  const reminderOptions = useMemo(
    () =>
      REMINDER_OPTIONS.map(o => ({
        value: o.value,
        label: t(`calendar.reminder_${o.value === 'none' ? 'none' : o.value}`),
      })),
    [t],
  );

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useFormValidation<CreateEventFormData>({
    defaultValues: {
      title: '',
      date: '',
      time: '',
      recurrence: 'once',
      reminder: 'none',
    },
    resolver: t => getEventFormSchema(t),
  });

  const onSubmit = useCallback(
    async (data: CreateEventFormData) => {
      const dateOnly =
        data.date && data.date.length >= 10
          ? data.date.slice(0, 10)
          : data.date;
      let timeStr: string | undefined;
      if (data.time) {
        try {
          const d = new Date(data.time);
          if (!isNaN(d.getTime())) timeStr = fDateFormat(d, 'HH:mm');
        } catch {
          timeStr = undefined;
        }
      }
      const newEvent = addUserEvent({
        title: data.title.trim(),
        date: dateOnly,
        time: timeStr,
        recurrence: data.recurrence as UserEventRecurrence,
        reminder: parseReminderToEvent(data.reminder),
      });
      await scheduleEventNotifications(newEvent);
      showSuccess(t('calendar.event_created'));
      closeBottomSheet();
    },
    [addUserEvent, showSuccess, t, closeBottomSheet],
  );
  return (
    <ScrollView
      style={styles.sheetScroll}
      contentContainerStyle={styles.sheetContent}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <FormInput<CreateEventFormData>
        name="title"
        control={control}
        errors={errors}
        label={t('calendar.event_title')}
        placeholder={t('calendar.event_title_placeholder')}
      />
      <FormDatePicker<CreateEventFormData>
        name="date"
        control={control}
        errors={errors}
        label={t('calendar.event_date')}
        mode="date"
        stringFormat="date-only"
        placeholder={t('calendar.event_date_required')}
      />
      <FormDatePicker<CreateEventFormData>
        name="time"
        control={control}
        errors={errors}
        label={t('calendar.event_time')}
        mode="time"
        stringFormat="iso"
        placeholder={t('calendar.event_time_placeholder')}
        clearable
      />
      <FormSelect<CreateEventFormData, { value: string; label: string }>
        id="select-recurrence"
        name="recurrence"
        control={control}
        errors={errors}
        label={t('calendar.recurrence')}
        options={RECURRENCE_OPTIONS.map(o => ({
          ...o,
          label: t(`calendar.recurrence_${o.value}`),
        }))}
        labelField="label"
        valueField="value"
        placeholder={t('calendar.recurrence')}
      />
      <FormSelect<CreateEventFormData, { value: string; label: string }>
        id="select-reminder"
        name="reminder"
        control={control}
        errors={errors}
        label={t('calendar.reminder')}
        options={reminderOptions}
        labelField="label"
        valueField="value"
        placeholder={t('calendar.reminder')}
      />
      <View style={styles.sheetActions}>
        <Button
          title={t('calendar.create_event')}
          onPress={handleSubmit(onSubmit)}
          loading={isSubmitting}
          fullWidth
        />
      </View>
    </ScrollView>
  );
}
