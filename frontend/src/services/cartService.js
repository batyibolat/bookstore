import api from './api';

export const cartService = {
  async getCart() {
    try {
      const response = await api.get('cart/');
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data || error.message
      };
    }
  },

  async addToCart(bookId, quantity = 1) {
    try {
      const response = await api.post('cart/add_item/', {
        book_id: bookId,
        quantity
      });
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data || error.message
      };
    }
  },

  async updateCartItem(itemId, quantity) {
    try {
      const response = await api.post('cart/update_item/', {
        item_id: itemId,
        quantity
      });
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data || error.message
      };
    }
  },

  // Удаление из корзины
  async removeFromCart(itemId) {
    try {
      const response = await api.post('cart/remove_item/', {
        item_id: itemId
      });
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data || error.message
      };
    }
  },

  // Очистка корзины
  async clearCart() {
    try {
      const response = await api.post('cart/clear/');
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data || error.message
      };
    }
  }
};