import React, { useState, useEffect } from 'react';
import {
  Container,
  Grid,
  Typography,
  Button,
  Card,
  CardContent,
  CardMedia,
  Box,
  Alert,
  CircularProgress,
  IconButton,
  Chip,
  Badge,
  alpha,
  useTheme,
} from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import {
  Book,
  LocalShipping,
  Recommend,
  ShoppingCart,
  AddShoppingCart,
  CheckCircle,
  Visibility,
  ArrowForward,
  Star,
  TrendingUp,
  Security,
} from '@mui/icons-material';
import { bookService } from '../services/bookService';
import { cartService } from '../services/cartService';

const HomePage = () => {
  const theme = useTheme();
  const [featuredBooks, setFeaturedBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [addingToCart, setAddingToCart] = useState({});
  const [cartItemsCount, setCartItemsCount] = useState(0);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const result = await bookService.getFeaturedBooks();
        if (result.success) {
          setFeaturedBooks(result.data || []);
        } else {
          setError('Не удалось загрузить книги');
        }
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

  const handleAddToCart = async (bookId, bookTitle) => {
    setAddingToCart(prev => ({ ...prev, [bookId]: true }));
    
    try {
      const result = await cartService.addToCart(bookId);
      
      if (result.success) {
        await loadCartSummary();
      }
    } catch (err) {
      console.error('Error adding to cart:', err);
    } finally {
      setAddingToCart(prev => ({ ...prev, [bookId]: false }));
    }
  };

  const features = [
    {
      icon: <Book sx={{ fontSize: 40 }} />,
      title: 'Более 10,000 книг',
      description: 'Самая большая коллекция художественной и научной литературы',
      color: theme.palette.primary.main,
    },
    {
      icon: <LocalShipping sx={{ fontSize: 40 }} />,
      title: 'Бесплатная доставка',
      description: 'Быстрая доставка по всему городу за 1-2 дня',
      color: theme.palette.success.main,
    },
    {
      icon: <Star sx={{ fontSize: 40 }} />,
      title: 'Гарантия качества',
      description: '14 дней на возврат и обмен товара',
      color: theme.palette.secondary.main,
    },
  ];

  const stats = [
    { value: '10K+', label: 'Книг в каталоге' },
    { value: '500+', label: 'Новых поступлений' },
    { value: '99%', label: 'Довольных клиентов' },
    { value: '24/7', label: 'Поддержка' },
  ];

  if (loading) {
    return (
      <Container maxWidth="xl">
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
          <CircularProgress />
        </Box>
      </Container>
    );
  }

  return (
    <Box sx={{ overflow: 'hidden' }}>
      {/* Hero Section */}
      <Box
        sx={{
          position: 'relative',
          background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.1)} 0%, ${alpha(theme.palette.secondary.main, 0.1)} 100%)`,
          py: { xs: 8, md: 12 },
          mb: 8,
        }}
      >
        <Container maxWidth="xl">
          <Grid container spacing={4} alignItems="center">
            <Grid item xs={12} md={6}>
              <Box sx={{ maxWidth: 600 }}>
                <Chip
                  label="ТОП МАГАЗИН 2025"
                  color="primary"
                  sx={{ mb: 3, fontWeight: 600 }}
                />
                <Typography
                  variant="h1"
                  sx={{
                    fontWeight: 800,
                    fontSize: { xs: '2.5rem', md: '3.5rem' },
                    lineHeight: 1.2,
                    mb: 2,
                  }}
                >
                  Откройте мир{' '}
                  <Box component="span" sx={{ color: 'primary.main' }}>
                    знаний
                  </Box>{' '}
                  вместе с нами
                </Typography>
                <Typography
                  variant="h5"
                  color="text.secondary"
                  sx={{ mb: 4, fontWeight: 400 }}
                >
                  Крупнейший онлайн-магазин книг с персонализированными рекомендациями
                  и быстрой доставкой
                </Typography>
                <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                  <Button
                    component={RouterLink}
                    to="/books"
                    variant="contained"
                    size="large"
                    endIcon={<ArrowForward />}
                    sx={{
                      px: 4,
                      py: 1.5,
                      fontSize: '1rem',
                      fontWeight: 600,
                    }}
                  >
                    Начать покупки
                  </Button>
                  <Button
                    component={RouterLink}
                    to="/cart"
                    variant="outlined"
                    size="large"
                    startIcon={
                      <Badge badgeContent={cartItemsCount} color="error">
                        <ShoppingCart />
                      </Badge>
                    }
                  >
                    Корзина
                  </Button>
                </Box>
              </Box>
            </Grid>
            <Grid item xs={12} md={6}>
              <Box
                sx={{
                  position: 'relative',
                  '&::before': {
                    content: '""',
                    position: 'absolute',
                    top: -20,
                    right: -20,
                    width: '100%',
                    height: '100%',
                    background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.2)} 0%, ${alpha(theme.palette.secondary.main, 0.2)} 100%)`,
                    borderRadius: '24px',
                    zIndex: 0,
                  },
                }}
              >
                <Box
                  component="img"
                  src="https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80"
                  alt="Книги"
                  sx={{
                    width: '100%',
                    borderRadius: '24px',
                    boxShadow: theme.shadows[8],
                    position: 'relative',
                    zIndex: 1,
                  }}
                />
              </Box>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* Stats Section */}
      <Container maxWidth="xl" sx={{ mb: 8 }}>
        <Grid container spacing={2}>
          {stats.map((stat, index) => (
            <Grid item xs={6} md={3} key={index}>
              <Card
                sx={{
                  textAlign: 'center',
                  py: 4,
                  border: 'none',
                  boxShadow: 'none',
                  backgroundColor: alpha(theme.palette.primary.main, 0.02),
                }}
              >
                <Typography
                  variant="h2"
                  sx={{
                    fontWeight: 800,
                    color: 'primary.main',
                    mb: 1,
                    fontSize: { xs: '2rem', md: '2.5rem' },
                  }}
                >
                  {stat.value}
                </Typography>
                <Typography variant="body1" color="text.secondary">
                  {stat.label}
                </Typography>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* Features Section */}
      <Container maxWidth="xl" sx={{ mb: 8 }}>
        <Typography
          variant="h2"
          sx={{ textAlign: 'center', mb: 6, fontWeight: 700 }}
        >
          Почему выбирают нас
        </Typography>
        <Grid container spacing={3}>
          {features.map((feature, index) => (
            <Grid item xs={12} sm={6} md={3} key={index}>
              <Card
                sx={{
                  height: '100%',
                  border: 'none',
                  boxShadow: theme.shadows[2],
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    transform: 'translateY(-8px)',
                    boxShadow: theme.shadows[8],
                  },
                }}
              >
                <CardContent sx={{ textAlign: 'center', p: 4 }}>
                  <Box
                    sx={{
                      display: 'inline-flex',
                      p: 2,
                      borderRadius: '16px',
                      backgroundColor: alpha(feature.color, 0.1),
                      color: feature.color,
                      mb: 3,
                    }}
                  >
                    {feature.icon}
                  </Box>
                  <Typography variant="h5" sx={{ fontWeight: 600, mb: 1 }}>
                    {feature.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {feature.description}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* Featured Books Section */}
      <Container maxWidth="xl" sx={{ mb: 8 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
          <Box>
            <Typography variant="h2" sx={{ fontWeight: 700, mb: 1 }}>
              Популярные книги
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Самые востребованные книги этого месяца
            </Typography>
          </Box>
          <Button
            component={RouterLink}
            to="/books"
            variant="outlined"
            endIcon={<ArrowForward />}
          >
            Все книги
          </Button>
        </Box>

        {error ? (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        ) : (
          <Grid container spacing={3}>
            {featuredBooks.slice(0, 4).map((book) => {
              const isAdding = addingToCart[book.id];
              
              return (
                <Grid item xs={12} sm={6} md={3} key={book.id}>
                  <Card
                    sx={{
                      height: '100%',
                      position: 'relative',
                      overflow: 'hidden',
                      border: '1px solid',
                      borderColor: 'divider',
                      transition: 'all 0.3s ease',
                      '&:hover': {
                        transform: 'translateY(-8px)',
                        boxShadow: theme.shadows[8],
                        '& .book-image': {
                          transform: 'scale(1.05)',
                        },
                      },
                    }}
                  >
                    {book.discount_price && (
                      <Chip
                        label={`-${Math.round((1 - book.discount_price / book.price) * 100)}%`}
                        color="error"
                        size="small"
                        sx={{
                          position: 'absolute',
                          top: 12,
                          left: 12,
                          zIndex: 1,
                          fontWeight: 600,
                        }}
                      />
                    )}

                    <Box sx={{ position: 'relative', overflow: 'hidden' }}>
                      <CardMedia
                        component="img"
                        height="200"
                        image={book.cover_image_url || 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400'}
                        alt={book.title}
                        sx={{
                          objectFit: 'cover',
                          transition: 'transform 0.5s ease',
                        }}
                        className="book-image"
                      />
                      <Box
                        sx={{
                          position: 'absolute',
                          top: 12,
                          right: 12,
                          display: 'flex',
                          gap: 1,
                        }}
                      >
                        <IconButton
                          size="small"
                          sx={{
                            backgroundColor: 'white',
                            '&:hover': {
                              backgroundColor: 'primary.main',
                              color: 'white',
                            },
                          }}
                          onClick={() => handleAddToCart(book.id, book.title)}
                          disabled={isAdding || book.stock_quantity <= 0}
                        >
                          {isAdding ? (
                            <CircularProgress size={20} />
                          ) : book.stock_quantity <= 0 ? (
                            <ShoppingCart color="disabled" />
                          ) : (
                            <AddShoppingCart />
                          )}
                        </IconButton>
                      </Box>
                    </Box>

                    <CardContent>
                      <Typography
                        variant="h6"
                        sx={{
                          fontWeight: 600,
                          mb: 1,
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden',
                        }}
                      >
                        {book.title}
                      </Typography>
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ mb: 2 }}
                      >
                        {book.authors?.join(', ') || 'Автор неизвестен'}
                      </Typography>

                      <Box sx={{ mb: 2 }}>
                        {book.stock_quantity > 0 ? (
                          <Chip
                            label={`В наличии: ${book.stock_quantity} шт.`}
                            size="small"
                            color="success"
                            variant="outlined"
                            icon={<CheckCircle />}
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

                      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <Box>
                          {book.discount_price ? (
                            <>
                              <Typography
                                variant="h6"
                                color="primary"
                                sx={{ fontWeight: 700 }}
                              >
                                {book.discount_price} ₸
                              </Typography>
                              <Typography
                                variant="body2"
                                sx={{
                                  textDecoration: 'line-through',
                                  color: 'text.secondary',
                                }}
                              >
                                {book.price} ₸
                              </Typography>
                            </>
                          ) : (
                            <Typography
                              variant="h6"
                              color="primary"
                              sx={{ fontWeight: 700 }}
                            >
                              {book.price} ₸
                            </Typography>
                          )}
                        </Box>
                        <Button
                          component={RouterLink}
                          to={`/books/${book.slug}`}
                          size="small"
                          variant="outlined"
                          startIcon={<Visibility />}
                        >
                          Подробнее
                        </Button>
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              );
            })}
          </Grid>
        )}
      </Container>

      {/* CTA Section */}
      <Box
        sx={{
          background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
          color: 'white',
          py: 8,
          borderRadius: '24px',
          mx: { xs: 2, md: 4 },
          mb: 8,
        }}
      >
        <Container maxWidth="md">
          <Box sx={{ textAlign: 'center' }}>
            <Typography
              variant="h2"
              sx={{
                fontWeight: 800,
                mb: 2,
                fontSize: { xs: '2rem', md: '2.5rem' },
                color: '#fff',
              }}
            >
              Начните читать уже сегодня
            </Typography>
            <Typography
              variant="h5"
              sx={{ mb: 4, opacity: 0.9, fontWeight: 400, color: '#fff' }}
            >
              Получите скидку 15% на первую покупку по промокоду WELCOME15
            </Typography>
            <Button
              component={RouterLink}
              to="/books"
              variant="contained"
              size="large"
              sx={{
                backgroundColor: 'white',
                color: 'primary.main',
                px: 6,
                py: 1.5,
                fontSize: '1rem',
                fontWeight: 600,
                '&:hover': {
                  backgroundColor: alpha('#ffffff', 0.9),
                },
              }}
            >
              Получить скидку
            </Button>
          </Box>
        </Container>
      </Box>
    </Box>
  );
};

export default HomePage;