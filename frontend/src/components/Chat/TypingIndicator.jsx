import React from 'react';
import { Box, Typography, Avatar } from '@mui/material';

/**
 * TypingIndicator — animated "..." bubbles showing who is typing.
 */
const TypingIndicator = ({ name }) => {
  return (
    <Box
      sx={{
        px: 3, pb: 1,
        display: 'flex',
        alignItems: 'center',
        gap: 1,
        animation: 'fadeIn 0.3s ease',
      }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 0.5,
          px: 2, py: 1,
          bgcolor: 'var(--bg-secondary)',
          border: '1px solid var(--border-color)',
          borderRadius: '18px 18px 18px 4px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
        }}
      >
        {[0, 1, 2].map((i) => (
          <Box
            key={i}
            sx={{
              width: 8, height: 8,
              borderRadius: '50%',
              bgcolor: 'primary.main',
              animation: `typingDot 1.2s ease-in-out ${i * 0.15}s infinite`,
            }}
          />
        ))}
      </Box>
      <Typography variant="caption" color="text.secondary">
        {name} est en train d'écrire...
      </Typography>
    </Box>
  );
};

export default TypingIndicator;
