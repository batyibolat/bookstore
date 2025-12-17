import api from './api';

export const adminBookService = {
    // Получить список книг (админ)
  async getBooksAdmin() {
    try {
        const response = await api.get('/books/');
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

  // Создать книгу
  async createBook(bookData) {
    try {
      const response = await api.post('/books/', bookData);
      return {
        success: true,
        data: response.data,
        message: 'Книга успешно создана'
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data || { detail: error.message }
      };
    }
  },

  // Обновить книгу
  async updateBook(slug, bookData) {
    try {
      const response = await api.put(`/books/${slug}/`, bookData);
      return {
        success: true,
        data: response.data,
        message: 'Книга успешно обновлена'
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data || { detail: error.message }
      };
    }
  },

  // Удалить книгу
  async deleteBook(slug) {
    try {
      await api.delete(`/books/${slug}/`);
      return {
        success: true,
        message: 'Книга успешно удалена'
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data || { detail: error.message }
      };
    }
  },

  // Получить книгу для редактирования
  async getBookForEdit(slug) {
    try {
      const response = await api.get(`/books/${slug}/`);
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
  }
};
