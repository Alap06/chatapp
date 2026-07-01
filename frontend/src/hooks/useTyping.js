import { useCallback, useRef } from 'react';
import { useSocket } from './useSocket';

const TYPING_DEBOUNCE_MS = 1500;

/**
 * useTyping — manages typing indicator with debouncing.
 * Sends a "typing: false" event after debounce period of inactivity.
 */
export const useTyping = (conversationId) => {
  const { sendTyping } = useSocket();
  const typingRef = useRef(false);
  const timeoutRef = useRef(null);

  const startTyping = useCallback(() => {
    if (!conversationId) return;

    if (!typingRef.current) {
      typingRef.current = true;
      sendTyping(conversationId, true);
    }

    // Reset debounce timer
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    timeoutRef.current = setTimeout(() => {
      typingRef.current = false;
      sendTyping(conversationId, false);
    }, TYPING_DEBOUNCE_MS);
  }, [conversationId, sendTyping]);

  const stopTyping = useCallback(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    if (typingRef.current) {
      typingRef.current = false;
      sendTyping(conversationId, false);
    }
  }, [conversationId, sendTyping]);

  return { startTyping, stopTyping };
};
