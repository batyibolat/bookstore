import api from './api';

export const authService = {
  register: async (userData) => {
    try {
      console.log('Registration data being sent (raw):', userData);
      
      // Используем те же имена полей, что и в сериализаторе
      const registrationData = {
        email: userData.email,
        password: userData.password,
        password_confirm: userData.password_confirm,
        first_name: userData.first_name || '',
        last_name: userData.last_name || '',
        phone: userData.phone || '',
        address: userData.address || '',
      };
      
      console.log('Final registration data:', registrationData);
      
      const response = await api.post('/register/', registrationData);
      console.log('Registration response:', response.data);
      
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
      console.error('Registration error details:', {
        status: error.response?.status,
        data: error.response?.data,
        message: error.message
      });
      
      // Форматируем ошибку
      let errorMessage = 'Ошибка регистрации';
      if (error.response?.data) {
        if (error.response.data.detail) {
          errorMessage = error.response.data.detail;
        } else if (typeof error.response.data === 'object') {
          const errors = [];
          Object.entries(error.response.data).forEach(([key, value]) => {
            if (Array.isArray(value)) {
              errors.push(`${key}: ${value.join(', ')}`);
            } else if (typeof value === 'string') {
              errors.push(value);
            } else if (typeof value === 'object') {
              Object.entries(value).forEach(([subKey, subValue]) => {
                if (Array.isArray(subValue)) {
                  errors.push(`${subKey}: ${subValue.join(', ')}`);
                } else {
                  errors.push(`${subKey}: ${subValue}`);
                }
              });
            }
          });
          errorMessage = errors.join('\n');
        } else {
          errorMessage = String(error.response.data);
        }
      }
      
      return {
        success: false,
        error: errorMessage,
        errorData: error.response?.data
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
      return JSON.parse(userStr);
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
        first_name: userData.first_name || userData.firstName,
        last_name: userData.last_name || userData.lastName,
        email: userData.email,
        phone: userData.phone || '',
        address: userData.address || '',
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
    return !!token;
  },

  isAdmin: () => {
    const user = authService.getCurrentUser();
    if (!user || !user.is_staff) return false;
    
    return user.is_staff === true || 
           user.is_staff === 'true' || 
           user.is_staff === '1' || 
           user.is_staff === 1;
  },

  getAuthHeaders: () => {
    const token = localStorage.getItem('access_token');
    return token ? { Authorization: `Bearer ${token}` } : {};
  }
};

export default authService;