import React, {
  useMemo,
  useState,
  useCallback,
  useRef,
  useEffect,
} from 'react';
import {
  View,
  Text,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  TextInput,
} from 'react-native';
import { ScreenContainer, Input, Icon } from '@components';
import { ChatMessage } from '@screens/Chat/chat.message';
import { TypingIndicator } from '@components/TypingIndicator';
import { useTheme, useTranslation, useToast, useAppStore } from '@hooks';
import { useChatStore } from '@stores/chatStore';
import { aiFeaturesService } from '@services';
import { Paperclip, Send, Sparkles } from 'lucide-react-native';
import { createStyles } from './styles';

export interface ChatMessageData {
  id: string;
  message: string;
  isUser: boolean;
  timestamp: Date;
}

export default function ChatScreen() {
  const { t } = useTranslation();
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const { showError } = useToast();
  const user = useAppStore(state => state.user);
  const flatListRef = useRef<FlatList>(null);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [suggestedNextQuestion, setSuggestedNextQuestion] = useState<
    string | null
  >(null);

  // Get messages from store
  const storedMessages = useChatStore(state => state.messages);
  const addMessage = useChatStore(state => state.addMessage);
  const setMessages = useChatStore(state => state.setMessages);

  // Convert stored messages (with ISO string timestamps) to Date objects
  const messages: ChatMessageData[] = useMemo(
    () =>
      storedMessages.map(msg => ({
        ...msg,
        timestamp: new Date(msg.timestamp),
      })),
    [storedMessages],
  );

  // Load messages from store on mount, or initialize with welcome message
  useEffect(() => {
    // Check if we need to add welcome message (only if no messages exist)
    const hasWelcomeMessage = storedMessages.some(msg => msg.id === 'welcome');

    if (storedMessages.length === 0 && !hasWelcomeMessage) {
      // First time - add welcome message
      const welcomeMessage: ChatMessageData = {
        id: 'welcome',
        message:
          'Xin chào! Ta là thầy AI, chuyên gia về tử vi, phong thủy, vận mệnh và tâm linh. Con có điều gì muốn hỏi ta không?',
        isUser: false,
        timestamp: new Date(),
      };
      addMessage({
        ...welcomeMessage,
        timestamp: welcomeMessage.timestamp.toISOString(),
      });
    }
  }, [storedMessages, addMessage]);

  // Auto scroll to bottom when new message arrives
  useEffect(() => {
    if (messages.length > 0) {
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [messages]);

  const handleSendMessage = useCallback(async () => {
    if (!inputMessage.trim() || isLoading) {
      return;
    }

    const userMessage: ChatMessageData = {
      id: Date.now().toString(),
      message: inputMessage.trim(),
      isUser: true,
      timestamp: new Date(),
    };

    // Add user message immediately to store
    addMessage({
      ...userMessage,
      timestamp: userMessage.timestamp.toISOString(),
    });
    setInputMessage('');
    setSuggestedNextQuestion(null);
    setIsLoading(true);

    try {
      const response = await aiFeaturesService.chatWithFortuneTeller(
        userMessage.message,
      );

      const payload = response.data?.data ?? response.data;
      const responseText =
        payload?.response || 'Xin lỗi, ta không thể trả lời lúc này.';
      const suggestedNext = payload?.suggestedNext ?? null;

      const aiMessage: ChatMessageData = {
        id: `ai-${Date.now()}`,
        message: responseText,
        isUser: false,
        timestamp: new Date(),
      };

      // Add AI response to store
      addMessage({
        ...aiMessage,
        timestamp: aiMessage.timestamp.toISOString(),
      });

      if (suggestedNext && typeof suggestedNext === 'string') {
        setSuggestedNextQuestion(suggestedNext);
      }
    } catch (error: any) {
      showError(error.message || 'Có lỗi xảy ra khi gửi tin nhắn');

      // Add error message to store
      const errorMessage: ChatMessageData = {
        id: `error-${Date.now()}`,
        message: 'Xin lỗi, có lỗi xảy ra. Vui lòng thử lại sau.',
        isUser: false,
        timestamp: new Date(),
      };
      addMessage({
        ...errorMessage,
        timestamp: errorMessage.timestamp.toISOString(),
      });
    } finally {
      setIsLoading(false);
    }
  }, [inputMessage, isLoading, showError, addMessage]);

  const renderMessage = useCallback(
    ({ item }: { item: ChatMessageData }) => (
      <ChatMessage
        message={item.message}
        isUser={item.isUser}
        timestamp={item.timestamp}
      />
    ),
    [],
  );

  return (
    <ScreenContainer
      scrollable={false}
      hasBottomTab
      edges={['top']}
      contentStyle={styles.container}
      keyboardAware={true}
    >
      <FlatList
        ref={flatListRef}
        data={messages}
        renderItem={renderMessage}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.messagesContainer}
        scrollEnabled={true}
        showsVerticalScrollIndicator={false}
        ListFooterComponent={
          isLoading ? <TypingIndicator /> : <View style={styles.footerSpacer} />
        }
        onContentSizeChange={() => {
          flatListRef.current?.scrollToEnd({ animated: true });
        }}
      />

      {suggestedNextQuestion ? (
        <TouchableOpacity
          style={styles.suggestionChip}
          onPress={() => {
            setInputMessage(suggestedNextQuestion);
            setSuggestedNextQuestion(null);
          }}
          activeOpacity={0.8}
        >
          <Icon name={Sparkles} size={16} color={theme.colors.primary} />
          <Text style={styles.suggestionChipText} numberOfLines={2}>
            {suggestedNextQuestion}
          </Text>
        </TouchableOpacity>
      ) : null}

      <View style={[styles.inputContainer]}>
        <TouchableOpacity style={styles.attachButton} activeOpacity={0.7}>
          <Paperclip size={25} color={theme.colors.textSecondary} />
        </TouchableOpacity>

        <View style={styles.inputWrapper}>
          <TextInput
            placeholder="Type a message..."
            placeholderTextColor={theme.colors.primary}
            style={styles.inputText}
            multiline
            value={inputMessage}
            onChangeText={setInputMessage}
          />
        </View>

        <TouchableOpacity
          style={[
            styles.sendButton,
            inputMessage.trim() ? styles.sendButtonActive : {},
          ]}
          onPress={handleSendMessage}
          disabled={!inputMessage.trim() || isLoading}
          activeOpacity={0.8}
        >
          <Send
            size={25}
            color={
              inputMessage.trim()
                ? theme.colors.primary
                : theme.colors.textSecondary
            }
          />
        </TouchableOpacity>
      </View>
    </ScreenContainer>
  );
}
