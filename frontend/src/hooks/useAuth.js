import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { useCallback } from 'react';
import toast from 'react-hot-toast';
import {
  selectCurrentUser,
  selectIsAuthenticated,
  selectAccessToken,
  loginSuccess,
  logout as logoutAction,
  updateUser,
} from '../store/authSlice';
import { resetChat } from '../store/chatSlice';
import authService from '../services/authService';
import socketService from '../services/socketService';

export const useAuth = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector(selectCurrentUser);
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const accessToken = useSelector(selectAccessToken);

  const login = useCallback(async (credentials) => {
    const data = await authService.login(credentials);
    dispatch(loginSuccess({
      user: data.user,
      accessToken: data.accessToken,
      refreshToken: data.refreshToken,
    }));
    return data;
  }, [dispatch]);

  const register = useCallback(async (userData) => {
    const data = await authService.register(userData);
    dispatch(loginSuccess({
      user: data.user,
      accessToken: data.accessToken,
      refreshToken: data.refreshToken,
    }));
    return data;
  }, [dispatch]);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } catch {
      // Silent fail
    }
    socketService.disconnect();
    dispatch(logoutAction());
    dispatch(resetChat());
    navigate('/login');
    toast.success('Déconnexion réussie');
  }, [dispatch, navigate]);

  const updateProfile = useCallback((profileData) => {
    dispatch(updateUser(profileData));
  }, [dispatch]);

  return {
    user,
    isAuthenticated,
    accessToken,
    login,
    register,
    logout,
    updateProfile,
  };
};
