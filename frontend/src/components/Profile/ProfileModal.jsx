import React, { useState } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Box, TextField, Button, Avatar, Typography, IconButton,
  CircularProgress
} from '@mui/material';
import { Close, PhotoCamera, Save } from '@mui/icons-material';
import toast from 'react-hot-toast';
import { useAuth } from '../../hooks/useAuth';
import userService from '../../services/userService';

const getAvatarColor = (username) => {
  const colors = ['#6C63FF', '#FF6B9D', '#4CAF8C', '#FFB347', '#54C5EB', '#FF5B5B'];
  let hash = 0;
  for (let c of (username || '')) hash = (hash + c.charCodeAt(0)) % colors.length;
  return colors[hash];
};

/**
 * ProfileModal — view and edit user profile.
 */
const ProfileModal = ({ open, onClose }) => {
  const { user, updateProfile } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [avatar, setAvatar] = useState(user?.avatar || '');
  const [avatarInput, setAvatarInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSave = async () => {
    setIsLoading(true);
    try {
      const updated = await userService.updateProfile({
        name: name.trim() || user.name,
        avatar: avatarInput.trim() || user.avatar,
      });
      updateProfile(updated);
      toast.success('Profil mis à jour !');
      onClose();
    } catch {
      toast.error('Erreur lors de la mise à jour');
    } finally {
      setIsLoading(false);
    }
  };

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
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Typography fontWeight={700}>Mon profil</Typography>
        <IconButton onClick={onClose} size="small"><Close /></IconButton>
      </DialogTitle>

      <DialogContent>
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3, py: 1 }}>
          {/* Avatar */}
          <Box sx={{ position: 'relative' }}>
            <Avatar
              src={user?.avatar || avatarInput}
              sx={{
                width: 96, height: 96,
                fontSize: '2.5rem', fontWeight: 700,
                bgcolor: getAvatarColor(user?.username),
                boxShadow: '0 8px 32px rgba(108,99,255,0.3)',
              }}
            >
              {user?.name?.charAt(0).toUpperCase()}
            </Avatar>
          </Box>

          <Box sx={{ textAlign: 'center' }}>
            <Typography variant="h6" fontWeight={700}>{user?.name}</Typography>
            <Typography variant="body2" color="text.secondary">@{user?.username}</Typography>
            <Typography variant="caption" color="text.secondary">{user?.email}</Typography>
          </Box>

          {/* Edit Fields */}
          <Box sx={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 2 }}>
            <TextField
              id="profile-name"
              label="Nom affiché"
              fullWidth
              size="small"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <TextField
              id="profile-avatar"
              label="URL de l'avatar"
              fullWidth
              size="small"
              placeholder="https://..."
              value={avatarInput}
              onChange={(e) => setAvatarInput(e.target.value)}
              helperText="Entrez l'URL d'une image (Gravatar, etc.)"
            />
          </Box>
        </Box>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose} variant="outlined" sx={{ borderRadius: 2 }}>
          Annuler
        </Button>
        <Button
          id="profile-save"
          onClick={handleSave}
          variant="contained"
          disabled={isLoading}
          startIcon={isLoading ? <CircularProgress size={16} color="inherit" /> : <Save />}
          sx={{ borderRadius: 2 }}
        >
          Enregistrer
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ProfileModal;
