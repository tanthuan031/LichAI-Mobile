import React, { useMemo } from 'react';
import { View, Text } from 'react-native';
// @ts-ignore - Module will be installed: npm install react-native-markdown-display
import Markdown from 'react-native-markdown-display';
import { useTheme } from '@hooks';
import { createChatMessageStyles } from './styles';

export interface ChatMessageProps {
  message: string;
  isUser: boolean;
  timestamp?: Date;
}

/**
 * ChatMessage Component
 * Renders a chat message with formatting support (bold, lists, etc.)
 */
export const ChatMessage: React.FC<ChatMessageProps> = ({
  message,
  isUser,
  timestamp,
}) => {
  const theme = useTheme();
  const styles = useMemo(
    () => createChatMessageStyles(theme, isUser),
    [theme, isUser],
  );

  // Markdown styles configuration
  const markdownStyles = useMemo(
    () => ({
      body: styles.messageText,
      strong: styles.boldText,
      em: styles.italicText,
      paragraph: styles.paragraph,
      list_item: styles.listItem,
      bullet_list: styles.bulletList,
      ordered_list: styles.orderedList,
      bullet_list_icon: styles.listBullet,
      ordered_list_icon: styles.listBullet,
      code_inline: styles.codeInline,
      code_block: styles.codeBlock,
      fence: styles.codeBlock,
      blockquote: styles.blockquote,
      link: styles.link,
      hr: styles.hr,
    }),
    [styles],
  );

  return (
    <View style={styles.container}>
      <View style={styles.messageBubble}>
        <Markdown style={markdownStyles}>{message}</Markdown>
        {timestamp && (
          <Text style={styles.timestamp}>
            {timestamp.toLocaleTimeString('vi-VN', {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </Text>
        )}
      </View>
    </View>
  );
};

export default ChatMessage;
