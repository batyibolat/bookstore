// frontend/src/pages/RegisterPage.js
import React, { useState, useEffect } from 'react';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Formik, Form } from 'formik';
import * as Yup from 'yup';
import {
  Container,
  Paper,
  Typography,
  TextField,
  Button,
  Box,
  Alert,
  Link,
  CircularProgress,
} from '@mui/material';
import { register, clearError } from '../store/authSlice';

const RegisterPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error, isAuthenticated } = useSelector((state) => state.auth);

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/');
    }

    return () => {
      dispatch(clearError());
    };
  }, [dispatch, navigate, isAuthenticated]);

  // Сделаем имя и фамилию необязательными для соответствия модели
  const validationSchema = Yup.object({
    email: Yup.string()
      .email('Введите корректный email')
      .required('Email обязателен'),
    password: Yup.string()
      .min(6, 'Пароль должен содержать минимум 6 символов')
      .required('Пароль обязателен'),
    password_confirm: Yup.string()
      .oneOf([Yup.ref('password'), null], 'Пароли должны совпадать')
      .required('Подтвердите пароль'),
    first_name: Yup.string(),
    last_name: Yup.string(),
  });

  const handleSubmit = async (values, { setSubmitting }) => {
    try {
      console.log('Форма отправляет:', values);
      
      // Формируем данные для отправки
      const userData = {
        email: values.email.trim(),
        password: values.password,
        password_confirm: values.password_confirm,
        first_name: values.first_name || '',
        last_name: values.last_name || '',
        phone: values.phone || '',
        address: values.address || '',
      };
      
      console.log('Отправка на сервер:', userData);
      
      const result = await dispatch(register(userData));
      console.log('Результат dispatch:', result);
      
      if (register.fulfilled.match(result)) {
        console.log('Регистрация успешна!', result.payload);
        navigate('/login?registered=true');
      } else if (register.rejected.match(result)) {
        console.log('Ошибка регистрации:', result.error);
      }
    } catch (error) {
      console.error('Ошибка при регистрации:', error);
    } finally {
      setSubmitting(false);
    }
  };

  // Функция для форматирования ошибок
  const formatError = (error) => {
    if (!error) return '';
    
    if (typeof error === 'string') {
      return error;
    }
    
    if (typeof error === 'object') {
      const messages = [];
      
      Object.entries(error).forEach(([key, value]) => {
        if (Array.isArray(value)) {
          messages.push(`${key}: ${value.join(', ')}`);
        } else if (typeof value === 'string') {
          messages.push(`${key}: ${value}`);
        } else if (typeof value === 'object') {
          // Обрабатываем вложенные объекты ошибок
          Object.entries(value).forEach(([subKey, subValue]) => {
            if (Array.isArray(subValue)) {
              messages.push(`${subKey}: ${subValue.join(', ')}`);
            } else {
              messages.push(`${subKey}: ${subValue}`);
            }
          });
        }
      });
      
      return messages.join('\n');
    }
    
    return 'Произошла неизвестная ошибка';
  };

  return (
    <Container maxWidth="sm">
      <Box
        sx={{
          mt: 8,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <Paper
          elevation={3}
          sx={{
            p: 4,
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}
        >
          <Typography component="h1" variant="h4" gutterBottom>
            Регистрация
          </Typography>

          {error && (
            <Alert severity="error" sx={{ width: '100%', mb: 2, whiteSpace: 'pre-line' }}>
              <strong>Ошибка:</strong><br />
              {formatError(error)}
            </Alert>
          )}

          <Formik
            initialValues={{
              email: '',
              password: '',
              password_confirm: '',
              first_name: '',
              last_name: '',
              phone: '',
              address: '',
            }}
            validationSchema={validationSchema}
            onSubmit={handleSubmit}
          >
            {({ values, errors, touched, handleChange, handleBlur, isValid, isSubmitting }) => (
              <Form style={{ width: '100%' }}>
                <TextField
                  fullWidth
                  id="email"
                  name="email"
                  label="Email *"
                  value={values.email}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  error={touched.email && Boolean(errors.email)}
                  helperText={touched.email && errors.email}
                  margin="normal"
                  disabled={loading}
                  autoComplete="email"
                  required
                />

                <TextField
                  fullWidth
                  id="first_name"
                  name="first_name"
                  label="Имя"
                  value={values.first_name}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  error={touched.first_name && Boolean(errors.first_name)}
                  helperText={touched.first_name && errors.first_name}
                  margin="normal"
                  disabled={loading}
                  autoComplete="given-name"
                />

                <TextField
                  fullWidth
                  id="last_name"
                  name="last_name"
                  label="Фамилия"
                  value={values.last_name}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  error={touched.last_name && Boolean(errors.last_name)}
                  helperText={touched.last_name && errors.last_name}
                  margin="normal"
                  disabled={loading}
                  autoComplete="family-name"
                />

                <TextField
                  fullWidth
                  id="phone"
                  name="phone"
                  label="Телефон"
                  value={values.phone}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  margin="normal"
                  disabled={loading}
                  autoComplete="tel"
                />

                <TextField
                  fullWidth
                  id="address"
                  name="address"
                  label="Адрес"
                  multiline
                  rows={2}
                  value={values.address}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  margin="normal"
                  disabled={loading}
                  autoComplete="street-address"
                />

                <TextField
                  fullWidth
                  id="password"
                  name="password"
                  label="Пароль *"
                  type="password"
                  value={values.password}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  error={touched.password && Boolean(errors.password)}
                  helperText={touched.password && errors.password}
                  margin="normal"
                  disabled={loading}
                  autoComplete="new-password"
                  required
                />

                <TextField
                  fullWidth
                  id="password_confirm"
                  name="password_confirm"
                  label="Подтвердите пароль *"
                  type="password"
                  value={values.password_confirm}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  error={touched.password_confirm && Boolean(errors.password_confirm)}
                  helperText={touched.password_confirm && errors.password_confirm}
                  margin="normal"
                  disabled={loading}
                  autoComplete="new-password"
                  required
                />

                <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
                  * - обязательные поля
                </Typography>

                <Button
                  type="submit"
                  fullWidth
                  variant="contained"
                  sx={{ mt: 3, mb: 2 }}
                  disabled={loading || !isValid || isSubmitting}
                >
                  {loading ? <CircularProgress size={24} /> : 'Зарегистрироваться'}
                </Button>
              </Form>
            )}
          </Formik>

          <Box sx={{ mt: 2, textAlign: 'center' }}>
            <Typography variant="body2">
              Уже есть аккаунт?{' '}
              <Link component={RouterLink} to="/login">
                Войдите
              </Link>
            </Typography>
          </Box>
        </Paper>
      </Box>
    </Container>
  );
};

export default RegisterPage;