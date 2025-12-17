import React, { useState, useEffect } from 'react';
import IconButton from '@mui/material/IconButton';

import {
  Container,
  Paper,
  Typography,
  TextField,
  Button,
  Grid,
  Box,
  Alert,
  CircularProgress,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  Chip,
  OutlinedInput,
  Checkbox,
  ListItemText,
  FormControlLabel,
  Divider
} from '@mui/material';
import { useNavigate, useParams } from 'react-router-dom';
import { Save as SaveIcon, ArrowBack as ArrowBackIcon } from '@mui/icons-material';
import { adminBookService } from '../../services/adminBookService';
import { bookService } from '../../services/bookService';

const BookEditForm = () => {
  const navigate = useNavigate();
  const { slug } = useParams();
  
  const [loading, setLoading] = useState(false);
  const [loadingBook, setLoadingBook] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  const [categories, setCategories] = useState([]);
  const [authors, setAuthors] = useState([]);
  
  const [formData, setFormData] = useState({
    title: '',
    slug: '',
    description: '',
    price: '',
    discount_price: '',
    stock_quantity: '',
    pages: '',
    publication_date: '',
    category: '',
    author_ids: [],
    isbn: '',
    cover_image_url: '',
    is_featured: false
  });

  // Загрузка данных книги и справочников
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoadingBook(true);
        
        const [bookRes, categoriesRes, authorsRes] = await Promise.all([
          adminBookService.getBookForEdit(slug),
          bookService.getCategories(),
          bookService.getAuthors()
        ]);
        
        if (bookRes.success) {
          const book = bookRes.data;
          setFormData({
            title: book.title || '',
            slug: book.slug || '',
            description: book.description || '',
            price: book.price || '',
            discount_price: book.discount_price || '',
            stock_quantity: book.stock_quantity || '',
            pages: book.pages || '',
            publication_date: book.publication_date || '',
            category: book.category?.id || book.category || '',
            author_ids: Array.isArray(book.authors) 
              ? book.authors.map(author => author.id || author)
              : [],
            isbn: book.isbn || '',
            cover_image_url: book.cover_image_url || '',
            is_featured: book.is_featured || false
          });
        } else {
          setError('Книга не найдена');
        }
        
        if (categoriesRes.success) setCategories(categoriesRes.data);
        if (authorsRes.success) setAuthors(authorsRes.data);
        
      } catch (err) {
        setError('Ошибка загрузки данных');
      } finally {
        setLoadingBook(false);
      }
    };
    
    fetchData();
  }, [slug]);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleAuthorsChange = (event) => {
    const {
      target: { value },
    } = event;
    
    setFormData(prev => ({
      ...prev,
      author_ids: typeof value === 'string' ? value.split(',') : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');
    
    try {
      // Преобразуем данные для отправки
      const bookData = {
        ...formData,
        price: parseFloat(formData.price),
        discount_price: formData.discount_price ? parseFloat(formData.discount_price) : null,
        stock_quantity: parseInt(formData.stock_quantity),
        pages: formData.pages ? parseInt(formData.pages) : null,
        author_ids: formData.author_ids.map(id => parseInt(id))
      };
      
      const result = await adminBookService.updateBook(slug, bookData);
      
      if (result.success) {
        setSuccess(result.message || 'Книга успешно обновлена!');
        
        // Перенаправление через 2 секунды
        setTimeout(() => {
          navigate('/admin/books');
        }, 2000);
      } else {
        setError(result.error.detail || 'Ошибка обновления книги');
      }
    } catch (err) {
      setError('Произошла ошибка при обновлении книги');
    } finally {
      setLoading(false);
    }
  };

  if (loadingBook) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4, textAlign: 'center' }}>
        <CircularProgress />
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Paper sx={{ p: 4 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
          <IconButton onClick={() => navigate('/admin/books')} sx={{ mr: 2 }}>
            <ArrowBackIcon />
          </IconButton>
          <Typography variant="h4" component="h1">
            Редактировать книгу
          </Typography>
        </Box>
        
        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}
        
        {success && (
          <Alert severity="success" sx={{ mb: 3 }}>
            {success}
          </Alert>
        )}
        
        <form onSubmit={handleSubmit}>
          <Grid container spacing={3}>
            {/* Форма аналогичная BookCreateForm */}
            {/* Используйте ту же структуру, что и в BookCreateForm */}
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom>
                Основная информация
              </Typography>
              <Divider />
            </Grid>
            
            <Grid item xs={12} md={8}>
              <TextField
                required
                fullWidth
                label="Название книги"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                variant="outlined"
              />
            </Grid>
            
            <Grid item xs={12} md={4}>
              <TextField
                required
                fullWidth
                label="URL-адрес (slug)"
                name="slug"
                value={formData.slug}
                onChange={handleInputChange}
                variant="outlined"
              />
            </Grid>
            
            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={4}
                label="Описание"
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                variant="outlined"
              />
            </Grid>
            
            {/* Остальные поля формы */}
            {/* ... (повторите структуру из BookCreateForm) ... */}
            
            <Grid item xs={12}>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={formData.is_featured}
                    onChange={handleInputChange}
                    name="is_featured"
                  />
                }
                label="Рекомендуемая книга (отображать на главной)"
              />
            </Grid>
            
            {/* Кнопки действий */}
            <Grid item xs={12}>
              <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
                <Button
                  variant="outlined"
                  onClick={() => navigate('/admin/books')}
                  disabled={loading}
                >
                  Отмена
                </Button>
                <Button
                  type="submit"
                  variant="contained"
                  disabled={loading}
                  startIcon={loading ? <CircularProgress size={20} /> : <SaveIcon />}
                >
                  {loading ? 'Сохранение...' : 'Сохранить изменения'}
                </Button>
              </Box>
            </Grid>
          </Grid>
        </form>
      </Paper>
    </Container>
  );
};

export default BookEditForm;