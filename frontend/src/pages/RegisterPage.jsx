import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Box, Paper, Typography, TextField, Button, InputAdornment,
  IconButton, Divider, CircularProgress, Alert, LinearProgress
} from '@mui/material';
import {
  Email, Lock, Person, Badge, Visibility, VisibilityOff,
  ChatBubble, ArrowForward, LightMode, DarkMode
} from '@mui/icons-material';
import toast from 'react-hot-toast';
import { useAuth } from '../hooks/useAuth';
import { useTheme as useAppTheme } from '../contexts/ThemeContext';

// Password strength calculation
const getPasswordStrength = (password) => {
  if (!password) return { score: 0, label: '', color: 'error' };
  let score = 0;
  if (password.length >= 8) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[a-z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  const levels = [
    { label: 'Très faible', color: 'error' },
    { label: 'Faible', color: 'error' },
    { label: 'Moyen', color: 'warning' },
    { label: 'Bon', color: 'info' },
    { label: 'Fort', color: 'success' },
    { label: 'Très fort', color: 'success' },
  ];
  return { score, ...levels[score] };
};

const RegisterPage = () => {
  const navigate = useNavigate();
  const { register } = useAuth();
  const { mode, toggleTheme } = useAppTheme();

  const [formData, setFormData] = useState({
    name: '',
    username: '',
    email: '',
    password: '',
  });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const passwordStrength = getPasswordStrength(formData.password);

  const validate = () => {
    const newErrors = {};
    if (!formData.name.trim() || formData.name.length < 2)
      newErrors.name = 'Le nom doit comporter au moins 2 caractères';
    if (!formData.username || !/^[a-zA-Z0-9_]{3,50}$/.test(formData.username))
      newErrors.username = "3-50 caractères, lettres, chiffres et '_' uniquement";
    if (!formData.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email))
      newErrors.email = 'Adresse email invalide';
    if (!formData.password || formData.password.length < 8)
      newErrors.password = 'Au moins 8 caractères';
    else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(formData.password))
      newErrors.password = 'Doit contenir majuscule, minuscule et chiffre';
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
      await register(formData);
      toast.success('Compte créé avec succès ! Bienvenue 🎉');
      navigate('/');
    } catch (err) {
      const message = err.response?.data?.message || 'Erreur lors de la création du compte';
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

      {/* Background decorations */}
      <Box sx={{
        position: 'fixed', top: -100, right: -100,
        width: 400, height: 400,
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(108,99,255,0.15) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />
      <Box sx={{
        position: 'fixed', bottom: -100, left: -100,
        width: 300, height: 300,
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(255,107,157,0.1) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />

      <Box sx={{ width: '100%', maxWidth: 480, animation: 'fadeIn 0.5s ease' }}>
        {/* Logo */}
        <Box sx={{ textAlign: 'center', mb: 4 }}>
          <Box sx={{
            width: 64, height: 64,
            borderRadius: '20px',
            background: 'linear-gradient(135deg, #6C63FF, #FF6B9D)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            mx: 'auto', mb: 2,
            boxShadow: '0 8px 32px rgba(108,99,255,0.4)',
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
            Créez votre compte et commencez à discuter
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
            Créer un compte
          </Typography>

          {errors.general && (
            <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>
              {errors.general}
            </Alert>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <TextField
                id="register-name"
                label="Nom complet"
                fullWidth
                value={formData.name}
                onChange={handleChange('name')}
                error={!!errors.name}
                helperText={errors.name}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Badge sx={{ color: 'primary.main' }} />
                    </InputAdornment>
                  ),
                }}
              />

              <TextField
                id="register-username"
                label="Nom d'utilisateur"
                fullWidth
                value={formData.username}
                onChange={handleChange('username')}
                error={!!errors.username}
                helperText={errors.username || 'ex: ahmed_123'}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Person sx={{ color: 'primary.main' }} />
                    </InputAdornment>
                  ),
                }}
              />

              <TextField
                id="register-email"
                label="Adresse email"
                type="email"
                fullWidth
                value={formData.email}
                onChange={handleChange('email')}
                error={!!errors.email}
                helperText={errors.email}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Email sx={{ color: 'primary.main' }} />
                    </InputAdornment>
                  ),
                }}
              />

              <Box>
                <TextField
                  id="register-password"
                  label="Mot de passe"
                  type={showPassword ? 'text' : 'password'}
                  fullWidth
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
                {/* Password Strength Bar */}
                {formData.password && (
                  <Box mt={1}>
                    <LinearProgress
                      variant="determinate"
                      value={(passwordStrength.score / 5) * 100}
                      color={passwordStrength.color}
                      sx={{ borderRadius: 4, height: 6 }}
                    />
                    <Typography variant="caption" color={`${passwordStrength.color}.main`} mt={0.5}>
                      Force du mot de passe : {passwordStrength.label}
                    </Typography>
                  </Box>
                )}
              </Box>

              <Button
                id="register-submit"
                type="submit"
                variant="contained"
                fullWidth
                size="large"
                disabled={isLoading}
                endIcon={isLoading ? <CircularProgress size={20} color="inherit" /> : <ArrowForward />}
                sx={{ mt: 1 }}
              >
                {isLoading ? 'Création en cours...' : 'Créer mon compte'}
              </Button>
            </Box>
          </form>

          <Divider sx={{ my: 3 }}>
            <Typography variant="caption" color="text.secondary">OU</Typography>
          </Divider>

          <Box textAlign="center">
            <Typography variant="body2" color="text.secondary">
              Déjà un compte ?{' '}
              <Link to="/login" style={{ color: '#6C63FF', fontWeight: 600, textDecoration: 'none' }}>
                Se connecter
              </Link>
            </Typography>
          </Box>
        </Paper>
      </Box>
    </Box>
  );
};

export default RegisterPage;
