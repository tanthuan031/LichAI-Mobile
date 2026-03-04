import { useTheme } from '@hooks';

export const createStyles = (theme: ReturnType<typeof useTheme>) => ({
  container: {
    flex: 1,
    padding: theme.spacing.md,
  },
  title: {
    ...theme.typography.h2,
    color: theme.colors.primary,
    marginBottom: theme.spacing.lg,
  },
  currentPackageCard: {
    marginBottom: theme.spacing.lg,
    padding: theme.spacing.md,
  },
  currentPackageLabel: {
    ...theme.typography.bodySmall,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.xs,
  },
  currentPackageValue: {
    ...theme.typography.h4,
    color: theme.colors.primary,
    fontWeight: theme.fontWeight.semibold,
  },
  currentPackageExpiry: {
    ...theme.typography.caption,
    color: theme.colors.textSecondary,
    marginTop: theme.spacing.xs,
    fontSize: 12,
  },
  expiryContainer: {
    marginTop: theme.spacing.md,
    paddingTop: theme.spacing.md,
    borderTopWidth: 1,
    borderTopColor: theme.colors.borderLight + '40',
  },
  expiryInfo: {
    marginBottom: theme.spacing.sm,
  },
  expiryLabel: {
    ...theme.typography.caption,
    color: theme.colors.textSecondary,
    fontSize: 11,
    marginBottom: 4,
  },
  expiryDate: {
    ...theme.typography.bodyMedium,
    color: theme.colors.textPrimary,
    fontWeight: theme.fontWeight.semibold,
    fontSize: 14,
  },
  daysRemainingContainer: {
    marginTop: theme.spacing.xs,
  },
  daysRemainingText: {
    ...theme.typography.bodySmall,
    color: theme.colors.success,
    fontWeight: theme.fontWeight.semibold,
    fontSize: 13,
  },
  daysRemainingWarning: {
    color: theme.colors.warning,
  },
  daysRemainingExpired: {
    ...theme.typography.bodySmall,
    color: theme.colors.error,
    fontWeight: theme.fontWeight.semibold,
    fontSize: 13,
  },
  loadingContainer: {
    padding: theme.spacing.xl,
    alignItems: 'center' as const,
  },
  loadingText: {
    ...theme.typography.body,
    color: theme.colors.textSecondary,
  },
  packagesList: {
    gap: theme.spacing.md,
  },
  packageCard: {
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.md,
  },
  packageCardSelected: {
    borderWidth: 2,
    borderColor: theme.colors.primary,
  },
  packageCardCurrent: {
    borderColor: theme.colors.warning,
  },

  packageHeader: {
    flexDirection: 'row' as const,
    justifyContent: 'space-between' as const,
    alignItems: 'center' as const,
    marginBottom: theme.spacing.md,
  },
  packageHeaderLeft: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    flex: 1,
  },
  packageTitleContainer: {
    marginLeft: theme.spacing.md,
    flex: 1,
  },
  packageName: {
    ...theme.typography.h3,
    color: theme.colors.textPrimary,
    fontWeight: theme.fontWeight.bold,
  },
  currentBadge: {
    ...theme.typography.bodySmall,
    color: theme.colors.error,
    marginTop: theme.spacing.xs,
    fontWeight: theme.fontWeight.medium,
  },
  packagePrice: {
    flexDirection: 'row' as const,
    justifyContent: 'space-between' as const,
    alignItems: 'center' as const,
    marginBottom: theme.spacing.sm,
  },
  priceLabel: {
    ...theme.typography.bodyMedium,
    color: theme.colors.textSecondary,
  },
  priceValue: {
    ...theme.typography.h4,
    color: theme.colors.primary,
    fontWeight: theme.fontWeight.extrabold,
  },
  packageDuration: {
    flexDirection: 'row' as const,
    justifyContent: 'space-between' as const,
    alignItems: 'center' as const,
    marginBottom: theme.spacing.md,
  },
  durationLabel: {
    ...theme.typography.bodyMedium,
    color: theme.colors.textSecondary,
  },
  durationValue: {
    ...theme.typography.bodyMedium,
    color: theme.colors.textPrimary,
    fontWeight: theme.fontWeight.medium,
  },
  packageDescription: {
    ...theme.typography.bodyMedium,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.md,
    lineHeight: 20,
  },
  featuresContainer: {
    marginTop: theme.spacing.sm,
  },
  featuresLabel: {
    ...theme.typography.bodyMedium,
    color: theme.colors.textPrimary,
    fontWeight: theme.fontWeight.semibold,
    marginBottom: theme.spacing.sm,
  },
  featureItem: {
    flexDirection: 'row' as const,
    marginBottom: theme.spacing.xs,
  },
  featureBullet: {
    ...theme.typography.bodyMedium,
    color: theme.colors.primary,
    marginRight: theme.spacing.sm,
  },
  featureText: {
    ...theme.typography.bodyMedium,
    color: theme.colors.textPrimary,
    flex: 1,
  },
  actionContainer: {
    marginTop: theme.spacing.lg,
    marginBottom: theme.spacing.md,
  },
  historyButton: {
    padding: theme.spacing.md,
    alignItems: 'center' as const,
  },
  historyButtonText: {
    ...theme.typography.bodyMedium,
    color: theme.colors.primary,
    fontWeight: theme.fontWeight.medium,
  },
});
