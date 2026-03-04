import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface ChatMessageData {
  id: string;
  message: string;
  isUser: boolean;
  timestamp: string; // ISO string for serialization
}

interface ChatState {
  messages: ChatMessageData[];

  /**
   * Add a new message to chat
   */
  addMessage: (message: ChatMessageData) => void;

  /**
   * Add multiple messages at once
   */
  setMessages: (messages: ChatMessageData[]) => void;

  /**
   * Clear all messages
   */
  clearMessages: () => void;

  /**
   * Remove a specific message by id
   */
  removeMessage: (id: string) => void;
}

export const useChatStore = create<ChatState>()(
  persist(
    set => ({
      messages: [],

      addMessage: (message: ChatMessageData) => {
        set(state => ({
          messages: [...state.messages, message],
        }));
      },

      setMessages: (messages: ChatMessageData[]) => {
        set({ messages });
      },

      clearMessages: () => {
        set({ messages: [] });
      },

      removeMessage: (id: string) => {
        set(state => ({
          messages: state.messages.filter(msg => msg.id !== id),
        }));
      },
    }),
    {
      name: 'chat-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: state => ({
        messages: state.messages,
      }),
    },
  ),
);
