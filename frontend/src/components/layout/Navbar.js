import React, { useState } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  IconButton,
  Badge,
  Box,
  Container,
  Menu,
  MenuItem,
  Avatar,
  Drawer,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Divider,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import {
  ShoppingCart,
  Person,
  Menu as MenuIcon,
  Book,
  Search,
  AdminPanelSettings,
  Home,
  Category,
  Person as PersonIcon,
  ExitToApp,
  Favorite,
  History,
} from '@mui/icons-material';
import { logout } from '../../store/authSlice';

const EnhancedNavbar = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  
  const { user, isAuthenticated, isAdmin } = useSelector((state) => state.auth);
  const [anchorEl, setAnchorEl] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleMenu = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
    handleClose();
    setMobileMenuOpen(false);
  };

  const menuItems = [
    { text: 'Главная', icon: <Home />, path: '/' },
    { text: 'Книги', icon: <Book />, path: '/books' },
  ];

  const userMenuItems = [
    { text: 'Профиль', icon: <PersonIcon />, path: '/profile' },
    { text: 'Заказы', icon: <History />, path: '/orders' },
    ...(isAdmin ? [{ text: 'Админ панель', icon: <AdminPanelSettings />, path: '/admin' }] : []),
    { text: 'Выйти', icon: <ExitToApp />, action: handleLogout },
  ];

  const renderDesktopMenu = () => (
    <>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1, md: 2 } }}>
        {menuItems.map((item) => (
          <Button
            key={item.text}
            component={RouterLink}
            to={item.path}
            startIcon={item.icon}
            sx={{
              color: 'text.secondary',
              fontWeight: 500,
              fontSize: '0.875rem',
              '&:hover': {
                color: 'primary.main',
                backgroundColor: 'rgba(37, 99, 235, 0.04)',
              },
            }}
          >
            {item.text}
          </Button>
        ))}
      </Box>

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <IconButton
          component={RouterLink}
          to="/cart"
          sx={{
            backgroundColor: 'rgba(37, 99, 235, 0.04)',
            '&:hover': {
              backgroundColor: 'rgba(37, 99, 235, 0.08)',
            },
          }}
        >
          <Badge badgeContent={0} color="error">
            <ShoppingCart />
          </Badge>
        </IconButton>

        {isAuthenticated ? (
          <>
            <IconButton
              onClick={handleMenu}
              sx={{
                ml: 1,
                '&:hover': {
                  backgroundColor: 'rgba(37, 99, 235, 0.04)',
                },
              }}
            >
              <Avatar
                sx={{
                  width: 36,
                  height: 36,
                  bgcolor: 'primary.main',
                  fontSize: '0.875rem',
                }}
              >
                {user?.first_name?.[0]?.toUpperCase() || 'U'}
              </Avatar>
            </IconButton>
            <Menu
              anchorEl={anchorEl}
              open={Boolean(anchorEl)}
              onClose={handleClose}
              PaperProps={{
                sx: {
                  mt: 1.5,
                  minWidth: 200,
                  borderRadius: 2,
                  boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
                },
              }}
            >
              <Box sx={{ px: 2, py: 1 }}>
                <Typography variant="subtitle2" fontWeight={600}>
                  {user?.first_name} {user?.last_name}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {user?.email}
                </Typography>
              </Box>
              <Divider />
              {userMenuItems.map((item) => (
                <MenuItem
                  key={item.text}
                  onClick={item.action || (() => {
                    navigate(item.path);
                    handleClose();
                  })}
                  sx={{
                    py: 1.5,
                    '&:hover': {
                      backgroundColor: 'rgba(37, 99, 235, 0.04)',
                    },
                  }}
                >
                  <ListItemIcon sx={{ minWidth: 40 }}>
                    {item.icon}
                  </ListItemIcon>
                  <ListItemText
                    primary={item.text}
                    primaryTypographyProps={{
                      fontSize: '0.875rem',
                      fontWeight: 500,
                    }}
                  />
                </MenuItem>
              ))}
            </Menu>
          </>
        ) : (
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button
              component={RouterLink}
              to="/login"
              variant="outlined"
              size="small"
            >
              Вход
            </Button>
            <Button
              component={RouterLink}
              to="/register"
              variant="contained"
              size="small"
            >
              Регистрация
            </Button>
          </Box>
        )}
      </Box>
    </>
  );

  const renderMobileMenu = () => (
    <>
      <IconButton
        onClick={() => setMobileMenuOpen(true)}
        sx={{
          color: 'text.secondary',
        }}
      >
        <MenuIcon />
      </IconButton>

      <Drawer
        anchor="right"
        open={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        PaperProps={{
          sx: {
            width: 280,
            borderRadius: '16px 0 0 16px',
          },
        }}
      >
        <Box sx={{ p: 2, textAlign: 'center', borderBottom: '1px solid', borderColor: 'divider' }}>
          <Typography variant="h6" fontWeight={600} color="primary">
            BOOKSTORE
          </Typography>
        </Box>

        <List sx={{ p: 2 }}>
          {menuItems.map((item) => (
            <ListItem
              key={item.text}
              button
              component={RouterLink}
              to={item.path}
              onClick={() => setMobileMenuOpen(false)}
              sx={{
                borderRadius: 1,
                mb: 0.5,
                '&:hover': {
                  backgroundColor: 'rgba(37, 99, 235, 0.04)',
                },
              }}
            >
              <ListItemIcon sx={{ minWidth: 40, color: 'text.secondary' }}>
                {item.icon}
              </ListItemIcon>
              <ListItemText
                primary={item.text}
                primaryTypographyProps={{
                  fontSize: '0.875rem',
                  fontWeight: 500,
                }}
              />
            </ListItem>
          ))}
        </List>

        <Divider />

        {isAuthenticated ? (
          <List sx={{ p: 2 }}>
            <ListItem sx={{ mb: 2 }}>
              <Avatar
                sx={{
                  width: 40,
                  height: 40,
                  bgcolor: 'primary.main',
                  mr: 2,
                }}
              >
                {user?.first_name?.[0]?.toUpperCase() || 'U'}
              </Avatar>
              <Box>
                <Typography variant="subtitle2" fontWeight={600}>
                  {user?.first_name} {user?.last_name}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {user?.email}
                </Typography>
              </Box>
            </ListItem>

            {userMenuItems.map((item) => (
              <ListItem
                key={item.text}
                button
                onClick={item.action || (() => {
                  navigate(item.path);
                  setMobileMenuOpen(false);
                })}
                sx={{
                  borderRadius: 1,
                  mb: 0.5,
                  '&:hover': {
                    backgroundColor: 'rgba(37, 99, 235, 0.04)',
                  },
                }}
              >
                <ListItemIcon sx={{ minWidth: 40, color: 'text.secondary' }}>
                  {item.icon}
                </ListItemIcon>
                <ListItemText
                  primary={item.text}
                  primaryTypographyProps={{
                    fontSize: '0.875rem',
                    fontWeight: 500,
                  }}
                />
              </ListItem>
            ))}
          </List>
        ) : (
          <Box sx={{ p: 2 }}>
            <Button
              fullWidth
              variant="contained"
              component={RouterLink}
              to="/login"
              onClick={() => setMobileMenuOpen(false)}
              sx={{ mb: 1 }}
            >
              Вход
            </Button>
            <Button
              fullWidth
              variant="outlined"
              component={RouterLink}
              to="/register"
              onClick={() => setMobileMenuOpen(false)}
            >
              Регистрация
            </Button>
          </Box>
        )}
      </Drawer>
    </>
  );

  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        backdropFilter: 'blur(10px)',
        borderBottom: '1px solid',
        borderColor: 'divider',
      }}
    >
      <Container maxWidth="xl">
        <Toolbar disableGutters sx={{ minHeight: 64 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', flex: 1 }}>
            <Button
              component={RouterLink}
              to="/"
              sx={{
                textDecoration: 'none',
                color: 'primary.main',
                fontWeight: 700,
                fontSize: '1.25rem',
                display: 'flex',
                alignItems: 'center',
                gap: 1,
                '&:hover': {
                  backgroundColor: 'transparent',
                },
              }}
            >
              <Book sx={{ fontSize: 28 }} />
              BOOKSTORE
            </Button>
          </Box>

          {isMobile ? renderMobileMenu() : renderDesktopMenu()}
        </Toolbar>
      </Container>
    </AppBar>
  );
};

export default EnhancedNavbar;