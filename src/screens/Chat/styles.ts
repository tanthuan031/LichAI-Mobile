import { useTheme } from '@hooks';
import { StyleSheet } from 'react-native';

export const createStyles = (theme: ReturnType<typeof useTheme>) =>
  StyleSheet.create({
    container: {
      flex: 1,
    },
    header: {
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.lg,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.white + '08',
      backgroundColor: theme.colors.background,
    },
    headerContent: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing.md,
    },
    avatarContainer: {
      width: 48,
      height: 48,
      borderRadius: 24,
      backgroundColor: theme.colors.primary + '20',
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: 2,
      borderColor: theme.colors.primary + '40',
    },
    headerText: {
      flex: 1,
    },
    headerTitle: {
      ...theme.typography.h4,
      color: theme.colors.textPrimary,
      fontWeight: theme.fontWeight.bold,
      fontSize: 18,
    },
    headerSubtitle: {
      ...theme.typography.caption,
      color: theme.colors.textSecondary,
      fontSize: 12,
      marginTop: 4,
    },
    messagesContainer: {
      paddingVertical: theme.spacing.lg,
    },
    footerSpacer: {
      height: theme.spacing.lg,
    },
    // Input Area - Glass Morphism Style
    inputContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      // paddingHorizontal: theme.spacing.xs,
      paddingTop: theme.spacing.sm,
      borderTopWidth: 1.5,
      borderTopColor: theme.colors.primary + '20',
    },
    attachButton: {
      width: 48,
      height: 48,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: theme.spacing.sm,
      backgroundColor: theme.colors.white + '15',
      borderRadius: theme.borderRadius.full,
      borderWidth: 1.5,
      borderColor: theme.colors.white + '25',
      shadowColor: theme.colors.primary,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 2,
    },
    inputWrapper: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'flex-end',
      backgroundColor: theme.colors.glassSurface,
      borderRadius: theme.borderRadius['3xl'],
      paddingHorizontal: theme.spacing.lg,
      paddingVertical: theme.spacing.md,
      minHeight: 48,
      maxHeight: 60,
      marginRight: theme.spacing.sm,
      borderWidth: 1.5,
      borderColor: theme.colors.primary + '20',
    },
    inputText: {
      flex: 1,
      color: theme.colors.primary,
      // paddingVertical: theme.spacing.xs,
      maxHeight: 90,
      // fontSize: 15,
      // lineHeight: 22,
    },
    sendButton: {
      width: 48,
      height: 48,
      backgroundColor: theme.colors.white + '15',
      borderRadius: theme.borderRadius.full,
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: 1.5,
      borderColor: theme.colors.primary,
    },
    sendButtonActive: {
      backgroundColor: theme.colors.primary + '25',
      borderColor: theme.colors.primary,
      borderWidth: 2,
    },
    // Suggested next question - above input
    suggestionRow: {
      marginBottom: theme.spacing.xxl,
      paddingHorizontal: theme.spacing.md,
      paddingTop: theme.spacing.sm,
      paddingBottom: theme.spacing.xs,
      backgroundColor: 'rgba(255, 255, 255, 0.06)',
      borderTopWidth: 1,
      borderTopColor: 'rgba(255, 255, 255, 0.1)',
    },
    suggestionLabel: {
      ...theme.typography.caption,
      color: theme.colors.textSecondary,
      fontSize: 11,
      marginBottom: theme.spacing.xs,
    },
    suggestionChip: {
      marginHorizontal: theme.spacing.lg,
      marginBottom: theme.spacing.md,
      paddingHorizontal: theme.spacing.lg,
      paddingVertical: theme.spacing.md,
      borderRadius: theme.borderRadius.xl,
      backgroundColor: theme.colors.primary + '20',
      borderWidth: 1.5,
      borderColor: theme.colors.primary + '50',
      shadowColor: theme.colors.primary,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 12,
      elevation: 8,
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing.sm,
    },
    suggestionChipText: {
      ...theme.typography.bodyMedium,
      color: theme.colors.white,
      fontSize: 14,
      lineHeight: 20,
      flex: 1,
      fontWeight: theme.fontWeight.medium,
    },
  });

