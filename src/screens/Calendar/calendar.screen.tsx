import React, { useMemo, useState, useEffect, useCallback } from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { ScreenContainer, Card, Icon } from '@components';
import {
  useTheme,
  useTranslation,
  useObject,
  useAppStore,
  useToast,
} from '@hooks';
import { calendarService } from '@services';
import { CalendarInfo, MonthlyCalendarResponse } from '@types';
import {
  ChevronLeft,
  ChevronRight,
  Moon,
  AlertTriangle,
  CheckCircle2,
  Crown,
} from 'lucide-react-native';
import { createStyles } from './styles';

/** Ngày theo múi local (YYYY-MM-DD), tránh lệch do toISOString() UTC */
function getLocalDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** dayInfo có đúng là của selectedDate (so sánh theo ngày local) */
function isDayInfoForDate(info: CalendarInfo | null, date: Date): boolean {
  if (!info?.solar) return false;
  return (
    info.solar.day === date.getDate() &&
    info.solar.month === date.getMonth() + 1 &&
    info.solar.year === date.getFullYear()
  );
}

// TS helper: ensure new style keys are recognized (tooling cache-safe)
type CalendarScreenStyles = ReturnType<typeof createStyles> & {
  tierRow: any;
  tierBadge: any;
  tierBadgeText: any;
  freeHintBadge: any;
  freeHintText: any;
  lockBadge: any;
  lockedAiCard: any;
  lockedAiHeader: any;
  lockedAiTitle: any;
  lockedAiText: any;
};

