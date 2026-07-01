import { useEffect, useRef, useCallback } from 'react';
import { useDispatch } from 'react-redux';
import { useAuth } from './useAuth';
import socketService from '../services/socketService';
import { addMessage, setTyping, markConversationRead, updateConversationLastMessage } from '../store/chatSlice';
import { updateUserStatus } from '../store/usersSlice';

/**
 * useSocket — manages WebSocket lifecycle tied to authentication.
 * Connects on login, disconnects on logout.
 */
export const useSocket = () => {
  const { accessToken, user } = useAuth();
  const dispatch = useDispatch();
  const connectedRef = useRef(false);

  const handleMessage = useCallback((message) => {
    dispatch(addMessage(message));
    dispatch(updateConversationLastMessage({
      conversationId: message.conversationId,
      message,
    }));
  }, [dispatch]);

  const handleOnlineStatus = useCallback((notification) => {
    dispatch(updateUserStatus({
      userId: notification.userId,
      online: notification.online,
      lastSeen: notification.lastSeen,
    }));
  }, [dispatch]);

  useEffect(() => {
    if (!accessToken || !user || connectedRef.current) return;

    connectedRef.current = true;

    socketService.connect(
      accessToken,
      () => {
        // Subscribe to global topics on connect
        socketService.subscribeToOnlineStatus(handleOnlineStatus);

        // Subscribe to personal queue for notifications when not in conversation
        if (user?.username) {
          socketService.subscribeToUserQueue(user.username, handleMessage);
        }
      },
      () => {
        connectedRef.current = false;
      }
    );

    return () => {
      // Don't disconnect on re-render, only on logout (handled in useAuth)
    };
  }, [accessToken, user, handleMessage, handleOnlineStatus]);

  const subscribeToConversation = useCallback((conversationId) => {
    socketService.subscribeToConversation(conversationId, handleMessage);

    socketService.subscribeToTyping(conversationId, (notification) => {
      dispatch(setTyping({
        conversationId,
        userId: notification.senderId,
        name: notification.senderName,
        typing: notification.typing,
      }));

      // Auto-clear typing after 3 seconds
      setTimeout(() => {
        dispatch(setTyping({ conversationId, userId: notification.senderId, name: '', typing: false }));
      }, 3000);
    });

    socketService.subscribeToReadReceipts(conversationId, () => {
      dispatch(markConversationRead(conversationId));
    });
  }, [dispatch, handleMessage]);

  const unsubscribeFromConversation = useCallback((conversationId) => {
    socketService.unsubscribe(`/topic/conversation/${conversationId}`);
    socketService.unsubscribe(`/topic/conversation/${conversationId}/typing`);
    socketService.unsubscribe(`/topic/conversation/${conversationId}/read`);
  }, []);

  return {
    subscribeToConversation,
    unsubscribeFromConversation,
    sendMessage: socketService.sendMessage.bind(socketService),
    sendTyping: socketService.sendTyping.bind(socketService),
    isConnected: socketService.isConnected,
  };
};
