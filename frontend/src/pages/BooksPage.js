// frontend/src/pages/BooksPage.js
import React, { useState, useEffect } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import {
  Container,
  Grid,
  Card,
  CardContent,
  CardMedia,
  CardActions,
  Typography,
  Button,
  TextField,
  Box,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Pagination,
  Chip,
  Rating,
  Alert,
  CircularProgress,
  Snackbar,
  IconButton,
  Badge,
} from '@mui/material';
import { 
  Search, 
  ShoppingCart, 
  Visibility, 
  AddShoppingCart,
  CheckCircle,
  GridView,
  ViewList
} from '@mui/icons-material';
import { bookService } from '../services/bookService';
import { cartService } from '../services/cartService';

const BooksPage = () => {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [category, setCategory] = useState('all');
  const [categories, setCategories] = useState([]);
  const [page, setPage] = useState(1);
  const [error, setError] = useState(null);
  const [snackbar, setSnackbar] = useState({ 
    open: false, 
    message: '', 
    severity: 'success' 
  });
  const [addingToCart, setAddingToCart] = useState({});
  const [cartItemsCount, setCartItemsCount] = useState(0);
  const [viewMode, setViewMode] = useState('grid'); // 'grid' или 'list'

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Получаем категории
        const categoriesResult = await bookService.getCategories();
        if (categoriesResult.success) {
          setCategories(categoriesResult.data);
        }

        // Получаем книги
        const booksResult = await bookService.getBooks();
        if (booksResult.success) {
          setBooks(booksResult.data || []);
        } else {
          setError('Не удалось загрузить книги');
        }

        // Загружаем количество товаров в корзине
        await loadCartSummary();
      } catch (err) {
        setError('Ошибка при загрузке данных');
        console.error('Error fetching data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const loadCartSummary = async () => {
    try {
      const response = await cartService.getCart();
      if (response.success) {
        const totalItems = response.data.items?.reduce((sum, item) => sum + item.quantity, 0) || 0;
        setCartItemsCount(totalItems);
      }
    } catch (error) {
      console.error('Error loading cart summary:', error);
    }
  };

  const filteredBooks = books.filter(book => {
    const matchesSearch = book.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         book.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = category === 'all' || book.category?.slug === category;
    return matchesSearch && matchesCategory;
  });

  const handleAddToCart = async (bookId, bookTitle) => {
    setAddingToCart(prev => ({ ...prev, [bookId]: true }));
    
    try {
      const result = await cartService.addToCart(bookId);
      
      if (result.success) {
        await loadCartSummary();
        
        setSnackbar({
          open: true,
          message: `"${bookTitle}" добавлена в корзину!`,
          severity: 'success'
        });
      } else {
        setSnackbar({
          open: true,
          message: result.error?.detail || 'Ошибка при добавлении в корзину',
          severity: 'error'
        });
      }
    } catch (err) {
      console.error('Error adding to cart:', err);
      setSnackbar({
        open: true,
        message: 'Ошибка при добавлении в корзину',
        severity: 'error'
      });
    } finally {
      setAddingToCart(prev => ({ ...prev, [bookId]: false }));
    }
  };

  const handleQuickAdd = async (bookId, bookTitle, event) => {
    event.stopPropagation();
    event.preventDefault();
    await handleAddToCart(bookId, bookTitle);
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const isBookInCart = (bookId) => {
    return false;
  };

  const CartIconWithBadge = () => (
    <Badge badgeContent={cartItemsCount} color="error" overlap="circular">
      <ShoppingCart />
    </Badge>
  );

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ py: 4, textAlign: 'center' }}>
        <CircularProgress />
        <Typography sx={{ mt: 2 }}>Загрузка книг...</Typography>
      </Container>
    );
  }

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" gutterBottom sx={{ mb: 0 }}>
          Каталог книг
        </Typography>
        <Button
          component={RouterLink}
          to="/cart"
          variant="outlined"
          startIcon={<CartIconWithBadge />}
        >
          Корзина {cartItemsCount > 0 && `(${cartItemsCount})`}
        </Button>
      </Box>

      <Box sx={{
        backgroundColor: 'white',
        borderRadius: '16px',
        p: 3,
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
        mb: 4,
      }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              placeholder="Поиск книг, авторов, жанров..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: <Search sx={{ mr: 1, color: 'text.secondary' }} />,
                sx: { borderRadius: '12px' },
              }}
            />
          </Grid>
          <Grid item xs={6} md={3}>
            <FormControl fullWidth>
              <Select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                sx={{ borderRadius: '12px' }}
              >
                <MenuItem value="all">Все категории</MenuItem>
                {categories.map((cat) => (
                  <MenuItem key={cat.id} value={cat.slug}>
                    {cat.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={6} md={3}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Box sx={{
                display: 'flex',
                gap: 1,
                '& button': {
                  minWidth: 40,
                  height: 40,
                  borderRadius: '8px',
                  border: '1px solid',
                  borderColor: 'divider',
                  backgroundColor: 'white',
                  '&.active': {
                    backgroundColor: 'primary.main',
                    color: 'white',
                    borderColor: 'primary.main',
                  },
                },
              }}>
                <IconButton
                  className={viewMode === 'grid' ? 'active' : ''}
                  onClick={() => setViewMode('grid')}
                >
                  <GridView />
                </IconButton>
                <IconButton
                  className={viewMode === 'list' ? 'active' : ''}
                  onClick={() => setViewMode('list')}
                >
                  <ViewList />
                </IconButton>
              </Box>
              <Typography variant="body2" color="text.secondary">
                {filteredBooks.length} книг
              </Typography>
            </Box>
          </Grid>
        </Grid>
      </Box>

      {viewMode === 'grid' ? (
        <Grid container spacing={3} sx={{ display: 'flex', alignItems: 'stretch' }}>
          {filteredBooks.length > 0 ? (
            filteredBooks.map((book) => {
              const isAdding = addingToCart[book.id];
              const inCart = isBookInCart(book.id);
              
              return (
                <Grid item key={book.id} xs={12} sm={6} md={4} lg={3} sx={{ display: 'flex' }}>
                  <Card sx={{ 
                    width: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    position: 'relative',
                    transition: 'transform 0.2s',
                    '&:hover': {
                      transform: 'translateY(-4px)',
                      boxShadow: 3
                    }
                  }}>
                    {book.discount_price && (
                      <Chip
                        label={`-${Math.round((1 - book.discount_price / book.price) * 100)}%`}
                        color="error"
                        size="small"
                        sx={{
                          position: 'absolute',
                          top: 8,
                          right: 8,
                          zIndex: 1
                        }}
                      />
                    )}

                    <Box sx={{ 
                      position: 'relative',
                      height: 200, // ФИКСИРОВАННАЯ высота изображения
                      flexShrink: 0 // Не сжимается
                    }}>
                      <CardMedia
                        component="img"
                        height="200"
                        image={book.cover_image_url || 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400'}
                        alt={book.title}
                        sx={{ 
                          objectFit: 'cover',
                          width: '100%',
                          height: '100%'
                        }}
                      />
                      <IconButton
                        sx={{
                          position: 'absolute',
                          bottom: 8,
                          right: 8,
                          backgroundColor: 'white',
                          '&:hover': {
                            backgroundColor: 'primary.light',
                            color: 'white'
                          }
                        }}
                        size="small"
                        onClick={(e) => handleQuickAdd(book.id, book.title, e)}
                        disabled={isAdding || book.stock_quantity <= 0}
                        title="Добавить в корзину"
                      >
                        {isAdding ? (
                          <CircularProgress size={20} />
                        ) : inCart ? (
                          <CheckCircle color="success" />
                        ) : (
                          <AddShoppingCart />
                        )}
                      </IconButton>
                    </Box>

                    <CardContent sx={{ 
                      flex: '1 0 auto', // Занимает оставшееся пространство
                      display: 'flex',
                      flexDirection: 'column',
                      p: 2,
                      pb: 1
                    }}>
                      <Typography 
                        gutterBottom 
                        variant="h6" 
                        component="h2"
                        sx={{
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden',
                          minHeight: '3em', // Минимальная высота для 2 строк
                          mb: 1
                        }}
                      >
                        {book.title}
                      </Typography>
                      
                      <Typography 
                        variant="body2" 
                        color="text.secondary" 
                        sx={{
                          display: '-webkit-box',
                          WebkitLineClamp: 1,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden',
                          mb: 1
                        }}
                      >
                        {book.authors?.join(', ') || 'Автор неизвестен'}
                      </Typography>
                      
                      <Box sx={{ mb: 1 }}>
                        {book.stock_quantity > 0 ? (
                          <Chip 
                            label={`В наличии: ${book.stock_quantity} шт.`} 
                            size="small" 
                            color="success" 
                            variant="outlined"
                          />
                        ) : (
                          <Chip 
                            label="Нет в наличии" 
                            size="small" 
                            color="error" 
                            variant="outlined"
                          />
                        )}
                      </Box>

                      {book.rating && (
                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                          <Rating value={book.rating} readOnly size="small" precision={0.5} />
                          <Typography variant="body2" sx={{ ml: 1 }}>
                            {book.rating}
                          </Typography>
                        </Box>
                      )}
                      
                      <Typography 
                        variant="body2" 
                        color="text.secondary"
                        sx={{
                          display: '-webkit-box',
                          WebkitLineClamp: 3,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden',
                          flex: 1, // Занимает всё доступное пространство
                          mb: 1
                        }}
                      >
                        {book.description?.substring(0, 100)}...
                      </Typography>
                      
                      {book.category && (
                        <Chip
                          label={book.category.name}
                          size="small"
                          sx={{ mb: 1 }}
                        />
                      )}
                      
                      <Box sx={{ 
                        display: 'flex', 
                        alignItems: 'center',
                        mt: 'auto' // Прижимает к низу
                      }}>
                        {book.discount_price ? (
                          <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                            <Typography
                              variant="h6"
                              color="primary"
                              sx={{ fontWeight: 'bold' }}
                            >
                              {book.discount_price} ₸
                            </Typography>
                            <Typography
                              variant="body2"
                              sx={{ 
                                textDecoration: 'line-through', 
                                color: 'text.secondary',
                                fontSize: '0.875rem'
                              }}
                            >
                              {book.price} ₸
                            </Typography>
                          </Box>
                        ) : (
                          <Typography
                            variant="h6"
                            color="primary"
                            sx={{ fontWeight: 'bold' }}
                          >
                            {book.price} ₸
                          </Typography>
                        )}
                      </Box>
                    </CardContent>
                    
                    <CardActions sx={{ 
                      p: 2,
                      pt: 0,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 1,
                      flexShrink: 0 // Фиксированная высота для кнопок
                    }}>
                      <Button
                        size="small"
                        startIcon={<ShoppingCart />}
                        onClick={() => handleAddToCart(book.id, book.title)}
                        fullWidth
                        variant="contained"
                        disabled={isAdding || book.stock_quantity <= 0}
                      >
                        {isAdding ? (
                          <>Добавление...</>
                        ) : book.stock_quantity <= 0 ? (
                          'Нет в наличии'
                        ) : inCart ? (
                          'В корзине'
                        ) : (
                          'В корзину'
                        )}
                      </Button>
                      <Button
                        component={RouterLink}
                        to={`/books/${book.slug}`}
                        size="small"
                        startIcon={<Visibility />}
                        fullWidth
                        variant="outlined"
                      >
                        Подробнее
                      </Button>
                    </CardActions>
                  </Card>
                </Grid>
              );
            })
          ) : (
            <Grid item xs={12}>
              <Alert severity="info">
                {searchTerm ? 'По вашему запросу ничего не найдено' : 'Книги не найдены'}
              </Alert>
              {searchTerm && (
                <Box sx={{ textAlign: 'center', mt: 2 }}>
                  <Button
                    variant="outlined"
                    onClick={() => setSearchTerm('')}
                  >
                    Сбросить поиск
                  </Button>
                </Box>
              )}
            </Grid>
          )}
        </Grid>
      ) : (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {filteredBooks.length > 0 ? (
            filteredBooks.map((book) => {
              const isAdding = addingToCart[book.id];
              
              return (
                <Card key={book.id} sx={{
                  display: 'flex',
                  gap: 3,
                  p: 3,
                  border: '1px solid',
                  borderColor: 'divider',
                  borderRadius: '16px',
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    transform: 'translateX(4px)',
                    borderColor: 'primary.main',
                    boxShadow: '0 4px 12px rgba(37, 99, 235, 0.1)',
                  },
                }}>
                  <Box sx={{ width: 100, height: 150, flexShrink: 0 }}>
                    <img
                      src={book.cover_image_url || 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400'}
                      alt={book.title}
                      style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '8px' }}
                    />
                  </Box>
                  <Box sx={{ flex: 1 }}>
                    <Typography variant="h6" fontWeight={600} mb={1}>
                      {book.title}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" mb={2}>
                      {book.authors?.join(', ') || 'Автор неизвестен'}
                    </Typography>
                    <Typography variant="body1" mb={2} noWrap>
                      {book.description?.substring(0, 200)}...
                    </Typography>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Typography variant="h6" color="primary" fontWeight={700}>
                        {book.discount_price || book.price} ₸
                        {book.discount_price && (
                          <Typography
                            variant="body2"
                            sx={{ 
                              textDecoration: 'line-through', 
                              color: 'text.secondary',
                              fontSize: '0.875rem',
                              ml: 1
                            }}
                            component="span"
                          >
                            {book.price} ₸
                          </Typography>
                        )}
                      </Typography>
                      <Box sx={{ display: 'flex', gap: 1 }}>
                        <Button
                          component={RouterLink}
                          to={`/books/${book.slug}`}
                          variant="outlined"
                          size="small"
                        >
                          Подробнее
                        </Button>
                        <Button
                          variant="contained"
                          size="small"
                          startIcon={<ShoppingCart />}
                          onClick={() => handleAddToCart(book.id, book.title)}
                          disabled={isAdding || book.stock_quantity <= 0}
                        >
                          {isAdding ? 'Добавление...' : 'В корзину'}
                        </Button>
                      </Box>
                    </Box>
                  </Box>
                </Card>
              );
            })
          ) : (
            <Alert severity="info">
              {searchTerm ? 'По вашему запросу ничего не найдено' : 'Книги не найдены'}
            </Alert>
          )}
        </Box>
      )}

      {viewMode === 'grid' && filteredBooks.length > 0 && (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
          <Pagination
            count={Math.ceil(filteredBooks.length / 8)}
            page={page}
            onChange={(e, value) => setPage(value)}
            color="primary"
          />
        </Box>
      )}

      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert 
          onClose={handleCloseSnackbar} 
          severity={snackbar.severity} 
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Container>
  );
};

export default BooksPage;