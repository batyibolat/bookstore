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
    // Если уже авторизован, редирект на главную
    if (isAuthenticated) {
      navigate('/');
    }

    return () => {
      dispatch(clearError());
    };
  }, [dispatch, navigate, isAuthenticated]);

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
    first_name: Yup.string()
      .required('Имя обязательно'),
    last_name: Yup.string()
      .required('Фамилия обязательна'),
  });

  const handleSubmit = async (values) => {
    const result = await dispatch(register(values));
    if (register.fulfilled.match(result)) {
      navigate('/login?registered=true');
    }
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
            <Alert severity="error" sx={{ width: '100%', mb: 2 }}>
              {typeof error === 'object' ? 
                Object.entries(error).map(([key, value]) => (
                  <div key={key}>{Array.isArray(value) ? value[0] : value}</div>
                )) : 
                error}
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
            {({ values, errors, touched, handleChange, handleBlur, isValid }) => (
              <Form style={{ width: '100%' }}>
                <TextField
                  fullWidth
                  id="email"
                  name="email"
                  label="Email"
                  value={values.email}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  error={touched.email && Boolean(errors.email)}
                  helperText={touched.email && errors.email}
                  margin="normal"
                  disabled={loading}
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
                />

                <TextField
                  fullWidth
                  id="password"
                  name="password"
                  label="Пароль"
                  type="password"
                  value={values.password}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  error={touched.password && Boolean(errors.password)}
                  helperText={touched.password && errors.password}
                  margin="normal"
                  disabled={loading}
                />

                <TextField
                  fullWidth
                  id="password_confirm"
                  name="password_confirm"
                  label="Подтвердите пароль"
                  type="password"
                  value={values.password_confirm}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  error={touched.password_confirm && Boolean(errors.password_confirm)}
                  helperText={touched.password_confirm && errors.password_confirm}
                  margin="normal"
                  disabled={loading}
                />

                <Button
                  type="submit"
                  fullWidth
                  variant="contained"
                  sx={{ mt: 3, mb: 2 }}
                  disabled={loading || !isValid}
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