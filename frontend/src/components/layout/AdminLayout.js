// frontend/src/layouts/AdminLayout.jsx
import React, { useState } from 'react';
import { Outlet, Link, useNavigate } from 'react-router-dom';
import {
  AppBar,
  Box,
  CssBaseline,
  Drawer,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Typography,
  Divider,
} from '@mui/material';
import {
  Menu as MenuIcon,
  Dashboard,
  ShoppingCart,
  Book,
  People,
  ExitToApp,
  ChevronLeft,
} from '@mui/icons-material';

const drawerWidth = 240;
// Для AdminLayout.js:
const styles = {
  sidebar: {
    background: 'linear-gradient(180deg, var(--gray-900) 0%, var(--gray-800) 100%)',
    color: 'white',
    '& .MuiListItemButton-root': {
      borderRadius: 'var(--radius-md)',
      margin: '4px 8px',
      transition: 'all var(--transition-normal)',
      '&:hover': {
        backgroundColor: 'rgba(255,255,255,0.1)',
        transform: 'translateX(4px)',
      },
      '&.Mui-selected': {
        backgroundColor: 'var(--primary-color)',
        '&:hover': {
          backgroundColor: 'var(--primary-dark)',
        }
      }
    }
  },
  adminCard: {
    background: 'white',
    borderRadius: 'var(--radius-lg)',
    border: '1px solid var(--gray-200)',
    transition: 'all var(--transition-normal)',
    '&:hover': {
      boxShadow: 'var(--shadow-lg)',
      transform: 'translateY(-2px)',
    }
  }
};
const AdminLayout = () => {
  const [open, setOpen] = useState(true);
  const navigate = useNavigate();

  const menuItems = [
    { text: 'Панель управления', icon: <Dashboard />, path: '/admin' },
    { text: 'Заказы', icon: <ShoppingCart />, path: '/admin/orders' },
    { text: 'Книги', icon: <Book />, path: '/admin/books' },
    { text: 'Пользователи', icon: <People />, path: '/admin/users' },
  ];

  const handleLogout = () => {
    // Логика выхода
    navigate('/login');
  };

  return (
    <Box sx={{ display: 'flex' }}>
      <CssBaseline />
      
      <AppBar position="fixed" sx={{ zIndex: (theme) => theme.zIndex.drawer + 1 }}>
        <Toolbar>
          <IconButton
            color="inherit"
            edge="start"
            onClick={() => setOpen(!open)}
            sx={{ mr: 2 }}
          >
            {open ? <ChevronLeft /> : <MenuIcon />}
          </IconButton>
          <Typography variant="h6" noWrap component="div" sx={{ flexGrow: 1 }}>
            Административная панель
          </Typography>
          <IconButton color="inherit" onClick={handleLogout}>
            <ExitToApp />
          </IconButton>
        </Toolbar>
      </AppBar>

      <Drawer
        variant="permanent"
        open={open}
        sx={{
          width: open ? drawerWidth : 0,
          flexShrink: 0,
          whiteSpace: 'nowrap',
          boxSizing: 'border-box',
          ...(open && {
            '& .MuiDrawer-paper': {
              width: drawerWidth,
              transition: theme => theme.transitions.create('width', {
                easing: theme.transitions.easing.sharp,
                duration: theme.transitions.duration.enteringScreen,
              }),
            },
          }),
          ...(!open && {
            '& .MuiDrawer-paper': {
              width: 0,
              transition: theme => theme.transitions.create('width', {
                easing: theme.transitions.easing.sharp,
                duration: theme.transitions.duration.leavingScreen,
              }),
            },
          }),
        }}
      >
        <Toolbar />
        <Box sx={{ overflow: 'auto' }}>
          <List>
            {menuItems.map((item) => (
              <ListItem key={item.text} disablePadding>
                <ListItemButton component={Link} to={item.path}>
                  <ListItemIcon>{item.icon}</ListItemIcon>
                  <ListItemText primary={item.text} />
                </ListItemButton>
              </ListItem>
            ))}
          </List>
          <Divider />
        </Box>
      </Drawer>

      <Box component="main" sx={{ flexGrow: 1, p: 3 }}>
        <Toolbar />
        <Outlet />
      </Box>
    </Box>
  );
};

export default AdminLayout;