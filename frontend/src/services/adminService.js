// frontend/src/services/adminService.js
import api from './api';

export const adminService = {
  // Получить все заказы (админ)
  async getOrders(params = {}) {
    try {
      const response = await api.get('/admin/orders/', { params });
      return {
        success: true,
        data: response.data.results || response.data || [],
        count: response.data.count || response.data.length || 0
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data || { detail: error.message }
      };
    }
  },

  // Получить детали заказа
  async getOrder(orderId) {
    try {
      const response = await api.get(`/admin/orders/${orderId}/`);
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data || { detail: error.message }
      };
    }
  },

  // Обновить статус заказа
  async updateOrderStatus(orderId, status) {
    try {
      const response = await api.patch(`/admin/orders/${orderId}/update_status/`, { status });
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data || { detail: error.message }
      };
    }
  },

  // Получить статистику
  async getStatistics() {
    try {
      const response = await api.get('/admin/orders/statistics/');
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data || { detail: error.message }
      };
    }
  },

  // Получить статистику магазина (общую)
  async getStoreStats() {
    try {
      const response = await api.get('/admin/stats/');
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data || { detail: error.message }
      };
    }
  },

  // Получить всех пользователей
  async getUsers() {
    try {
      const response = await api.get('/users/');
      return {
        success: true,
        data: response.data.results || response.data || [],
        count: response.data.count || response.data.length || 0
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data || { detail: error.message }
      };
    }
  },

  // Получить все книги (админ)
  async getBooksAdmin(params = {}) {
    try {
      const response = await api.get('/books/', { params });
      return {
        success: true,
        data: response.data.results || response.data || [],
        count: response.data.count || response.data.length || 0
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data || { detail: error.message }
      };
    }
  },

  // Удалить заказ
  async deleteOrder(orderId) {
    try {
      await api.delete(`/admin/orders/${orderId}/`);
      return {
        success: true,
        message: 'Заказ успешно удален'
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data || { detail: error.message }
      };
    }
  }
};