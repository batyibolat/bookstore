// frontend/src/pages/admin/AdminOrdersPage.jsx
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Box,
  Container,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Chip,
  IconButton,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Alert,
  Grid,
  InputAdornment,
  CircularProgress,
  TableSortLabel,
} from '@mui/material';
import {
  Edit,
  Delete,
  Visibility,
  Search,
  FilterList,
  Download,
  Clear,
} from '@mui/icons-material';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAdminOrders, updateOrderStatus } from '../../store/slices/adminSlice';
import { adminService } from '../../services/adminService';
import { debounce } from 'lodash';

const AdminOrdersPage = () => {
  const dispatch = useDispatch();
  const { orders: allOrders, loading, error } = useSelector((state) => state.admin);
  
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [status, setStatus] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [orderBy, setOrderBy] = useState('created_at');
  const [orderDirection, setOrderDirection] = useState('desc');
  
  // Локальная копия данных для фильтрации/сортировки на клиенте
  const [displayOrders, setDisplayOrders] = useState([]);

  // Загружаем все заказы при монтировании
  useEffect(() => {
    loadAllOrders();
  }, []);

  // При изменении всех заказов или фильтров обновляем отображаемые данные
  useEffect(() => {
    applyFiltersAndSorting();
  }, [allOrders, searchTerm, filterStatus, orderBy, orderDirection]);

  const loadAllOrders = () => {
    dispatch(fetchAdminOrders()); // Загружаем ВСЕ заказы
  };

  // Дебаунс для поиска
  const debouncedSearch = useCallback(
    debounce((searchValue) => {
      setSearchTerm(searchValue);
    }, 500),
    []
  );

  const handleSearchChange = (event) => {
    debouncedSearch(event.target.value);
  };

  const handleClearSearch = () => {
    setSearchTerm('');
    debouncedSearch.cancel();
  };

  const applyFiltersAndSorting = () => {
    let filteredOrders = [...allOrders];

    // Применяем фильтр по статусу
    if (filterStatus !== 'all') {
      filteredOrders = filteredOrders.filter(order => order.status === filterStatus);
    }

    // Применяем поиск
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filteredOrders = filteredOrders.filter(order => 
        order.order_number?.toLowerCase().includes(term) ||
        order.user?.email?.toLowerCase().includes(term) ||
        (order.user_email && order.user_email.toLowerCase().includes(term)) ||
        (order.user_name && order.user_name.toLowerCase().includes(term)) ||
        order.id?.toString().includes(term)
      );
    }

    // Применяем сортировку
    filteredOrders.sort((a, b) => {
      let aValue, bValue;
      
      switch (orderBy) {
        case 'order_number':
          aValue = a.order_number;
          bValue = b.order_number;
          break;
        case 'user_email':
          aValue = a.user?.email || a.user_email || '';
          bValue = b.user?.email || b.user_email || '';
          break;
        case 'total_amount':
          aValue = parseFloat(a.total_amount);
          bValue = parseFloat(b.total_amount);
          break;
        case 'created_at':
          aValue = new Date(a.created_at).getTime();
          bValue = new Date(b.created_at).getTime();
          break;
        case 'status':
          aValue = a.status;
          bValue = b.status;
          break;
        default:
          aValue = a[orderBy];
          bValue = b[orderBy];
      }

      if (orderDirection === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

    setDisplayOrders(filteredOrders);
    setPage(0); // Сбрасываем на первую страницу при изменении фильтров
  };

  const handleFilterChange = (event) => {
    setFilterStatus(event.target.value);
  };

  const handleRequestSort = (property) => {
    const isAsc = orderBy === property && orderDirection === 'asc';
    setOrderDirection(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
  };

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleStatusUpdate = (order) => {
    setSelectedOrder(order);
    setStatus(order.status);
    setOpenDialog(true);
  };

  const handleUpdateStatus = () => {
    dispatch(updateOrderStatus({ orderId: selectedOrder.id, status }))
      .then(() => {
        setOpenDialog(false);
        setSelectedOrder(null);
        loadAllOrders(); // Перезагружаем данные
      });
  };

  const handleExportOrders = async () => {
    try {
      // Используем отфильтрованные данные для экспорта
      const headers = ['ID заказа', 'Пользователь', 'Имя', 'Дата', 'Сумма', 'Статус'];
      const rows = displayOrders.map(order => [
        order.order_number,
        order.user?.email || order.user_email || 'N/A',
        order.user_name || 'N/A',
        new Date(order.created_at).toLocaleDateString(),
        `₸${parseFloat(order.total_amount).toFixed(2)}`,
        order.status,
      ]);

      const csvContent = [
        headers.join(','),
        ...rows.map(row => row.join(','))
      ].join('\n');

      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `orders_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Export error:', error);
    }
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'pending': return 'warning';
      case 'processing': return 'info';
      case 'shipped': return 'primary';
      case 'delivered': return 'success';
      case 'cancelled': return 'error';
      default: return 'default';
    }
  };



  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('ru-RU', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Пагинированные данные
  const paginatedOrders = useMemo(() => {
    const start = page * rowsPerPage;
    const end = start + rowsPerPage;
    return displayOrders.slice(start, end);
  }, [displayOrders, page, rowsPerPage]);

  if (loading && allOrders.length === 0) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4, display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '50vh' }}>
        <CircularProgress />
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Управление заказами
        </Typography>
        <Typography variant="subtitle1" color="text.secondary">
          Всего заказов: {allOrders.length} | Показано: {displayOrders.length}
        </Typography>
      </Box>

      {error && (
        <Alert 
          severity="error" 
          sx={{ mb: 3 }}
          action={
            <Button color="inherit" size="small" onClick={loadAllOrders}>
              Повторить
            </Button>
          }
        >
          {error.detail || 'Ошибка загрузки заказов'}
        </Alert>
      )}

      {/* Панель фильтров и поиска */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={5}>
            <TextField
              fullWidth
              placeholder="Поиск по email, номеру заказа, ID..."
              defaultValue={searchTerm}
              onChange={handleSearchChange}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search />
                  </InputAdornment>
                ),
                endAdornment: searchTerm && (
                  <InputAdornment position="end">
                    <IconButton size="small" onClick={handleClearSearch}>
                      <Clear />
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
          </Grid>
          <Grid item xs={12} md={3}>
            <FormControl fullWidth>
              <InputLabel>Статус</InputLabel>
              <Select
                value={filterStatus}
                label="Статус"
                onChange={handleFilterChange}
              >
                <MenuItem value="all">Все статусы</MenuItem>
                <MenuItem value="pending">Ожидание</MenuItem>
                <MenuItem value="processing">В обработке</MenuItem>
                <MenuItem value="shipped">Отправлен</MenuItem>
                <MenuItem value="delivered">Доставлен</MenuItem>
                <MenuItem value="cancelled">Отменен</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={2}>
            <Button
              fullWidth
              variant="outlined"
              startIcon={<FilterList />}
              onClick={applyFiltersAndSorting}
              disabled={loading}
            >
              Обновить
            </Button>
          </Grid>
          <Grid item xs={12} md={2}>
            <Button
              fullWidth
              variant="contained"
              startIcon={<Download />}
              onClick={handleExportOrders}
              disabled={displayOrders.length === 0}
            >
              Экспорт
            </Button>
          </Grid>
        </Grid>
      </Paper>
      <Paper sx={{ width: '100%', overflow: 'hidden' }}>
        <TableContainer sx={{ maxHeight: 600 }}>
          <Table stickyHeader>
            <TableHead>
              <TableRow>
                <TableCell sortDirection={orderBy === 'order_number' ? orderDirection : false}>
                  <TableSortLabel
                    active={orderBy === 'order_number'}
                    direction={orderBy === 'order_number' ? orderDirection : 'asc'}
                    onClick={() => handleRequestSort('order_number')}
                  >
                    Номер заказа
                  </TableSortLabel>
                </TableCell>
                <TableCell sortDirection={orderBy === 'user_email' ? orderDirection : false}>
                  <TableSortLabel
                    active={orderBy === 'user_email'}
                    direction={orderBy === 'user_email' ? orderDirection : 'asc'}
                    onClick={() => handleRequestSort('user_email')}
                  >
                    Пользователь
                  </TableSortLabel>
                </TableCell>
                <TableCell sortDirection={orderBy === 'created_at' ? orderDirection : false}>
                  <TableSortLabel
                    active={orderBy === 'created_at'}
                    direction={orderBy === 'created_at' ? orderDirection : 'asc'}
                    onClick={() => handleRequestSort('created_at')}
                  >
                    Дата
                  </TableSortLabel>
                </TableCell>
                <TableCell sortDirection={orderBy === 'total_amount' ? orderDirection : false}>
                  <TableSortLabel
                    active={orderBy === 'total_amount'}
                    direction={orderBy === 'total_amount' ? orderDirection : 'asc'}
                    onClick={() => handleRequestSort('total_amount')}
                  >
                    Сумма
                  </TableSortLabel>
                </TableCell>
                <TableCell sortDirection={orderBy === 'status' ? orderDirection : false}>
                  <TableSortLabel
                    active={orderBy === 'status'}
                    direction={orderBy === 'status' ? orderDirection : 'asc'}
                    onClick={() => handleRequestSort('status')}
                  >
                    Статус
                  </TableSortLabel>
                </TableCell>
                <TableCell>
                  Действия
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading && allOrders.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} align="center">
                    <CircularProgress size={24} />
                  </TableCell>
                </TableRow>
              ) : paginatedOrders.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} align="center">
                    <Typography variant="body1" color="text.secondary" sx={{ py: 3 }}>
                      {displayOrders.length === 0 && allOrders.length > 0 
                        ? 'Заказы не найдены по текущим фильтрам'
                        : 'Заказы не найдены'
                      }
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                paginatedOrders.map((order) => (
                  <TableRow key={order.id} hover>
                    <TableCell>
                      <Typography variant="body2" fontWeight="medium">
                        #{order.order_number}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Box>
                        <Typography variant="body2">
                          {order.user?.email || order.user_email || 'N/A'}
                        </Typography>
                        {order.user_name && (
                          <Typography variant="caption" color="text.secondary" display="block">
                            {order.user_name}
                          </Typography>
                        )}
                      </Box>
                    </TableCell>
                    <TableCell>{formatDate(order.created_at)}</TableCell>
                    <TableCell>
                      <Typography fontWeight="medium">
                        ${parseFloat(order.total_amount).toFixed(2)}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={order.status}
                        color={getStatusColor(order.status)}
                        size="small"
                        variant="outlined"
                      />
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', gap: 1 }}>
                        <IconButton
                          size="small"
                          color="primary"
                          onClick={() => handleStatusUpdate(order)}
                          title="Изменить статус"
                        >
                          <Edit fontSize="small" />
                        </IconButton>
                        <Button
                          size="small"
                          variant="outlined"
                          href={`/admin/orders/${order.id}`}
                          startIcon={<Visibility />}
                        >
                          Подробнее
                        </Button>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination
          rowsPerPageOptions={[5, 10, 25, 50]}
          component="div"
          count={displayOrders.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
          labelRowsPerPage="Строк на странице:"
          labelDisplayedRows={({ from, to, count }) => 
            `${from}-${to} из ${count}`
          }
        />
      </Paper>

      {/* Диалог изменения статуса */}
      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          Изменить статус заказа #{selectedOrder?.order_number}
        </DialogTitle>
        <DialogContent>
          <FormControl fullWidth sx={{ mt: 2 }}>
            <InputLabel>Статус заказа</InputLabel>
            <Select
              value={status}
              label="Статус заказа"
              onChange={(e) => setStatus(e.target.value)}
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
          <Button onClick={() => setOpenDialog(false)}>Отмена</Button>
          <Button 
            onClick={handleUpdateStatus} 
            variant="contained"
            disabled={!status || status === selectedOrder?.status}
          >
            Сохранить
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default AdminOrdersPage;