import { useTheme } from '@hooks';
import { StyleSheet } from 'react-native';

export const createStyles = (theme: ReturnType<typeof useTheme>) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    // Header Bar
    headerBar: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: theme.spacing.lg,
      paddingVertical: theme.spacing.lg,
      borderBottomWidth: 1.5,
      borderBottomColor: theme.colors.white + '15',
      backgroundColor: theme.colors.background,
    },
    headerTitle: {
      ...theme.typography.h3,
      color: theme.colors.textPrimary,
      fontWeight: theme.fontWeight.bold,
      fontSize: 18,
    },
    backButton: {
      width: 44,
      height: 44,
      justifyContent: 'center',
      alignItems: 'center',
    },
    // Content Area
    content: {
      paddingHorizontal: theme.spacing.lg,
      paddingVertical: theme.spacing.xl,
      paddingBottom: 150,
    },
    // Avatar Section
    avatarSection: {
      alignItems: 'center',
      marginBottom: theme.spacing.xxl,
    },
    avatar: {
      width: 100,
      height: 100,
      borderRadius: 50,
      backgroundColor: theme.colors.primary + '25',
      justifyContent: 'center' as const,
      alignItems: 'center' as const,
      marginBottom: theme.spacing.lg,
      borderWidth: 3,
      borderColor: theme.colors.primary + '40',
      shadowColor: theme.colors.primary,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.2,
      shadowRadius: 12,
      elevation: 6,
    },
    avatarText: {
      ...theme.typography.h1,
      color: theme.colors.primary,
      fontSize: 42,
      fontWeight: theme.fontWeight.bold,
    },
    name: {
      ...theme.typography.h3,
      color: theme.colors.textPrimary,
      fontWeight: theme.fontWeight.bold,
      fontSize: 20,
    },
    // Form Section
    formSection: {
      backgroundColor: theme.colors.white + '08',
      borderRadius: theme.borderRadius.xl,
      borderWidth: 1.5,
      borderColor: theme.colors.white + '15',
      padding: theme.spacing.lg,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 8,
      elevation: 3,
    },
    // Field Container
    fieldContainer: {
      marginBottom: theme.spacing.lg,
    },
    fieldLabel: {
      ...theme.typography.bodyMedium,
      color: theme.colors.textSecondary,
      fontWeight: theme.fontWeight.semibold,
      fontSize: 13,
      marginBottom: theme.spacing.sm,
      letterSpacing: 0.5,
    },
    input: {
      backgroundColor: theme.colors.white + '12',
      borderWidth: 1.5,
      borderColor: theme.colors.white + '25',
      borderRadius: theme.borderRadius.lg,
      paddingHorizontal: theme.spacing.lg,
      paddingVertical: theme.spacing.md,
      color: theme.colors.textPrimary,
      fontSize: 15,
      lineHeight: 22,
      fontWeight: theme.fontWeight.medium,
      shadowColor: theme.colors.primary,
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.05,
      shadowRadius: 4,
      elevation: 2,
    },
    // Action Buttons
    actionButtons: {
      paddingHorizontal: theme.spacing.lg,
      paddingVertical: theme.spacing.lg,

      borderTopWidth: 1.5,
      borderTopColor: theme.colors.white + '15',
      gap: theme.spacing.md,
    },
    saveButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: theme.spacing.sm,
      backgroundColor: theme.colors.primary,
      borderRadius: theme.borderRadius.lg,
      paddingVertical: theme.spacing.md,
      shadowColor: theme.colors.primary,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 12,
      elevation: 6,
    },
    saveButtonDisabled: {
      opacity: 0.6,
    },
    saveButtonText: {
      ...theme.typography.bodyMedium,
      color: theme.colors.white,
      fontWeight: theme.fontWeight.bold,
      fontSize: 16,
    },
    logoutButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: theme.spacing.sm,
      backgroundColor: theme.colors.error,
      borderWidth: 1.5,
      borderColor: theme.colors.error,
      borderRadius: theme.borderRadius.lg,
      paddingVertical: theme.spacing.md,
      shadowColor: theme.colors.error,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.15,
      shadowRadius: 8,
      elevation: 4,
    },
    logoutButtonText: {
      ...theme.typography.bodyMedium,

      fontWeight: theme.fontWeight.bold,
      fontSize: 16,
    },
  });
