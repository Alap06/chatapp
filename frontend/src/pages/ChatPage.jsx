import React, { useEffect, useState, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Box, useMediaQuery, useTheme } from '@mui/material';
import Sidebar from '../components/Sidebar/Sidebar';
import ChatArea from '../components/Chat/ChatArea';
import { selectConversations, setConversations, setLoadingConversations, setActiveConversation } from '../store/chatSlice';
import { setUsers } from '../store/usersSlice';
import { useSocket } from '../hooks/useSocket';
import conversationService from '../services/conversationService';
import userService from '../services/userService';
import toast from 'react-hot-toast';

/**
 * ChatPage — main application layout.
 * Orchestrates sidebar + chat area with responsive mobile behavior.
 */
const ChatPage = () => {
  const dispatch = useDispatch();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const { subscribeToConversation, unsubscribeFromConversation } = useSocket();
  const conversations = useSelector(selectConversations);
  const activeConversation = useSelector((s) => s.chat.activeConversation);

  const [showChat, setShowChat] = useState(false);

  // Load initial data
  useEffect(() => {
    const loadData = async () => {
      try {
        dispatch(setLoadingConversations(true));
        const [convs, users] = await Promise.all([
          conversationService.getAll(),
          userService.getUsers(),
        ]);
        dispatch(setConversations(convs));
        dispatch(setUsers(users));
      } catch (err) {
        toast.error('Erreur de chargement des données');
      } finally {
        dispatch(setLoadingConversations(false));
      }
    };
    loadData();
  }, [dispatch]);

  // Subscribe to active conversation WebSocket events
  useEffect(() => {
    if (!activeConversation) return;
    subscribeToConversation(activeConversation.id);
    return () => unsubscribeFromConversation(activeConversation.id);
  }, [activeConversation?.id, subscribeToConversation, unsubscribeFromConversation]);

  const handleSelectConversation = useCallback((conversation) => {
    dispatch(setActiveConversation(conversation));
    if (isMobile) setShowChat(true);
  }, [dispatch, isMobile]);

  const handleBack = useCallback(() => {
    setShowChat(false);
    dispatch(setActiveConversation(null));
  }, [dispatch]);

  return (
    <Box
      sx={{
        display: 'flex',
        height: '100vh',
        overflow: 'hidden',
        background: 'var(--bg-primary)',
      }}
    >
      {/* Sidebar */}
      <Box
        sx={{
          width: { xs: '100%', md: 'var(--sidebar-width, 340px)' },
          flexShrink: 0,
          display: {
            xs: isMobile && showChat ? 'none' : 'flex',
            md: 'flex',
          },
          flexDirection: 'column',
          height: '100vh',
          borderRight: '1px solid',
          borderColor: 'divider',
          background: 'var(--bg-secondary)',
          boxShadow: '2px 0 20px rgba(108,99,255,0.05)',
        }}
      >
        <Sidebar onSelectConversation={handleSelectConversation} />
      </Box>

      {/* Chat Area */}
      <Box
        sx={{
          flex: 1,
          display: {
            xs: isMobile && !showChat ? 'none' : 'flex',
            md: 'flex',
          },
          flexDirection: 'column',
          height: '100vh',
          overflow: 'hidden',
        }}
      >
        <ChatArea onBack={handleBack} />
      </Box>
    </Box>
  );
};

export default ChatPage;
