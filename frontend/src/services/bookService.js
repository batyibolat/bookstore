import api from './api';

export const bookService = {
  async getBooks(params = {}) {
    try {
      const response = await api.get('/books/', { params });
      return {
        success: true,
        data: Array.isArray(response.data) ? response.data : (response.data.results || []),
        count: response.data.count || response.data.length || 0
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data || { detail: error.message }
      };
    }
  },

  async getBook(slug) {
    try {
      const response = await api.get(`/books/${slug}/`);
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data || { detail: 'Книга не найдена' }
      };
    }
  },

  async getFeaturedBooks() {
    try {
      const response = await api.get('/books/featured/');
      return {
        success: true,
        data: response.data || []
      };
    } catch (error) {
      return await this.getBooks({ limit: 8 });
    }
  },

  async getCategories() {
    try {
      const response = await api.get('/categories/');
      return {
        success: true,
        data: response.data || []
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data || { detail: error.message }
      };
    }
  },

  async getAuthors() {
    try {
      const response = await api.get('/authors/');
      return {
        success: true,
        data: response.data || []
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data || { detail: error.message }
      };
    }
  },

  async searchBooks(query) {
    return await this.getBooks({ search: query });
  },

  async createReview(bookId, rating, comment = '') {
    try {
      const response = await api.post('/reviews/', {
        book: bookId,
        rating,
        comment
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

  async getBookReviews(bookId) {
    try {
      const response = await api.get('/reviews/', { params: { book: bookId } });
      return {
        success: true,
        data: response.data || []
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data || { detail: error.message }
      };
    }
  }
};