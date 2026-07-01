import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  users: [],
  onlineUserIds: new Set(),
  isLoading: false,
};

const usersSlice = createSlice({
  name: 'users',
  initialState: {
    ...initialState,
    onlineUserIds: [],
  },
  reducers: {
    setUsers: (state, action) => {
      state.users = action.payload;
    },
    updateUserStatus: (state, action) => {
      const { userId, online, lastSeen } = action.payload;
      const user = state.users.find((u) => u.id === userId);
      if (user) {
        user.online = online;
        user.lastSeen = lastSeen;
      }
      if (online) {
        if (!state.onlineUserIds.includes(userId)) {
          state.onlineUserIds.push(userId);
        }
      } else {
        state.onlineUserIds = state.onlineUserIds.filter((id) => id !== userId);
      }
    },
    setLoading: (state, action) => {
      state.isLoading = action.payload;
    },
  },
});

export const { setUsers, updateUserStatus, setLoading } = usersSlice.actions;

export const selectAllUsers = (state) => state.users.users;
export const selectOnlineUserIds = (state) => state.users.onlineUserIds;

export default usersSlice.reducer;
