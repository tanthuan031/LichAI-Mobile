import { useTheme } from '@hooks';

export const createStyles = (theme: ReturnType<typeof useTheme>) => ({
  container: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    padding: theme.spacing.lg,
    justifyContent: 'center' as const,
  },
  header: {
    alignItems: 'center' as const,
    marginBottom: theme.spacing.xxl,
  },
  logoTextContainer: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    marginBottom: theme.spacing.md,
  },
  logoTextPrimary: {
    ...theme.typography.h1,
    fontSize: theme.fontSize['5xl'],
    color: theme.colors.primary,
    fontWeight: theme.fontWeight.extrabold,
  },
  logoTextSecondary: {
    ...theme.typography.h1,
    fontSize: theme.fontSize['5xl'],
    color: theme.colors.primaryDark,
    fontWeight: theme.fontWeight.extrabold,
  },
  title: {
    ...theme.typography.h2,
    color: theme.colors.textPrimary,
    marginBottom: theme.spacing.xs,
    textAlign: 'center' as const,
  },
  subtitle: {
    ...theme.typography.body,
    color: theme.colors.textSecondary,
    textAlign: 'center' as const,
  },
  card: {
    ...theme.shadows.lg,
    marginBottom: theme.spacing.xl,
  },
  form: {
    width: '100%' as const,
  },
  forgotPassword: {
    alignSelf: 'flex-end' as const,
    marginBottom: theme.spacing.lg,
  },
  forgotPasswordText: {
    ...theme.typography.bodySmall,
    color: theme.colors.primary,
    fontWeight: theme.fontWeight.medium,
  },
  button: {
    marginTop: theme.spacing.sm,
  },
  footer: {
    flexDirection: 'row' as const,
    justifyContent: 'center' as const,
    alignItems: 'center' as const,
    marginTop: theme.spacing.md,
  },
  footerText: {
    ...theme.typography.body,
    color: theme.colors.textSecondary,
  },
  footerLink: {
    ...theme.typography.body,
    color: theme.colors.primary,
    fontWeight: theme.fontWeight.bold,
    marginLeft: theme.spacing.xs,
  },
});
