import React, { useCallback, useMemo } from 'react';
import { View, Text, TouchableOpacity, RefreshControl } from 'react-native';
import {
  ScreenContainer,
  Card,
  Icon,
  BottomSheet,
  useBottomSheet,
} from '@components';
import { useTheme, useTranslation, useObject, useAppStore } from '@hooks';
import { useDeviceStore } from '@stores/deviceStore';
import {
  calendarService,
  aiFeaturesService,
  cancelEventNotifications,
} from '@services';
import { CalendarInfo, AIBriefing, CalendarEvent } from '@types';
import { fDateFormat } from '@config/format';
import {
  Share2,
  Plus,
  Sun,
  Sparkles,
  Calendar,
  Trash2,
} from 'lucide-react-native';
import { createStyles } from './styles';
import { CreateEventSheet } from './create.event';

export default function DailyScreen() {
  const { t } = useTranslation();
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const user = useAppStore(state => state.user);
  const { openBottomSheet } = useBottomSheet();
  const userEvents = useDeviceStore(state => state.userEvents);
  const removeUserEvent = useDeviceStore(state => state.removeUserEvent);

  const handleAddEvent = useCallback(() => {
    openBottomSheet('daily-create-event');
  }, [openBottomSheet]);

  const {
    data: calendarInfo,
    loading: calendarLoading,
    refresh: refreshCalendar,
  } = useObject<CalendarInfo>({
    fetchData: () => calendarService.getCalendarInfo(),
    dataKey: 'data',
  });

  const {
    data: upcomingEvents,
    loading: eventsLoading,
    refresh: refreshEvents,
  } = useObject<CalendarEvent[]>({
    fetchData: () => calendarService.getUpcomingEvents(30),
    dataKey: 'events',
  });

  const {
    data: aiBriefing,
    loading: aiLoading,
    refresh: refreshAI,
  } = useObject<AIBriefing>({
    fetchData: () => aiFeaturesService.getDailyBriefing(),
    dataKey: 'data',
    cacheKey: 'dailyBriefing', // Cache theo ngày, mỗi user chỉ gọi API 1 lần/ngày
  });
  console.log('aiBriefing', aiBriefing);
  const loading = calendarLoading || aiLoading || eventsLoading;
  const refresh = () => {
    refreshCalendar();
    refreshAI(); // refresh sẽ tự động bỏ qua cache và force reload
    refreshEvents();
  };
  const renderEventCard = (
    title: string,
    icon: string,
    daysLeft: number,
    index: number,
  ) => (
    <Card variant="glass" padding="md" style={styles.eventCard} key={index}>
      <View style={styles.eventInfo}>
        <Text style={styles.eventIcon}>{icon}</Text>
        <Text style={styles.eventTitle}>{title}</Text>
      </View>
      <View style={styles.eventCountdown}>
        <View style={styles.countdownCircle}>
          <Text style={styles.countdownValue}>{daysLeft}</Text>
          <Text style={styles.countdownLabel}>{t('common.days')}</Text>
        </View>
      </View>
    </Card>
  );
  console.log('calendarInfo', calendarInfo);
  return (
    <ScreenContainer
      scrollable={true}
      hasBottomTab
      refreshing={loading}
      onRefresh={refresh}
      edges={['top']}
    >
      <View style={styles.container}>
        {/* Large Central Date */}
        <Text style={styles.largeDay}>{calendarInfo?.lunar.day}</Text>

        {/* Lunar Info */}
        <Text style={styles.lunarMonthYear}>
          {t('calendar.month')} {calendarInfo?.lunar.month || '--'}{' '}
          {t('calendar.year')} {calendarInfo?.lunar.year || '--'}
        </Text>
        <Text style={styles.lunarCanChi}>
          {t('calendar.year')} {calendarInfo?.lunar.canChiYear || '--'} (
          {t('calendar.zodiac_year')})
        </Text>

        {/* Solar Date Badge */}
        <Card variant="glass" style={styles.solarDateBadge}>
          <Icon name={Sun} size={16} color={theme.colors.white} />
          <Text style={styles.solarDateText}>
            {calendarInfo?.solar.day}/{calendarInfo?.solar.month}/
            {calendarInfo?.solar.year} {t('calendar.solar_calendar')}
          </Text>
        </Card>

        {/* Upcoming Events */}
        <View style={styles.eventSection}>
          {(upcomingEvents || [])
            .slice(0, 2)
            .map((evt, idx) =>
              renderEventCard(evt.title, evt.icon, evt.daysLeft, idx),
            )}
        </View>

        {/* AI Briefing Segment */}
        {aiBriefing && (
          <Card variant="glass" padding="md" style={styles.briefingCard}>
            <View style={styles.briefingHeader}>
              <Icon name={Sparkles} size={20} color={theme.colors.primary} />
              <Text style={styles.briefingTitle}>Thông điệp cho bạn</Text>
            </View>
            <Text style={styles.briefingSummary}>{aiBriefing.summary}</Text>

            {aiBriefing.lucky_elements && (
              <View style={styles.luckyRow}>
                <View style={styles.luckyChip}>
                  <Text style={styles.luckyLabel}>Màu may mắn</Text>
                  <Text style={styles.luckyValue}>
                    {aiBriefing.lucky_elements.color}
                  </Text>
                </View>
                <View style={styles.luckyChip}>
                  <Text style={styles.luckyLabel}>Con số</Text>
                  <Text style={styles.luckyValue}>
                    {aiBriefing.lucky_elements.number}
                  </Text>
                </View>
                <View style={styles.luckyChip}>
                  <Text style={styles.luckyLabel}>Hướng tốt</Text>
                  <Text style={styles.luckyValue}>
                    {aiBriefing.lucky_elements.direction}
                  </Text>
                </View>
              </View>
            )}

            {!!aiBriefing.advice && (
              <Text style={styles.briefingAdvice}>{aiBriefing.advice}</Text>
            )}
          </Card>
        )}

        {/* User Events Section */}
        <View style={styles.userEventsHeader}>
          <Text style={styles.userEventsTitle}>
            {t('calendar.your_events')}
          </Text>
          <View style={styles.userEventsActions}>
            <TouchableOpacity style={styles.actionCircle}>
              <Icon name={Share2} size={18} color={theme.colors.primary} />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.actionCircle}
              onPress={handleAddEvent}
              activeOpacity={0.8}
            >
              <Icon name={Plus} size={18} color={theme.colors.primary} />
            </TouchableOpacity>
          </View>
        </View>

        {userEvents.length === 0 ? (
          <Card variant="glass" style={styles.emptyEvents}>
            <Icon name={Calendar} size={32} color={theme.colors.textTertiary} />
            <Text style={styles.emptyEventsText}>
              {t('calendar.no_events')}
            </Text>
            <Text style={styles.emptyEventsHint}>
              {t('calendar.no_events_hint')}
            </Text>
          </Card>
        ) : (
          <View style={styles.userEventsList}>
            {userEvents.map(evt => (
              <Card
                variant="glass"
                padding="md"
                style={styles.userEventRow}
                key={evt.id}
              >
                <View style={{ flex: 1 }}>
                  <Text style={styles.userEventTitle}>{evt.title}</Text>
                  <Text style={styles.userEventMeta}>
                    {fDateFormat(evt.date, 'dd/MM/yyyy')}
                    {evt.time ? ` · ${evt.time}` : ''}
                    {' · '}
                    {t(`calendar.recurrence_${evt.recurrence}`)}
                    {evt.reminder
                      ? ` · ${evt.reminder.value} ${
                          evt.reminder.unit === 'minutes'
                            ? 'phút'
                            : evt.reminder.unit === 'hours'
                            ? 'giờ'
                            : 'ngày'
                        } trước`
                      : ''}
                  </Text>
                </View>
                <TouchableOpacity
                  onPress={() => {
                    removeUserEvent(evt.id);
                    cancelEventNotifications(evt.id);
                  }}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  style={{ padding: theme.spacing.xs }}
                >
                  <Icon name={Trash2} size={18} color={theme.colors.error} />
                </TouchableOpacity>
              </Card>
            ))}
          </View>
        )}
      </View>

      <BottomSheet
        id="daily-create-event"
        title={t('calendar.create_event')}
        maxHeight="85%"
        showCloseButton
      >
        <CreateEventSheet />
      </BottomSheet>
    </ScreenContainer>
  );
}
