// frontend/src/pages/BookDetailPage.js
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Container,
  Grid,
  Card,
  CardContent,
  CardMedia,
  Typography,
  Button,
  Box,
  Rating,
  Chip,
  TextField,
  Divider,
  Alert,
  Tabs,
  Tab,
  Paper,
  CircularProgress,
  Snackbar,
  IconButton,
  Badge,
  Stack,
  Fade,
  Grow,
  Zoom,
  useTheme,
  useMediaQuery,
  alpha,
  CardActionArea,
  CardActions,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Avatar,
  Container as MuiContainer,
} from '@mui/material';
import {
  ShoppingCart,
  ArrowBack,
  LocalLibrary,
  Share,
  Favorite,
  AddShoppingCart,
  CheckCircle,
  Search,
  ArrowUpward,
  ExpandMore,
  Bookmark,
  BookmarkBorder,
  ArrowForward,
  TrendingUp,
  Star,
  StarBorder,
  Book,
  Person,
  CalendarToday,
  Language,
  Scale,
  Height,
  LocalShipping,
  Security,
  Receipt,
  ChevronRight,
} from '@mui/icons-material';
import { bookService } from '../services/bookService';
import { cartService } from '../services/cartService';

const BookDetailPage = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const { slug } = useParams();
  const navigate = useNavigate();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [tabValue, setTabValue] = useState(0);
  const [reviews, setReviews] = useState([]);
  const [error, setError] = useState('');
  const [notification, setNotification] = useState({ open: false, message: '', severity: 'success' });
  const [addingToCart, setAddingToCart] = useState(false);
  const [cartItemsCount, setCartItemsCount] = useState(0);
  const [similarBooks, setSimilarBooks] = useState([]);
  const [expandedSpec, setExpandedSpec] = useState(false);
  
  const [newReview, setNewReview] = useState({
    rating: 5,
    comment: '',
  });

  useEffect(() => {
    fetchBookData();
    loadCartSummary();
    window.scrollTo(0, 0);
  }, [slug]);

  const fetchBookData = async () => {
    setLoading(true);
    setError('');
    
    try {
      const bookResult = await bookService.getBook(slug);
      
      if (bookResult.success) {
        setBook(bookResult.data);
        
        if (bookResult.data.id) {
          const reviewsResult = await bookService.getBookReviews(bookResult.data.id);
          if (reviewsResult.success) {
            setReviews(reviewsResult.data);
          }
        }
        
        if (bookResult.data.category?.slug) {
          const similarResult = await bookService.getBooksByCategory(bookResult.data.category.slug, 4);
          if (similarResult.success) {
            setSimilarBooks(similarResult.data || []);
          }
        }
      } else {
        setError(bookResult.error?.detail || 'Не удалось загрузить информацию о книге');
      }
    } catch (err) {
      setError('Произошла ошибка при загрузке данных');
      console.error('Ошибка загрузки книги:', err);
    } finally {
      setLoading(false);
    }
  };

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

  const handleAddToCart = async () => {
    if (!book) return;
    
    setAddingToCart(true);
    
    try {
      const result = await cartService.addToCart(book.id, quantity);
      
      if (result.success) {
        await loadCartSummary();
        
        setNotification({
          open: true,
          message: `"${book.title}" добавлена в корзину!`,
          severity: 'success'
        });
      } else {
        setNotification({
          open: true,
          message: result.error?.detail || 'Ошибка при добавлении в корзину',
          severity: 'error'
        });
      }
    } catch (err) {
      console.error('Error adding to cart:', err);
      setNotification({
        open: true,
        message: 'Ошибка при добавлении в корзину',
        severity: 'error'
      });
    } finally {
      setAddingToCart(false);
    }
  };

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  const handleReviewSubmit = async () => {
    if (newReview.comment.trim() && book?.id) {
      try {
        const result = await bookService.createReview(
          book.id,
          newReview.rating,
          newReview.comment
        );
        
        if (result.success) {
          const reviewsResult = await bookService.getBookReviews(book.id);
          if (reviewsResult.success) {
            setReviews(reviewsResult.data);
          }
          
          setNewReview({ rating: 5, comment: '' });
          setNotification({
            open: true,
            message: 'Ваш отзыв успешно добавлен',
            severity: 'success'
          });
        } else {
          setNotification({
            open: true,
            message: result.error?.detail || 'Не удалось добавить отзыв',
            severity: 'error'
          });
        }
      } catch (err) {
        setNotification({
          open: true,
          message: 'Произошла ошибка при добавлении отзыва',
          severity: 'error'
        });
      }
    }
  };

  const handleCloseNotification = () => {
    setNotification({ ...notification, open: false });
  };

  const handleQuickAddToCart = async (bookId, bookTitle, event) => {
    event.stopPropagation();
    event.preventDefault();
    
    try {
      const result = await cartService.addToCart(bookId, 1);
      
      if (result.success) {
        await loadCartSummary();
        setNotification({
          open: true,
          message: `"${bookTitle}" добавлена в корзину!`,
          severity: 'success'
        });
      }
    } catch (err) {
      console.error('Error adding to cart:', err);
    }
  };

  const formatBookData = (bookData) => {
    if (!bookData) return null;
    
    return {
      id: bookData.id,
      title: bookData.title || bookData.name || '',
      author: bookData.authors?.map(a => a.name).join(', ') || bookData.authors?.join(', ') || 'Автор неизвестен',
      authors: bookData.authors?.map(a => a.name) || [bookData.author?.name],
      price: bookData.price || 0,
      discount_price: bookData.discount_price || bookData.discountPrice,
      category: bookData.category || {},
      rating: bookData.average_rating || bookData.rating || 0,
      review_count: bookData.review_count || bookData.total_ratings || 0,
      description: bookData.short_description || bookData.description || '',
      full_description: bookData.full_description || bookData.description || '',
      isbn: bookData.isbn || 'Не указан',
      pages: bookData.pages || 0,
      publication_year: bookData.publication_year || bookData.publication_date || 'Не указан',
      publisher: bookData.publisher?.name || bookData.publisher || 'Не указано',
      language: bookData.language || 'Русский',
      cover_type: bookData.cover_type || bookData.coverType || 'Не указан',
      weight: bookData.weight || 0,
      dimensions: bookData.dimensions || 'Не указаны',
      cover_image_url: bookData.cover_image_url || bookData.image_url || bookData.image || bookData.cover_image || 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=600',
      stock_quantity: bookData.stock_quantity || bookData.quantity || 0,
      slug: bookData.slug,
    };
  };

  if (loading) {
    return (
      <Container maxWidth="xl" sx={{ 
        py: 8, 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        minHeight: '60vh' 
      }}>
        <Box sx={{ textAlign: 'center' }}>
          <CircularProgress />
          <Typography sx={{ mt: 2 }} color="text.secondary">
            Загрузка информации о книге...
          </Typography>
        </Box>
      </Container>
    );
  }

  if (error || !book) {
    return (
      <Container maxWidth="xl" sx={{ py: 8 }}>
        <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
          {error || 'Книга не найдена'}
        </Alert>
        <Button
          startIcon={<ArrowBack />}
          onClick={() => navigate('/books')}
          variant="outlined"
          sx={{ borderRadius: 2 }}
        >
          Вернуться к каталогу
        </Button>
      </Container>
    );
  }

  const bookData = formatBookData(book);

  return (
    <Box sx={{ bgcolor: 'background.default', minHeight: '100vh' }}>
      {/* Хедер с кнопками навигации */}
      <Box sx={{ 
        bgcolor: 'background.paper',
        py: 2,
        borderBottom: `1px solid ${theme.palette.divider}`,
      }}>
        <Container maxWidth="xl">
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Button
              startIcon={<ArrowBack />}
              onClick={() => navigate('/books')}
              variant="outlined"
              sx={{ borderRadius: 2 }}
            >
              Назад к каталогу
            </Button>
            
            <Stack direction="row" spacing={2}>
              <IconButton 
                sx={{ 
                  bgcolor: 'primary.light',
                  color: 'white',
                  '&:hover': { bgcolor: 'primary.main' }
                }}
              >
                <Share />
              </IconButton>
              <IconButton 
                sx={{ 
                  bgcolor: 'secondary.light',
                  color: 'white',
                  '&:hover': { bgcolor: 'secondary.main' }
                }}
              >
                <Favorite />
              </IconButton>
              <Badge badgeContent={cartItemsCount} color="error" overlap="circular">
                <Button
                  variant="contained"
                  startIcon={<ShoppingCart />}
                  href="/cart"
                  sx={{ borderRadius: 2 }}
                >
                  Корзина
                </Button>
              </Badge>
            </Stack>
          </Stack>
        </Container>
      </Box>

      {/* Основной контент */}
      <Container maxWidth="xl" sx={{ py: 6 }}>
        <Grid container spacing={4}>
          {/* Левая колонка - изображение */}
          <Grid item xs={12} md={5} lg={4}>
            <Fade in={true}>
              <Box>
                <Card sx={{ 
                  borderRadius: 3, 
                  overflow: 'hidden',
                  boxShadow: theme.shadows[4],
                  position: 'relative',
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    boxShadow: theme.shadows[8],
                    transform: 'translateY(-4px)',
                  }
                }}>
                  {bookData.discount_price && (
                    <Chip
                      label={`-${Math.round((1 - bookData.discount_price / bookData.price) * 100)}%`}
                      color="error"
                      size="medium"
                      sx={{
                        position: 'absolute',
                        top: 16,
                        left: 16,
                        zIndex: 1,
                        fontWeight: 'bold',
                      }}
                    />
                  )}

                  <CardMedia
                    component="img"
                    height="500"
                    image={bookData.cover_image_url}
                    alt={bookData.title}
                    sx={{ 
                      objectFit: 'cover',
                      transition: 'transform 0.5s ease',
                      '&:hover': {
                        transform: 'scale(1.05)',
                      }
                    }}
                  />
                  
                  <CardActions sx={{ 
                    position: 'absolute', 
                    bottom: 16, 
                    right: 16,
                    gap: 1 
                  }}>
                    <IconButton
                      sx={{
                        bgcolor: 'white',
                        boxShadow: theme.shadows[2],
                        '&:hover': {
                          bgcolor: 'primary.main',
                          color: 'white'
                        }
                      }}
                      onClick={(e) => handleQuickAddToCart(bookData.id, bookData.title, e)}
                      disabled={addingToCart || bookData.stock_quantity <= 0}
                    >
                      <AddShoppingCart />
                    </IconButton>
                  </CardActions>
                </Card>

                {/* Статус наличия */}
                <Box sx={{ mt: 3 }}>
                  <Card sx={{ borderRadius: 2, p: 2 }}>
                    <Stack direction="row" justifyContent="space-between" alignItems="center">
                      <Box>
                        <Typography variant="h6" color="text.secondary" gutterBottom>
                          Наличие
                        </Typography>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          {bookData.stock_quantity > 0 ? (
                            <>
                              <CheckCircle color="success" />
                              <Typography variant="body1" fontWeight="medium">
                                В наличии
                              </Typography>
                            </>
                          ) : (
                            <>
                              <CheckCircle color="error" />
                              <Typography variant="body1" color="error" fontWeight="medium">
                                Нет в наличии
                              </Typography>
                            </>
                          )}
                        </Box>
                        {bookData.stock_quantity > 0 && (
                          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                            Осталось: {bookData.stock_quantity} шт.
                          </Typography>
                        )}
                      </Box>
                      <IconButton sx={{ color: 'primary.main' }}>
                        <LocalShipping fontSize="large" />
                      </IconButton>
                    </Stack>
                  </Card>
                </Box>

                {/* Преимущества */}
                <Box sx={{ mt: 3 }}>
                  <Grid container spacing={2}>
                    <Grid item xs={6}>
                      <Card sx={{ 
                        borderRadius: 2, 
                        p: 2, 
                        textAlign: 'center',
                        bgcolor: alpha(theme.palette.success.main, 0.1),
                        border: `1px solid ${alpha(theme.palette.success.main, 0.2)}`
                      }}>
                        <Receipt sx={{ color: 'success.main', mb: 1 }} />
                        <Typography variant="caption" fontWeight="medium" color="success.main">
                          Бесплатный возврат
                        </Typography>
                      </Card>
                    </Grid>
                    <Grid item xs={6}>
                      <Card sx={{ 
                        borderRadius: 2, 
                        p: 2, 
                        textAlign: 'center',
                        bgcolor: alpha(theme.palette.warning.main, 0.1),
                        border: `1px solid ${alpha(theme.palette.warning.main, 0.2)}`
                      }}>
                        <Security sx={{ color: 'warning.main', mb: 1 }} />
                        <Typography variant="caption" fontWeight="medium" color="warning.main">
                          Гарантия качества
                        </Typography>
                      </Card>
                    </Grid>
                  </Grid>
                </Box>
              </Box>
            </Fade>
          </Grid>

          {/* Правая колонка - информация */}
          <Grid item xs={12} md={7} lg={8}>
            <Fade in={true} timeout={500}>
              <Box>
                {/* Категория и теги */}
                <Stack direction="row" spacing={1} sx={{ mb: 3 }}>
                  {bookData.category && (
                    <Chip
                      label={bookData.category.name}
                      color="primary"
                      variant="outlined"
                      size="small"
                    />
                  )}
                </Stack>

                {/* Заголовок */}
                <Typography variant="h3" fontWeight="bold" gutterBottom>
                  {bookData.title}
                </Typography>
                <Typography variant="h5" color="text.secondary" gutterBottom sx={{ mb: 3 }}>
                  {bookData.author}
                </Typography>

                {/* Рейтинг */}
                {bookData.rating > 0 && (
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                    <Rating 
                      value={bookData.rating} 
                      readOnly 
                      precision={0.1}
                      size="large"
                      sx={{ mr: 2 }}
                    />
                    <Typography variant="h6" sx={{ mr: 1 }}>
                      {bookData.rating.toFixed(1)}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      ({bookData.review_count} отзывов)
                    </Typography>
                  </Box>
                )}

                {/* Цена */}
                <Box sx={{ 
                  bgcolor: alpha(theme.palette.primary.main, 0.05), 
                  p: 3, 
                  borderRadius: 3,
                  mb: 4 
                }}>
                  <Stack direction="row" alignItems="center" justifyContent="space-between">
                    <Box>
                      {bookData.discount_price ? (
                        <>
                          <Typography variant="h2" color="primary" fontWeight="bold">
                            {bookData.discount_price.toLocaleString()} ₸
                          </Typography>
                          <Typography
                            variant="h5"
                            sx={{ 
                              textDecoration: 'line-through', 
                              color: 'text.secondary',
                              mt: 1
                            }}
                          >
                            {bookData.price.toLocaleString()} ₸
                          </Typography>
                        </>
                      ) : (
                        <Typography variant="h2" color="primary" fontWeight="bold">
                          {bookData.price.toLocaleString()} ₸
                        </Typography>
                      )}
                    </Box>
                    <Box sx={{ textAlign: 'right' }}>
                      <Typography variant="body2" color="text.secondary">
                        Цена за шт.
                      </Typography>
                      {bookData.discount_price && (
                        <Chip
                          label="Вы экономите"
                          color="success"
                          size="small"
                          variant="outlined"
                          sx={{ mt: 1 }}
                        />
                      )}
                    </Box>
                  </Stack>
                </Box>

                {/* Кнопки действий */}
                <Box sx={{ mb: 4 }}>
                  <Grid container spacing={2} alignItems="center">
                    <Grid item xs={12} sm={4}>
                      <TextField
                        type="number"
                        label="Количество"
                        value={quantity}
                        onChange={(e) => {
                          const value = Math.max(1, Math.min(bookData.stock_quantity, parseInt(e.target.value) || 1));
                          setQuantity(value);
                        }}
                        inputProps={{ min: 1, max: bookData.stock_quantity }}
                        fullWidth
                        disabled={bookData.stock_quantity === 0}
                        variant="outlined"
                        sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                      />
                    </Grid>
                    <Grid item xs={12} sm={8}>
                      <Stack direction="row" spacing={2}>
                        <Button
                          variant="contained"
                          size="large"
                          startIcon={<ShoppingCart />}
                          onClick={handleAddToCart}
                          fullWidth
                          disabled={addingToCart || bookData.stock_quantity === 0}
                          sx={{ 
                            borderRadius: 2,
                            py: 1.5,
                            background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
                            '&:hover': {
                              boxShadow: theme.shadows[4],
                              transform: 'translateY(-2px)',
                            }
                          }}
                        >
                          {addingToCart ? (
                            <CircularProgress size={24} color="inherit" />
                          ) : bookData.stock_quantity > 0 ? (
                            'Добавить в корзину'
                          ) : (
                            'Нет в наличии'
                          )}
                        </Button>
                      </Stack>
                    </Grid>
                  </Grid>
                </Box>
                {bookData.description && (
                  <Card sx={{ borderRadius: 2, p: 3, mb: 4 }}>
                    <Typography variant="h6" gutterBottom color="primary">
                      Краткое описание
                    </Typography>
                    <Typography variant="body1" color="text.primary" paragraph>
                      {bookData.description}
                    </Typography>
                  </Card>
                )}
              </Box>
            </Fade>
          </Grid>
        </Grid>

        {/* Детальная информация с табами */}
        <Box sx={{ mt: 6 }}>
          <Card sx={{ borderRadius: 3, overflow: 'hidden', boxShadow: theme.shadows[4] }}>
            <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
              <Tabs 
                value={tabValue} 
                onChange={handleTabChange}
                variant="fullWidth"
                sx={{
                  '& .MuiTab-root': {
                    py: 3,
                    fontSize: '1rem',
                    fontWeight: 500,
                  }
                }}
              >
                <Tab icon={<Book />} label="Полное описание" />
                <Tab icon={<Scale />} label="Характеристики" />
              </Tabs>
            </Box>

            <Box sx={{ p: 4 }}>
              {/* Полное описание */}
              {tabValue === 0 && (
                <Grow in={true}>
                  <Box>
                    <Typography variant="body1" whiteSpace="pre-line" paragraph sx={{ fontSize: '1.1rem', lineHeight: 1.8 }}>
                      {bookData.full_description || bookData.description || 'Описание отсутствует.'}
                    </Typography>
                    {bookData.full_description
                    }
                  </Box>
                </Grow>
              )}

              {/* Характеристики */}
              {tabValue === 1 && (
                <Grow in={true}>
                  <Grid container spacing={3}>
                    <Grid item xs={12} md={6}>
                      <Card variant="outlined" sx={{ borderRadius: 2, p: 3, height: '100%' }}>
                        <Typography variant="h6" gutterBottom color="primary">
                          Основная информация
                        </Typography>
                        <Stack spacing={2}>
                          <Box>
                            <Typography variant="caption" color="text.secondary">
                              ISBN
                            </Typography>
                            <Typography variant="body1" fontWeight="medium">
                              {bookData.isbn}
                            </Typography>
                          </Box>
                          <Box>
                            <Typography variant="caption" color="text.secondary">
                              Издательство
                            </Typography>
                            <Typography variant="body1" fontWeight="medium">
                              {bookData.publisher}
                            </Typography>
                          </Box>
                          <Box>
                            <Typography variant="caption" color="text.secondary">
                              Год издания
                            </Typography>
                            <Typography variant="body1" fontWeight="medium">
                              {bookData.publication_year}
                            </Typography>
                          </Box>
                          <Box>
                            <Typography variant="caption" color="text.secondary">
                              Язык
                            </Typography>
                            <Typography variant="body1" fontWeight="medium">
                              {bookData.language}
                            </Typography>
                          </Box>
                        </Stack>
                      </Card>
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <Card variant="outlined" sx={{ borderRadius: 2, p: 3, height: '100%' }}>
                        <Typography variant="h6" gutterBottom color="primary">
                          Физические характеристики
                        </Typography>
                        <Stack spacing={2}>
                          <Box>
                            <Typography variant="caption" color="text.secondary">
                              Страниц
                            </Typography>
                            <Typography variant="body1" fontWeight="medium">
                              {bookData.pages}
                            </Typography>
                          </Box>
                          <Box>
                            <Typography variant="caption" color="text.secondary">
                              Тип обложки
                            </Typography>
                            <Typography variant="body1" fontWeight="medium">
                              {bookData.cover_type}
                            </Typography>
                          </Box>
                          <Box>
                            <Typography variant="caption" color="text.secondary">
                              Размеры
                            </Typography>
                            <Typography variant="body1" fontWeight="medium">
                              {bookData.dimensions}
                            </Typography>
                          </Box>
                        </Stack>
                      </Card>
                    </Grid>
                  </Grid>
                </Grow>
              )}

              {/* Отзывы */}
              {tabValue === 2 && (
                <Grow in={true}>
                  <Box>
                    {/* Форма отзыва */}
                    <Card sx={{ borderRadius: 2, p: 3, mb: 4 }}>
                      <Typography variant="h6" gutterBottom color="primary">
                        Оставить отзыв
                      </Typography>
                      <Grid container spacing={3}>
                        <Grid item xs={12}>
                          <Typography variant="body2" color="text.secondary" gutterBottom>
                            Ваша оценка
                          </Typography>
                          <Rating
                            value={newReview.rating}
                            onChange={(e, value) => setNewReview({ ...newReview, rating: value || 5 })}
                            size="large"
                          />
                        </Grid>
                        <Grid item xs={12}>
                          <TextField
                            fullWidth
                            multiline
                            rows={4}
                            placeholder="Поделитесь своим мнением о книге..."
                            value={newReview.comment}
                            onChange={(e) => setNewReview({ ...newReview, comment: e.target.value })}
                            variant="outlined"
                            sx={{ 
                              '& .MuiOutlinedInput-root': { 
                                borderRadius: 2,
                                fontSize: '1rem'
                              } 
                            }}
                          />
                        </Grid>
                        <Grid item xs={12}>
                          <Button
                            variant="contained"
                            onClick={handleReviewSubmit}
                            disabled={!newReview.comment.trim()}
                            sx={{ 
                              borderRadius: 2,
                              px: 4,
                              py: 1.5,
                              background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
                            }}
                          >
                            Опубликовать отзыв
                          </Button>
                        </Grid>
                      </Grid>
                    </Card>

                    {/* Список отзывов */}
                    {reviews.length === 0 ? (
                      <Box textAlign="center" py={8}>
                        <Star sx={{ fontSize: 60, color: 'text.secondary', mb: 3 }} />
                        <Typography variant="h6" color="text.secondary" gutterBottom>
                          Пока нет отзывов
                        </Typography>
                        <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
                          Будьте первым, кто поделится впечатлениями!
                        </Typography>
                      </Box>
                    ) : (
                      <Stack spacing={3}>
                        {reviews.map((review) => (
                          <Card key={review.id} sx={{ borderRadius: 2, p: 3 }}>
                            <Stack direction="row" spacing={2} alignItems="flex-start">
                              <Avatar sx={{ bgcolor: 'primary.main' }}>
                                {review.user?.name?.[0] || 'А'}
                              </Avatar>
                              <Box sx={{ flex: 1 }}>
                                <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
                                  <Typography variant="subtitle1" fontWeight="bold">
                                    {review.user?.username || review.user?.name || 'Анонимный пользователь'}
                                  </Typography>
                                  <Typography variant="caption" color="text.secondary">
                                    {new Date(review.created_at || review.date).toLocaleDateString('ru-RU', {
                                      year: 'numeric',
                                      month: 'long',
                                      day: 'numeric'
                                    })}
                                  </Typography>
                                </Stack>
                                <Rating value={review.rating} readOnly size="small" sx={{ mb: 2 }} />
                                <Typography variant="body1" paragraph>
                                  {review.comment}
                                </Typography>
                                <Stack direction="row" spacing={1}>
                                  <Button size="small" sx={{ borderRadius: 2 }}>
                                    Полезно
                                  </Button>
                                  <Button size="small" sx={{ borderRadius: 2 }}>
                                    Ответить
                                  </Button>
                                </Stack>
                              </Box>
                            </Stack>
                          </Card>
                        ))}
                      </Stack>
                    )}
                  </Box>
                </Grow>
              )}

              {/* Похожие книги */}
              {tabValue === 3 && (
                <Grow in={true}>
                  <Box>
                    {similarBooks.length === 0 ? (
                      <Box textAlign="center" py={8}>
                        <TrendingUp sx={{ fontSize: 60, color: 'text.secondary', mb: 3 }} />
                        <Typography variant="h6" color="text.secondary" gutterBottom>
                          Нет похожих книг
                        </Typography>
                      </Box>
                    ) : (
                      <Grid container spacing={3}>
                        {similarBooks.map((similarBook) => {
                          const formattedBook = formatBookData(similarBook);
                          return (
                            <Grid item xs={12} sm={6} md={3} key={formattedBook.id}>
                              <Card 
                                sx={{ 
                                  borderRadius: 3,
                                  overflow: 'hidden',
                                  height: '100%',
                                  cursor: 'pointer',
                                  transition: 'all 0.3s ease',
                                  '&:hover': {
                                    transform: 'translateY(-8px)',
                                    boxShadow: theme.shadows[8],
                                  }
                                }}
                                onClick={() => navigate(`/books/${formattedBook.slug}`)}
                              >
                                <CardActionArea sx={{ height: '100%' }}>
                                  <CardMedia
                                    component="img"
                                    height="200"
                                    image={formattedBook.cover_image_url}
                                    alt={formattedBook.title}
                                    sx={{ objectFit: 'cover' }}
                                  />
                                  <CardContent>
                                    <Typography variant="h6" fontWeight="bold" gutterBottom noWrap>
                                      {formattedBook.title}
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary" gutterBottom noWrap>
                                      {formattedBook.author}
                                    </Typography>
                                    <Rating 
                                      value={formattedBook.rating} 
                                      readOnly 
                                      size="small" 
                                      sx={{ mb: 2 }}
                                    />
                                    <Typography variant="h5" color="primary" fontWeight="bold">
                                      {formattedBook.discount_price || formattedBook.price} ₸
                                    </Typography>
                                  </CardContent>
                                </CardActionArea>
                              </Card>
                            </Grid>
                          );
                        })}
                      </Grid>
                    )}
                  </Box>
                </Grow>
              )}
            </Box>
          </Card>
        </Box>

        {/* Футер с дополнительной информацией */}
        <Box sx={{ mt: 6 }}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={4}>
              <Card sx={{ borderRadius: 2, p: 3, textAlign: 'center' }}>
                <LocalShipping sx={{ fontSize: 40, color: 'primary.main', mb: 2 }} />
                <Typography variant="h6" gutterBottom>
                  Бесплатная доставка
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  При заказе от 1000₸
                </Typography>
              </Card>
            </Grid>
            <Grid item xs={12} md={4}>
              <Card sx={{ borderRadius: 2, p: 3, textAlign: 'center' }}>
                <Security sx={{ fontSize: 40, color: 'success.main', mb: 2 }} />
                <Typography variant="h6" gutterBottom>
                  Гарантия качества
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  14 дней на возврат
                </Typography>
              </Card>
            </Grid>
            <Grid item xs={12} md={4}>
              <Card sx={{ borderRadius: 2, p: 3, textAlign: 'center' }}>
                <CheckCircle sx={{ fontSize: 40, color: 'warning.main', mb: 2 }} />
                <Typography variant="h6" gutterBottom>
                  Оригинальная продукция
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Все книги от издателей
                </Typography>
              </Card>
            </Grid>
          </Grid>
        </Box>
      </Container>

      {/* Плавающая кнопка наверх */}
      <Zoom in={true}>
        <IconButton
          sx={{
            position: 'fixed',
            bottom: 24,
            right: 24,
            bgcolor: 'primary.main',
            color: 'white',
            boxShadow: theme.shadows[4],
            '&:hover': {
              bgcolor: 'primary.dark',
              transform: 'scale(1.1)',
            },
            transition: 'all 0.3s ease',
            zIndex: 1000,
          }}
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        >
          <ArrowUpward />
        </IconButton>
      </Zoom>

      {/* Уведомления */}
      <Snackbar
        open={notification.open}
        autoHideDuration={4000}
        onClose={handleCloseNotification}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert 
          onClose={handleCloseNotification} 
          severity={notification.severity}
          sx={{ 
            borderRadius: 2,
            boxShadow: theme.shadows[3]
          }}
        >
          {notification.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default BookDetailPage;