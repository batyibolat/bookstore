import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  Box,
  TextField,
  Stepper,
  Step,
  StepLabel,
  Divider,
  Alert,
  RadioGroup,
  FormControlLabel,
  Radio,
  FormControl,
  Snackbar,
  CircularProgress,
  alpha,
  useTheme,
  Stack,
  Fade,
  Zoom,
  Grow,
  Chip,
  IconButton,
  Paper,
} from '@mui/material';
import {
  CheckCircle,
  ShoppingCart,
  LocalShipping,
  Payment,
  Assignment,
  VerifiedUser,
  ArrowBack,
  ArrowForward,
  CreditCard,
  AccountBalanceWallet,
  Receipt,
} from '@mui/icons-material';
import { cartService } from '../services/cartService';
import { orderService } from '../services/orderService';
import { authService } from '../services/authService';

const steps = [
  { label: 'Корзина', icon: <ShoppingCart /> },
  { label: 'Доставка', icon: <LocalShipping /> },
  { label: 'Оплата', icon: <Payment /> },
  { label: 'Подтверждение', icon: <Assignment /> },
  { label: 'Готово', icon: <VerifiedUser /> },
];

const paymentMethods = [
  {
    value: 'card',
    label: 'Банковская карта',
    description: 'Оплата картой Visa, Mastercard, Мир',
    icon: <CreditCard />,
  },
  {
    value: 'cash',
    label: 'Наличные при получении',
    description: 'Оплата курьеру при доставке',
    icon: <AccountBalanceWallet />,
  },
  {
    value: 'online',
    label: 'Онлайн оплата',
    description: 'Безопасная онлайн оплата',
    icon: <Receipt />,
  },
];

