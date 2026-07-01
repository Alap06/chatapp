import React, { useState, useRef, useCallback } from 'react';
import { Box, TextField, IconButton, InputAdornment, Tooltip } from '@mui/material';
import { Send, EmojiEmotions, AttachFile } from '@mui/icons-material';
import { useDispatch } from 'react-redux';
import { nanoid } from '@reduxjs/toolkit';
import { useAuth } from '../../hooks/useAuth';
import { useTyping } from '../../hooks/useTyping';
import socketService from '../../services/socketService';
import { addOptimisticMessage } from '../../store/chatSlice';

/**
 * MessageInput — handles message composition and sending.
 * Uses Optimistic UI: message appears instantly before server confirmation.
 */
const MessageInput = ({ conversationId }) => {
  const dispatch = useDispatch();
  const { user } = useAuth();
  const { startTyping, stopTyping } = useTyping(conversationId);

  const [content, setContent] = useState('');
  const inputRef = useRef(null);

  const handleSend = useCallback(() => {
    const trimmed = content.trim();
    if (!trimmed || !conversationId) return;

    // Optimistic UI — add message immediately
    const optimisticId = `opt-${nanoid()}`;
    const optimisticMsg = {
      optimisticId,
      conversationId,
      content: trimmed,
      sender: user,
      receiver: null,
      status: null,
      timestamp: new Date().toISOString(),
    };
    dispatch(addOptimisticMessage(optimisticMsg));

    // Send via WebSocket
    socketService.sendMessage({
      conversationId,
      content: trimmed,
    });

    setContent('');
    stopTyping();
    inputRef.current?.focus();
  }, [content, conversationId, user, dispatch, stopTyping]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleChange = (e) => {
    setContent(e.target.value);
    startTyping();
  };

  return (
    <Box
      sx={{
        px: 2,
        py: 1.5,
        display: 'flex',
        alignItems: 'flex-end',
        gap: 1,
        borderTop: '1px solid',
        borderColor: 'divider',
        background: 'var(--bg-secondary)',
        backdropFilter: 'blur(10px)',
      }}
    >
      <Tooltip title="Emoji">
        <IconButton size="small" sx={{ color: 'text.secondary', mb: 0.5 }}>
          <EmojiEmotions />
        </IconButton>
      </Tooltip>

      <TextField
        id="message-input"
        ref={inputRef}
        multiline
        maxRows={4}
        fullWidth
        placeholder="Écrire un message... (Entrée pour envoyer)"
        value={content}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        variant="outlined"
        size="small"
        InputProps={{
          sx: {
            borderRadius: 3,
            fontSize: '0.9rem',
            py: 0.75,
          },
        }}
      />

      <IconButton
        id="send-message-btn"
        onClick={handleSend}
        disabled={!content.trim()}
        sx={{
          mb: 0.5,
          bgcolor: content.trim() ? 'primary.main' : 'action.disabledBackground',
          color: content.trim() ? 'white' : 'action.disabled',
          width: 42, height: 42,
          transition: 'all 0.2s',
          '&:hover': {
            bgcolor: 'primary.dark',
            transform: 'scale(1.05)',
          },
          '&:disabled': {
            bgcolor: 'action.disabledBackground',
          },
        }}
      >
        <Send sx={{ fontSize: 20 }} />
      </IconButton>
    </Box>
  );
};

export default MessageInput;
