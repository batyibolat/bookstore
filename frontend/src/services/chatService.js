// frontend/src/services/chatService.js
import api from './api';

export const chatService = {
  // Отправить сообщение AI консультанту
  sendMessage: async (message, sessionId = null) => {
    try {
      const response = await api.post('/chat/', {
        message,
        session_id: sessionId
      });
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

  // Получить историю чата
  getChatHistory: async (sessionId = null) => {
    try {
      const params = sessionId ? { session_id: sessionId } : {};
      const response = await api.get('/chat/history/', { params });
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

  // Получить рекомендации книг
  getBookRecommendations: async (preferences) => {
    try {
      const response = await api.post('/recommendations/', {
        preferences
      });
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
  }
};