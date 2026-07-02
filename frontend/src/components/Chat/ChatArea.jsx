import React, { useEffect, useRef, useState, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Box, Typography, IconButton, Avatar, Badge, Tooltip } from '@mui/material';
import { ArrowBack, MoreVert, Phone, Videocam } from '@mui/icons-material';
import {
  selectActiveConversation,
  selectMessages,
  selectTypingUser,
  setMessages,
  setLoadingMessages,
  appendOlderMessages,
  markConversationRead,
  setHasMore,
  incrementPage,
} from '../../store/chatSlice';
import messageService from '../../services/messageService';
import MessageList from './MessageList';
import MessageInput from './MessageInput';
import TypingIndicator from './TypingIndicator';
import dayjs from 'dayjs';
import toast from 'react-hot-toast';

const getAvatarColor = (username) => {
  const colors = ['#6C63FF', '#FF6B9D', '#4CAF8C', '#FFB347', '#54C5EB', '#FF5B5B'];
  let hash = 0;
  for (let c of (username || '')) hash = (hash + c.charCodeAt(0)) % colors.length;
  return colors[hash];
};

/**
 * ChatArea — main chat view with header, message list, and input.
 */
const ChatArea = ({ onBack }) => {
  const dispatch = useDispatch();
  const activeConversation = useSelector(selectActiveConversation);
  const messages = useSelector(selectMessages(activeConversation?.id));
  const typingUser = useSelector(selectTypingUser(activeConversation?.id));
  const isLoadingMessages = useSelector((s) => s.chat.isLoadingMessages);
  const hasMore = useSelector((s) => s.chat.hasMoreMessages[activeConversation?.id] ?? true);
  const currentPage = useSelector((s) => s.chat.currentPage[activeConversation?.id] ?? 0);

  const otherUser = activeConversation?.otherUser;

  const loadedConversations = useRef(new Set());

  // Load messages when active conversation changes
  useEffect(() => {
    if (!activeConversation) return;
    const convId = activeConversation.id;

    // If already loaded (cached), just mark as read — don't reload
    if (loadedConversations.current.has(convId)) {
      messageService.markAsRead(convId).catch(() => {});
      dispatch(markConversationRead(convId));
      return;
    }

    const loadMessages = async () => {
      dispatch(setLoadingMessages(true));
      try {
        const data = await messageService.getHistory(convId, 0, 50);
        dispatch(setMessages({ conversationId: convId, messages: data }));
        dispatch(setHasMore({ conversationId: convId, hasMore: data.length === 50 }));
        loadedConversations.current.add(convId);

        // Mark as read
        await messageService.markAsRead(convId);
        dispatch(markConversationRead(convId));
      } catch (err) {
        toast.error("Erreur lors du chargement des messages");
      } finally {
        dispatch(setLoadingMessages(false));
      }
    };

    loadMessages();
  }, [activeConversation?.id, dispatch]);

  const loadMoreMessages = useCallback(async () => {
    if (!activeConversation || !hasMore || isLoadingMessages) return;
    const nextPage = currentPage + 1;
    try {
      const data = await messageService.getHistory(activeConversation.id, nextPage, 50);
      dispatch(appendOlderMessages({ conversationId: activeConversation.id, messages: data }));
      dispatch(setHasMore({ conversationId: activeConversation.id, hasMore: data.length === 50 }));
      dispatch(incrementPage({ conversationId: activeConversation.id }));
    } catch (err) {
      toast.error("Erreur lors du chargement des anciens messages");
    }
  }, [activeConversation, hasMore, isLoadingMessages, currentPage, dispatch]);

  // Empty state when no conversation selected
  if (!activeConversation) {
    return (
      <Box
        sx={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 3,
          background: 'var(--bg-primary)',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Background decoration */}
        <Box sx={{
          position: 'absolute', top: '20%', right: '10%',
          width: 300, height: 300,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(108,99,255,0.1) 0%, transparent 70%)',
        }} />
        <Box sx={{
          position: 'absolute', bottom: '20%', left: '10%',
          width: 200, height: 200,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(255,107,157,0.08) 0%, transparent 70%)',
        }} />

        <Box sx={{
          width: 120, height: 120,
          borderRadius: '40px',
          background: 'linear-gradient(135deg, rgba(108,99,255,0.15), rgba(255,107,157,0.1))',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '3rem',
          border: '2px dashed rgba(108,99,255,0.2)',
        }}>
          💬
        </Box>
        <Box textAlign="center">
          <Typography variant="h5" fontWeight={700} gutterBottom>
            Sélectionnez une conversation
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Choisissez un contact dans la liste ou démarrez une nouvelle conversation
          </Typography>
        </Box>
      </Box>
    );
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
      {/* Chat Header */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          px: 2,
          py: 1.5,
          gap: 1.5,
          borderBottom: '1px solid',
          borderColor: 'divider',
          background: 'var(--bg-secondary)',
          backdropFilter: 'blur(10px)',
          minHeight: 72,
          boxShadow: '0 2px 10px rgba(0,0,0,0.05)',
        }}
      >
        {/* Back button (mobile) */}
        <IconButton
          id="chat-back-btn"
          onClick={onBack}
          sx={{ display: { md: 'none' } }}
          size="small"
        >
          <ArrowBack />
        </IconButton>

        {/* Avatar */}
        <Badge
          overlap="circular"
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
          badgeContent={
            otherUser?.online ? (
              <Box sx={{
                width: 12, height: 12, borderRadius: '50%',
                backgroundColor: '#4CAF8C',
                border: '2px solid', borderColor: 'background.paper',
              }} />
            ) : null
          }
        >
          <Avatar
            src={otherUser?.avatar}
            sx={{
              width: 44, height: 44,
              bgcolor: getAvatarColor(otherUser?.username),
              fontWeight: 700,
            }}
          >
            {otherUser?.name?.charAt(0).toUpperCase()}
          </Avatar>
        </Badge>

        {/* User info */}
        <Box flex={1} sx={{ overflow: 'hidden' }}>
          <Typography variant="subtitle1" fontWeight={700} noWrap>
            {otherUser?.name}
          </Typography>
          <Typography variant="caption" color={otherUser?.online ? 'success.main' : 'text.secondary'} noWrap>
            {typingUser
              ? `${typingUser.name} est en train d'écrire...`
              : otherUser?.online
              ? '● En ligne'
              : otherUser?.lastSeen
              ? `Vu ${dayjs(otherUser.lastSeen).fromNow()}`
              : 'Hors ligne'}
          </Typography>
        </Box>

        {/* Actions */}
        <Box sx={{ display: 'flex', gap: 0.5 }}>
          <Tooltip title="Appel audio">
            <IconButton size="small" sx={{ color: 'primary.main' }}>
              <Phone />
            </IconButton>
          </Tooltip>
          <Tooltip title="Appel vidéo">
            <IconButton size="small" sx={{ color: 'primary.main' }}>
              <Videocam />
            </IconButton>
          </Tooltip>
          <Tooltip title="Plus d'options">
            <IconButton size="small">
              <MoreVert />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      {/* Messages */}
      <MessageList
        messages={messages}
        isLoading={isLoadingMessages}
        hasMore={hasMore}
        onLoadMore={loadMoreMessages}
        conversationId={activeConversation.id}
      />

      {/* Typing Indicator */}
      {typingUser && <TypingIndicator name={typingUser.name} />}

      {/* Message Input */}
      <MessageInput conversationId={activeConversation.id} />
    </Box>
  );
};

export default ChatArea;
