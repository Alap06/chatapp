import React, { useState, useEffect } from 'react';
import {
  Dialog, DialogTitle, DialogContent, Box, TextField, InputAdornment,
  List, ListItem, ListItemAvatar, ListItemText, ListItemButton,
  Avatar, Typography, Badge, CircularProgress, IconButton
} from '@mui/material';
import { Search, Close } from '@mui/icons-material';
import { useSelector } from 'react-redux';
import { selectAllUsers } from '../../store/usersSlice';
import userService from '../../services/userService';

const getAvatarColor = (username) => {
  const colors = ['#6C63FF', '#FF6B9D', '#4CAF8C', '#FFB347', '#54C5EB', '#FF5B5B'];
  let hash = 0;
  for (let c of (username || '')) hash = (hash + c.charCodeAt(0)) % colors.length;
  return colors[hash];
};

const UserSearchModal = ({ open, onClose, onSelectUser }) => {
  const [query, setQuery] = useState('');
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!open) { setQuery(''); setUsers([]); return; }
    loadUsers('');
  }, [open]);

  const loadUsers = async (q) => {
    setIsLoading(true);
    try {
      const result = await userService.getUsers(q);
      setUsers(result);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const t = setTimeout(() => loadUsers(query), 300);
    return () => clearTimeout(t);
  }, [query]);

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="xs"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 3,
          background: 'var(--bg-glass-heavy)',
          backdropFilter: 'blur(40px)',
          border: '1px solid var(--border-color)',
        },
      }}
    >
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', pb: 1 }}>
        <Typography fontWeight={700}>Nouvelle conversation</Typography>
        <IconButton onClick={onClose} size="small"><Close /></IconButton>
      </DialogTitle>

      <DialogContent sx={{ pt: 0 }}>
        <TextField
          id="user-search-input"
          fullWidth
          placeholder="Rechercher un utilisateur..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          size="small"
          autoFocus
          InputProps={{
            startAdornment: <InputAdornment position="start"><Search /></InputAdornment>,
            sx: { borderRadius: 2 },
          }}
          sx={{ mb: 2 }}
        />

        {isLoading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 3 }}>
            <CircularProgress size={32} />
          </Box>
        ) : users.length === 0 ? (
          <Typography variant="body2" color="text.secondary" textAlign="center" py={3}>
            Aucun utilisateur trouvé
          </Typography>
        ) : (
          <List disablePadding sx={{ maxHeight: 360, overflowY: 'auto' }}>
            {users.map((u) => (
              <ListItem key={u.id} disablePadding sx={{ mb: 0.5 }}>
                <ListItemButton
                  id={`user-item-${u.id}`}
                  onClick={() => onSelectUser(u)}
                  sx={{ borderRadius: 2 }}
                >
                  <ListItemAvatar>
                    <Badge
                      overlap="circular"
                      anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                      badgeContent={
                        u.online ? (
                          <Box sx={{
                            width: 10, height: 10, borderRadius: '50%',
                            backgroundColor: '#4CAF8C',
                            border: '2px solid', borderColor: 'background.paper',
                          }} />
                        ) : null
                      }
                    >
                      <Avatar src={u.avatar} sx={{ bgcolor: getAvatarColor(u.username), fontWeight: 700 }}>
                        {u.name?.charAt(0).toUpperCase()}
                      </Avatar>
                    </Badge>
                  </ListItemAvatar>
                  <ListItemText
                    primary={<Typography fontWeight={600}>{u.name}</Typography>}
                    secondary={
                      <Typography variant="caption" color={u.online ? 'success.main' : 'text.secondary'}>
                        {u.online ? '● En ligne' : `@${u.username}`}
                      </Typography>
                    }
                  />
                </ListItemButton>
              </ListItem>
            ))}
          </List>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default UserSearchModal;
