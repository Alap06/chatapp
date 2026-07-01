import React from 'react';
import { Box, Typography, Avatar, Tooltip } from '@mui/material';
import { DoneAll, Done, Schedule } from '@mui/icons-material';
import dayjs from 'dayjs';

const getAvatarColor = (username) => {
  const colors = ['#6C63FF', '#FF6B9D', '#4CAF8C', '#FFB347', '#54C5EB', '#FF5B5B'];
  let hash = 0;
  for (let c of (username || '')) hash = (hash + c.charCodeAt(0)) % colors.length;
  return colors[hash];
};

const StatusIcon = ({ status, isMine }) => {
  if (!isMine) return null;

  const props = { sx: { fontSize: 14, ml: 0.5 } };

  if (status === 'READ') return <DoneAll {...props} sx={{ ...props.sx, color: '#6C63FF' }} />;
  if (status === 'DELIVERED') return <DoneAll {...props} sx={{ ...props.sx, color: 'text.secondary' }} />;
  if (status === 'SENT') return <Done {...props} sx={{ ...props.sx, color: 'text.secondary' }} />;
  return <Schedule {...props} sx={{ ...props.sx, color: 'text.disabled', opacity: 0.5 }} />;
};

/**
 * MessageBubble — renders a single chat message with appropriate styling.
 * Supports sent/received, status icons, timestamps, and optimistic UI state.
 */
const MessageBubble = ({ message, isMine }) => {
  const isOptimistic = !!message.optimisticId;
  const time = dayjs(message.timestamp).format('HH:mm');

  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: isMine ? 'flex-end' : 'flex-start',
        alignItems: 'flex-end',
        gap: 1,
        mb: 0.25,
        animation: 'messageIn 0.2s cubic-bezier(0.34, 1.56, 0.64, 1)',
      }}
    >
      {/* Avatar (received messages) */}
      {!isMine && (
        <Avatar
          src={message.sender?.avatar}
          sx={{
            width: 28, height: 28,
            fontSize: '0.7rem',
            fontWeight: 700,
            bgcolor: getAvatarColor(message.sender?.username),
            flexShrink: 0,
            mb: 0.5,
          }}
        >
          {message.sender?.name?.charAt(0).toUpperCase()}
        </Avatar>
      )}

      {/* Bubble */}
      <Box
        sx={{
          maxWidth: { xs: '80%', md: '60%' },
          display: 'flex',
          flexDirection: 'column',
          alignItems: isMine ? 'flex-end' : 'flex-start',
        }}
      >
        <Box
          sx={{
            px: 2,
            py: 1,
            borderRadius: isMine
              ? '18px 18px 4px 18px'
              : '18px 18px 18px 4px',
            background: isMine
              ? 'linear-gradient(135deg, #6C63FF, #8B85FF)'
              : 'var(--bg-secondary)',
            border: isMine ? 'none' : '1px solid var(--border-color)',
            color: isMine ? 'white' : 'var(--text-primary)',
            boxShadow: isMine
              ? '0 4px 15px rgba(108,99,255,0.3)'
              : '0 2px 8px rgba(0,0,0,0.05)',
            opacity: isOptimistic ? 0.7 : 1,
            transition: 'opacity 0.2s',
          }}
        >
          <Typography
            variant="body2"
            sx={{
              wordBreak: 'break-word',
              whiteSpace: 'pre-wrap',
              lineHeight: 1.5,
              fontSize: '0.9rem',
            }}
          >
            {message.content}
          </Typography>
        </Box>

        {/* Timestamp + Status */}
        <Box sx={{ display: 'flex', alignItems: 'center', mt: 0.25, px: 0.5 }}>
          <Typography
            variant="caption"
            sx={{ color: 'text.disabled', fontSize: '0.7rem' }}
          >
            {time}
          </Typography>
          <StatusIcon status={message.status} isMine={isMine} />
        </Box>
      </Box>

      {/* Spacer for mine messages (no avatar) */}
      {isMine && <Box sx={{ width: 28, flexShrink: 0 }} />}
    </Box>
  );
};

export default MessageBubble;
