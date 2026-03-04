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
  listContent: {
    paddingBottom: theme.spacing.md,
  },
  orderCard: {
    marginBottom: theme.spacing.md,
    padding: theme.spacing.md,
  },
  orderHeader: {
    flexDirection: 'row' as const,
    justifyContent: 'space-between' as const,
    alignItems: 'center' as const,
    marginBottom: theme.spacing.sm,
  },
  orderTier: {
    ...theme.typography.h4,
    color: theme.colors.textPrimary,
    fontWeight: theme.fontWeight.semibold,
  },
  statusBadge: {
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.md,
  },
  statusText: {
    ...theme.typography.caption,
    fontWeight: theme.fontWeight.medium,
  },
  orderInfo: {
    marginBottom: theme.spacing.xs,
  },
  orderAmount: {
    ...theme.typography.h5,
    color: theme.colors.primary,
    fontWeight: theme.fontWeight.bold,
    marginBottom: theme.spacing.xs,
  },
  orderDate: {
    ...theme.typography.caption,
    color: theme.colors.textSecondary,
  },
  noteContainer: {
    marginTop: theme.spacing.sm,
    padding: theme.spacing.sm,
    backgroundColor: theme.colors.backgroundSecondary,
    borderRadius: theme.borderRadius.md,
  },
  noteLabel: {
    ...theme.typography.caption,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.xs,
  },
  noteText: {
    ...theme.typography.bodyMedium,
    color: theme.colors.textPrimary,
  },
  processedDate: {
    ...theme.typography.caption,
    color: theme.colors.textTertiary,
    marginTop: theme.spacing.xs,
  },
  emptyContainer: {
    // flex: 1,
    justifyContent: 'center' as const,
    alignItems: 'center' as const,
    padding: theme.spacing.xl,
  },
  emptyText: {
    ...theme.typography.bodyLarge,
    color: theme.colors.primary + '80',
    textAlign: 'center' as const,
  },
});
