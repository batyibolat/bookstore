// frontend/src/services/orderService.js
import api from './api';

export const orderService = {
  // Получить все заказы пользователя
  async getOrders() {
    try {
      const response = await api.get('/orders/user_orders/');
      return {
        success: true,
        data: response.data.results || response.data || [],
        count: response.data.count || (Array.isArray(response.data) ? response.data.length : 0)
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data || { detail: error.message }
      };
    }
  },

  // Получить конкретный заказ
  async getOrder(orderId) {
    try {
      const response = await api.get(`/orders/${orderId}/`);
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

  // Создать заказ
  async createOrder(orderData) {
    try {
      const response = await api.post('/orders/', orderData);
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

  // Отменить заказ
  async cancelOrder(orderId) {
    try {
      const response = await api.patch(`/orders/${orderId}/`, {
        status: 'cancelled'
      });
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

  // Повторить заказ
  async repeatOrder(orderId) {
    try {
      // Получаем детали заказа
      const orderResponse = await this.getOrder(orderId);
      if (!orderResponse.success) {
        return orderResponse;
      }
      
      const order = orderResponse.data;
      
      // Добавляем все книги из заказа в корзину
      const promises = order.items.map(item =>
        api.post('/cart/add_item/', {
          book_id: item.book.id,
          quantity: item.quantity
        })
      );
      
      await Promise.all(promises);
      
      return {
        success: true,
        message: 'Все товары добавлены в корзину'
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data || { detail: error.message }
      };
    }
  },

  // Скачать счет (заглушка - нужно реализовать на бэкенде)
  async downloadInvoice(orderId) {
    try {
      // TODO: Реализовать генерацию PDF на бэкенде
      console.log(`Генерация счета для заказа ${orderId}`);
      
      // Временное решение - создаем текстовый файл
      const invoiceText = `Счет для заказа ${orderId}\n\nДата: ${new Date().toLocaleDateString()}`;
      const blob = new Blob([invoiceText], { type: 'text/plain' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `invoice_${orderId}.txt`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      
      return {
        success: true,
        message: 'Счет успешно скачан'
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }
};