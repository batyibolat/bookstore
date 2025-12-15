// frontend/src/pages/OrdersPage.js
import React, { useState, useEffect } from 'react';
import {
  Container,
  Card,
  CardContent,
  Typography,
  Box,
  Grid,
  Chip,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  LinearProgress,
  Divider,
  Snackbar,
  CircularProgress,
  Menu,
  MenuItem,
  ListItemIcon,
  Stack,
  alpha,
  useTheme,
  Badge,
  Avatar,
  Fade,
  Zoom,
  useMediaQuery,
} from '@mui/material';
import {
  Visibility,
  Download,
  Print,
  Repeat,
  Cancel as CancelIcon,
  CheckCircle,
  LocalShipping,
  Store,
  Payment,
  MoreVert,
  Block,
  ShoppingBag,
  TrendingUp,
  CalendarToday,
  ArrowForward,
  Refresh,
  FilterList,
} from '@mui/icons-material';
import { orderService } from '../services/orderService';
import LocationOn from '@mui/icons-material/LocationOn';

const OrdersPage = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [actionMenuAnchor, setActionMenuAnchor] = useState(null);
  const [selectedOrderForMenu, setSelectedOrderForMenu] = useState(null);
  const [stats, setStats] = useState({
    total: 0,
    delivered: 0,
    inProgress: 0,
    totalAmount: 0,
  });

  useEffect(() => {
    loadOrders();
  }, []);

  useEffect(() => {
    if (orders.length > 0) {
      updateStats();
    }
  }, [orders]);

  const updateStats = () => {
    const delivered = orders.filter(o => o.status === 'delivered').length;
    const inProgress = orders.filter(o => ['processing', 'confirmed', 'shipped'].includes(o.status)).length;
    const totalAmount = orders.reduce((sum, order) => sum + order.total, 0);
    
    setStats({
      total: orders.length,
      delivered,
      inProgress,
      totalAmount,
    });
  };

  const loadOrders = async () => {
    try {
      setLoading(true);
      const response = await orderService.getOrders();
      
      if (response.success) {
        const ordersData = response.data.results || response.data || [];
        
        const processedOrders = ordersData.map(order => ({
          id: order.order_number || `ORD-${order.id}`,
          orderId: order.id,
          date: new Date(order.created_at).toLocaleDateString('ru-RU'),
          dateTime: new Date(order.created_at),
          total: parseFloat(order.total_amount),
          status: order.status || 'pending',
          items: order.items || [],
          shippingAddress: order.shipping_address || '',
          trackingNumber: order.tracking_number || null,
          estimatedDelivery: order.estimated_delivery || null,
          paymentMethod: order.payment_method || 'card',
          originalData: order,
          canCancel: canOrderBeCanceled(order.status),
        }));

        // Сортируем по дате (новые первые)
        processedOrders.sort((a, b) => b.dateTime - a.dateTime);
        setOrders(processedOrders);
      } else {
        setSnackbar({
          open: true,
          message: 'Ошибка загрузки заказов',
          severity: 'error'
        });
      }
    } catch (error) {
      console.error('Error loading orders:', error);
      setSnackbar({
        open: true,
        message: 'Ошибка загрузки заказов',
        severity: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  const canOrderBeCanceled = (status) => {
    const cancelableStatuses = ['pending', 'processing', 'confirmed'];
    return cancelableStatuses.includes(status);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'delivered':
        return 'success';
      case 'shipped':
        return 'warning';
      case 'processing':
      case 'confirmed':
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
      case 'confirmed': return 'Подтвержден';
      case 'cancelled': return 'Отменен';
      case 'pending': return 'Ожидает подтверждения';
      default: return status;
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'delivered': return <CheckCircle />;
      case 'shipped': return <LocalShipping />;
      case 'processing':
      case 'confirmed':
      case 'pending': return <CalendarToday />;
      case 'cancelled': return <CancelIcon />;
      default: return <CalendarToday />;
    }
  };

  const filteredOrders = orders.filter(order => {
    if (filter === 'all') return true;
    if (filter === 'delivered') return order.status === 'delivered';
    if (filter === 'processing') return ['processing', 'confirmed'].includes(order.status);
    if (filter === 'shipping') return order.status === 'shipped';
    if (filter === 'cancelled') return order.status === 'cancelled';
    return true;
  });

  const handleViewDetails = (order) => {
    setSelectedOrder(order);
    setDialogOpen(true);
  };

  const handleRepeatOrder = async (order) => {
    try {
      const response = await orderService.repeatOrder(order.orderId || order.id);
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

  const handleCancelOrder = async (orderId, orderNumber) => {
    try {
      setSnackbar({
        open: true,
        message: 'Отмена заказа...',
        severity: 'info'
      });

      const response = await orderService.cancelOrder(orderId);
      
      if (response.success) {
        setOrders(prevOrders => 
          prevOrders.map(order => 
            order.orderId === orderId || order.id === orderId 
              ? { 
                  ...order, 
                  status: 'cancelled',
                  canCancel: false 
                } 
              : order
          )
        );

        setSnackbar({
          open: true,
          message: `Заказ ${orderNumber} успешно отменен`,
          severity: 'success'
        });

        if (selectedOrder && (selectedOrder.orderId === orderId || selectedOrder.id === orderId)) {
          setSelectedOrder(prev => ({
            ...prev,
            status: 'cancelled'
          }));
        }
      } else {
        setSnackbar({
          open: true,
          message: response.error?.detail || 'Ошибка отмены заказа',
          severity: 'error'
        });
      }
    } catch (error) {
      console.error('Error cancelling order:', error);
      setSnackbar({
        open: true,
        message: 'Произошла ошибка при отмене заказа',
        severity: 'error'
      });
    }
  };

  const confirmCancelOrder = (order) => {
    if (window.confirm(`Вы уверены, что хотите отменить заказ ${order.id}?\nЭта операция необратима.`)) {
      handleCancelOrder(order.orderId || order.id, order.id);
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
        
        if (response.data?.invoice_url) {
          window.open(response.data.invoice_url, '_blank');
        }
      }
    } catch (error) {
      setSnackbar({
        open: true,
        message: 'Ошибка скачивания счета',
        severity: 'error'
      });
    }
  };

  const getOrderProgress = (status) => {
    switch (status) {
      case 'processing':
      case 'confirmed':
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

  const handleOpenActionMenu = (event, order) => {
    setActionMenuAnchor(event.currentTarget);
    setSelectedOrderForMenu(order);
  };

  const handleCloseActionMenu = () => {
    setActionMenuAnchor(null);
    setSelectedOrderForMenu(null);
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const refreshOrders = async () => {
    await loadOrders();
    setSnackbar({
      open: true,
      message: 'Список заказов обновлен',
      severity: 'success'
    });
  };

  const statCards = [
    {
      title: 'Всего заказов',
      value: stats.total,
      icon: <ShoppingBag />,
      color: theme.palette.primary.main,
      bgColor: alpha(theme.palette.primary.main, 0.1),
    },
    {
      title: 'Доставлено',
      value: stats.delivered,
      icon: <CheckCircle />,
      color: theme.palette.success.main,
      bgColor: alpha(theme.palette.success.main, 0.1),
    },
    {
      title: 'В процессе',
      value: stats.inProgress,
      icon: <LocalShipping />,
      color: theme.palette.info.main,
      bgColor: alpha(theme.palette.info.main, 0.1),
    },
    {
      title: 'Всего потрачено',
      value: `${stats.totalAmount.toFixed(2)} ₸`,
      icon: <TrendingUp />,
      color: theme.palette.warning.main,
      bgColor: alpha(theme.palette.warning.main, 0.1),
    },
  ];

  if (loading) {
    return (
      <Container maxWidth="xl" sx={{ py: 8, textAlign: 'center' }}>
        <CircularProgress />
        <Typography sx={{ mt: 2 }} color="text.secondary">
          Загрузка заказов...
        </Typography>
      </Container>
    );
  }

  return (
    <Box sx={{ bgcolor: 'background.default', minHeight: '100vh', py: 4 }}>
      <Container maxWidth="xl">
        {/* Хедер */}
        <Box sx={{ mb: 6 }}>
          <Typography variant="h4" fontWeight="bold" gutterBottom>
            Мои заказы
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Управляйте своими заказами и отслеживайте статусы доставки
          </Typography>
        </Box>

        {/* Статистика */}
        <Fade in={true}>
          <Grid container spacing={3} sx={{ mb: 6 }}>
            {statCards.map((stat, index) => (
              <Grid item xs={12} sm={6} md={3} key={index}>
                <Zoom in={true} style={{ transitionDelay: `${index * 100}ms` }}>
                  <Card sx={{ 
                    borderRadius: 3, 
                    overflow: 'hidden',
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      transform: 'translateY(-4px)',
                      boxShadow: theme.shadows[6],
                    }
                  }}>
                    <CardContent sx={{ p: 3, textAlign: 'center' }}>
                      <Box sx={{ 
                        display: 'inline-flex', 
                        p: 2, 
                        mb: 2, 
                        borderRadius: '50%',
                        bgcolor: stat.bgColor,
                        color: stat.color,
                      }}>
                        {stat.icon}
                      </Box>
                      <Typography variant="h3" fontWeight="bold" color={stat.color}>
                        {stat.value}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {stat.title}
                      </Typography>
                    </CardContent>
                  </Card>
                </Zoom>
              </Grid>
            ))}
          </Grid>
        </Fade>

        {/* Фильтры и кнопка обновления */}
        <Card sx={{ borderRadius: 3, mb: 4, p: 3 }}>
          <Box sx={{ 
            display: 'flex', 
            flexDirection: isMobile ? 'column' : 'row', 
            gap: 2,
            alignItems: isMobile ? 'stretch' : 'center',
            justifyContent: 'space-between' 
          }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <FilterList color="action" />
              <Typography variant="body2" color="text.secondary">
                Фильтры:
              </Typography>
            </Box>
            
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
              <Chip
                label="Все заказы"
                onClick={() => setFilter('all')}
                color={filter === 'all' ? 'primary' : 'default'}
                variant={filter === 'all' ? 'filled' : 'outlined'}
                sx={{ fontWeight: 500 }}
              />
              <Chip
                label="Доставленные"
                onClick={() => setFilter('delivered')}
                color={filter === 'delivered' ? 'primary' : 'default'}
                variant={filter === 'delivered' ? 'filled' : 'outlined'}
                sx={{ fontWeight: 500 }}
              />
              <Chip
                label="В обработке"
                onClick={() => setFilter('processing')}
                color={filter === 'processing' ? 'primary' : 'default'}
                variant={filter === 'processing' ? 'filled' : 'outlined'}
                sx={{ fontWeight: 500 }}
              />
              <Chip
                label="В пути"
                onClick={() => setFilter('shipping')}
                color={filter === 'shipping' ? 'primary' : 'default'}
                variant={filter === 'shipping' ? 'filled' : 'outlined'}
                sx={{ fontWeight: 500 }}
              />
              <Chip
                label="Отмененные"
                onClick={() => setFilter('cancelled')}
                color={filter === 'cancelled' ? 'primary' : 'default'}
                variant={filter === 'cancelled' ? 'filled' : 'outlined'}
                sx={{ fontWeight: 500 }}
              />
            </Box>
            
            <Button
              variant="outlined"
              startIcon={<Refresh />}
              onClick={refreshOrders}
              disabled={loading}
              sx={{ 
                borderRadius: 2,
                minWidth: isMobile ? '100%' : 'auto'
              }}
            >
              Обновить
            </Button>
          </Box>
        </Card>

        {/* Таблица заказов */}
        <Card sx={{ borderRadius: 3, overflow: 'hidden', boxShadow: theme.shadows[4] }}>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: 'primary.main' }}>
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
                {filteredOrders.map((order, index) => (
                  <Fade in={true} key={order.id} style={{ transitionDelay: `${index * 50}ms` }}>
                    <TableRow 
                      hover
                      sx={{ 
                        '&:hover': { 
                          bgcolor: 'action.hover',
                          cursor: 'pointer' 
                        },
                        transition: 'background-color 0.2s'
                      }}
                      onClick={() => handleViewDetails(order)}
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
                          icon={getStatusIcon(order.status)}
                          sx={{ fontWeight: 600 }}
                        />
                      </TableCell>
                      <TableCell align="right">
                        <Stack direction="row" spacing={1} justifyContent="flex-end">
                          <IconButton
                            size="small"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleViewDetails(order);
                            }}
                            sx={{ 
                              bgcolor: 'primary.light',
                              color: 'white',
                              '&:hover': { bgcolor: 'primary.main' }
                            }}
                          >
                            <Visibility fontSize="small" />
                          </IconButton>
                          <IconButton
                            size="small"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleOpenActionMenu(e, order);
                            }}
                            sx={{ 
                              border: '1px solid',
                              borderColor: 'divider',
                              '&:hover': { bgcolor: 'action.hover' }
                            }}
                          >
                            <MoreVert fontSize="small" />
                          </IconButton>
                        </Stack>
                      </TableCell>
                    </TableRow>
                  </Fade>
                ))}
              </TableBody>
            </Table>
          </TableContainer>

          {filteredOrders.length === 0 && !loading && (
            <Box textAlign="center" py={8}>
              <ShoppingBag sx={{ fontSize: 80, color: 'text.secondary', mb: 3 }} />
              <Typography variant="h5" color="text.secondary" gutterBottom>
                {filter === 'all' ? 'У вас пока нет заказов' : 'Заказы не найдены'}
              </Typography>
              <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
                {filter === 'all' 
                  ? 'Совершите первую покупку!' 
                  : 'Попробуйте изменить фильтры'}
              </Typography>
              {filter === 'all' && (
                <Button 
                  variant="contained" 
                  size="large"
                  href="/books"
                  sx={{ borderRadius: 2, px: 4, py: 1.5 }}
                >
                  Перейти к покупкам
                </Button>
              )}
            </Box>
          )}
        </Card>

        {/* Диалог с деталями заказа */}
        <Dialog
          open={dialogOpen}
          onClose={() => setDialogOpen(false)}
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
                borderTopRightRadius: 3,
                py: 3
              }}>
                <Typography variant="h5" fontWeight="bold" color="#fff">
                  Заказ {selectedOrder.id}
                </Typography>
                <Typography variant="body2" color="rgba(255,255,255,0.9)">
                  от {selectedOrder.date}
                </Typography>
              </DialogTitle>
              <DialogContent dividers sx={{ p: 4 }}>
                {/* Прогресс заказа */}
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

                {/* Предупреждение о возможности отмены */}
                {selectedOrder.canCancel && (
                  <Alert 
                    severity="warning" 
                    sx={{ mb: 3, borderRadius: 2 }}
                    action={
                      <Button 
                        color="inherit" 
                        size="small"
                        onClick={() => confirmCancelOrder(selectedOrder)}
                        sx={{ fontWeight: 600 }}
                      >
                        Отменить заказ
                      </Button>
                    }
                  >
                    Вы можете отменить этот заказ до начала его обработки
                  </Alert>
                )}

                <Grid container spacing={3}>
                  {/* Информация о заказе */}
                  <Grid item xs={12} md={6}>
                    <Card variant="outlined" sx={{ borderRadius: 2, p: 3 }}>
                      <Typography variant="h6" gutterBottom color="primary">
                        <Payment sx={{ verticalAlign: 'middle', mr: 1 }} />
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

                  {/* Информация о доставке */}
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

                  {/* Товары в заказе */}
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

                  {/* Итоговая сумма */}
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
                    onClick={() => handleDownloadInvoice(selectedOrder.orderId || selectedOrder.id)}
                    sx={{ borderRadius: 2 }}
                  >
                    Скачать счет
                  </Button>
                  {selectedOrder.status === 'delivered' && (
                    <Button
                      variant="contained"
                      startIcon={<Repeat />}
                      onClick={() => handleRepeatOrder(selectedOrder)}
                      sx={{ borderRadius: 2, ml: 'auto' }}
                    >
                      Повторить заказ
                    </Button>
                  )}
                  <Button 
                    onClick={() => setDialogOpen(false)}
                    sx={{ borderRadius: 2 }}
                  >
                    Закрыть
                  </Button>
                </Stack>
              </DialogActions>
            </>
          )}
        </Dialog>

        {/* Меню дополнительных действий */}
        <Menu
          anchorEl={actionMenuAnchor}
          open={Boolean(actionMenuAnchor)}
          onClose={handleCloseActionMenu}
          PaperProps={{ sx: { borderRadius: 2 } }}
        >
          {selectedOrderForMenu && (
            <>
              <MenuItem 
                onClick={() => {
                  handleViewDetails(selectedOrderForMenu);
                  handleCloseActionMenu();
                }}
                sx={{ borderRadius: 1 }}
              >
                <ListItemIcon>
                  <Visibility fontSize="small" color="primary" />
                </ListItemIcon>
                Подробнее
              </MenuItem>
              
              {selectedOrderForMenu.canCancel && (
                <MenuItem 
                  onClick={() => {
                    confirmCancelOrder(selectedOrderForMenu);
                    handleCloseActionMenu();
                  }}
                  sx={{ color: 'error.main', borderRadius: 1 }}
                >
                  <ListItemIcon>
                    <Block fontSize="small" color="error" />
                  </ListItemIcon>
                  Отменить заказ
                </MenuItem>
              )}
              
              {selectedOrderForMenu.status === 'delivered' && (
                <MenuItem 
                  onClick={() => {
                    handleRepeatOrder(selectedOrderForMenu);
                    handleCloseActionMenu();
                  }}
                  sx={{ borderRadius: 1 }}
                >
                  <ListItemIcon>
                    <Repeat fontSize="small" color="success" />
                  </ListItemIcon>
                  Повторить заказ
                </MenuItem>
              )}
              
              <MenuItem 
                onClick={() => {
                  handleDownloadInvoice(selectedOrderForMenu.orderId || selectedOrderForMenu.id);
                  handleCloseActionMenu();
                }}
                sx={{ borderRadius: 1 }}
              >
                <ListItemIcon>
                  <Download fontSize="small" color="action" />
                </ListItemIcon>
                Скачать счет
              </MenuItem>
            </>
          )}
        </Menu>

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
      </Container>
    </Box>
  );
};

export default OrdersPage;
