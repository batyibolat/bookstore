import api from './api';

export const authService = {
  register: async (userData) => {
    try {
      const response = await api.post('/register/', {
        email: userData.email,
        password: userData.password,
        password_confirm: userData.password,
        first_name: userData.firstName || '',
        last_name: userData.lastName || '',
      });
      
      if (response.data.access && response.data.refresh) {
        localStorage.setItem('access_token', response.data.access);
        localStorage.setItem('refresh_token', response.data.refresh);
        localStorage.setItem('user', JSON.stringify(response.data.user));
      }
      
      return {
        success: true,
        data: response.data,
        user: response.data.user
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data || error.message
      };
    }
  },

  login: async (credentials) => {
    try {
      const response = await api.post('/token/', {
        email: credentials.email,
        password: credentials.password
      });
      
      if (response.data.access && response.data.refresh) {
        localStorage.setItem('access_token', response.data.access);
        localStorage.setItem('refresh_token', response.data.refresh);
        
        const userData = response.data.user;
        localStorage.setItem('user', JSON.stringify(userData));
        
        console.log('User data after login:', userData);
        console.log('Is staff?', userData.is_staff);
        
        return {
          success: true,
          data: response.data,
          user: userData
        };
      }
      
      return {
        success: false,
        error: { detail: 'No tokens received' }
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data || error.message
      };
    }
  },

  logout: () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user');
  },

  getCurrentUser: () => {
    const userStr = localStorage.getItem('user');
    if (!userStr) return null;
    
    try {
      const user = JSON.parse(userStr);
      console.log('Parsed user from localStorage:', user);
      console.log('Is staff from localStorage?', user.is_staff);
      return user;
    } catch (error) {
      console.error('Error parsing user from localStorage:', error);
      return null;
    }
  },

  getProfile: async () => {
    try {
      const response = await api.get('/profile/');
      localStorage.setItem('user', JSON.stringify(response.data));
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data || error.message
      };
    }
  },

  updateProfile: async (userData) => {
    try {
      const response = await api.put('/profile/', {
        first_name: userData.firstName,
        last_name: userData.lastName,
        email: userData.email,
        phone: userData.phone,
        address: userData.address,
      });
      
      localStorage.setItem('user', JSON.stringify(response.data));
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data || error.message
      };
    }
  },

  isAuthenticated: () => {
    const token = localStorage.getItem('access_token');
    const user = localStorage.getItem('user');
    return !!(token && user);
  },

  isAdmin: () => {
    const user = authService.getCurrentUser();
    console.log('Checking admin status for user:', user);
    console.log('is_staff value:', user?.is_staff);
    
    if (!user) return false;
    
    if (typeof user.is_staff === 'boolean') {
      return user.is_staff === true;
    }
    
    if (typeof user.is_staff === 'string') {
      return user.is_staff === 'true' || user.is_staff === '1';
    }
    
    if (typeof user.is_staff === 'number') {
      return user.is_staff === 1;
    }
    
    return false;
  },

  getAuthHeaders: () => {
    const token = localStorage.getItem('access_token');
    return token ? { Authorization: `Bearer ${token}` } : {};
  }
};