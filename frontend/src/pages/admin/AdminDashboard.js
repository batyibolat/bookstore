// frontend/src/pages/admin/AdminDashboard.jsx
import React, { useEffect } from 'react';
import {
  Container,
  Grid,
  Paper,
  Typography,
  Box,
  Card,
  CardContent,
  LinearProgress,
  Alert,
  Button,
} from '@mui/material';
import {
  ShoppingCart,
  People,
  Book,
  AttachMoney,
  TrendingUp,
  Receipt,
  ArrowForward,
} from '@mui/icons-material';
import { useDispatch, useSelector } from 'react-redux';
import { fetchStoreStats } from '../../store/slices/adminSlice';
import { Link } from 'react-router-dom';

const AdminDashboard = () => {
  const dispatch = useDispatch();
  const { storeStats, loading, error } = useSelector((state) => state.admin);

  useEffect(() => {
    dispatch(fetchStoreStats());
  }, [dispatch]);

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4 }}>
        <LinearProgress />
      </Container>
    );
  }

  if (error) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4 }}>
        <Alert severity="error">{error.detail || 'Ошибка загрузки статистики'}</Alert>
      </Container>
    );
  }

  const stats = [
    {
      title: 'Всего книг',
      value: storeStats?.total_books || 0,
      icon: <Book fontSize="large" />,
      color: '#1976d2',
    },
    {
      title: 'Всего авторов',
      value: storeStats?.total_authors || 0,
      icon: <People fontSize="large" />,
      color: '#dc004e',
    },
    {
      title: 'Всего пользователей',
      value: storeStats?.total_users || 0,
      icon: <People fontSize="large" />,
      color: '#388e3c',
    },
    {
      title: 'Всего заказов',
      value: storeStats?.total_orders || 0,
      icon: <ShoppingCart fontSize="large" />,
      color: '#f57c00',
    },
    {
      title: 'Общая выручка',
      value: `₸${parseFloat(storeStats?.total_revenue || 0).toFixed(2)}`,
      icon: <AttachMoney fontSize="large" />,
      color: '#7b1fa2',
    },
  ];

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1">
          Панель администратора
        </Typography>
        <Button
          component={Link}
          to="/admin/orders"
          variant="contained"
          endIcon={<ArrowForward />}
        >
          Перейти к заказам
        </Button>
        <Button
          component={Link}
          to="/admin/books"
          variant="outlined"
          startIcon={<Book />}
          sx={{ ml: 2 }}
        >
          Управление книгами
        </Button>
      </Box>
      
      <Grid container spacing={3} sx={{ mt: 2 }}>
        {stats.map((stat, index) => (
          <Grid item xs={12} sm={6} md={4} lg={2.4} key={index}>
            <Card sx={{ height: '100%' }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Box sx={{ color: stat.color, mr: 2 }}>
                    {stat.icon}
                  </Box>
                  <Typography variant="h6" component="div">
                    {stat.title}
                  </Typography>
                </Box>
                <Typography variant="h4" component="div" sx={{ fontWeight: 'bold' }}>
                  {stat.value}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={3} sx={{ mt: 3 }}>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
              <TrendingUp sx={{ mr: 1 }} /> Топ книг
            </Typography>
            <Box sx={{ mt: 2 }}>
              {storeStats?.top_books?.length > 0 ? (
                storeStats.top_books.map((book, index) => (
                  <Box key={index} sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="body1">{book.title}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      {book.order_count} заказов
                    </Typography>
                  </Box>
                ))
              ) : (
                <Typography color="text.secondary">Нет данных</Typography>
              )}
            </Box>
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
              <Receipt sx={{ mr: 1 }} /> Последние заказы
            </Typography>
            <Box sx={{ mt: 2 }}>
              {storeStats?.recent_orders?.length > 0 ? (
                storeStats.recent_orders.map((order, index) => (
                  <Button
                    key={index}
                    component={Link}
                    to={`/admin/orders/${order.id}`}
                    sx={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      width: '100%',
                      textAlign: 'left',
                      textTransform: 'none',
                      mb: 1,
                      p: 1,
                      '&:hover': {
                        backgroundColor: 'action.hover',
                      },
                    }}
                  >
                    <Box>
                      <Typography variant="body2">#{order.id}</Typography>
                      <Typography variant="caption" color="text.secondary">
                        {order.user__email}
                      </Typography>
                    </Box>
                    <Box sx={{ textAlign: 'right' }}>
                      <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                        ₸{parseFloat(order.total_amount).toFixed(2)}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {order.status}
                      </Typography>
                    </Box>
                  </Button>
                ))
              ) : (
                <Typography color="text.secondary">Нет данных</Typography>
              )}
            </Box>
            <Box sx={{ mt: 2, textAlign: 'right' }}>
              <Button
                component={Link}
                to="/admin/orders"
                size="small"
                endIcon={<ArrowForward />}
              >
                Все заказы
              </Button>
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
};

export default AdminDashboard;