export const createChatMessageStyles = (
  theme: ReturnType<typeof useTheme>,
  isUser: boolean,
) => {
  const bubbleColor = isUser
    ? `linear-gradient(135deg, ${theme.colors.primary}, ${theme.colors.primary}DD)`
    : theme.colors.white + '10';
  const textColor = isUser
    ? theme.colors.textPrimary
    : theme.colors.textPrimary;

  return StyleSheet.create({
    container: {
      marginVertical: theme.spacing.sm,
      // paddingHorizontal: theme.spacing.md,
      alignItems: isUser ? 'flex-end' : 'flex-start',
    },
    messageBubble: {
      maxWidth: '95%',
      paddingHorizontal: theme.spacing.md,
      borderRadius: theme.borderRadius.xl,
      backgroundColor: isUser
        ? theme.colors.primary
        : theme.colors.glassSurface,
      borderWidth: isUser ? 0 : 1.5,
      borderColor: theme.colors.white + '20',
      shadowColor: isUser ? theme.colors.primary : '#000',
      shadowOffset: { width: 0, height: 3 },
      shadowOpacity: isUser ? 0.3 : 0.15,
      shadowRadius: 8,
      elevation: isUser ? 4 : 2,
    },
    messageText: {
      ...theme.typography.bodyMedium,
      color: textColor,
      fontSize: 15,
      lineHeight: 22,
    },
    messageLine: {
      ...theme.typography.bodyMedium,
      color: textColor,
      fontSize: 15,
      lineHeight: 22,
    },
    boldText: {
      ...theme.typography.bodyMedium,
      fontWeight: theme.fontWeight.bold,
      color: textColor,
      fontSize: 15,
      lineHeight: 22,
    },
    listItem: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      marginVertical: theme.spacing.xs / 2,
    },
    listBullet: {
      ...theme.typography.bodyMedium,
      color: textColor,
      fontSize: 15,
      marginRight: theme.spacing.sm,
      fontWeight: theme.fontWeight.bold,
    },
    listTextContainer: {
      flex: 1,
    },
    listText: {
      ...theme.typography.bodyMedium,
      color: textColor,
      fontSize: 15,
      lineHeight: 22,
    },
    listBoldText: {
      ...theme.typography.bodyMedium,
      fontWeight: theme.fontWeight.bold,
      color: textColor,
      fontSize: 15,
      lineHeight: 22,
    },
    lineBreak: {
      height: theme.spacing.xs,
    },
    timestamp: {
      ...theme.typography.caption,
      color: textColor + '80',
      fontSize: 11,
      alignSelf: 'flex-end',
    },
    // Markdown specific styles
    paragraph: {
      ...theme.typography.bodyMedium,
      color: textColor,
      fontSize: 15,
      lineHeight: 22,
      marginVertical: theme.spacing.xs / 2,
    },
    italicText: {
      ...theme.typography.bodyMedium,
      fontStyle: 'italic',
      color: textColor,
      fontSize: 15,
      lineHeight: 22,
    },
    bulletList: {
      marginVertical: theme.spacing.xs,
    },
    orderedList: {
      marginVertical: theme.spacing.xs,
    },
    codeInline: {
      ...theme.typography.bodyMedium,
      fontFamily: 'monospace',
      backgroundColor: textColor + '15',
      color: textColor,
      fontSize: 14,
      paddingHorizontal: theme.spacing.xs,
      paddingVertical: 2,
      borderRadius: theme.borderRadius.sm,
    },
    codeBlock: {
      ...theme.typography.bodyMedium,
      fontFamily: 'monospace',
      backgroundColor: textColor + '10',
      color: textColor,
      fontSize: 14,
      padding: theme.spacing.sm,
      borderRadius: theme.borderRadius.md,
      marginVertical: theme.spacing.xs,
    },
    blockquote: {
      borderLeftWidth: 3,
      borderLeftColor: textColor + '40',
      paddingLeft: theme.spacing.md,
      marginVertical: theme.spacing.xs,
      fontStyle: 'italic',
    },
    link: {
      ...theme.typography.bodyMedium,
      color: isUser ? theme.colors.white : theme.colors.primary,
      textDecorationLine: 'underline',
      fontSize: 15,
    },
    hr: {
      backgroundColor: textColor + '30',
      height: 1,
      marginVertical: theme.spacing.md,
    },
  });
};
