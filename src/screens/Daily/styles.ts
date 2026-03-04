import { useTheme } from '@hooks';

export const createStyles = (theme: ReturnType<typeof useTheme>) => ({
  container: {
    alignItems: 'center' as const,
  },
  largeDay: {
    fontSize: 120,
    lineHeight: 180,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.primary,
  },
  lunarMonthYear: {
    ...theme.typography.h6,
    marginTop: -theme.spacing.xl,
    color: theme.colors.primary,
  },
  lunarCanChi: {
    ...theme.typography.bodyLarge,
    marginTop: theme.spacing.xs,
    color: theme.colors.primary,
  },
  solarDateBadge: {
    borderRadius: theme.borderRadius.full,
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.xl,
    marginTop: theme.spacing.xl,
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: theme.spacing.sm,
  },
  solarDateText: {
    ...theme.typography.bodyMedium,
    color: theme.colors.textPrimary,
    fontWeight: theme.fontWeight.medium,
  },
  eventSection: {
    width: '100%' as any,
    marginTop: theme.spacing.xxl,
    gap: theme.spacing.md,
  },
  eventCard: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'space-between' as const,
  },
  eventInfo: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: theme.spacing.md,
    flex: 0.8,
  },
  eventIcon: {
    fontSize: 24,
  },
  eventTitle: {
    ...theme.typography.bodyLarge,
    color: theme.colors.textPrimary,
    fontWeight: theme.fontWeight.semibold,
  },
  eventCountdown: {
    position: 'relative' as const,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  countdownCircle: {
    width: 50,
    height: 50,
    borderRadius: 25,
    borderWidth: 3,
    borderColor: theme.colors.primary,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  countdownValue: {
    ...theme.typography.bodySmall,
    color: theme.colors.textPrimary,
    fontWeight: theme.fontWeight.bold,
  },
  countdownLabel: {
    fontSize: 8,
    color: theme.colors.textSecondary,
  },
  userEventsHeader: {
    flexDirection: 'row' as const,
    width: '100%' as any,
    justifyContent: 'space-between' as const,
    alignItems: 'center' as const,
    marginTop: theme.spacing.xxl,
    marginBottom: theme.spacing.md,
  },
  userEventsTitle: {
    ...theme.typography.h3,
    color: theme.colors.primary,
  },
  userEventsActions: {
    flexDirection: 'row' as const,
    gap: theme.spacing.sm,
  },
  actionCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: theme.colors.white + '10',
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  briefingCard: {
    marginTop: theme.spacing.lg,
  },
  briefingHeader: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    marginBottom: theme.spacing.sm,
  },
  briefingTitle: {
    marginLeft: theme.spacing.sm,
    ...theme.typography.h4,
    color: theme.colors.primary as any,
  },
  briefingSummary: {
    ...theme.typography.bodyLarge,
    color: theme.colors.textPrimary,
    lineHeight: 24,
    marginTop: theme.spacing.xs,
  },
  briefingAdvice: {
    ...theme.typography.bodyMedium,
    color: theme.colors.textSecondary,
    marginTop: theme.spacing.md,
    fontStyle: 'italic' as const,
    lineHeight: 20,
  },
  luckyRow: {
    flexDirection: 'row' as const,
    justifyContent: 'space-between' as const,
    alignItems: 'stretch' as const,
    marginTop: theme.spacing.md,
    gap: theme.spacing.sm,
  },
  luckyChip: {
    flex: 1,
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.sm,
    borderRadius: theme.borderRadius.lg,
    backgroundColor: theme.colors.white + '08',
    borderWidth: 1,
    borderColor: theme.colors.primary,
  },
  luckyLabel: {
    ...theme.typography.caption,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.xs,
    fontSize: 11,
  },
  luckyValue: {
    ...theme.typography.bodyMedium,
    color: theme.colors.textPrimary,
    fontWeight: theme.fontWeight.semibold,
  },
  // Create Event BottomSheet
  sheetScroll: {
    maxHeight: '100%' as const,
  },
  sheetContent: {
    paddingBottom: theme.spacing.xl,
    gap: 0,
  },
  sheetActions: {
    marginTop: theme.spacing.lg,
  },
  // User events list (device store)
  userEventsList: {
    width: '100%' as any,
    gap: theme.spacing.sm,
  },
  userEventRow: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'space-between' as const,
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    borderRadius: theme.borderRadius.lg,
    backgroundColor: theme.colors.glassSurface,
    borderWidth: 1,
    borderColor: theme.colors.glassBorder,
  },
  userEventTitle: {
    ...theme.typography.bodyMedium,
    color: theme.colors.textPrimary,
    fontWeight: theme.fontWeight.medium,
    flex: 1,
  },
  userEventMeta: {
    ...theme.typography.caption,
    color: theme.colors.textSecondary,
    marginTop: theme.spacing.xs,
  },
  userEventRecurrence: {
    ...theme.typography.caption,
    color: theme.colors.primary,
    marginLeft: theme.spacing.sm,
  },
  emptyEvents: {
    paddingVertical: theme.spacing.xl,
    alignItems: 'center' as const,
  },
  emptyEventsText: {
    ...theme.typography.body,
    color: theme.colors.textSecondary,
    textAlign: 'center' as const,
  },
  emptyEventsHint: {
    ...theme.typography.bodySmall,
    color: theme.colors.textSecondary,
    marginTop: theme.spacing.xs,
  },
});
