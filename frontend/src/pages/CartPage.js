// frontend/src/pages/CartPage.js
import React, { useState, useEffect } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import {
  Container,
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  Box,
  IconButton,
  TextField,
  Divider,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Alert,
  Checkbox,
  FormControlLabel,
  Snackbar,
} from '@mui/material';
import {
  Delete,
  Add,
  Remove,
  ShoppingCart,
  ArrowBack,
  LocalShipping,
  CreditCard,
} from '@mui/icons-material';
import { cartService } from '../services/cartService';

const CartPage = () => {
  const navigate = useNavigate();
  const [cartItems, setCartItems] = useState([]);
  const [selectedItems, setSelectedItems] = useState([]);
  const [promoCode, setPromoCode] = useState('');
  const [promoApplied, setPromoApplied] = useState(false);
  const [loading, setLoading] = useState(true);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  useEffect(() => {
    loadCart();
  }, []);

  const loadCart = async () => {
    try {
      setLoading(true);
      const response = await cartService.getCart();
      
      if (response.success) {
        // Django возвращает: {id, user, items: [{id, book: {...}, quantity, total_price}], total_price}
        const cartData = response.data;
        const items = cartData.items || [];
        
        setCartItems(items.map(item => ({
          id: item.id,
          book: {
            id: item.book.id,
            title: item.book.title,
            // Django возвращает authors как строки или как массив объектов
            author: item.book.authors ? item.book.authors : 'Неизвестен',
            price: parseFloat(item.book.price),
            discountPrice: item.book.discount_price ? parseFloat(item.book.discount_price) : null,
            image: item.book.cover_image_url || item.book.cover_image || '/default-book.jpg',
          },
          quantity: item.quantity,
          total_price: parseFloat(item.total_price || 0),
        })));
        
        // Выбираем все элементы по умолчанию
        setSelectedItems(items.map(item => item.id));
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

  const calculateSubtotal = () => {
    return cartItems.reduce((total, item) => {
      if (selectedItems.includes(item.id)) {
        const price = item.book.discountPrice || item.book.price;
        return total + price * item.quantity;
      }
      return total;
    }, 0);
  };

  const calculateDiscount = () => {
    if (promoApplied && promoCode === 'BOOK20') {
      return calculateSubtotal() * 0.2; // 20% скидка
    }
    return 0;
  };

  const calculateShipping = () => {
    const subtotal = calculateSubtotal();
    return subtotal > 5000 ? 0 : 500;
  };

  const calculateTotal = () => {
    return calculateSubtotal() - calculateDiscount() + calculateShipping();
  };

  const handleQuantityChange = async (itemId, newQuantity) => {
    if (newQuantity < 1) return;
    
    try {
      const response = await cartService.updateCartItem(itemId, newQuantity);
      if (response.success) {
        setCartItems(items =>
          items.map(item =>
            item.id === itemId ? { ...item, quantity: newQuantity } : item
          )
        );
      }
    } catch (error) {
      setSnackbar({
        open: true,
        message: 'Ошибка обновления количества',
        severity: 'error'
      });
    }
  };

  const handleRemoveItem = async (itemId) => {
    try {
      const response = await cartService.removeFromCart(itemId);
      if (response.success) {
        setCartItems(items => items.filter(item => item.id !== itemId));
        setSelectedItems(selected => selected.filter(id => id !== itemId));
        setSnackbar({
          open: true,
          message: 'Товар удален из корзины',
          severity: 'success'
        });
      }
    } catch (error) {
      setSnackbar({
        open: true,
        message: 'Ошибка удаления товара',
        severity: 'error'
      });
    }
  };

  const handleSelectAll = (checked) => {
    if (checked) {
      setSelectedItems(cartItems.map(item => item.id));
    } else {
      setSelectedItems([]);
    }
  };

  const handleSelectItem = (itemId, checked) => {
    if (checked) {
      setSelectedItems([...selectedItems, itemId]);
    } else {
      setSelectedItems(selectedItems.filter(id => id !== itemId));
    }
  };

  const handleApplyPromo = () => {
    if (promoCode === 'BOOK20') {
      setPromoApplied(true);
      setSnackbar({
        open: true,
        message: 'Промокод применен! Скидка 20%',
        severity: 'success'
      });
    } else {
      setPromoApplied(false);
      setSnackbar({
        open: true,
        message: 'Промокод недействителен',
        severity: 'error'
      });
    }
  };

  const handleCheckout = () => {
    if (selectedItems.length === 0) {
      setSnackbar({
        open: true,
        message: 'Выберите товары для оформления заказа',
        severity: 'warning'
      });
      return;
    }
    navigate('/checkout');
  };

  const handleClearCart = async () => {
    try {
      const response = await cartService.clearCart();
      if (response.success) {
        setCartItems([]);
        setSelectedItems([]);
        setSnackbar({
          open: true,
          message: 'Корзина очищена',
          severity: 'success'
        });
      }
    } catch (error) {
      setSnackbar({
        open: true,
        message: 'Ошибка очистки корзины',
        severity: 'error'
      });
    }
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ py: 8, textAlign: 'center' }}>
        <Typography>Загрузка корзины...</Typography>
      </Container>
    );
  }

  if (cartItems.length === 0) {
    return (
      <Container maxWidth="lg" sx={{ py: 8 }}>
        <Box textAlign="center">
          <ShoppingCart sx={{ fontSize: 80, color: 'text.secondary', mb: 2 }} />
          <Typography variant="h5" gutterBottom>
            Ваша корзина пуста
          </Typography>
          <Typography variant="body1" color="text.secondary" paragraph>
            Добавьте книги, чтобы сделать заказ
          </Typography>
          <Button
            variant="contained"
            component={RouterLink}
            to="/books"
            startIcon={<ArrowBack />}
          >
            Перейти к покупкам
          </Button>
        </Box>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h4" gutterBottom>
        Корзина покупок
      </Typography>

      <Grid container spacing={4}>
        {/* Левая колонка - список товаров */}
        <Grid item xs={12} lg={8}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={selectedItems.length === cartItems.length}
                      onChange={(e) => handleSelectAll(e.target.checked)}
                      indeterminate={
                        selectedItems.length > 0 &&
                        selectedItems.length < cartItems.length
                      }
                    />
                  }
                  label="Выбрать все"
                />
                <Typography variant="body2" color="text.secondary" sx={{ ml: 'auto' }}>
                  Выбрано: {selectedItems.length} из {cartItems.length}
                </Typography>
              </Box>

              <Divider />

              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell width="50px"></TableCell>
                      <TableCell>Товар</TableCell>
                      <TableCell align="right">Цена</TableCell>
                      <TableCell align="center">Количество</TableCell>
                      <TableCell align="right">Сумма</TableCell>
                      <TableCell width="50px"></TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {cartItems.map((item) => {
                      const price = item.book.discountPrice || item.book.price;
                      const total = price * item.quantity;
                      
                      return (
                        <TableRow key={item.id}>
                          <TableCell>
                            <Checkbox
                              checked={selectedItems.includes(item.id)}
                              onChange={(e) => handleSelectItem(item.id, e.target.checked)}
                            />
                          </TableCell>
                          <TableCell>
                            <Box sx={{ display: 'flex', alignItems: 'center' }}>
                              <img
                                src={item.book.image}
                                alt={item.book.title}
                                style={{
                                  width: 60,
                                  height: 80,
                                  objectFit: 'cover',
                                  marginRight: 16,
                                  borderRadius: 4,
                                }}
                              />
                              <Box>
                                <Typography variant="subtitle1">
                                  {item.book.title}
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                  {item.book.author}
                                </Typography>
                              </Box>
                            </Box>
                          </TableCell>
                          <TableCell align="right">
                            <Box>
                              <Typography variant="body1">
                                {price} ₸
                              </Typography>
                              {item.book.discountPrice && (
                                <Typography
                                  variant="body2"
                                  sx={{ textDecoration: 'line-through', color: 'text.secondary' }}
                                >
                                  {item.book.price} ₸
                                </Typography>
                              )}
                            </Box>
                          </TableCell>
                          <TableCell align="center">
                            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                              <IconButton
                                size="small"
                                onClick={() => handleQuantityChange(item.id, item.quantity - 1)}
                              >
                                <Remove />
                              </IconButton>
                              <TextField
                                value={item.quantity}
                                onChange={(e) => handleQuantityChange(item.id, parseInt(e.target.value) || 1)}
                                inputProps={{
                                  min: 1,
                                  style: { textAlign: 'center', width: 60 },
                                }}
                                variant="outlined"
                                size="small"
                              />
                              <IconButton
                                size="small"
                                onClick={() => handleQuantityChange(item.id, item.quantity + 1)}
                              >
                                <Add />
                              </IconButton>
                            </Box>
                          </TableCell>
                          <TableCell align="right">
                            <Typography variant="subtitle1" fontWeight="bold">
                              {total} ₸
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <IconButton
                              color="error"
                              onClick={() => handleRemoveItem(item.id)}
                            >
                              <Delete />
                            </IconButton>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </TableContainer>

              <Box sx={{ mt: 3, display: 'flex', justifyContent: 'space-between' }}>
                <Button
                  component={RouterLink}
                  to="/books"
                  startIcon={<ArrowBack />}
                >
                  Продолжить покупки
                </Button>
                <Button
                  color="error"
                  startIcon={<Delete />}
                  onClick={handleClearCart}
                >
                  Очистить корзину
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} lg={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Итоги заказа
              </Typography>

              <Box sx={{ mb: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2" color="text.secondary">
                    Товары ({selectedItems.length})
                  </Typography>
                  <Typography variant="body1">
                    {calculateSubtotal().toFixed(2)} ₸
                  </Typography>
                </Box>

                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2" color="text.secondary">
                    Доставка
                  </Typography>
                  <Typography variant="body1">
                    {calculateShipping() === 0 ? 'Бесплатно' : `${calculateShipping()} ₸`}
                  </Typography>
                </Box>

                {promoApplied && (
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="body2" color="success.main">
                      Скидка по промокоду
                    </Typography>
                    <Typography variant="body1" color="success.main">
                      -{calculateDiscount().toFixed(2)} ₸
                    </Typography>
                  </Box>
                )}
              </Box>

              <Divider sx={{ my: 2 }} />

              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
                <Typography variant="h6">Итого</Typography>
                <Typography variant="h5" color="primary" fontWeight="bold">
                  {calculateTotal().toFixed(2)} ₸
                </Typography>
              </Box>

              {/* Промокод */}
              <Box sx={{ mb: 3 }}>
                <Typography variant="subtitle2" gutterBottom>
                  Промокод
                </Typography>
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <TextField
                    placeholder="Введите промокод"
                    value={promoCode}
                    onChange={(e) => setPromoCode(e.target.value)}
                    size="small"
                    fullWidth
                    disabled={promoApplied}
                  />
                  <Button
                    variant="outlined"
                    onClick={handleApplyPromo}
                    disabled={promoApplied || !promoCode}
                  >
                    {promoApplied ? 'Применен' : 'Применить'}
                  </Button>
                </Box>
                {promoApplied && (
                  <Alert severity="success" sx={{ mt: 1 }}>
                    Промокод применен! Скидка 20%
                  </Alert>
                )}
              </Box>

              {/* Информация о доставке */}
              <Box sx={{ mb: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <LocalShipping fontSize="small" sx={{ mr: 1, color: 'text.secondary' }} />
                  <Typography variant="body2">
                    Бесплатная доставка при заказе от 5000₸
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <CreditCard fontSize="small" sx={{ mr: 1, color: 'text.secondary' }} />
                  <Typography variant="body2">
                    Оплата картой или наличными
                  </Typography>
                </Box>
              </Box>

              {/* Кнопка оформления */}
              <Button
                variant="contained"
                size="large"
                fullWidth
                onClick={handleCheckout}
                disabled={selectedItems.length === 0}
              >
                Оформить заказ
              </Button>

              <Typography variant="caption" color="text.secondary" sx={{ mt: 2, display: 'block', textAlign: 'center' }}>
                Нажимая кнопку, вы соглашаетесь с условиями покупки
              </Typography>
            </CardContent>
          </Card>

          {/* Дополнительная информация */}
          <Card sx={{ mt: 3 }}>
            <CardContent>
              <Typography variant="subtitle2" gutterBottom>
                Гарантии
              </Typography>
              <Typography variant="caption" color="text.secondary">
                • 14 дней на возврат товара<br />
                • Гарантия качества<br />
                • Бесплатная доставка от 3000₸<br />
                • Поддержка 24/7
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
        message={snackbar.message}
        severity={snackbar.severity}
      />
    </Container>
  );
};

export default CartPage;