// frontend/src/pages/admin/AdminOrderDetailPage.jsx
import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Paper,
  Grid,
  Box,
  Card,
  CardContent,
  List,
  ListItem,
  ListItemText,
  Divider,
  Chip,
  Button,
  Alert,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material';
import {
  ArrowBack,
  LocalShipping,
  Home,
  Person,
  Edit,
  Receipt,
} from '@mui/icons-material';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchOrderDetail, updateOrderStatus } from '../../store/slices/adminSlice';

const AdminOrderDetailPage = () => {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { selectedOrder, loading, error } = useSelector((state) => state.admin);
  const [openStatusDialog, setOpenStatusDialog] = useState(false);
  const [newStatus, setNewStatus] = useState('');

  useEffect(() => {
    if (orderId) {
      dispatch(fetchOrderDetail(orderId));
    }
  }, [dispatch, orderId]);

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'warning';
      case 'processing': return 'info';
      case 'shipped': return 'primary';
      case 'delivered': return 'success';
      case 'cancelled': return 'error';
      default: return 'default';
    }
  };



  const handleStatusUpdate = () => {
    dispatch(updateOrderStatus({ orderId: selectedOrder.id, status: newStatus }))
      .then(() => {
        setOpenStatusDialog(false);
      });
  };

  const handlePrintInvoice = () => {
    // TODO: Реализовать печать счета
    const printContent = document.getElementById('order-details');
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <html>
        <head>
          <title>Счет заказа ${selectedOrder.order_number}</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 40px; }
            .header { text-align: center; margin-bottom: 30px; }
            .info { margin-bottom: 20px; }
            table { width: 100%; border-collapse: collapse; margin: 20px 0; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
            th { background-color: #f4f4f4; }
            .total { font-weight: bold; font-size: 1.2em; }
            .footer { margin-top: 50px; text-align: center; color: #666; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>Счет заказа ${selectedOrder.order_number}</h1>
            <p>Дата: ${new Date(selectedOrder.created_at).toLocaleDateString()}</p>
          </div>
          <div class="info">
            <p><strong>Покупатель:</strong> ${selectedOrder.user?.email || 'N/A'}</p>
            <p><strong>Статус:</strong> ${selectedOrder.status}</p>
            <p><strong>Статус оплаты:</strong> ${selectedOrder.payment_status}</p>
          </div>
          <table>
            <thead>
              <tr>
                <th>Товар</th>
                <th>Цена</th>
                <th>Количество</th>
                <th>Сумма</th>
              </tr>
            </thead>
            <tbody>
              ${selectedOrder.items?.map(item => `
                <tr>
                  <td>${item.book?.title || 'Книга'}</td>
                  <td>₸${parseFloat(item.price).toFixed(2)}</td>
                  <td>${item.quantity}</td>
                  <td>₸${parseFloat(item.subtotal).toFixed(2)}</td>
                </tr>
              `).join('')}
            </tbody>
            <tfoot>
              <tr>
                <td colspan="3" align="right"><strong>Итого:</strong></td>
                <td class="total">₸${parseFloat(selectedOrder.total_amount).toFixed(2)}</td>
              </tr>
            </tfoot>
          </table>
          <div class="footer">
            <p>Спасибо за покупку!</p>
            <p>BookStore © ${new Date().getFullYear()}</p>
          </div>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4 }}>
        <Typography>Загрузка деталей заказа...</Typography>
      </Container>
    );
  }

  if (error) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4 }}>
        <Alert severity="error">{error.detail || 'Ошибка загрузки заказа'}</Alert>
      </Container>
    );
  }

  if (!selectedOrder) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4 }}>
        <Alert severity="info">Заказ не найден</Alert>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }} id="order-details">
      {/* Кнопка назад */}
      <Button
        startIcon={<ArrowBack />}
        onClick={() => navigate('/admin/orders')}
        sx={{ mb: 3 }}
      >
        Назад к списку заказов
      </Button>

      {/* Заголовок и статусы */}
      <Box sx={{ mb: 4 }}>
        <Grid container justifyContent="space-between" alignItems="center">
          <Grid item>
            <Typography variant="h4" component="h1" gutterBottom>
              Заказ #{selectedOrder.order_number}
            </Typography>
            <Typography variant="subtitle1" color="text.secondary">
              Создан: {new Date(selectedOrder.created_at).toLocaleString('ru-RU')}
            </Typography>
          </Grid>
          <Grid item>
            <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
              <Chip
                label={selectedOrder.status}
                color={getStatusColor(selectedOrder.status)}
                size="medium"
              />
              <Button
                startIcon={<Edit />}
                onClick={() => {
                  setNewStatus(selectedOrder.status);
                  setOpenStatusDialog(true);
                }}
              >
                Изменить статус
              </Button>
              <Button
                startIcon={<Receipt />}
                onClick={handlePrintInvoice}
                variant="outlined"
              >
                Печать счета
              </Button>
            </Box>
          </Grid>
        </Grid>
      </Box>

      <Grid container spacing={3}>
        {/* Товары в заказе */}
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Товары в заказе
            </Typography>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Товар</TableCell>
                    <TableCell>Цена</TableCell>
                    <TableCell>Количество</TableCell>
                    <TableCell>Сумма</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {selectedOrder.items?.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          <Box sx={{ ml: 2 }}>
                            <Typography variant="body1">
                              {item.book?.title || 'Книга'}
                            </Typography>
                            {item.book?.authors && (
                              <Typography variant="body2" color="text.secondary">
                                Автор: {item.book.authors.join(', ')}
                              </Typography>
                            )}
                            {item.book?.isbn && (
                              <Typography variant="caption" color="text.secondary">
                                ISBN: {item.book.isbn}
                              </Typography>
                            )}
                          </Box>
                        </Box>
                      </TableCell>
                      <TableCell>${parseFloat(item.price).toFixed(2)}</TableCell>
                      <TableCell>{item.quantity}</TableCell>
                      <TableCell>${parseFloat(item.subtotal).toFixed(2)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>

            {/* Итоги */}
            <Box sx={{ mt: 3, pt: 2, borderTop: 1, borderColor: 'divider' }}>
              <Grid container justifyContent="flex-end">
                <Grid item xs={12} sm={6} md={4}>
                  <List dense>
                    <ListItem>
                      <ListItemText primary="Сумма товаров:" />
                      <Typography>
                        ${parseFloat(selectedOrder.total_amount).toFixed(2)}
                      </Typography>
                    </ListItem>
                    <Divider />
                    <ListItem sx={{ fontWeight: 'bold' }}>
                      <ListItemText primary="Итого к оплате:" />
                      <Typography variant="h6">
                        ${parseFloat(selectedOrder.total_amount).toFixed(2)}
                      </Typography>
                    </ListItem>
                  </List>
                </Grid>
              </Grid>
            </Box>
          </Paper>
        </Grid>

        {/* Информация о покупателе и доставке */}
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3, mb: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <Person sx={{ mr: 1 }} />
              <Typography variant="h6">Информация о покупателе</Typography>
            </Box>
            <List dense>
              <ListItem>
                <ListItemText 
                  primary="Email" 
                  secondary={selectedOrder.user?.email || 'Не указан'} 
                />
              </ListItem>
              {selectedOrder.user?.first_name && (
                <ListItem>
                  <ListItemText 
                    primary="Имя" 
                    secondary={`${selectedOrder.user.first_name} ${selectedOrder.user.last_name || ''}`.trim()} 
                  />
                </ListItem>
              )}
              {selectedOrder.user?.phone && (
                <ListItem>
                  <ListItemText 
                    primary="Телефон" 
                    secondary={selectedOrder.user.phone} 
                  />
                </ListItem>
              )}
            </List>
          </Paper>

          <Paper sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <LocalShipping sx={{ mr: 1 }} />
              <Typography variant="h6">Адрес доставки</Typography>
            </Box>
            <Card variant="outlined">
              <CardContent>
                <Typography variant="body2" style={{ whiteSpace: 'pre-line' }}>
                  {selectedOrder.shipping_address || 'Адрес не указан'}
                </Typography>
              </CardContent>
            </Card>
          </Paper>

          {selectedOrder.billing_address && (
            <Paper sx={{ p: 3, mt: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Home sx={{ mr: 1 }} />
                <Typography variant="h6">Платежный адрес</Typography>
              </Box>
              <Card variant="outlined">
                <CardContent>
                  <Typography variant="body2" style={{ whiteSpace: 'pre-line' }}>
                    {selectedOrder.billing_address}
                  </Typography>
                </CardContent>
              </Card>
            </Paper>
          )}
        </Grid>
      </Grid>

      {/* Диалог изменения статуса */}
      <Dialog open={openStatusDialog} onClose={() => setOpenStatusDialog(false)}>
        <DialogTitle>
          Изменить статус заказа #{selectedOrder.order_number}
        </DialogTitle>
        <DialogContent>
          <FormControl fullWidth sx={{ mt: 2 }}>
            <InputLabel>Статус заказа</InputLabel>
            <Select
              value={newStatus}
              label="Статус заказа"
              onChange={(e) => setNewStatus(e.target.value)}
            >
              <MenuItem value="pending">Ожидание</MenuItem>
              <MenuItem value="processing">В обработке</MenuItem>
              <MenuItem value="shipped">Отправлен</MenuItem>
              <MenuItem value="delivered">Доставлен</MenuItem>
              <MenuItem value="cancelled">Отменен</MenuItem>
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenStatusDialog(false)}>Отмена</Button>
          <Button onClick={handleStatusUpdate} variant="contained">
            Сохранить
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default AdminOrderDetailPage;