// frontend/src/pages/NotFoundPage.js
import React from 'react';
import { Link as RouterLink } from 'react-router-dom';
import {
  Container,
  Box,
  Typography,
  Button,
} from '@mui/material';
import { Home, ArrowBack } from '@mui/icons-material';

const NotFoundPage = () => {
  return (
    <Container maxWidth="md">
      <Box
        sx={{
          py: 8,
          textAlign: 'center',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <Typography
          variant="h1"
          sx={{
            fontSize: { xs: '6rem', md: '8rem' },
            fontWeight: 'bold',
            color: 'primary.main',
            mb: 2,
          }}
        >
          404
        </Typography>
        
        <Typography variant="h4" gutterBottom>
          Страница не найдена
        </Typography>
        
        <Typography variant="body1" color="text.secondary" paragraph sx={{ maxWidth: 500, mb: 4 }}>
          К сожалению, запрашиваемая страница не существует. Возможно, она была перемещена или удалена.
        </Typography>
        
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', justifyContent: 'center' }}>
          <Button
            variant="contained"
            component={RouterLink}
            to="/"
            startIcon={<Home />}
            size="large"
          >
            На главную
          </Button>
          
          <Button
            variant="outlined"
            onClick={() => window.history.back()}
            startIcon={<ArrowBack />}
            size="large"
          >
            Назад
          </Button>
        </Box>
        
        <Box sx={{ mt: 6, p: 3, bgcolor: 'grey.50', borderRadius: 2, maxWidth: 600 }}>
          <Typography variant="subtitle2" gutterBottom>
            Попробуйте следующие варианты:
          </Typography>
          <Typography variant="body2" color="text.secondary">
            • Проверьте правильность введенного URL<br />
            • Перейдите на главную страницу<br />
            • Воспользуйтесь поиском<br />
            • Свяжитесь с поддержкой, если проблема повторяется
          </Typography>
        </Box>
      </Box>
    </Container>
  );
};

export default NotFoundPage;