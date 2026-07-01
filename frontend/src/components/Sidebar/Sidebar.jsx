import React, { useState, useCallback, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Box, Typography, TextField, InputAdornment, Avatar, Badge,
  IconButton, Tooltip, Divider, Skeleton, List, ListItem,
  ListItemAvatar, ListItemText, ListItemButton, useTheme
} from '@mui/material';
import {
  Search, Add, DarkMode, LightMode, Logout, PersonOutline,
  Circle
} from '@mui/icons-material';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import 'dayjs/locale/fr';
import toast from 'react-hot-toast';
import { useAuth } from '../../hooks/useAuth';
import { useTheme as useAppTheme } from '../../contexts/ThemeContext';
import { selectConversations, selectActiveConversation, addConversation } from '../../store/chatSlice';
import { selectAllUsers } from '../../store/usersSlice';
import conversationService from '../../services/conversationService';
import ProfileModal from '../Profile/ProfileModal';
import UserSearchModal from './UserSearchModal';

dayjs.extend(relativeTime);
dayjs.locale('fr');

const Sidebar = ({ onSelectConversation }) => {
  const dispatch = useDispatch();
  const { user, logout } = useAuth();
  const { mode, toggleTheme } = useAppTheme();
  const muiTheme = useTheme();

  const conversations = useSelector(selectConversations);
  const activeConversation = useSelector(selectActiveConversation);
  const isLoadingConversations = useSelector((s) => s.chat.isLoadingConversations);

  const [search, setSearch] = useState('');
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showUserSearch, setShowUserSearch] = useState(false);

  const filteredConversations = conversations.filter((conv) => {
    const name = conv.otherUser?.name?.toLowerCase() || '';
    const username = conv.otherUser?.username?.toLowerCase() || '';
    const q = search.toLowerCase();
    return name.includes(q) || username.includes(q);
  });

  const handleStartConversation = async (targetUser) => {
    try {
      const conv = await conversationService.startConversation(targetUser.id);
      dispatch(addConversation(conv));
      onSelectConversation(conv);
      setShowUserSearch(false);
    } catch (err) {
      toast.error('Impossible de démarrer la conversation');
    }
  };

  const getAvatarLetter = (name) => name?.charAt(0).toUpperCase() || '?';

  const getAvatarColor = (username) => {
    const colors = ['#6C63FF', '#FF6B9D', '#4CAF8C', '#FFB347', '#54C5EB', '#FF5B5B'];
    let hash = 0;
    for (let c of (username || '')) hash = (hash + c.charCodeAt(0)) % colors.length;
    return colors[hash];
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Header */}
      <Box
        sx={{
          p: 2,
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          borderBottom: '1px solid',
          borderColor: 'divider',
          minHeight: 72,
        }}
      >
        <Box
          sx={{ cursor: 'pointer' }}
          onClick={() => setShowProfileModal(true)}
        >
          <Badge
            overlap="circular"
            anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
            badgeContent={
              <Box sx={{
                width: 12, height: 12,
                borderRadius: '50%',
                backgroundColor: '#4CAF8C',
                border: '2px solid',
                borderColor: 'background.paper',
              }} />
            }
          >
            <Avatar
              src={user?.avatar}
              sx={{
                width: 44, height: 44,
                bgcolor: getAvatarColor(user?.username),
                cursor: 'pointer',
                fontSize: '1.1rem',
                fontWeight: 700,
                transition: 'transform 0.2s',
                '&:hover': { transform: 'scale(1.05)' },
              }}
            >
              {getAvatarLetter(user?.name)}
            </Avatar>
          </Badge>
        </Box>

        <Box flex={1} sx={{ overflow: 'hidden' }}>
          <Typography variant="subtitle2" fontWeight={700} noWrap>
            {user?.name}
          </Typography>
          <Typography variant="caption" color="text.secondary" noWrap>
            @{user?.username}
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', gap: 0.5 }}>
          <Tooltip title="Nouvelle conversation">
            <IconButton
              id="new-conversation-btn"
              size="small"
              onClick={() => setShowUserSearch(true)}
              sx={{
                color: 'primary.main',
                bgcolor: 'primary.main',
                color: 'white',
                width: 36, height: 36,
                '&:hover': { bgcolor: 'primary.dark' },
              }}
            >
              <Add fontSize="small" />
            </IconButton>
          </Tooltip>

          <Tooltip title={mode === 'dark' ? 'Mode clair' : 'Mode sombre'}>
            <IconButton id="theme-toggle" size="small" onClick={toggleTheme}>
              {mode === 'dark' ? <LightMode fontSize="small" /> : <DarkMode fontSize="small" />}
            </IconButton>
          </Tooltip>

          <Tooltip title="Déconnexion">
            <IconButton id="logout-btn" size="small" onClick={logout} color="error">
              <Logout fontSize="small" />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      {/* Search Bar */}
      <Box sx={{ px: 2, py: 1.5 }}>
        <TextField
          id="conversation-search"
          placeholder="Rechercher une conversation..."
          fullWidth
          size="small"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Search sx={{ color: 'text.secondary', fontSize: 20 }} />
              </InputAdornment>
            ),
            sx: { borderRadius: 3, fontSize: '0.875rem' },
          }}
        />
      </Box>

      {/* Conversations List */}
      <Box sx={{ flex: 1, overflowY: 'auto' }}>
        {isLoadingConversations ? (
          <Box sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
            {[1, 2, 3, 4].map((i) => (
              <Box key={i} sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
                <Skeleton variant="circular" width={48} height={48} sx={{ flexShrink: 0 }} />
                <Box flex={1}>
                  <Skeleton height={16} width="60%" />
                  <Skeleton height={14} width="80%" sx={{ mt: 0.5 }} />
                </Box>
              </Box>
            ))}
          </Box>
        ) : filteredConversations.length === 0 ? (
          <Box
            sx={{
              display: 'flex', flexDirection: 'column', alignItems: 'center',
              justifyContent: 'center', height: 200, gap: 2, p: 3, textAlign: 'center',
            }}
          >
            <PersonOutline sx={{ fontSize: 48, color: 'text.disabled', opacity: 0.5 }} />
            <Typography variant="body2" color="text.secondary">
              {search ? 'Aucune conversation trouvée' : 'Commencez une nouvelle conversation'}
            </Typography>
          </Box>
        ) : (
          <List disablePadding>
            {filteredConversations.map((conv) => {
              const other = conv.otherUser;
              const isActive = activeConversation?.id === conv.id;
              const lastMsg = conv.lastMessage;

              return (
                <ListItem key={conv.id} disablePadding>
                  <ListItemButton
                    id={`conversation-${conv.id}`}
                    selected={isActive}
                    onClick={() => onSelectConversation(conv)}
                    sx={{
                      px: 2, py: 1.5,
                      transition: 'all 0.2s',
                      borderRadius: 0,
                      '&.Mui-selected': {
                        bgcolor: 'rgba(108, 99, 255, 0.12)',
                        borderRight: '3px solid',
                        borderColor: 'primary.main',
                      },
                      '&:hover': { bgcolor: 'rgba(108, 99, 255, 0.06)' },
                    }}
                  >
                    <ListItemAvatar>
                      <Badge
                        overlap="circular"
                        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                        badgeContent={
                          other?.online ? (
                            <Box sx={{
                              width: 12, height: 12,
                              borderRadius: '50%',
                              backgroundColor: '#4CAF8C',
                              border: '2px solid',
                              borderColor: 'background.paper',
                              animation: 'pulse 2s infinite',
                            }} />
                          ) : null
                        }
                      >
                        <Avatar
                          src={other?.avatar}
                          sx={{
                            width: 48, height: 48,
                            bgcolor: getAvatarColor(other?.username),
                            fontWeight: 700,
                          }}
                        >
                          {getAvatarLetter(other?.name)}
                        </Avatar>
                      </Badge>
                    </ListItemAvatar>

                    <ListItemText
                      primary={
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Typography variant="subtitle2" fontWeight={700} noWrap sx={{ flex: 1 }}>
                            {other?.name}
                          </Typography>
                          <Typography variant="caption" color="text.secondary" sx={{ ml: 1, flexShrink: 0 }}>
                            {lastMsg?.timestamp
                              ? dayjs(lastMsg.timestamp).fromNow()
                              : ''}
                          </Typography>
                        </Box>
                      }
                      secondary={
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            noWrap
                            sx={{ flex: 1, opacity: 0.8 }}
                          >
                            {lastMsg?.content || `@${other?.username}`}
                          </Typography>
                          {conv.unreadCount > 0 && (
                            <Box sx={{
                              ml: 1, flexShrink: 0,
                              minWidth: 20, height: 20,
                              borderRadius: 10,
                              bgcolor: 'primary.main',
                              display: 'flex', alignItems: 'center', justifyContent: 'center',
                            }}>
                              <Typography variant="caption" sx={{ color: 'white', fontSize: 10, fontWeight: 700 }}>
                                {conv.unreadCount > 9 ? '9+' : conv.unreadCount}
                              </Typography>
                            </Box>
                          )}
                        </Box>
                      }
                    />
                  </ListItemButton>
                </ListItem>
              );
            })}
          </List>
        )}
      </Box>

      {/* Profile Modal */}
      <ProfileModal
        open={showProfileModal}
        onClose={() => setShowProfileModal(false)}
      />

      {/* User Search Modal */}
      <UserSearchModal
        open={showUserSearch}
        onClose={() => setShowUserSearch(false)}
        onSelectUser={handleStartConversation}
      />
    </Box>
  );
};

export default Sidebar;
