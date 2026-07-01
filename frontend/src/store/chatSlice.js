import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  conversations: [],
  activeConversation: null,
  messages: {},            // { [conversationId]: Message[] }
  optimisticMessages: {},  // For optimistic UI
  typingUsers: {},         // { [conversationId]: { userId, name, timeout } }
  isLoadingMessages: false,
  isLoadingConversations: false,
  hasMoreMessages: {},     // { [conversationId]: boolean }
  currentPage: {},         // { [conversationId]: number }
};

const chatSlice = createSlice({
  name: 'chat',
  initialState,
  reducers: {
    setConversations: (state, action) => {
      state.conversations = action.payload;
    },
    addConversation: (state, action) => {
      const exists = state.conversations.find((c) => c.id === action.payload.id);
      if (!exists) {
        state.conversations.unshift(action.payload);
      }
    },
    updateConversationLastMessage: (state, action) => {
      const { conversationId, message } = action.payload;
      const conv = state.conversations.find((c) => c.id === conversationId);
      if (conv) {
        conv.lastMessage = message;
        conv.updatedAt = message.timestamp;
        // Move to top
        state.conversations = [
          conv,
          ...state.conversations.filter((c) => c.id !== conversationId),
        ];
      }
    },
    setActiveConversation: (state, action) => {
      state.activeConversation = action.payload;
    },
    setMessages: (state, action) => {
      const { conversationId, messages } = action.payload;
      state.messages[conversationId] = messages;
    },
    appendOlderMessages: (state, action) => {
      const { conversationId, messages } = action.payload;
      const existing = state.messages[conversationId] || [];
      state.messages[conversationId] = [...messages, ...existing];
    },
    addMessage: (state, action) => {
      const msg = action.payload;
      const conversationId = msg.conversationId;
      if (!state.messages[conversationId]) {
        state.messages[conversationId] = [];
      }
      // Avoid duplicates (optimistic UI reconciliation)
      const exists = state.messages[conversationId].find(
        (m) => m.id === msg.id || (m.optimisticId && m.optimisticId === msg.optimisticId)
      );
      if (!exists) {
        state.messages[conversationId].push(msg);
      } else {
        // Replace optimistic message with real one
        const idx = state.messages[conversationId].findIndex(
          (m) => m.optimisticId && m.optimisticId === msg.optimisticId
        );
        if (idx !== -1) {
          state.messages[conversationId][idx] = msg;
        }
      }
    },
    addOptimisticMessage: (state, action) => {
      const msg = action.payload;
      const conversationId = msg.conversationId;
      if (!state.messages[conversationId]) {
        state.messages[conversationId] = [];
      }
      state.messages[conversationId].push(msg);
    },
    updateMessageStatus: (state, action) => {
      const { conversationId, messageId, status } = action.payload;
      const messages = state.messages[conversationId] || [];
      const msg = messages.find((m) => m.id === messageId);
      if (msg) msg.status = status;
    },
    markConversationRead: (state, action) => {
      const conversationId = action.payload;
      const messages = state.messages[conversationId] || [];
      messages.forEach((m) => {
        if (m.status !== 'READ') m.status = 'READ';
      });
      const conv = state.conversations.find((c) => c.id === conversationId);
      if (conv) conv.unreadCount = 0;
    },
    setTyping: (state, action) => {
      const { conversationId, userId, name, typing } = action.payload;
      if (typing) {
        state.typingUsers[conversationId] = { userId, name };
      } else {
        delete state.typingUsers[conversationId];
      }
    },
    setLoadingMessages: (state, action) => {
      state.isLoadingMessages = action.payload;
    },
    setLoadingConversations: (state, action) => {
      state.isLoadingConversations = action.payload;
    },
    setHasMore: (state, action) => {
      const { conversationId, hasMore } = action.payload;
      state.hasMoreMessages[conversationId] = hasMore;
    },
    incrementPage: (state, action) => {
      const { conversationId } = action.payload;
      state.currentPage[conversationId] = (state.currentPage[conversationId] || 0) + 1;
    },
    resetChat: () => initialState,
  },
});

export const {
  setConversations,
  addConversation,
  updateConversationLastMessage,
  setActiveConversation,
  setMessages,
  appendOlderMessages,
  addMessage,
  addOptimisticMessage,
  updateMessageStatus,
  markConversationRead,
  setTyping,
  setLoadingMessages,
  setLoadingConversations,
  setHasMore,
  incrementPage,
  resetChat,
} = chatSlice.actions;

// Selectors
export const selectConversations = (state) => state.chat.conversations;
export const selectActiveConversation = (state) => state.chat.activeConversation;
export const selectMessages = (conversationId) => (state) =>
  state.chat.messages[conversationId] || [];
export const selectTypingUser = (conversationId) => (state) =>
  state.chat.typingUsers[conversationId] || null;

export default chatSlice.reducer;
