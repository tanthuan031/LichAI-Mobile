import { useTheme } from '@hooks';

export const createStyles = (theme: ReturnType<typeof useTheme>) => ({
  container: {
    padding: theme.spacing.md,
    gap: theme.spacing.xl,
  },
  header: {
    alignItems: 'center' as const,
    marginTop: theme.spacing.xl,
  },
  title: {
    ...theme.typography.h1,
    color: theme.colors.white,
    textAlign: 'center' as const,
  },
  subtitle: {
    ...theme.typography.bodyLarge,
    color: theme.colors.textSecondary,
    textAlign: 'center' as const,
    marginTop: theme.spacing.xs,
  },
  moduleGrid: {
    flexDirection: 'row' as const,
    flexWrap: 'wrap' as const,
    gap: theme.spacing.md,
  },
  moduleCard: {
    flex: 1,
    minWidth: '45%' as any,
    alignItems: 'center' as const,
    paddingVertical: theme.spacing.xl,
  },
  moduleIconBox: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: theme.colors.primary + '20',
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    marginBottom: theme.spacing.md,
  },
  moduleTitle: {
    ...theme.typography.h3,
    color: theme.colors.white,
    marginBottom: theme.spacing.xs,
  },
  moduleDesc: {
    ...theme.typography.bodySmall,
    color: theme.colors.textSecondary,
    textAlign: 'center' as const,
  },
  historySection: {
    marginTop: theme.spacing.lg,
  },
  historyTitle: {
    ...theme.typography.h3,
    color: theme.colors.white,
    marginBottom: theme.spacing.md,
  },
  readingItem: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    marginBottom: theme.spacing.md,
    gap: theme.spacing.md,
  },
  readingInfo: {
    flex: 1,
  },
  readingType: {
    ...theme.typography.bodyMedium,
    color: theme.colors.white,
    fontWeight: theme.fontWeight.bold,
  },
  readingDate: {
    ...theme.typography.bodySmall,
    color: theme.colors.textSecondary,
  },
});
