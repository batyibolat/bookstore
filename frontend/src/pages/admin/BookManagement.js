import React, { useState, useEffect } from 'react';
import {
  Container,
  Paper,
  Typography,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Box,
  Alert,
  CircularProgress,
  Chip,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Grid
} from '@mui/material';
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  Add as AddIcon,
  Search as SearchIcon,
  Visibility as VisibilityIcon
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { adminBookService } from '../../services/adminBookService';
import { bookService } from '../../services/bookService';

const BookManagement = () => {
  const navigate = useNavigate();
  
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [deleteDialog, setDeleteDialog] = useState({
    open: false,
    bookId: null,
    bookTitle: ''
  });

  // Загрузка книг
  const fetchBooks = async () => {
    setLoading(true);
    setError('');
    
    try {
      const result = await bookService.getBooks();
      
      if (result.success) {
        setBooks(result.data);
      } else {
        setError('Ошибка загрузки книг');
      }
    } catch (err) {
      setError('Произошла ошибка при загрузке книг');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBooks();
  }, []);

  // Удаление книги
  const handleDeleteClick = (book) => {
    setDeleteDialog({
      open: true,
      bookId: book.id,
      bookTitle: book.title,
      bookSlug: book.slug
    });
  };

  const handleDeleteConfirm = async () => {
    try {
      const result = await adminBookService.deleteBook(deleteDialog.bookSlug);
      
      if (result.success) {
        setBooks(books.filter(book => book.id !== deleteDialog.bookId));
        setDeleteDialog({ open: false, bookId: null, bookTitle: '' });
      } else {
        setError(result.error.detail || 'Ошибка удаления книги');
      }
    } catch (err) {
      setError('Произошла ошибка при удалении книги');
    }
  };

  // Фильтрация книг
  const filteredBooks = books.filter(book =>
    book.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    book.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    book.authors?.some(author => 
      typeof author === 'string' 
        ? author.toLowerCase().includes(searchTerm.toLowerCase())
        : author.name?.toLowerCase().includes(searchTerm.toLowerCase())
    )
  );

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4, textAlign: 'center' }}>
        <CircularProgress />
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Paper sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h4" component="h1">
            Управление книгами
          </Typography>
          
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => navigate('/admin/books/create')}
          >
            Добавить книгу
          </Button>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        {/* Поиск */}
        <TextField
          fullWidth
          placeholder="Поиск по названию, описанию или автору..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          variant="outlined"
          sx={{ mb: 3 }}
          InputProps={{
            startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} />
          }}
        />

        {/* Таблица книг */}
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>ID</TableCell>
                <TableCell>Название</TableCell>
                <TableCell>Авторы</TableCell>
                <TableCell>Цена</TableCell>
                <TableCell>На складе</TableCell>
                <TableCell>Статус</TableCell>
                <TableCell align="center">Действия</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredBooks.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} align="center">
                    {searchTerm ? 'Книги не найдены' : 'Книги отсутствуют'}
                  </TableCell>
                </TableRow>
              ) : (
                filteredBooks.map((book) => (
                  <TableRow key={book.id}>
                    <TableCell>{book.id}</TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        {book.cover_image_url ? (
                          <Box
                            component="img"
                            src={book.cover_image_url}
                            alt={book.title}
                            sx={{ width: 40, height: 60, objectFit: 'cover', mr: 2 }}
                          />
                        ) : null}
                        <Box>
                          <Typography variant="body2" fontWeight="medium">
                            {book.title}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {book.category}
                          </Typography>
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell>
                      {Array.isArray(book.authors) 
                        ? book.authors.map(author => 
                            typeof author === 'string' ? author : author.name
                          ).join(', ')
                        : 'Нет автора'
                      }
                    </TableCell>
                    <TableCell>
                      <Box>
                        <Typography variant="body2">
                          ₸{book.current_price || book.price}
                        </Typography>
                        {book.discount_price && (
                          <Typography variant="caption" color="error" sx={{ textDecoration: 'line-through' }}>
                            ₸{book.price}
                          </Typography>
                        )}
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={book.stock_quantity}
                        size="small"
                        color={book.stock_quantity > 10 ? 'success' : 
                               book.stock_quantity > 0 ? 'warning' : 'error'}
                      />
                    </TableCell>
                    <TableCell>
                      {book.is_featured && (
                        <Chip label="Рекомендуемая" size="small" color="primary" sx={{ mr: 1 }} />
                      )}
                      {book.is_active !== false && (
                        <Chip label="Активна" size="small" color="success" />
                      )}
                    </TableCell>
                    <TableCell align="center">
                      <IconButton
                        size="small"
                        onClick={() => navigate(`/books/${book.slug}`)}
                        title="Просмотр"
                      >
                        <VisibilityIcon />
                      </IconButton>
                      <IconButton
                        size="small"
                        onClick={() => handleDeleteClick(book)}
                        title="Удалить"
                        color="error"
                      >
                        <DeleteIcon />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>

        <Box sx={{ mt: 3, display: 'flex', justifyContent: 'space-between' }}>
          <Typography variant="body2" color="text.secondary">
            Всего книг: {books.length}
          </Typography>
          
          <Button
            variant="outlined"
            onClick={() => navigate('/admin/dashboard')}
          >
            Вернуться в панель
          </Button>
        </Box>
      </Paper>

      {/* Диалог подтверждения удаления */}
      <Dialog
        open={deleteDialog.open}
        onClose={() => setDeleteDialog({ open: false, bookId: null, bookTitle: '' })}
      >
        <DialogTitle>Подтверждение удаления</DialogTitle>
        <DialogContent>
          <Typography>
            Вы уверены, что хотите удалить книгу "{deleteDialog.bookTitle}"?
          </Typography>
          <Typography variant="body2" color="error" sx={{ mt: 2 }}>
            Это действие нельзя отменить. Все связанные отзывы и заказы будут затронуты.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => setDeleteDialog({ open: false, bookId: null, bookTitle: '' })}
          >
            Отмена
          </Button>
          <Button
            onClick={handleDeleteConfirm}
            color="error"
            variant="contained"
          >
            Удалить
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default BookManagement;