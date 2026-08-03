import { create } from 'zustand';
import { Message } from '../types';

interface ChatState {
  messages: Message[];
  isTyping: boolean;
  partnerIsTyping: boolean;
  hasMore: boolean;
  nextCursor: string | null;
  isLoading: boolean;

  setMessages: (messages: Message[]) => void;
  prependMessages: (messages: Message[]) => void;
  addMessage: (message: Message) => void;
  updateMessage: (id: string, updates: Partial<Message>) => void;
  removeMessage: (id: string) => void;
  setPartnerTyping: (val: boolean) => void;
  setHasMore: (val: boolean) => void;
  setNextCursor: (cursor: string | null) => void;
  setLoading: (val: boolean) => void;
  clear: () => void;
}

export const useChatStore = create<ChatState>((set) => ({
  messages: [],
  isTyping: false,
  partnerIsTyping: false,
  hasMore: true,
  nextCursor: null,
  isLoading: false,

  setMessages: (messages) => set({ messages }),
  prependMessages: (messages) =>
    set((state) => ({ messages: [...messages, ...state.messages] })),
  addMessage: (message) =>
    set((state) => {
      const exists = state.messages.some((m) => m.id === message.id);
      if (exists) return state;
      return { messages: [...state.messages, message] };
    }),
  updateMessage: (id, updates) =>
    set((state) => ({
      messages: state.messages.map((m) => (m.id === id ? { ...m, ...updates } : m)),
    })),
  removeMessage: (id) =>
    set((state) => ({
      messages: state.messages.map((m) =>
        m.id === id ? { ...m, isDeleted: true, content: undefined } : m
      ),
    })),
  setPartnerTyping: (partnerIsTyping) => set({ partnerIsTyping }),
  setHasMore: (hasMore) => set({ hasMore }),
  setNextCursor: (nextCursor) => set({ nextCursor }),
  setLoading: (isLoading) => set({ isLoading }),
  clear: () =>
    set({ messages: [], hasMore: true, nextCursor: null, partnerIsTyping: false }),
}));
