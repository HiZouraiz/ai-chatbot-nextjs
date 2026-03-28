import { create } from "zustand";
import type { Message } from "@/components/ChatMessage";

export interface Conversation {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
}

interface ChatState {
  conversations: Conversation[];
  activeConversationId: string | null;
  messages: Message[];
  selectedModel: string;
  isGenerating: boolean;

  // Conversation actions
  createConversation: (title: string) => string;
  deleteConversation: (id: string) => void;
  renameConversation: (id: string, title: string) => void;
  setActiveConversation: (id: string) => void;

  // Message actions
  addMessage: (message: Message) => void;
  setMessages: (messages: Message[]) => void;

  // Model actions
  setModel: (model: string) => void;

  // Generation state
  setIsGenerating: (generating: boolean) => void;
}

export const useChatStore = create<ChatState>((set, get) => ({
  conversations: [],
  activeConversationId: null,
  messages: [],
  selectedModel: "gpt-4o",
  isGenerating: false,

  createConversation: (title: string) => {
    const id = crypto.randomUUID();
    const now = Date.now();

    const conversation: Conversation = {
      id,
      title,
      createdAt: now,
      updatedAt: now,
    };

    set((state) => ({
      conversations: [conversation, ...state.conversations],
      activeConversationId: id,
      messages: [],
    }));

    return id;
  },

  deleteConversation: (id: string) => {
    set((state) => {
      const filtered = state.conversations.filter((c) => c.id !== id);
      const isActive = state.activeConversationId === id;

      return {
        conversations: filtered,
        activeConversationId: isActive
          ? filtered[0]?.id || null
          : state.activeConversationId,
        messages: isActive ? [] : state.messages,
      };
    });
  },

  renameConversation: (id: string, title: string) => {
    set((state) => ({
      conversations: state.conversations.map((c) =>
        c.id === id ? { ...c, title, updatedAt: Date.now() } : c
      ),
    }));
  },

  setActiveConversation: (id: string) => {
    const state = get();
    if (state.activeConversationId === id) return;

    set({
      activeConversationId: id,
      messages: [],
    });
  },

  addMessage: (message: Message) => {
    set((state) => ({
      messages: [...state.messages, message],
    }));
  },

  setMessages: (messages: Message[]) => {
    set({ messages });
  },

  setModel: (model: string) => {
    set({ selectedModel: model });
  },

  setIsGenerating: (generating: boolean) => {
    set({ isGenerating: generating });
  },
}));
