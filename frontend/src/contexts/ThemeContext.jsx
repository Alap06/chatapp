import React, { createContext, useContext, useState, useEffect } from 'react';
import { ThemeProvider as MuiThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';

const ThemeContext = createContext();

export const useTheme = () => useContext(ThemeContext);

export const ThemeProvider = ({ children }) => {
  const [mode, setMode] = useState(() => {
    return localStorage.getItem('chatapp-theme') || 'dark';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', mode);
    localStorage.setItem('chatapp-theme', mode);
  }, [mode]);

  const toggleTheme = () => setMode((prev) => (prev === 'light' ? 'dark' : 'light'));

  const muiTheme = createTheme({
    palette: {
      mode,
      primary: {
        main: '#6C63FF',
        light: '#8B85FF',
        dark: '#4A42D6',
        contrastText: '#FFFFFF',
      },
      secondary: {
        main: '#FF6B9D',
      },
      background: {
        default: mode === 'dark' ? '#0F0D1A' : '#F8F7FF',
        paper: mode === 'dark' ? '#1A1730' : '#FFFFFF',
      },
      text: {
        primary: mode === 'dark' ? '#E8E5FF' : '#1A1535',
        secondary: mode === 'dark' ? '#9B98C4' : '#6B6893',
      },
      success: { main: '#4CAF8C' },
      error: { main: '#FF5B5B' },
      warning: { main: '#FFB347' },
      info: { main: '#54C5EB' },
      divider: mode === 'dark' ? 'rgba(108,99,255,0.15)' : 'rgba(108,99,255,0.12)',
    },
    typography: {
      fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
      h1: { fontWeight: 800 },
      h2: { fontWeight: 700 },
      h3: { fontWeight: 700 },
      h4: { fontWeight: 600 },
      h5: { fontWeight: 600 },
      h6: { fontWeight: 600 },
    },
    shape: {
      borderRadius: 12,
    },
    components: {
      MuiButton: {
        styleOverrides: {
          root: {
            textTransform: 'none',
            fontWeight: 600,
            borderRadius: 12,
            padding: '10px 24px',
            transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
            '&:hover': {
              transform: 'translateY(-1px)',
              boxShadow: '0 8px 20px rgba(108, 99, 255, 0.35)',
            },
          },
          contained: {
            background: 'linear-gradient(135deg, #6C63FF, #8B85FF)',
            boxShadow: '0 4px 15px rgba(108, 99, 255, 0.3)',
            '&:hover': {
              background: 'linear-gradient(135deg, #5A52E0, #7A73FF)',
            },
          },
        },
      },
      MuiTextField: {
        styleOverrides: {
          root: {
            '& .MuiOutlinedInput-root': {
              borderRadius: 12,
              transition: 'all 0.2s ease',
              '&:hover fieldset': {
                borderColor: '#6C63FF',
              },
              '&.Mui-focused fieldset': {
                borderColor: '#6C63FF',
                boxShadow: '0 0 0 3px rgba(108, 99, 255, 0.1)',
              },
            },
          },
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: {
            backgroundImage: 'none',
          },
        },
      },
    },
  });

  return (
    <ThemeContext.Provider value={{ mode, toggleTheme, isDark: mode === 'dark' }}>
      <MuiThemeProvider theme={muiTheme}>
        <CssBaseline />
        {children}
      </MuiThemeProvider>
    </ThemeContext.Provider>
  );
};