const CheckoutPage = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const [activeStep, setActiveStep] = useState(0);
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [orderData, setOrderData] = useState({
    shipping_address: '',
    shipping_city: '',
    shipping_postal_code: '',
    shipping_country: 'Россия',
    billing_address: '',
    payment_method: 'card',
    customer_name: '',
    customer_email: '',
    customer_phone: '',
  });
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [orderNumber, setOrderNumber] = useState('');
  const [validationErrors, setValidationErrors] = useState({});
  const [subtotal, setSubtotal] = useState(0);
  const [shippingCost, setShippingCost] = useState(0);
  const [total, setTotal] = useState(0);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  useEffect(() => {
    const user = authService.getCurrentUser();
    if (!user) {
      navigate('/login');
      return;
    }

    // Заполняем данные пользователя
    setOrderData(prev => ({
      ...prev,
      customer_name: `${user.first_name || ''} ${user.last_name || ''}`.trim(),
      customer_email: user.email || '',
      customer_phone: user.phone || '',
      shipping_address: user.address || '',
    }));

    loadCart();
  }, []);

  useEffect(() => {
    if (cart) {
      calculateTotals();
    }
  }, [cart]);

  const calculateTotals = () => {
    const cartSubtotal = parseFloat(cart?.total_price) || 0;
    const shipping = cartSubtotal >= 5000 ? 0 : 500;
    const cartTotal = cartSubtotal + shipping;
    
    setSubtotal(cartSubtotal);
    setShippingCost(shipping);
    setTotal(cartTotal);
  };

  const loadCart = async () => {
    try {
      setLoading(true);
      const result = await cartService.getCart();
      if (result.success) {
        setCart(result.data);
      } else {
        setSnackbar({
          open: true,
          message: result.message || 'Ошибка загрузки корзины',
          severity: 'error'
        });
      }
    } catch (error) {
      setSnackbar({
        open: true,
        message: 'Ошибка загрузки корзины',
        severity: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  const validateStep = (step) => {
    const errors = {};

    if (step === 1) {
      if (!orderData.customer_name.trim()) {
        errors.customer_name = 'ФИО обязательно';
      }
      if (!orderData.shipping_address.trim()) {
        errors.shipping_address = 'Адрес обязателен';
      }
      if (!orderData.shipping_city.trim()) {
        errors.shipping_city = 'Город обязателен';
      }
      if (!orderData.shipping_postal_code.trim()) {
        errors.shipping_postal_code = 'Почтовый индекс обязателен';
      } else if (!/^\d{6}$/.test(orderData.shipping_postal_code)) {
        errors.shipping_postal_code = 'Неверный формат (6 цифр)';
      }
      if (!orderData.customer_phone.trim()) {
        errors.customer_phone = 'Телефон обязателен';
      } else if (!/^[\d\s\-\+\(\)]+$/.test(orderData.customer_phone)) {
        errors.customer_phone = 'Неверный формат телефона';
      }
      if (!orderData.customer_email.trim()) {
        errors.customer_email = 'Email обязателен';
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(orderData.customer_email)) {
        errors.customer_email = 'Неверный формат email';
      }
    }

    return errors;
  };

  const handleNext = () => {
    if (activeStep === 1) {
      const errors = validateStep(1);
      if (Object.keys(errors).length > 0) {
        setValidationErrors(errors);
        return;
      }
      setValidationErrors({});
    }
    
    setActiveStep((prevStep) => prevStep + 1);
  };

  const handleBack = () => {
    setActiveStep((prevStep) => prevStep - 1);
    setValidationErrors({});
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setOrderData(prev => ({
      ...prev,
      [name]: value,
    }));
    
    if (validationErrors[name]) {
      setValidationErrors(prev => ({
        ...prev,
        [name]: '',
      }));
    }
  };

  const handlePlaceOrder = async () => {
    try {
      setLoading(true);
      const result = await orderService.createOrder(orderData);
      if (result.success) {
        setOrderNumber(result.data.order_number);
        setOrderPlaced(true);
        handleNext();
        setSnackbar({
          open: true,
          message: 'Заказ успешно оформлен!',
          severity: 'success'
        });
      } else {
        setSnackbar({
          open: true,
          message: result.message || 'Ошибка оформления заказа',
          severity: 'error'
        });
      }
    } catch (error) {
      setSnackbar({
        open: true,
        message: 'Ошибка оформления заказа',
        severity: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (price) => {
    const numPrice = parseFloat(price) || 0;
    return numPrice.toFixed(2);
  };

  const getStepContent = (step) => {
    switch (step) {
      case 0:
        return (
          <Fade in={true}>
            <Box>
              <Typography variant="h5" gutterBottom fontWeight={600} color="primary">
                Содержимое корзины
              </Typography>
              {cart?.items?.map((item, index) => (
                <Zoom in={true} key={item.id} style={{ transitionDelay: `${index * 100}ms` }}>
                  <Card variant="outlined" sx={{ mb: 2, borderRadius: 2, p: 2 }}>
                    <Grid container alignItems="center" spacing={2}>
                      <Grid item xs={3} sm={2}>
                        <Box
                          component="img"
                          src={item.book?.cover_image_url || 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=200'}
                          alt={item.book?.title}
                          sx={{ width: '100%', borderRadius: 1 }}
                        />
                      </Grid>
                      <Grid item xs={9} sm={10}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                          <Box>
                            <Typography variant="subtitle1" fontWeight={600}>
                              {item.book?.title}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              {item.book?.authors?.join(', ') || 'Автор неизвестен'}
                            </Typography>
                            <Chip 
                              label={`× ${item.quantity}`} 
                              size="small" 
                              sx={{ mt: 1 }}
                            />
                          </Box>
                          <Typography variant="h6" fontWeight={700} color="primary">
                            {formatPrice(item.total_price)} ₸
                          </Typography>
                        </Box>
                      </Grid>
                    </Grid>
                  </Card>
                </Zoom>
              ))}
              <Divider sx={{ my: 3 }} />
            </Box>
          </Fade>
        );
      
      case 1:
        return (
          <Fade in={true}>
            <Box>
              <Typography variant="h5" gutterBottom fontWeight={600} color="primary">
                Адрес доставки
              </Typography>
              <Typography variant="body2" color="text.secondary" gutterBottom sx={{ mb: 3 }}>
                Заполните данные для доставки
              </Typography>
              
              <Grid container spacing={3}>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="ФИО *"
                    name="customer_name"
                    value={orderData.customer_name}
                    onChange={handleInputChange}
                    error={!!validationErrors.customer_name}
                    helperText={validationErrors.customer_name}
                    required
                    variant="outlined"
                    sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Адрес доставки *"
                    name="shipping_address"
                    value={orderData.shipping_address}
                    onChange={handleInputChange}
                    multiline
                    rows={3}
                    error={!!validationErrors.shipping_address}
                    helperText={validationErrors.shipping_address}
                    required
                    variant="outlined"
                    sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Город *"
                    name="shipping_city"
                    value={orderData.shipping_city}
                    onChange={handleInputChange}
                    error={!!validationErrors.shipping_city}
                    helperText={validationErrors.shipping_city}
                    required
                    variant="outlined"
                    sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Почтовый индекс *"
                    name="shipping_postal_code"
                    value={orderData.shipping_postal_code}
                    onChange={handleInputChange}
                    error={!!validationErrors.shipping_postal_code}
                    helperText={validationErrors.shipping_postal_code}
                    required
                    variant="outlined"
                    sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Телефон *"
                    name="customer_phone"
                    value={orderData.customer_phone}
                    onChange={handleInputChange}
                    error={!!validationErrors.customer_phone}
                    helperText={validationErrors.customer_phone}
                    required
                    variant="outlined"
                    sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Email *"
                    name="customer_email"
                    value={orderData.customer_email}
                    onChange={handleInputChange}
                    type="email"
                    error={!!validationErrors.customer_email}
                    helperText={validationErrors.customer_email}
                    required
                    variant="outlined"
                    sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                  />
                </Grid>
                <Grid item xs={12}>
                  <Alert severity="info" sx={{ borderRadius: 2, bgcolor: alpha(theme.palette.info.main, 0.1) }}>
                    * Обязательные поля. Данные используются только для доставки вашего заказа.
                  </Alert>
                </Grid>
              </Grid>
            </Box>
          </Fade>
        );
      
      case 2:
        return (
          <Fade in={true}>
            <Box>
              <Typography variant="h5" gutterBottom fontWeight={600} color="primary">
                Способ оплаты
              </Typography>
              <Typography variant="body2" color="text.secondary" gutterBottom sx={{ mb: 3 }}>
                Выберите удобный способ оплаты
              </Typography>
              
              <RadioGroup
                name="payment_method"
                value={orderData.payment_method}
                onChange={handleInputChange}
              >
                {paymentMethods.map((method, index) => (
                  <Grow in={true} key={method.value} style={{ transitionDelay: `${index * 100}ms` }}>
                    <Card
                      variant="outlined"
                      sx={{
                        mb: 2,
                        p: 3,
                        borderRadius: 2,
                        borderColor: orderData.payment_method === method.value ? 'primary.main' : 'divider',
                        bgcolor: orderData.payment_method === method.value ? alpha(theme.palette.primary.main, 0.05) : 'transparent',
                        transition: 'all 0.3s ease',
                        cursor: 'pointer',
                        '&:hover': {
                          borderColor: 'primary.main',
                          bgcolor: alpha(theme.palette.primary.main, 0.02),
                        },
                      }}
                      onClick={() => setOrderData(prev => ({ ...prev, payment_method: method.value }))}
                    >
                      <FormControlLabel
                        value={method.value}
                        control={<Radio />}
                        label={
                          <Box sx={{ ml: 2 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
                              <Box sx={{ color: 'primary.main' }}>
                                {method.icon}
                              </Box>
                              <Typography variant="h6" fontWeight={600}>
                                {method.label}
                              </Typography>
                            </Box>
                            <Typography variant="body2" color="text.secondary">
                              {method.description}
                            </Typography>
                          </Box>
                        }
                        sx={{ width: '100%', m: 0 }}
                      />
                    </Card>
                  </Grow>
                ))}
              </RadioGroup>
            </Box>
          </Fade>
        );
      
      case 3:
        return (
          <Fade in={true}>
            <Box>
              <Typography variant="h5" gutterBottom fontWeight={600} color="primary">
                Подтверждение заказа
              </Typography>
              <Alert 
                severity="info" 
                sx={{ 
                  mb: 4, 
                  borderRadius: 2,
                  bgcolor: alpha(theme.palette.info.main, 0.1)
                }}
              >
                Проверьте информацию перед оформлением заказа
              </Alert>
              
              <Grid container spacing={3}>
                {/* Информация о доставке */}
                <Grid item xs={12} md={6}>
                  <Card variant="outlined" sx={{ borderRadius: 2, p: 3, height: '100%' }}>
                    <Typography variant="h6" gutterBottom color="primary">
                      <LocalShipping sx={{ verticalAlign: 'middle', mr: 1 }} />
                      Доставка
                    </Typography>
                    <Stack spacing={1}>
                      <Box>
                        <Typography variant="caption" color="text.secondary">ФИО</Typography>
                        <Typography variant="body1" fontWeight={500}>{orderData.customer_name}</Typography>
                      </Box>
                      <Box>
                        <Typography variant="caption" color="text.secondary">Адрес</Typography>
                        <Typography variant="body1" fontWeight={500}>{orderData.shipping_address}</Typography>
                      </Box>
                      <Box>
                        <Typography variant="caption" color="text.secondary">Город</Typography>
                        <Typography variant="body1" fontWeight={500}>{orderData.shipping_city}</Typography>
                      </Box>
                      <Box>
                        <Typography variant="caption" color="text.secondary">Телефон</Typography>
                        <Typography variant="body1" fontWeight={500}>{orderData.customer_phone}</Typography>
                      </Box>
                      <Box>
                        <Typography variant="caption" color="text.secondary">Email</Typography>
                        <Typography variant="body1" fontWeight={500}>{orderData.customer_email}</Typography>
                      </Box>
                    </Stack>
                  </Card>
                </Grid>

                {/* Информация об оплате */}
                <Grid item xs={12} md={6}>
                  <Card variant="outlined" sx={{ borderRadius: 2, p: 3, height: '100%' }}>
                    <Typography variant="h6" gutterBottom color="primary">
                      <Payment sx={{ verticalAlign: 'middle', mr: 1 }} />
                      Оплата
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                      <Box sx={{ color: 'primary.main' }}>
                        {paymentMethods.find(m => m.value === orderData.payment_method)?.icon}
                      </Box>
                      <Typography variant="h6" fontWeight={600}>
                        {paymentMethods.find(m => m.value === orderData.payment_method)?.label}
                      </Typography>
                    </Box>
                    <Typography variant="body2" color="text.secondary">
                      {paymentMethods.find(m => m.value === orderData.payment_method)?.description}
                    </Typography>
                  </Card>
                </Grid>

                {/* Список товаров */}
                <Grid item xs={12}>
                  <Card variant="outlined" sx={{ borderRadius: 2, p: 3 }}>
                    <Typography variant="h6" gutterBottom color="primary">
                      Состав заказа
                    </Typography>
                    {cart?.items?.map((item, index) => (
                      <Box 
                        key={item.id} 
                        sx={{ 
                          display: 'flex', 
                          justifyContent: 'space-between', 
                          alignItems: 'center',
                          py: 2,
                          borderBottom: index < cart.items.length - 1 ? '1px solid' : 'none',
                          borderColor: 'divider'
                        }}
                      >
                        <Box>
                          <Typography variant="body1" fontWeight={500}>
                            {item.book?.title}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            {item.book?.authors?.join(', ')}
                          </Typography>
                          <Chip 
                            label={`${item.quantity} шт.`} 
                            size="small" 
                            variant="outlined"
                            sx={{ mt: 1 }}
                          />
                        </Box>
                        <Typography variant="h6" fontWeight={700} color="primary">
                          {formatPrice(item.total_price)} ₸
                        </Typography>
                      </Box>
                    ))}
                  </Card>
                </Grid>
              </Grid>
            </Box>
          </Fade>
        );
      
      case 4:
        return (
          <Fade in={true}>
            <Box textAlign="center" py={6}>
              <Zoom in={true}>
                <Box sx={{ display: 'inline-flex', p: 3, mb: 3, borderRadius: '50%', bgcolor: alpha(theme.palette.success.main, 0.1) }}>
                  <CheckCircle sx={{ fontSize: 80, color: 'success.main' }} />
                </Box>
              </Zoom>
              <Typography variant="h3" gutterBottom fontWeight={800}>
                Заказ успешно оформлен!
              </Typography>
              <Typography variant="h5" color="primary" gutterBottom fontWeight={600}>
                Номер заказа: {orderNumber}
              </Typography>
              <Typography variant="body1" color="text.secondary" paragraph sx={{ maxWidth: 600, mx: 'auto', mb: 4 }}>
                Спасибо за покупку! Мы отправили подтверждение на ваш email.
                Вы можете отслеживать статус заказа в личном кабинете.
              </Typography>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} justifyContent="center">
                <Button
                  variant="contained"
                  size="large"
                  onClick={() => navigate('/orders')}
                  sx={{ borderRadius: 2, px: 4, py: 1.5 }}
                >
                  Посмотреть заказы
                </Button>
                <Button
                  variant="outlined"
                  size="large"
                  onClick={() => navigate('/books')}
                  sx={{ borderRadius: 2, px: 4, py: 1.5 }}
                >
                  Продолжить покупки
                </Button>
              </Stack>
            </Box>
          </Fade>
        );
      
      default:
        return 'Неизвестный шаг';
    }
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  if (loading && !cart) {
    return (
      <Container maxWidth="lg" sx={{ py: 8, textAlign: 'center' }}>
        <CircularProgress />
        <Typography sx={{ mt: 2 }} color="text.secondary">
          Загрузка...
        </Typography>
      </Container>
    );
  }

  if (!cart || cart.items?.length === 0) {
    return (
      <Container maxWidth="lg" sx={{ py: 8, textAlign: 'center' }}>
        <ShoppingCart sx={{ fontSize: 80, color: 'text.secondary', mb: 3 }} />
        <Typography variant="h4" color="text.secondary" gutterBottom>
          Ваша корзина пуста
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
          Добавьте товары в корзину для оформления заказа
        </Typography>
        <Button
          variant="contained"
          size="large"
          onClick={() => navigate('/books')}
          sx={{ borderRadius: 2, px: 4, py: 1.5 }}
        >
          Перейти к покупкам
        </Button>
      </Container>
    );
  }

  return (
    <Box sx={{ bgcolor: 'background.default', minHeight: '100vh', py: 6 }}>
      <Container maxWidth="xl">
        {/* Хедер */}
        <Box sx={{ mb: 6, textAlign: 'center' }}>
          <Typography variant="h3" fontWeight={800} gutterBottom>
            Оформление заказа
          </Typography>
          <Typography variant="h6" color="text.secondary">
            Простое и безопасное оформление заказа
          </Typography>
        </Box>

        <Grid container spacing={4}>
          {/* Основной контент */}
          <Grid item xs={12} lg={8}>
            <Card sx={{ borderRadius: 3, overflow: 'hidden', boxShadow: theme.shadows[4] }}>
              <CardContent sx={{ p: 4 }}>
                {/* Stepper */}
                <Box sx={{ mb: 6 }}>
                  <Stepper 
                    activeStep={activeStep} 
                    alternativeLabel
                    sx={{
                      '& .MuiStepLabel-root .Mui-completed': {
                        color: 'success.main',
                      },
                      '& .MuiStepLabel-root .Mui-active': {
                        color: 'primary.main',
                      },
                    }}
                  >
                    {steps.map((step, index) => (
                      <Step key={step.label}>
                        <StepLabel 
                          StepIconProps={{
                            icon: (
                              <Box sx={{ 
                                width: 40, 
                                height: 40, 
                                borderRadius: '50%',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                bgcolor: activeStep >= index ? 'primary.main' : 'grey.200',
                                color: activeStep >= index ? 'white' : 'grey.500'
                              }}>
                                {step.icon}
                              </Box>
                            )
                          }}
                        >
                          <Typography variant="body2" fontWeight={500}>
                            {step.label}
                          </Typography>
                        </StepLabel>
                      </Step>
                    ))}
                  </Stepper>
                </Box>

                {/* Контент шага */}
                {getStepContent(activeStep)}

                {/* Навигация (скрыта на последнем шаге) */}
                {activeStep < 4 && (
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 6 }}>
                    <Button
                      variant="outlined"
                      startIcon={<ArrowBack />}
                      onClick={handleBack}
                      disabled={activeStep === 0}
                      sx={{ borderRadius: 2, px: 4 }}
                    >
                      Назад
                    </Button>
                    <Button
                      variant="contained"
                      endIcon={activeStep === 3 ? <VerifiedUser /> : <ArrowForward />}
                      onClick={activeStep === 3 ? handlePlaceOrder : handleNext}
                      disabled={activeStep === 3 && orderPlaced}
                      sx={{ borderRadius: 2, px: 4 }}
                    >
                      {activeStep === 3 
                        ? (orderPlaced ? 'Заказ оформлен' : 'Оформить заказ')
                        : 'Продолжить'}
                    </Button>
                  </Box>
                )}
              </CardContent>
            </Card>
          </Grid>

          {/* Боковая панель с суммой */}
          <Grid item xs={12} lg={4}>
            <Grow in={true}>
              <Card sx={{ borderRadius: 3, overflow: 'hidden', boxShadow: theme.shadows[4], position: 'sticky', top: 100 }}>
                <CardContent sx={{ p: 4 }}>
                  <Typography variant="h5" gutterBottom fontWeight={600} color="primary">
                    Сумма заказа
                  </Typography>
                  
                  <Stack spacing={2} sx={{ mb: 3 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                      <Typography variant="body1">Товары ({cart.items?.length || 0})</Typography>
                      <Typography variant="body1" fontWeight={600}>
                        {formatPrice(subtotal)} ₸
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                      <Typography variant="body1">Доставка</Typography>
                      <Typography variant="body1" fontWeight={600}>
                        {shippingCost === 0 ? 'Бесплатно' : `${formatPrice(shippingCost)} ₸`}
                      </Typography>
                    </Box>
                    <Divider sx={{ my: 1 }} />
                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                      <Typography variant="h6">Итого к оплате</Typography>
                      <Typography variant="h5" color="primary" fontWeight={800}>
                        {formatPrice(total)} ₸
                      </Typography>
                    </Box>
                  </Stack>

                  {shippingCost === 0 ? (
                    <Alert 
                      severity="success" 
                      sx={{ 
                        borderRadius: 2,
                        bgcolor: alpha(theme.palette.success.main, 0.1)
                      }}
                    >
                      Бесплатная доставка при заказе от 5000₸
                    </Alert>
                  ) : (
                    <Alert 
                      severity="info" 
                      sx={{ 
                        borderRadius: 2,
                        bgcolor: alpha(theme.palette.info.main, 0.1)
                      }}
                    >
                      До бесплатной доставки осталось: {formatPrice(5000 - subtotal)} ₸
                    </Alert>
                  )}

                  <Box sx={{ mt: 4 }}>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      <VerifiedUser sx={{ fontSize: 16, verticalAlign: 'middle', mr: 1 }} />
                      Безопасная оплата
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      <CheckCircle sx={{ fontSize: 16, verticalAlign: 'middle', mr: 1 }} />
                      Гарантия возврата
                    </Typography>
                  </Box>
                </CardContent>
              </Card>
            </Grow>
          </Grid>
        </Grid>
      </Container>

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

export default CheckoutPage;
