import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../api/axiosInstance';

export const fetchNotifications = createAsyncThunk('notifications/fetch', async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/notifications');
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message);
  }
});

export const markOneRead = createAsyncThunk('notifications/markOne', async (id, { rejectWithValue }) => {
  try {
    await api.patch(`/notifications/${id}/read`);
    return id;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message);
  }
});

export const markAllRead = createAsyncThunk('notifications/markAll', async (_, { rejectWithValue }) => {
  try {
    await api.patch('/notifications/read/all');
  } catch (err) {
    return rejectWithValue(err.response?.data?.message);
  }
});

export const deleteNotification = createAsyncThunk('notifications/delete', async (id, { rejectWithValue }) => {
  try {
    await api.delete(`/notifications/${id}`);
    return id;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message);
  }
});

const notificationsSlice = createSlice({
  name: 'notifications',
  initialState: { list: [], unread_count: 0, loading: false },
  reducers: {
    addSocketNotification: (state, action) => {
      state.list.unshift({ ...action.payload, is_read: 0, id: Date.now(), created_at: new Date().toISOString() });
      state.unread_count += 1;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchNotifications.fulfilled, (state, action) => {
        state.list = action.payload.notifications;
        state.unread_count = action.payload.unread_count;
      })
      .addCase(markOneRead.fulfilled, (state, action) => {
        const n = state.list.find(n => n.id === action.payload);
        if (n && !n.is_read) { n.is_read = 1; state.unread_count = Math.max(0, state.unread_count - 1); }
      })
      .addCase(markAllRead.fulfilled, (state) => {
        state.list.forEach(n => n.is_read = 1);
        state.unread_count = 0;
      })
      .addCase(deleteNotification.fulfilled, (state, action) => {
        const n = state.list.find(n => n.id === action.payload);
        if (n && !n.is_read) state.unread_count = Math.max(0, state.unread_count - 1);
        state.list = state.list.filter(n => n.id !== action.payload);
      });
  }
});

export const { addSocketNotification } = notificationsSlice.actions;
export default notificationsSlice.reducer;