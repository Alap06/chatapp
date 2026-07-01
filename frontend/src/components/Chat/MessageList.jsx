import React, { useEffect, useRef, useCallback } from 'react';
import { Box, Skeleton, Typography, IconButton } from '@mui/material';
import { KeyboardArrowUp } from '@mui/icons-material';
import { useSelector } from 'react-redux';
import { selectCurrentUser } from '../../store/authSlice';
import MessageBubble from './MessageBubble';
import dayjs from 'dayjs';

/**
 * MessageList — virtualized message list with auto-scroll and load-more.
 */
const MessageList = ({ messages, isLoading, hasMore, onLoadMore, conversationId }) => {
  const currentUser = useSelector(selectCurrentUser);
  const bottomRef = useRef(null);
  const containerRef = useRef(null);
  const prevMessageCount = useRef(0);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    if (messages.length > prevMessageCount.current) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
    prevMessageCount.current = messages.length;
  }, [messages.length]);

  // Group messages by date
  const groupedMessages = [];
  let lastDate = null;
  messages.forEach((msg) => {
    const date = dayjs(msg.timestamp).format('DD/MM/YYYY');
    if (date !== lastDate) {
      groupedMessages.push({ type: 'date', date, key: `date-${date}` });
      lastDate = date;
    }
    groupedMessages.push({ type: 'message', msg, key: msg.id || msg.optimisticId });
  });

  const getDateLabel = (dateStr) => {
    const today = dayjs().format('DD/MM/YYYY');
    const yesterday = dayjs().subtract(1, 'day').format('DD/MM/YYYY');
    if (dateStr === today) return "Aujourd'hui";
    if (dateStr === yesterday) return 'Hier';
    return dateStr;
  };

  if (isLoading && messages.length === 0) {
    return (
      <Box sx={{ flex: 1, p: 2, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <Box key={i} sx={{
            display: 'flex',
            justifyContent: i % 2 === 0 ? 'flex-end' : 'flex-start',
            gap: 1,
          }}>
            {i % 2 !== 0 && <Skeleton variant="circular" width={32} height={32} />}
            <Box sx={{ maxWidth: '60%' }}>
              <Skeleton
                variant="rounded"
                height={40 + Math.random() * 30}
                width={100 + Math.random() * 200}
                sx={{ borderRadius: 3 }}
              />
              <Skeleton height={12} width={60} sx={{ mt: 0.5 }} />
            </Box>
          </Box>
        ))}
      </Box>
    );
  }

  return (
    <Box
      ref={containerRef}
      sx={{
        flex: 1,
        overflowY: 'auto',
        px: { xs: 1.5, md: 3 },
        py: 2,
        display: 'flex',
        flexDirection: 'column',
        gap: 0.5,
        background: 'var(--bg-primary)',
      }}
    >
      {/* Load More */}
      {hasMore && messages.length > 0 && (
        <Box sx={{ display: 'flex', justifyContent: 'center', mb: 1 }}>
          <IconButton
            id="load-more-btn"
            size="small"
            onClick={onLoadMore}
            sx={{
              bgcolor: 'primary.main',
              color: 'white',
              '&:hover': { bgcolor: 'primary.dark' },
              boxShadow: '0 4px 12px rgba(108,99,255,0.3)',
            }}
          >
            <KeyboardArrowUp />
          </IconButton>
        </Box>
      )}

      {/* Empty state */}
      {!isLoading && messages.length === 0 && (
        <Box sx={{
          flex: 1, display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center', gap: 2, opacity: 0.6,
        }}>
          <Typography fontSize="3rem">👋</Typography>
          <Typography variant="body2" color="text.secondary" textAlign="center">
            Aucun message pour l'instant.<br />Soyez le premier à écrire !
          </Typography>
        </Box>
      )}

      {/* Messages with date separators */}
      {groupedMessages.map((item) => {
        if (item.type === 'date') {
          return (
            <Box key={item.key} sx={{ display: 'flex', alignItems: 'center', gap: 1, my: 1 }}>
              <Box sx={{ flex: 1, height: '1px', bgcolor: 'divider' }} />
              <Typography variant="caption" color="text.secondary" sx={{ px: 1 }}>
                {getDateLabel(item.date)}
              </Typography>
              <Box sx={{ flex: 1, height: '1px', bgcolor: 'divider' }} />
            </Box>
          );
        }

        const isMine = item.msg.sender?.id === currentUser?.id;
        return (
          <MessageBubble
            key={item.key}
            message={item.msg}
            isMine={isMine}
          />
        );
      })}

      <div ref={bottomRef} />
    </Box>
  );
};

export default MessageList;
