import React, { useState, useEffect } from 'react';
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
  Divider,
  IconButton
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { Add as AddIcon, Delete as DeleteIcon } from '@mui/icons-material';
import { adminBookService } from '../../services/adminBookService';
import { bookService } from '../../services/bookService';

const BookCreateForm = () => {
  const navigate = useNavigate();
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  const [categories, setCategories] = useState([]);
  const [authors, setAuthors] = useState([]);
  const [loadingData, setLoadingData] = useState(true);
  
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

  // Загрузка категорий и авторов
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [categoriesRes, authorsRes] = await Promise.all([
          bookService.getCategories(),
          bookService.getAuthors()
        ]);
        
        if (categoriesRes.success) setCategories(categoriesRes.data);
        if (authorsRes.success) setAuthors(authorsRes.data);
      } catch (err) {
        setError('Ошибка загрузки данных');
      } finally {
        setLoadingData(false);
      }
    };
    
    fetchData();
  }, []);

  // Автогенерация slug из названия
  const generateSlug = (title) => {
    return title
      .toLowerCase()
      .replace(/[^\w\s]/gi, '')
      .replace(/\s+/g, '-');
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    if (name === 'title') {
      // Автогенерация slug при изменении названия
      setFormData(prev => ({
        ...prev,
        title: value,
        slug: prev.slug || generateSlug(value)
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: type === 'checkbox' ? checked : value
      }));
    }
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
        authors: formData.author_ids.map(id => parseInt(id))
      };
      
      const result = await adminBookService.createBook(bookData);
      
      if (result.success) {
        setSuccess(result.message || 'Книга успешно создана!');
        
        // Сброс формы через 2 секунды
        setTimeout(() => {
          setFormData({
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
          navigate('/admin/books');
        }, 2000);
      } else {
        setError(result.error.detail || 'Ошибка создания книги');
      }
    } catch (err) {
      setError('Произошла ошибка при создании книги');
    } finally {
      setLoading(false);
    }
  };

  if (loadingData) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4 }}>
        <CircularProgress />
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Paper sx={{ p: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Добавить новую книгу
        </Typography>
        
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
            {/* Основная информация */}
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
                fullWidth
                label="URL-адрес (slug)"
                name="slug"
                value={formData.slug}
                onChange={handleInputChange}
                variant="outlined"
                helperText="Оставьте пустым для автогенерации"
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
            
            {/* Цены и количество */}
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom>
                Цены и количество
              </Typography>
              <Divider />
            </Grid>
            
            <Grid item xs={12} md={4}>
              <TextField
                required
                fullWidth
                type="number"
                label="Цена (₸)"
                name="price"
                value={formData.price}
                onChange={handleInputChange}
                variant="outlined"
                InputProps={{ inputProps: { min: 0, step: 0.01 } }}
              />
            </Grid>
            
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                type="number"
                label="Цена со скидкой (₸)"
                name="discount_price"
                value={formData.discount_price}
                onChange={handleInputChange}
                variant="outlined"
                InputProps={{ inputProps: { min: 0, step: 0.01 } }}
                helperText="Оставьте пустым, если нет скидки"
              />
            </Grid>
            
            <Grid item xs={12} md={4}>
              <TextField
                required
                fullWidth
                type="number"
                label="Количество на складе"
                name="stock_quantity"
                value={formData.stock_quantity}
                onChange={handleInputChange}
                variant="outlined"
                InputProps={{ inputProps: { min: 0 } }}
              />
            </Grid>
            
            {/* Детали книги */}
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom>
                Детали книги
              </Typography>
              <Divider />
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                type="number"
                label="Количество страниц"
                name="pages"
                value={formData.pages}
                onChange={handleInputChange}
                variant="outlined"
                InputProps={{ inputProps: { min: 1 } }}
              />
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                type="date"
                label="Дата публикации"
                name="publication_date"
                value={formData.publication_date}
                onChange={handleInputChange}
                variant="outlined"
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="ISBN"
                name="isbn"
                value={formData.isbn}
                onChange={handleInputChange}
                variant="outlined"
              />
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="URL обложки"
                name="cover_image_url"
                value={formData.cover_image_url}
                onChange={handleInputChange}
                variant="outlined"
                helperText="Ссылка на изображение обложки"
              />
            </Grid>
            
            {/* Категория и авторы */}
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom>
                Категория и авторы
              </Typography>
              <Divider />
            </Grid>
            
            <Grid item xs={12} md={6}>
              <FormControl fullWidth required>
                <InputLabel>Категория</InputLabel>
                <Select
                  name="category"
                  value={formData.category}
                  onChange={handleInputChange}
                  label="Категория"
                >
                  {categories.map((category) => (
                    <MenuItem key={category.id} value={category.id}>
                      {category.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <FormControl fullWidth required>
                <InputLabel>Авторы</InputLabel>
                <Select
                  multiple
                  name="author_ids"
                  value={formData.author_ids}
                  onChange={handleAuthorsChange}
                  input={<OutlinedInput label="Авторы" />}
                  renderValue={(selected) => (
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                      {selected.map((authorId) => {
                        const author = authors.find(a => a.id === authorId);
                        return (
                          <Chip key={authorId} label={author?.name || authorId} />
                        );
                      })}
                    </Box>
                  )}
                >
                  {authors.map((author) => (
                    <MenuItem key={author.id} value={author.id}>
                      <Checkbox checked={formData.author_ids.indexOf(author.id) > -1} />
                      <ListItemText primary={author.name} />
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            
            {/* Дополнительные опции */}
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
                  startIcon={loading ? <CircularProgress size={20} /> : <AddIcon />}
                >
                  {loading ? 'Создание...' : 'Создать книгу'}
                </Button>
              </Box>
            </Grid>
          </Grid>
        </form>
      </Paper>
    </Container>
  );
};

export default BookCreateForm;