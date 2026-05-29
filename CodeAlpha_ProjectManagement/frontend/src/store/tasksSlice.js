import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../api/axiosInstance';

export const fetchTasks = createAsyncThunk('tasks/fetchAll', async (projectId, { rejectWithValue }) => {
  try {
    const { data } = await api.get(`/tasks/project/${projectId}`);
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message);
  }
});

export const createTask = createAsyncThunk('tasks/create', async (taskData, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/tasks', taskData);
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message);
  }
});

export const updateTaskStatus = createAsyncThunk('tasks/updateStatus', async ({ id, status }, { rejectWithValue }) => {
  try {
    await api.patch(`/tasks/${id}/status`, { status });
    return { id, status };
  } catch (err) {
    return rejectWithValue(err.response?.data?.message);
  }
});

export const deleteTask = createAsyncThunk('tasks/delete', async (id, { rejectWithValue }) => {
  try {
    await api.delete(`/tasks/${id}`);
    return id;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message);
  }
});

const tasksSlice = createSlice({
  name: 'tasks',
  initialState: { list: [], loading: false, error: null },
  reducers: {
    taskCreatedSocket: (state, action) => {
      const exists = state.list.find(t => t.id === action.payload.id);
      if (!exists) state.list.unshift(action.payload);
    },
    taskUpdatedSocket: (state, action) => {
      const { taskId, status } = action.payload;
      const task = state.list.find(t => t.id === taskId);
      if (task && status) task.status = status;
    },
    taskDeletedSocket: (state, action) => {
      state.list = state.list.filter(t => t.id !== action.payload.taskId);
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTasks.pending, (state) => { state.loading = true; })
      .addCase(fetchTasks.fulfilled, (state, action) => {
        state.loading = false; state.list = action.payload;
      })
      .addCase(fetchTasks.rejected, (state, action) => {
        state.loading = false; state.error = action.payload;
      })
      .addCase(updateTaskStatus.fulfilled, (state, action) => {
        const task = state.list.find(t => t.id === action.payload.id);
        if (task) task.status = action.payload.status;
      })
      .addCase(deleteTask.fulfilled, (state, action) => {
        state.list = state.list.filter(t => t.id !== action.payload);
      });
  }
});

export const { taskCreatedSocket, taskUpdatedSocket, taskDeletedSocket } = tasksSlice.actions;
export default tasksSlice.reducer;