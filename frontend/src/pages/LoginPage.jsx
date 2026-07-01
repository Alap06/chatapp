import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Box, Paper, Typography, TextField, Button, InputAdornment,
  IconButton, Divider, CircularProgress, Alert
} from '@mui/material';
import { Person, Lock, Visibility, VisibilityOff, ChatBubble, ArrowForward, LightMode, DarkMode } from '@mui/icons-material';
import toast from 'react-hot-toast';
import { useAuth } from '../hooks/useAuth';
import { useTheme as useAppTheme } from '../contexts/ThemeContext';

const LoginPage = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const { mode, toggleTheme } = useAppTheme();

  const [formData, setFormData] = useState({ username: '', password: '' });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const validate = () => {
    const newErrors = {};
    if (!formData.username.trim()) newErrors.username = "Nom d'utilisateur requis";
    if (!formData.password) newErrors.password = 'Mot de passe requis';
    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsLoading(true);
    setErrors({});

    try {
      await login(formData);
      toast.success(`Bon retour ! 👋`);
      navigate('/');
    } catch (err) {
      const message = err.response?.data?.message || 'Identifiants incorrects';
      toast.error(message);
      setErrors({ general: message });
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (field) => (e) => {
    setFormData((prev) => ({ ...prev, [field]: e.target.value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: mode === 'dark' 
          ? 'linear-gradient(135deg, #0F0D1A 0%, #1A1730 50%, #221F38 100%)'
          : 'linear-gradient(135deg, #F8F7FF 0%, #E8E5FF 50%, #D4D1F9 100%)',
        p: 2,
        position: 'relative',
      }}
    >
      <IconButton 
        onClick={toggleTheme} 
        sx={{ position: 'absolute', top: 16, right: 16, color: 'text.secondary' }}
      >
        {mode === 'dark' ? <LightMode /> : <DarkMode />}
      </IconButton>
      <Box sx={{
        position: 'fixed', top: -100, right: -100,
        width: 400, height: 400,
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(108,99,255,0.15) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />

      <Box sx={{ width: '100%', maxWidth: 440, animation: 'fadeIn 0.5s ease' }}>
        {/* Logo */}
        <Box sx={{ textAlign: 'center', mb: 4 }}>
          <Box sx={{
            width: 64, height: 64,
            borderRadius: '20px',
            background: 'linear-gradient(135deg, #6C63FF, #FF6B9D)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            mx: 'auto', mb: 2,
            boxShadow: '0 8px 32px rgba(108,99,255,0.4)',
            animation: 'glow 3s ease-in-out infinite',
          }}>
            <ChatBubble sx={{ color: 'white', fontSize: 32 }} />
          </Box>
          <Typography variant="h4" fontWeight={800} sx={{
            background: 'linear-gradient(135deg, #6C63FF, #FF6B9D)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
          }}>
            ChatApp
          </Typography>
          <Typography variant="body2" color="text.secondary" mt={0.5}>
            Messagerie instantanée et sécurisée
          </Typography>
        </Box>

        <Paper
          elevation={0}
          sx={{
            p: 4,
            borderRadius: 4,
            background: mode === 'dark' ? 'rgba(26, 23, 48, 0.85)' : 'rgba(255, 255, 255, 0.85)',
            backdropFilter: 'blur(20px)',
            border: '1px solid',
            borderColor: mode === 'dark' ? 'rgba(108, 99, 255, 0.2)' : 'rgba(108, 99, 255, 0.1)',
            boxShadow: mode === 'dark' ? '0 20px 60px rgba(0,0,0,0.4)' : '0 20px 60px rgba(108, 99, 255, 0.15)',
          }}
        >
          <Typography variant="h5" fontWeight={700} mb={3} color="text.primary">
            Bon retour 👋
          </Typography>

          {errors.general && (
            <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>
              {errors.general}
            </Alert>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
              <TextField
                id="login-username"
                label="Nom d'utilisateur"
                fullWidth
                autoComplete="username"
                value={formData.username}
                onChange={handleChange('username')}
                error={!!errors.username}
                helperText={errors.username}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Person sx={{ color: 'primary.main' }} />
                    </InputAdornment>
                  ),
                }}
              />

              <TextField
                id="login-password"
                label="Mot de passe"
                type={showPassword ? 'text' : 'password'}
                fullWidth
                autoComplete="current-password"
                value={formData.password}
                onChange={handleChange('password')}
                error={!!errors.password}
                helperText={errors.password}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Lock sx={{ color: 'primary.main' }} />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton onClick={() => setShowPassword((p) => !p)} edge="end">
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />

              <Button
                id="login-submit"
                type="submit"
                variant="contained"
                fullWidth
                size="large"
                disabled={isLoading}
                endIcon={isLoading ? <CircularProgress size={20} color="inherit" /> : <ArrowForward />}
              >
                {isLoading ? 'Connexion...' : 'Se connecter'}
              </Button>
            </Box>
          </form>

          <Divider sx={{ my: 3 }}>
            <Typography variant="caption" color="text.secondary">OU</Typography>
          </Divider>

          <Box textAlign="center">
            <Typography variant="body2" color="text.secondary">
              Pas encore de compte ?{' '}
              <Link to="/register" style={{ color: '#6C63FF', fontWeight: 600, textDecoration: 'none' }}>
                S'inscrire
              </Link>
            </Typography>
          </Box>
        </Paper>
      </Box>
    </Box>
  );
};

export default LoginPage;