export default function CalendarScreen() {
  const { t } = useTranslation();
  const theme = useTheme();
  const styles = useMemo(
    () => createStyles(theme) as CalendarScreenStyles,
    [theme],
  );
  const user = useAppStore(state => state.user);
  const tier = user?.subscription_tier || 'free';
  const { showWarning } = useToast();

  // State for current view month and selected day
  const [viewMonth, setViewMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());

  const isDateAllowedForAi = useCallback(
    (date: Date) => {
      // free: chỉ cho xem 3 ngày gần nhất (bao gồm hôm nay)
      if (tier === 'free') {
        const today = new Date();
        const a = new Date(
          today.getFullYear(),
          today.getMonth(),
          today.getDate(),
        );
        const b = new Date(date.getFullYear(), date.getMonth(), date.getDate());
        const diffDays = Math.round(
          (b.getTime() - a.getTime()) / (1000 * 60 * 60 * 24),
        );
        return diffDays <= 0 && diffDays >= -2;
      }
      return true;
    },
    [tier],
  );

  // Fetch all days of the month for the grid
  const { data: monthlyData, loading: monthLoading } =
    useObject<MonthlyCalendarResponse>({
      fetchData: () =>
        calendarService.getMonthlyCalendar(
          viewMonth.getFullYear(),
          viewMonth.getMonth() + 1,
        ),
      dependencies: [viewMonth.getFullYear(), viewMonth.getMonth()],
      dataKey: 'data',
    });

  // Key theo ngày local để dependency/cache/API luôn đúng ngày (không lệch timezone)
  const selectedDateKey = getLocalDateKey(selectedDate);

  // Fetch basic info for the selected day (no AI)
  const {
    data: dayInfo,
    loading: dayLoading,
    refresh: refreshDayBasic,
  } = useObject<CalendarInfo>({
    fetchData: () => calendarService.getCalendarInfo(selectedDateKey),
    dependencies: [selectedDateKey],
    dataKey: 'data',
    cacheKey: `calendarInfo:${selectedDateKey}`,
    cacheTtlMs: 1000 * 60 * 60 * 24 * 30,
  });

  // Chỉ hiển thị chi tiết khi data đúng ngày đang chọn (tránh lệch do cache/race)
  const dayInfoMatchesSelected = isDayInfoForDate(dayInfo, selectedDate);

  const dayAiInfo = dayInfo;
  const refreshDayAi = refreshDayBasic;

  const loading = monthLoading || dayLoading;

  const weekDays = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

  const handlePrevMonth = () => {
    setViewMonth(
      new Date(viewMonth.getFullYear(), viewMonth.getMonth() - 1, 1),
    );
  };

  const handleNextMonth = () => {
    setViewMonth(
      new Date(viewMonth.getFullYear(), viewMonth.getMonth() + 1, 1),
    );
  };

  const renderCalendarGrid = () => {
    // Show skeleton when loading
    if (monthLoading || !monthlyData?.days) {
      const firstDay = new Date(
        viewMonth.getFullYear(),
        viewMonth.getMonth(),
        1,
      );
      const startOffset = (firstDay.getDay() + 6) % 7;
      const emptySlots = Array.from({ length: startOffset }, (_, i) => i);
      const totalDays = new Date(
        viewMonth.getFullYear(),
        viewMonth.getMonth() + 1,
        0,
      ).getDate();

      return (
        <View style={[styles.grid, monthLoading && styles.gridLoading]}>
          {emptySlots.map(i => (
            <View key={`empty-${i}`} style={styles.dayCell} />
          ))}
          {Array.from({ length: totalDays }, (_, i) => (
            <View key={`skeleton-${i}`} style={styles.dayCell}>
              <View style={styles.dayInnerSkeleton} />
            </View>
          ))}
        </View>
      );
    }

    const firstDay = new Date(viewMonth.getFullYear(), viewMonth.getMonth(), 1);
    // Adjust JS Sun=0 to my T2=0, CN=6
    const startOffset = (firstDay.getDay() + 6) % 7;
    const emptySlots = Array.from({ length: startOffset }, (_, i) => i);

    return (
      <View style={styles.grid}>
        {emptySlots.map(i => (
          <View key={`empty-${i}`} style={styles.dayCell} />
        ))}
        {monthlyData.days.map((info, idx) => {
          const isSelected =
            selectedDate.getDate() === info.solar.day &&
            selectedDate.getMonth() === info.solar.month - 1 &&
            selectedDate.getFullYear() === info.solar.year;

          const isToday =
            new Date().getDate() === info.solar.day &&
            new Date().getMonth() === info.solar.month - 1 &&
            new Date().getFullYear() === info.solar.year;

          const dateObj = new Date(
            info.solar.year,
            info.solar.month - 1,
            info.solar.day,
          );
          const aiAllowed = isDateAllowedForAi(dateObj);

          return (
            <TouchableOpacity
              key={idx}
              activeOpacity={0.7}
              style={styles.dayCell}
              onPress={() => setSelectedDate(dateObj)}
            >
              <View
                style={[
                  styles.dayInner,
                  isToday && styles.todayCell,
                  isSelected && !isToday && styles.selectedInner,
                ]}
              >
                {isSelected && !isToday && (
                  <View style={styles.selectionIndicator} />
                )}
                <Text
                  style={[
                    styles.solarDayText,
                    isToday && { color: theme.colors.white },
                  ]}
                >
                  {info.solar.day}
                </Text>
                <Text
                  style={[
                    styles.lunarDayText,
                    isToday && { color: theme.colors.white + 'CC' },
                  ]}
                >
                  {info.lunar.day}
                </Text>
                {!aiAllowed && (
                  <View style={styles.lockBadge}>
                    <Icon name={Crown} size={12} color={theme.colors.warning} />
                  </View>
                )}
              </View>
            </TouchableOpacity>
          );
        })}
      </View>
    );
  };

  useEffect(() => {
    const allowed = isDateAllowedForAi(selectedDate);
    if (!allowed) {
      return;
    }
    refreshDayAi();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedDate.toISOString(), isDateAllowedForAi]);

  const handlePressLockedAi = () => {
    showWarning('Nâng cấp gói để xem thông tin AI cho ngày này.');
  };

  return (
    <ScreenContainer
      scrollable={true}
      edges={['top']}
      hasBottomTab
      onRefresh={() => {
        refreshDayBasic();
        refreshDayAi();
      }}
    >
      <View style={styles.tierRow}>
        <View style={styles.tierBadge}>
          <Text style={styles.tierBadgeText}>{tier.toUpperCase()}</Text>
        </View>
        {tier === 'free' && (
          <View style={styles.freeHintBadge}>
            <Text style={styles.freeHintText}>
              FREE: AI chỉ xem 3 ngày gần nhất
            </Text>
          </View>
        )}
      </View>

      {/* Month Navigation */}
      <View style={styles.calendarHeader}>
        <TouchableOpacity
          style={[styles.navButton, monthLoading && styles.navButtonDisabled]}
          onPress={handlePrevMonth}
          disabled={monthLoading}
        >
          <Icon
            name={ChevronLeft}
            size={22}
            color={
              monthLoading ? theme.colors.textSecondary : theme.colors.primary
            }
          />
        </TouchableOpacity>
        <Text style={styles.monthTitle}>
          Tháng {viewMonth.getMonth() + 1} / {viewMonth.getFullYear()}
        </Text>
        <TouchableOpacity
          style={[styles.navButton, monthLoading && styles.navButtonDisabled]}
          onPress={handleNextMonth}
          disabled={monthLoading}
        >
          <Icon
            name={ChevronRight}
            size={22}
            color={
              monthLoading ? theme.colors.textSecondary : theme.colors.primary
            }
          />
        </TouchableOpacity>
      </View>

      {/* Week Days Headers */}
      <View style={styles.weekDaysRow}>
        {weekDays.map(day => (
          <Text key={day} style={styles.weekDayText}>
            {day}
          </Text>
        ))}
      </View>

      {/* Calendar Grid */}
      <Card variant="glass">{renderCalendarGrid()}</Card>

      {/* Selected Day Details - chỉ hiển thị khi data đúng ngày đang chọn */}
      {dayInfoMatchesSelected && dayInfo && (
        <>
          <Card variant="glass" style={styles.detailsCard}>
            <View style={styles.detailsHeader}>
              <Icon name={Moon} size={24} color={theme.colors.secondary} />
              <Text style={styles.detailsTitle}>
                Ngày {dayInfo.lunar.day} tháng {dayInfo.lunar.month}
              </Text>
            </View>

            <View style={styles.infoGrid}>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Can Chi ngày:</Text>
                <Text style={styles.infoValue}>{dayInfo.lunar.canChiDay}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Can Chi tháng:</Text>
                <Text style={styles.infoValue}>
                  {dayInfo.lunar.canChiMonth}
                </Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Hoàng đạo:</Text>
                <Text style={styles.infoValue}>
                  {dayAiInfo?.fengShui?.auspicious_hours
                    ?.slice(0, 3)
                    .join(', ') || 'Đang cập nhật'}
                </Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Tuổi xung khắc:</Text>
                <Text style={styles.infoValue}>
                  {dayAiInfo?.fengShui?.conflicting_ages?.length
                    ? dayAiInfo.fengShui.conflicting_ages.join(', ')
                    : 'Đang cập nhật'}
                </Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Hướng tốt:</Text>
                <Text style={styles.infoValue}>
                  {dayAiInfo?.fengShui?.good_direction || 'Đang cập nhật'}
                </Text>
              </View>
              <Text style={styles.солнеDate}>
                ☀️ Thứ{' '}
                {selectedDate.getDay() + 1 === 1
                  ? 'CN'
                  : selectedDate.getDay() + 1}
                , {selectedDate.getDate()}/{selectedDate.getMonth() + 1}/
                {selectedDate.getFullYear()}
              </Text>
            </View>
          </Card>

          {/* Advice Section */}
          {dayAiInfo?.fengShui ? (
            <View style={styles.adviceSection}>
              {!!dayAiInfo.fengShui.summary && (
                <Card variant="glass" style={styles.summaryCard}>
                  <Text style={styles.summaryTitle}>
                    Tổng quan ngày hôm nay
                  </Text>
                  <Text style={styles.summaryText}>
                    {dayAiInfo.fengShui.summary}
                  </Text>
                </Card>
              )}
              <Card variant="glass" style={styles.adviceGrid}>
                <Text style={styles.adviceTitle}>💡 Gợi ý hoạt động</Text>

                <View style={styles.adviceCard}>
                  <View style={styles.adviceHeader}>
                    <Icon
                      name={CheckCircle2}
                      size={20}
                      color={theme.colors.primary}
                    />
                    <Text
                      style={[
                        styles.adviceHeaderText,
                        { color: theme.colors.primary as string },
                      ]}
                    >
                      Việc nên làm
                    </Text>
                  </View>
                  {dayAiInfo.fengShui.should_do?.map((item, idx) => (
                    <View key={idx} style={styles.adviceItem}>
                      <Text style={styles.adviceItemText}>• {item}</Text>
                    </View>
                  ))}
                </View>

                <View style={styles.adviceCard}>
                  <View style={styles.adviceHeader}>
                    <Icon
                      name={AlertTriangle}
                      size={20}
                      color={theme.colors.error}
                    />
                    <Text
                      style={[
                        styles.adviceHeaderText,
                        { color: theme.colors.error as string },
                      ]}
                    >
                      Nên thận trọng
                    </Text>
                  </View>
                  {dayAiInfo.fengShui.should_not_do?.map((item, idx) => (
                    <View key={idx} style={styles.adviceItem}>
                      <Text style={styles.adviceItemText}>• {item}</Text>
                    </View>
                  ))}
                </View>
              </Card>
            </View>
          ) : (
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={handlePressLockedAi}
              style={styles.lockedAiCard}
            >
              <View style={styles.lockedAiHeader}>
                <Icon name={Crown} size={18} color={theme.colors.secondary} />
                <Text style={styles.lockedAiTitle}>Thông tin AI (Premium)</Text>
              </View>
              <Text style={styles.lockedAiText}>
                Nâng cấp gói để xem phong thủy AI, việc nên làm/kiêng kỵ cho
                ngày này.
              </Text>
            </TouchableOpacity>
          )}
        </>
      )}
    </ScreenContainer>
  );
}
