// frontend/src/store/authSlice.js - полный обновленный файл
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { authService } from '../services/authService';

// Асинхронные thunks
export const login = createAsyncThunk(
  'auth/login',
  async (credentials, { rejectWithValue }) => {
    try {
      const result = await authService.login(credentials);
      if (result.success) {
        return result;
      } else {
        return rejectWithValue(result.error);
      }
    } catch (error) {
      return rejectWithValue(error.toString());
    }
  }
);

export const register = createAsyncThunk(
  'auth/register',
  async (userData, { rejectWithValue }) => {
    try {
      const result = await authService.register(userData);
      if (result.success) {
        return result;
      } else {
        return rejectWithValue(result.error);
      }
    } catch (error) {
      return rejectWithValue(error.toString());
    }
  }
);

// НОВЫЙ: Проверка авторизации при загрузке приложения
export const checkAuth = createAsyncThunk(
  'auth/checkAuth',
  async (_, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem('access_token');
      const user = authService.getCurrentUser();
      
      if (!token || !user) {
        return rejectWithValue('No authentication token found');
      }
      
      // Проверяем, валиден ли токен, делая запрос к защищенному эндпоинту
      const response = await authService.getProfile();
      if (response.success) {
        return {
          user: response.data,
          isValid: true
        };
      } else {
        // Если профиль не загрузился, но токен есть, все равно считаем авторизованным
        // (токен может быть валидным, но профиль недоступен)
        return {
          user: user,
          isValid: true
        };
      }
    } catch (error) {
      return rejectWithValue(error.toString());
    }
  }
);

// НОВЫЙ: Обновление профиля
export const updateProfile = createAsyncThunk(
  'auth/updateProfile',
  async (userData, { rejectWithValue }) => {
    try {
      const result = await authService.updateProfile(userData);
      if (result.success) {
        return result;
      } else {
        return rejectWithValue(result.error);
      }
    } catch (error) {
      return rejectWithValue(error.toString());
    }
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: authService.getCurrentUser(),
    loading: false,
    error: null,
    isAuthenticated: authService.isAuthenticated(),
    isAdmin: authService.isAdmin(), // Добавляем поле isAdmin
  },
  reducers: {
    logout: (state) => {
      authService.logout();
      state.user = null;
      state.isAuthenticated = false;
      state.isAdmin = false; // Сбрасываем админ-статус
      state.error = null;
    },
    clearError: (state) => {
      state.error = null;
    },
    setUser: (state, action) => {
      state.user = action.payload;
      state.isAuthenticated = true;
      // Обновляем админ-статус при установке пользователя
      if (action.payload) {
        const isStaff = action.payload.is_staff;
        if (typeof isStaff === 'boolean') {
          state.isAdmin = isStaff === true;
        } else if (typeof isStaff === 'string') {
          state.isAdmin = isStaff === 'true' || isStaff === '1';
        } else if (typeof isStaff === 'number') {
          state.isAdmin = isStaff === 1;
        } else {
          state.isAdmin = false;
        }
      }
    }
  },
  extraReducers: (builder) => {
    builder
      // Login
      .addCase(login.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.isAuthenticated = true;
        
        // Определяем админ-статус
        const user = action.payload.user;
        if (user) {
          const isStaff = user.is_staff;
          if (typeof isStaff === 'boolean') {
            state.isAdmin = isStaff === true;
          } else if (typeof isStaff === 'string') {
            state.isAdmin = isStaff === 'true' || isStaff === '1';
          } else if (typeof isStaff === 'number') {
            state.isAdmin = isStaff === 1;
          } else {
            state.isAdmin = false;
          }
        }
      })
      .addCase(login.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      
      // Register
      .addCase(register.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(register.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.isAuthenticated = true;
        state.isAdmin = false; // Новые пользователи по умолчанию не админы
      })
      .addCase(register.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      
      // Check Auth
      .addCase(checkAuth.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(checkAuth.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.isAuthenticated = true;
        
        // Определяем админ-статус
        const user = action.payload.user;
        if (user) {
          const isStaff = user.is_staff;
          if (typeof isStaff === 'boolean') {
            state.isAdmin = isStaff === true;
          } else if (typeof isStaff === 'string') {
            state.isAdmin = isStaff === 'true' || isStaff === '1';
          } else if (typeof isStaff === 'number') {
            state.isAdmin = isStaff === 1;
          } else {
            state.isAdmin = false;
          }
        }
      })
      .addCase(checkAuth.rejected, (state, action) => {
        state.loading = false;
        state.user = null;
        state.isAuthenticated = false;
        state.isAdmin = false;
        // Не устанавливаем ошибку, чтобы не показывать пользователю
      })
      
      // Update Profile
      .addCase(updateProfile.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateProfile.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.data;
        // Админ-статус не меняется при обновлении профиля
      })
      .addCase(updateProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { logout, clearError, setUser } = authSlice.actions;
export default authSlice.reducer;