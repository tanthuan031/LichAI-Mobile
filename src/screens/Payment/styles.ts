import { useTheme } from '@hooks';

export const createStyles = (theme: ReturnType<typeof useTheme>) => ({
  container: {
    flex: 1,
    padding: theme.spacing.md,
  },
  title: {
    ...theme.typography.h2,
    color: theme.colors.textPrimary,
    marginBottom: theme.spacing.lg,
  },
  section: {
    marginBottom: theme.spacing.md,
    padding: theme.spacing.md,
  },
  sectionTitle: {
    ...theme.typography.h4,
    color: theme.colors.textPrimary,
    marginBottom: theme.spacing.md,
    fontWeight: theme.fontWeight.semibold,
  },
  infoRow: {
    flexDirection: 'row' as const,
    justifyContent: 'space-between' as const,
    alignItems: 'center' as const,
    marginBottom: theme.spacing.sm,
  },
  infoLabel: {
    ...theme.typography.bodyMedium,
    color: theme.colors.textSecondary,
  },
  infoValue: {
    ...theme.typography.bodyMedium,
    color: theme.colors.textPrimary,
    fontWeight: theme.fontWeight.medium,
  },
  amountValue: {
    ...theme.typography.h4,
    color: theme.colors.primary,
    fontWeight: theme.fontWeight.bold,
  },
  bankInfoRow: {
    marginBottom: theme.spacing.md,
  },
  bankLabel: {
    ...theme.typography.bodyMedium,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.xs,
  },
  bankValueContainer: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'space-between' as const,
  },
  bankValue: {
    ...theme.typography.bodyLarge,
    color: theme.colors.textPrimary,
    fontWeight: theme.fontWeight.semibold,
    flex: 1,
  },
  copyButton: {
    padding: theme.spacing.xs,
    marginLeft: theme.spacing.sm,
  },
  qrContainer: {
    alignItems: 'center' as const,
    padding: theme.spacing.lg,
    backgroundColor: theme.colors.white,
    borderRadius: theme.borderRadius.lg,
  },
  actionContainer: {
    marginTop: theme.spacing.lg,
    marginBottom: theme.spacing.md,
  },
});
