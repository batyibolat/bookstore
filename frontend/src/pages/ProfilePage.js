// frontend/src/pages/ProfilePage.js
import React, { useState, useEffect } from 'react';
import {
  Container,
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  Box,
  Avatar,
  TextField,
  Divider,
  Tabs,
  Tab,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  IconButton,
  Alert,
  Paper,
  Snackbar,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  LinearProgress,
  alpha,
  Stack,
  CardActionArea,
  CardMedia,
  CardActions,
  Rating,
  Fade,
  Grow,
  useTheme,
  useMediaQuery,
} from '@mui/material';
import {
  Edit,
  Save,
  Cancel,
  Person,
  Phone,
  LocationOn,
  History,
  Favorite,
  Visibility,
  Download,
  Print,
  Repeat,
  LocalShipping,
  Store,
  CheckCircle,
  CreditCard,
  ShoppingCart,
  ShoppingBag,
  CalendarToday,
  TrendingUp,
  ArrowForward,
  Email as EmailIcon,
} from '@mui/icons-material';
import { authService } from '../services/authService';
import { cartService } from '../services/cartService';
import { bookService } from '../services/bookService';
import { orderService } from '../services/orderService';

const ProfilePage = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [user, setUser] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [tabValue, setTabValue] = useState(0);
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [orderDialogOpen, setOrderDialogOpen] = useState(false);
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
  });

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      setLoading(true);
      
      const currentUser = authService.getCurrentUser();
      if (!currentUser) {
        window.location.href = '/login';
        return;
      }
      
      setUser(currentUser);
      setFormData({
        firstName: currentUser.firstName || currentUser.first_name || '',
        lastName: currentUser.lastName || currentUser.last_name || '',
        email: currentUser.email || '',
        phone: currentUser.phone || '',
        address: currentUser.address || '',
      });

      await loadOrders();

      const booksResponse = await bookService.getBooks({ limit: 5 });
      if (booksResponse.success) {
        setFavorites(booksResponse.data.slice(0, 3).map(book => ({
          id: book.id,
          title: book.title,
          author: book.authors ? book.authors.join(', ') : 'Неизвестен',
          price: parseFloat(book.current_price || book.price),
          added: new Date().toLocaleDateString(),
          cover: book.cover_image,
          rating: book.rating || 4.5,
        })));
      }

    } catch (error) {
      console.error('Error loading user data:', error);
      setSnackbar({
        open: true,
        message: 'Ошибка загрузки данных',
        severity: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  const loadOrders = async () => {
    try {
      const response = await orderService.getOrders();
      if (response.success) {
        const ordersData = response.data.results || response.data || [];
        setOrders(ordersData.map(order => ({
          id: order.order_number || `ORD-${order.id}`,
          date: new Date(order.created_at).toLocaleDateString('ru-RU'),
          total: parseFloat(order.total_amount),
          status: order.status || 'pending',
          paymentStatus: order.payment_status || 'pending',
          items: order.items || [],
          shippingAddress: order.shipping_address || '',
          trackingNumber: order.tracking_number || null,
          estimatedDelivery: order.estimated_delivery || null,
          paymentMethod: order.payment_method || 'card',
          originalData: order,
        })));
      }
    } catch (error) {
      console.error('Error loading orders:', error);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'delivered':
        return 'success';
      case 'shipped':
        return 'warning';
      case 'processing':
        return 'info';
      case 'cancelled':
        return 'error';
      case 'pending':
        return 'default';
      default:
        return 'default';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'delivered': return 'Доставлен';
      case 'shipped': return 'В пути';
      case 'processing': return 'Обрабатывается';
      case 'cancelled': return 'Отменен';
      case 'pending': return 'Ожидает';
      default: return status;
    }
  };

  const getPaymentStatusColor = (status) => {
    switch (status) {
      case 'paid':
        return 'success';
      case 'pending':
        return 'warning';
      case 'refunded':
        return 'error';
      case 'failed':
        return 'error';
      default:
        return 'default';
    }
  };

  const getPaymentStatusText = (status) => {
    switch (status) {
      case 'paid': return 'Оплачен';
      case 'pending': return 'Ожидает оплаты';
      case 'refunded': return 'Возвращен';
      case 'failed': return 'Ошибка оплаты';
      default: return status;
    }
  };

  const getOrderProgress = (status) => {
    switch (status) {
      case 'processing':
        return 25;
      case 'shipped':
        return 60;
      case 'delivered':
        return 100;
      case 'cancelled':
        return 0;
      default:
        return 10;
    }
  };

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  const handleEdit = () => {
    setEditMode(true);
  };

  const handleSave = async () => {
    try {
      const updateData = {
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        phone: formData.phone,
        address: formData.address,
      };

      const response = await authService.updateProfile(updateData);
      
      if (response.success) {
        setUser(response.data);
        setEditMode(false);
        setSnackbar({
          open: true,
          message: 'Профиль успешно обновлен',
          severity: 'success'
        });
      } else {
        setSnackbar({
          open: true,
          message: response.error?.detail || 'Ошибка обновления профиля',
          severity: 'error'
        });
      }
    } catch (error) {
      setSnackbar({
        open: true,
        message: 'Ошибка обновления профиля',
        severity: 'error'
      });
    }
  };

  const handleCancel = () => {
    setFormData({
      firstName: user.firstName || user.first_name || '',
      lastName: user.lastName || user.last_name || '',
      email: user.email || '',
      phone: user.phone || '',
      address: user.address || '',
    });
    setEditMode(false);
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleViewOrderDetails = (order) => {
    setSelectedOrder(order);
    setOrderDialogOpen(true);
  };

  const handleRepeatOrder = async (order) => {
    try {
      const response = await orderService.repeatOrder(order.id);
      if (response.success) {
        setSnackbar({
          open: true,
          message: 'Товары добавлены в корзину',
          severity: 'success'
        });
        setTimeout(() => window.location.href = '/cart', 2000);
      }
    } catch (error) {
      setSnackbar({
        open: true,
        message: 'Ошибка при повторении заказа',
        severity: 'error'
      });
    }
  };

  const handleCancelOrder = async (orderId) => {
    if (window.confirm('Вы уверены, что хотите отменить заказ?')) {
      try {
        const response = await orderService.cancelOrder(orderId);
        if (response.success) {
          setOrders(orders.map(order =>
            order.id === orderId ? { ...order, status: 'cancelled' } : order
          ));
          setSnackbar({
            open: true,
            message: 'Заказ отменен',
            severity: 'success'
          });
        }
      } catch (error) {
        setSnackbar({
          open: true,
          message: 'Ошибка отмены заказа',
          severity: 'error'
        });
      }
    }
  };

  const handleDownloadInvoice = async (orderId) => {
    try {
      const response = await orderService.downloadInvoice(orderId);
      if (response.success) {
        setSnackbar({
          open: true,
          message: 'Счет успешно скачан',
          severity: 'success'
        });
      }
    } catch (error) {
      setSnackbar({
        open: true,
        message: 'Ошибка скачивания счета',
        severity: 'error'
      });
    }
  };

  const handleAddToCart = async (bookId) => {
    try {
      const response = await cartService.addToCart(bookId);
      if (response.success) {
        setSnackbar({
          open: true,
          message: 'Книга добавлена в корзину',
          severity: 'success'
        });
      }
    } catch (error) {
      setSnackbar({
        open: true,
        message: 'Ошибка добавления в корзину',
        severity: 'error'
      });
    }
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  if (loading) {
    return (
      <Container maxWidth="xl" sx={{ py: 8, textAlign: 'center' }}>
        <Typography variant="h6" color="text.secondary">
          Загрузка профиля...
        </Typography>
      </Container>
    );
  }

  if (!user) {
    return (
      <Container maxWidth="xl" sx={{ py: 8, textAlign: 'center' }}>
        <Alert severity="warning" sx={{ mb: 3, borderRadius: 2 }}>
          Пожалуйста, войдите в систему
        </Alert>
        <Button variant="contained" href="/login" sx={{ borderRadius: 2 }}>
          Войти
        </Button>
      </Container>
    );
  }

  return (
    <Box sx={{ bgcolor: 'background.default', minHeight: '100vh' }}>
      <Box sx={{ 
        bgcolor: 'primary.main', 
        py: 6,
        background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
      }}>
        <Container maxWidth="xl">
          <Grow in={true}>
            <Box>
              <Typography variant="h4" fontWeight="bold" color="white" gutterBottom>
                Мой профиль
              </Typography>
              <Typography variant="body1" color="rgba(255,255,255,0.9)">
                Управление личными данными и заказами
              </Typography>
            </Box>
          </Grow>
        </Container>
      </Box>

      <Container maxWidth="xl" sx={{ py: 6 }}>
        <Grid container spacing={3}>
          {/* Левая колонка - профиль */}
          <Grid item xs={12} lg={4}>
            <Fade in={true}>
              <Card sx={{ 
                borderRadius: 3, 
                overflow: 'hidden',
                boxShadow: theme.shadows[4],
                transition: 'all 0.3s ease',
                '&:hover': {
                  boxShadow: theme.shadows[8],
                  transform: 'translateY(-4px)',
                }
              }}>
                <Box sx={{ 
                  bgcolor: 'primary.main', 
                  p: 4, 
                  textAlign: 'center',
                  background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
                }}>
                  <Avatar
                    sx={{ 
                      width: 120, 
                      height: 120, 
                      mx: 'auto', 
                      mb: 2,
                      border: '4px solid white',
                      bgcolor: 'primary.dark',
                      fontSize: '3rem'
                    }}
                  >
                    {user.firstName?.[0]?.toUpperCase()}
                  </Avatar>
                  <Typography variant="h5" color="white" fontWeight="bold">
                    {user.firstName || user.first_name} {user.lastName || user.last_name}
                  </Typography>
                  <Typography variant="body2" color="rgba(255,255,255,0.9)" sx={{ mt: 1 }}>
                    {user.email}
                  </Typography>
                </Box>

                <CardContent sx={{ p: 3 }}>
                  <List disablePadding>
                    <ListItem sx={{ px: 0, py: 2 }}>
                      <ListItemAvatar>
                        <Avatar sx={{ bgcolor: 'primary.light' }}>
                          <Phone />
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary="Телефон"
                        secondary={user.phone || 'Не указан'}
                        primaryTypographyProps={{ fontWeight: 500 }}
                      />
                    </ListItem>
                    <Divider />
                    <ListItem sx={{ px: 0, py: 2 }}>
                      <ListItemAvatar>
                        <Avatar sx={{ bgcolor: 'primary.light' }}>
                          <LocationOn />
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary="Адрес"
                        secondary={user.address || 'Не указан'}
                        primaryTypographyProps={{ fontWeight: 500 }}
                      />
                    </ListItem>
                    <Divider />
                    <ListItem sx={{ px: 0, py: 2 }}>
                      <ListItemAvatar>
                        <Avatar sx={{ bgcolor: 'primary.light' }}>
                          <CalendarToday />
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary="Дата регистрации"
                        secondary={new Date(user.date_joined).toLocaleDateString('ru-RU', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                        })}
                        primaryTypographyProps={{ fontWeight: 500 }}
                      />
                    </ListItem>
                  </List>

                  {!editMode ? (
                    <Button
                      variant="contained"
                      fullWidth
                      startIcon={<Edit />}
                      onClick={handleEdit}
                      sx={{ mt: 3, borderRadius: 2, py: 1.5 }}
                    >
                      Редактировать профиль
                    </Button>
                  ) : (
                    <Stack spacing={2} sx={{ mt: 3 }}>
                      <Button
                        variant="contained"
                        fullWidth
                        startIcon={<Save />}
                        onClick={handleSave}
                        sx={{ borderRadius: 2, py: 1.5 }}
                      >
                        Сохранить изменения
                      </Button>
                      <Button
                        variant="outlined"
                        fullWidth
                        startIcon={<Cancel />}
                        onClick={handleCancel}
                        sx={{ borderRadius: 2, py: 1.5 }}
                      >
                        Отмена
                      </Button>
                    </Stack>
                  )}
                </CardContent>
              </Card>
            </Fade>
          </Grid>

          {/* Правая колонка - контент */}
          <Grid item xs={12} lg={8}>
            <Card sx={{ borderRadius: 3, overflow: 'hidden', boxShadow: theme.shadows[4] }}>
              <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
                <Tabs 
                  value={tabValue} 
                  onChange={handleTabChange}
                  variant={isMobile ? "scrollable" : "fullWidth"}
                  scrollButtons="auto"
                  sx={{
                    '& .MuiTab-root': {
                      py: 3,
                      fontSize: '1rem',
                      fontWeight: 500,
                    }
                  }}
                >
                  <Tab icon={<Person />} label="Личные данные" />
                  <Tab icon={<History />} label="Мои заказы" />
                  <Tab icon={<Favorite />} label="Избранное" />
                </Tabs>
              </Box>

              <Box sx={{ p: 4 }}>
                {/* Таб 1: Личные данные */}
                {tabValue === 0 && (
                  <Box>
                    <Alert 
                      severity="info" 
                      sx={{ 
                        mb: 4, 
                        borderRadius: 2,
                        bgcolor: alpha(theme.palette.info.main, 0.1)
                      }}
                    >
                      Ваши личные данные защищены и используются только для обработки заказов.
                    </Alert>

                    {editMode ? (
                      <Box>
                        {/* Имя и фамилия в одной строке */}
                        <Grid container spacing={3} sx={{ mb: 3 }}>
                          <Grid item xs={12} sm={6}>
                            <TextField
                              fullWidth
                              label="Имя"
                              name="firstName"
                              value={formData.firstName}
                              onChange={handleChange}
                              required
                              variant="outlined"
                              sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                            />
                          </Grid>
                          <Grid item xs={12} sm={6}>
                            <TextField
                              fullWidth
                              label="Фамилия"
                              name="lastName"
                              value={formData.lastName}
                              onChange={handleChange}
                              variant="outlined"
                              sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                            />
                          </Grid>
                        </Grid>

                        {/* Email */}
                        <Box sx={{ mb: 3 }}>
                          <TextField
                            fullWidth
                            label="Email"
                            name="email"
                            type="email"
                            value={formData.email}
                            onChange={handleChange}
                            required
                            variant="outlined"
                            sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                          />
                        </Box>

                        {/* Телефон и адрес в одной строке на больших экранах */}
                        <Grid container spacing={3} sx={{ mb: 3 }}>
                          <Grid item xs={12} md={6}>
                            <TextField
                              fullWidth
                              label="Телефон"
                              name="phone"
                              value={formData.phone}
                              onChange={handleChange}
                              variant="outlined"
                              sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                            />
                          </Grid>
                          <Grid item xs={12} md={6}>
                            <TextField
                              fullWidth
                              label="Адрес доставки"
                              name="address"
                              multiline
                              rows={3}
                              value={formData.address}
                              onChange={handleChange}
                              variant="outlined"
                              sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                            />
                          </Grid>
                        </Grid>
                      </Box>
                    ) : (
                      <Grid container spacing={3}>
                        <Grid item xs={12} sm={6}>
                          <Card variant="outlined" sx={{ borderRadius: 2, p: 3, height: '100%' }}>
                            <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 2 }}>
                              <Avatar sx={{ bgcolor: 'primary.light', width: 40, height: 40 }}>
                                <Person />
                              </Avatar>
                              <Box>
                                <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                                  Имя
                                </Typography>
                                <Typography variant="h6">
                                  {user.firstName || user.first_name || 'Не указано'}
                                </Typography>
                              </Box>
                            </Stack>
                          </Card>
                        </Grid>
                        <Grid item xs={12} sm={6}>
                          <Card variant="outlined" sx={{ borderRadius: 2, p: 3, height: '100%' }}>
                            <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 2 }}>
                              <Avatar sx={{ bgcolor: 'primary.light', width: 40, height: 40 }}>
                                <Person />
                              </Avatar>
                              <Box>
                                <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                                  Фамилия
                                </Typography>
                                <Typography variant="h6">
                                  {user.lastName || user.last_name || 'Не указано'}
                                </Typography>
                              </Box>
                            </Stack>
                          </Card>
                        </Grid>
                        <Grid item xs={12}>
                          <Card variant="outlined" sx={{ borderRadius: 2, p: 3 }}>
                            <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 2 }}>
                              <Avatar sx={{ bgcolor: 'primary.light', width: 40, height: 40 }}>
                                <EmailIcon />
                              </Avatar>
                              <Box sx={{ flex: 1 }}>
                                <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                                  Email
                                </Typography>
                                <Typography variant="h6">
                                  {user.email}
                                </Typography>
                              </Box>
                            </Stack>
                          </Card>
                        </Grid>
                        <Grid item xs={12}>
                          <Card variant="outlined" sx={{ borderRadius: 2, p: 3 }}>
                            <Stack 
                              direction={{ xs: 'column', sm: 'row' }} 
                              spacing={{ xs: 3, sm: 4 }}
                              alignItems={{ xs: 'flex-start', sm: 'center' }}
                            >
                              <Stack direction="row" alignItems="center" spacing={2} sx={{ flex: 1 }}>
                                <Avatar sx={{ bgcolor: 'primary.light', width: 40, height: 40 }}>
                                  <Phone />
                                </Avatar>
                                <Box sx={{ flex: 1 }}>
                                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                                    Телефон
                                  </Typography>
                                  <Typography variant="h6">
                                    {user.phone || 'Не указан'}
                                  </Typography>
                                </Box>
                              </Stack>
                              <Stack direction="row" alignItems="center" spacing={2} sx={{ flex: 1 }}>
                                <Avatar sx={{ bgcolor: 'primary.light', width: 40, height: 40 }}>
                                  <LocationOn />
                                </Avatar>
                                <Box sx={{ flex: 1 }}>
                                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                                    Адрес доставки
                                  </Typography>
                                  <Typography variant="h6">
                                    {user.address || 'Не указан'}
                                  </Typography>
                                </Box>
                              </Stack>
                            </Stack>
                          </Card>
                        </Grid>
                      </Grid>
                    )}
                  </Box>
                )}

                {/* Таб 2: Мои заказы */}
                {tabValue === 1 && (
                  <Box>
                    {orders.length > 0 ? (
                      <>
                        <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2 }}>
                          <Table>
                            <TableHead>
                              <TableRow sx={{ bgcolor: 'primary.light' }}>
                                <TableCell sx={{ color: 'white', fontWeight: 600, fontSize: '0.875rem' }}>
                                  Номер заказа
                                </TableCell>
                                <TableCell sx={{ color: 'white', fontWeight: 600, fontSize: '0.875rem' }}>
                                  Дата
                                </TableCell>
                                <TableCell sx={{ color: 'white', fontWeight: 600, fontSize: '0.875rem' }}>
                                  Сумма
                                </TableCell>
                                <TableCell sx={{ color: 'white', fontWeight: 600, fontSize: '0.875rem' }}>
                                  Статус
                                </TableCell>
                                <TableCell align="right" sx={{ color: 'white', fontWeight: 600, fontSize: '0.875rem' }}>
                                  Действия
                                </TableCell>
                              </TableRow>
                            </TableHead>
                            <TableBody>
                              {orders.map((order) => (
                                <TableRow 
                                  key={order.id} 
                                  hover
                                  sx={{ 
                                    '&:hover': { bgcolor: 'action.hover' },
                                    cursor: 'pointer',
                                    transition: 'background-color 0.2s'
                                  }}
                                  onClick={() => handleViewOrderDetails(order)}
                                >
                                  <TableCell>
                                    <Typography fontWeight="bold" color="primary">
                                      {order.id}
                                    </Typography>
                                  </TableCell>
                                  <TableCell>{order.date}</TableCell>
                                  <TableCell>
                                    <Typography fontWeight="bold" variant="h6" color="primary">
                                      {order.total.toFixed(2)} ₸
                                    </Typography>
                                    <Typography variant="caption" color="text.secondary">
                                      {order.items.length} товар(ов)
                                    </Typography>
                                  </TableCell>
                                  <TableCell>
                                    <Chip
                                      label={getStatusText(order.status)}
                                      color={getStatusColor(order.status)}
                                      size="small"
                                      sx={{ fontWeight: 600 }}
                                    />
                                  </TableCell>
                                  <TableCell align="right">
                                    <Stack direction="row" spacing={1} justifyContent="flex-end">
                                      <IconButton
                                        size="small"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          handleViewOrderDetails(order);
                                        }}
                                        sx={{ 
                                          bgcolor: 'primary.light',
                                          color: 'white',
                                          '&:hover': { bgcolor: 'primary.main' }
                                        }}
                                      >
                                        <Visibility fontSize="small" />
                                      </IconButton>
                                      {order.status === 'delivered' && (
                                        <IconButton
                                          size="small"
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            handleRepeatOrder(order);
                                          }}
                                          sx={{ 
                                            bgcolor: 'success.light',
                                            color: 'white',
                                            '&:hover': { bgcolor: 'success.main' }
                                          }}
                                        >
                                          <Repeat fontSize="small" />
                                        </IconButton>
                                      )}
                                    </Stack>
                                  </TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        </TableContainer>
                        
                        <Box sx={{ mt: 4, textAlign: 'center' }}>
                          <Button 
                            variant="outlined" 
                            endIcon={<ArrowForward />}
                            onClick={() => window.location.href = '/orders'}
                            sx={{ borderRadius: 2, px: 4 }}
                          >
                            Посмотреть все заказы
                          </Button>
                        </Box>
                      </>
                    ) : (
                      <Box textAlign="center" py={8}>
                        <ShoppingBag sx={{ fontSize: 80, color: 'text.secondary', mb: 3 }} />
                        <Typography variant="h5" color="text.secondary" gutterBottom>
                          У вас пока нет заказов
                        </Typography>
                        <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
                          Совершите первую покупку и начните коллекцию книг!
                        </Typography>
                        <Button 
                          variant="contained" 
                          size="large"
                          href="/books"
                          sx={{ borderRadius: 2, px: 4, py: 1.5 }}
                        >
                          Перейти к покупкам
                        </Button>
                      </Box>
                    )}
                  </Box>
                )}

                {/* Таб 3: Избранное */}
                {tabValue === 2 && (
                  <Box>
                    {favorites.length > 0 ? (
                      <Grid container spacing={3}>
                        {favorites.map((book) => (
                          <Grid item xs={12} sm={6} md={4} key={book.id}>
                            <Card sx={{ 
                              borderRadius: 3, 
                              overflow: 'hidden',
                              height: '100%',
                              transition: 'all 0.3s ease',
                              '&:hover': {
                                transform: 'translateY(-8px)',
                                boxShadow: theme.shadows[8],
                              }
                            }}>
                              <CardActionArea sx={{ height: '100%' }}>
                                <CardMedia
                                  component="img"
                                  height="200"
                                  image={book.cover || '/api/placeholder/400/300'}
                                  alt={book.title}
                                />
                                <CardContent>
                                  <Typography variant="h6" fontWeight="bold" gutterBottom noWrap>
                                    {book.title}
                                  </Typography>
                                  <Typography variant="body2" color="text.secondary" gutterBottom>
                                    {book.author}
                                  </Typography>
                                  <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 2 }}>
                                    <Rating value={book.rating} precision={0.5} size="small" readOnly />
                                    <Typography variant="body2" color="text.secondary">
                                      ({book.rating})
                                    </Typography>
                                  </Stack>
                                  <Typography variant="h5" color="primary" fontWeight="bold">
                                    {book.price.toFixed(2)} ₸
                                  </Typography>
                                </CardContent>
                                <CardActions sx={{ p: 2, pt: 0 }}>
                                  <Button
                                    variant="contained"
                                    fullWidth
                                    startIcon={<ShoppingCart />}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleAddToCart(book.id);
                                    }}
                                    sx={{ borderRadius: 2 }}
                                  >
                                    В корзину
                                  </Button>
                                </CardActions>
                              </CardActionArea>
                            </Card>
                          </Grid>
                        ))}
                      </Grid>
                    ) : (
                      <Box textAlign="center" py={8}>
                        <Favorite sx={{ fontSize: 80, color: 'text.secondary', mb: 3 }} />
                        <Typography variant="h5" color="text.secondary" gutterBottom>
                          Список избранного пуст
                        </Typography>
                        <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
                          Добавляйте понравившиеся книги в избранное, чтобы не потерять
                        </Typography>
                        <Button 
                          variant="contained" 
                          size="large"
                          href="/books"
                          sx={{ borderRadius: 2, px: 4, py: 1.5 }}
                        >
                          Перейти к книгам
                        </Button>
                      </Box>
                    )}
                  </Box>
                )}
              </Box>
            </Card>

            {/* Статистика */}
            <Grid container spacing={3} sx={{ mt: 3 }}>
              <Grid item xs={12} sm={6} md={3}>
                <Card sx={{ 
                  borderRadius: 3, 
                  overflow: 'hidden',
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: theme.shadows[6],
                  }
                }}>
                  <CardContent sx={{ textAlign: 'center', p: 3 }}>
                    <Box sx={{ 
                      display: 'inline-flex', 
                      p: 2, 
                      mb: 2, 
                      borderRadius: '50%',
                      bgcolor: alpha(theme.palette.primary.main, 0.1)
                    }}>
                      <ShoppingBag sx={{ fontSize: 32, color: 'primary.main' }} />
                    </Box>
                    <Typography variant="h3" color="primary" fontWeight="bold">
                      {orders.length}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Всего заказов
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Card sx={{ 
                  borderRadius: 3, 
                  overflow: 'hidden',
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: theme.shadows[6],
                  }
                }}>
                  <CardContent sx={{ textAlign: 'center', p: 3 }}>
                    <Box sx={{ 
                      display: 'inline-flex', 
                      p: 2, 
                      mb: 2, 
                      borderRadius: '50%',
                      bgcolor: alpha(theme.palette.warning.main, 0.1)
                    }}>
                      <TrendingUp sx={{ fontSize: 32, color: 'warning.main' }} />
                    </Box>
                    <Typography variant="h3" color="warning.main" fontWeight="bold">
                      {orders.reduce((sum, order) => sum + order.total, 0).toFixed(2)} ₸
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Всего потрачено
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Card sx={{ 
                  borderRadius: 3, 
                  overflow: 'hidden',
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: theme.shadows[6],
                  }
                }}>
                  <CardContent sx={{ textAlign: 'center', p: 3 }}>
                    <Box sx={{ 
                      display: 'inline-flex', 
                      p: 2, 
                      mb: 2, 
                      borderRadius: '50%',
                      bgcolor: alpha(theme.palette.info.main, 0.1)
                    }}>
                      <CalendarToday sx={{ fontSize: 32, color: 'info.main' }} />
                    </Box>
                    <Typography variant="h3" color="info.main" fontWeight="bold">
                      {Math.floor((new Date() - new Date(user.date_joined)) / (1000 * 60 * 60 * 24))}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Дней с нами
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </Grid>
        </Grid>
      </Container>

      {/* Диалог с деталями заказа */}
      <Dialog
        open={orderDialogOpen}
        onClose={() => setOrderDialogOpen(false)}
        maxWidth="md"
        fullWidth
        PaperProps={{ sx: { borderRadius: 3 } }}
      >
        {selectedOrder && (
          <>
            <DialogTitle sx={{ 
              bgcolor: 'primary.main', 
              color: 'white',
              borderTopLeftRadius: 3,
              borderTopRightRadius: 3
            }}>
              <Typography variant="h5" fontWeight="bold" color="#fff">
                Заказ {selectedOrder.id}
              </Typography>
              <Typography variant="body2" color="rgba(255,255,255,0.9)">
                от {selectedOrder.date}
              </Typography>
            </DialogTitle>
            <DialogContent dividers sx={{ p: 4 }}>
              <Box sx={{ mb: 4 }}>
                <Typography variant="h6" gutterBottom>
                  Статус заказа
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Box sx={{ flexGrow: 1, mr: 3 }}>
                    <LinearProgress
                      variant="determinate"
                      value={getOrderProgress(selectedOrder.status)}
                      sx={{ 
                        height: 10, 
                        borderRadius: 5,
                        '& .MuiLinearProgress-bar': {
                          borderRadius: 5,
                          background: `linear-gradient(90deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`
                        }
                      }}
                    />
                  </Box>
                  <Chip
                    label={getStatusText(selectedOrder.status)}
                    color={getStatusColor(selectedOrder.status)}
                    sx={{ fontWeight: 600 }}
                  />
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 2 }}>
                  <Typography variant="caption" color="text.secondary">
                    Оформлен
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    В пути
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Доставлен
                  </Typography>
                </Box>
              </Box>

              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <Card variant="outlined" sx={{ borderRadius: 2, p: 3 }}>
                    <Typography variant="h6" gutterBottom color="primary">
                      <CreditCard sx={{ verticalAlign: 'middle', mr: 1 }} />
                      Информация о заказе
                    </Typography>
                    <Grid container spacing={2}>
                      <Grid item xs={6}>
                        <Typography variant="caption" color="text.secondary">
                          Номер заказа
                        </Typography>
                        <Typography variant="body1" fontWeight="medium">
                          {selectedOrder.id}
                        </Typography>
                      </Grid>
                      <Grid item xs={6}>
                        <Typography variant="caption" color="text.secondary">
                          Дата заказа
                        </Typography>
                        <Typography variant="body1" fontWeight="medium">
                          {selectedOrder.date}
                        </Typography>
                      </Grid>
                      <Grid item xs={6}>
                        <Typography variant="caption" color="text.secondary">
                          Способ оплаты
                        </Typography>
                        <Typography variant="body1" fontWeight="medium">
                          {selectedOrder.paymentMethod || 'Не указан'}
                        </Typography>
                      </Grid>
                    </Grid>
                  </Card>
                </Grid>

                <Grid item xs={12} md={6}>
                  <Card variant="outlined" sx={{ borderRadius: 2, p: 3 }}>
                    <Typography variant="h6" gutterBottom color="primary">
                      <LocalShipping sx={{ verticalAlign: 'middle', mr: 1 }} />
                      Информация о доставке
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'flex-start', mb: 2 }}>
                      <LocationOn sx={{ mr: 2, color: 'primary.main', mt: 0.5 }} />
                      <Box sx={{ flex: 1 }}>
                        <Typography variant="body2" color="text.secondary" gutterBottom>
                          Адрес доставки
                        </Typography>
                        <Typography variant="body1" fontWeight="medium">
                          {selectedOrder.shippingAddress}
                        </Typography>
                      </Box>
                    </Box>
                    {selectedOrder.trackingNumber && (
                      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                        <Store sx={{ mr: 2, color: 'primary.main' }} />
                        <Box sx={{ flex: 1 }}>
                          <Typography variant="body2" color="text.secondary" gutterBottom>
                            Трек номер
                          </Typography>
                          <Typography variant="body1" fontWeight="medium" color="primary">
                            {selectedOrder.trackingNumber}
                          </Typography>
                        </Box>
                      </Box>
                    )}
                    {selectedOrder.estimatedDelivery && (
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <CheckCircle sx={{ mr: 2, color: 'primary.main' }} />
                        <Box sx={{ flex: 1 }}>
                          <Typography variant="body2" color="text.secondary" gutterBottom>
                            Ориентировочная доставка
                          </Typography>
                          <Typography variant="body1" fontWeight="medium">
                            {selectedOrder.estimatedDelivery}
                          </Typography>
                        </Box>
                      </Box>
                    )}
                  </Card>
                </Grid>

                <Grid item xs={12}>
                  <Card variant="outlined" sx={{ borderRadius: 2, p: 3 }}>
                    <Typography variant="h6" gutterBottom color="primary">
                      Товары в заказе
                    </Typography>
                    <TableContainer>
                      <Table>
                        <TableHead>
                          <TableRow sx={{ bgcolor: 'grey.50' }}>
                            <TableCell sx={{ fontWeight: 600 }}>Товар</TableCell>
                            <TableCell align="right" sx={{ fontWeight: 600 }}>Цена</TableCell>
                            <TableCell align="center" sx={{ fontWeight: 600 }}>Количество</TableCell>
                            <TableCell align="right" sx={{ fontWeight: 600 }}>Сумма</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {selectedOrder.items.map((item, index) => (
                            <TableRow key={index}>
                              <TableCell>{item.book?.title || `Товар ${index + 1}`}</TableCell>
                              <TableCell align="right">
                                {item.price ? `${parseFloat(item.price).toFixed(2)} ₸` : '-'}
                              </TableCell>
                              <TableCell align="center">{item.quantity}</TableCell>
                              <TableCell align="right">
                                {item.subtotal ? `${parseFloat(item.subtotal).toFixed(2)} ₸` : '-'}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  </Card>
                </Grid>

                <Grid item xs={12}>
                  <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <Card sx={{ width: 350, borderRadius: 2, p: 3 }}>
                      <Typography variant="h6" gutterBottom color="primary">
                        Итоговая сумма
                      </Typography>
                      <Stack spacing={1}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                          <Typography variant="body2">Сумма товаров:</Typography>
                          <Typography variant="body2">{selectedOrder.total.toFixed(2)} ₸</Typography>
                        </Box>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                          <Typography variant="body2">Доставка:</Typography>
                          <Typography variant="body2">0 ₸</Typography>
                        </Box>
                        <Divider sx={{ my: 1 }} />
                        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                          <Typography variant="h6" fontWeight="bold">Итого:</Typography>
                          <Typography variant="h5" color="primary" fontWeight="bold">
                            {selectedOrder.total.toFixed(2)} ₸
                          </Typography>
                        </Box>
                      </Stack>
                    </Card>
                  </Box>
                </Grid>
              </Grid>
            </DialogContent>
            <DialogActions sx={{ p: 3 }}>
              <Stack direction="row" spacing={2} sx={{ width: '100%' }}>
                <Button
                  variant="outlined"
                  startIcon={<Print />}
                  onClick={() => window.print()}
                  sx={{ borderRadius: 2 }}
                >
                  Распечатать
                </Button>
                <Button
                  variant="outlined"
                  startIcon={<Download />}
                  onClick={() => handleDownloadInvoice(selectedOrder.id)}
                  sx={{ borderRadius: 2 }}
                >
                  Скачать счет
                </Button>
                <Button 
                  onClick={() => setOrderDialogOpen(false)}
                  sx={{ borderRadius: 2 }}
                >
                  Закрыть
                </Button>
              </Stack>
            </DialogActions>
          </>
        )}
      </Dialog>

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert 
          onClose={handleCloseSnackbar} 
          severity={snackbar.severity} 
          sx={{ 
            borderRadius: 2,
            boxShadow: theme.shadows[3]
          }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default ProfilePage;