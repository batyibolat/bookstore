import React, { useState } from 'react';
import { 
  Fab, 
  Paper, 
  IconButton, 
  Typography, 
  Box,
  Slide,
  Zoom
} from '@mui/material';
import { 
  Chat as ChatIcon, 
  Close as CloseIcon,
  SmartToy 
} from '@mui/icons-material';
import { styled } from '@mui/material/styles';
import AIChat from './AIChat';

const StyledFab = styled(Fab)(({ theme }) => ({
  position: 'fixed',
  bottom: theme.spacing(2),
  right: theme.spacing(2),
  zIndex: theme.zIndex.speedDial,
  backgroundColor: theme.palette.primary.main,
  color: theme.palette.primary.contrastText,
  '&:hover': {
    backgroundColor: theme.palette.primary.dark,
  },
}));

const ChatWindow = styled(Paper)(({ theme }) => ({
  position: 'fixed',
  bottom: theme.spacing(10),
  right: theme.spacing(2),
  width: '400px',
  maxWidth: '90vw',
  height: '600px',
  maxHeight: '70vh',
  zIndex: theme.zIndex.modal - 1,
  display: 'flex',
  flexDirection: 'column',
  overflow: 'hidden',
  boxShadow: theme.shadows[10],
  borderRadius: theme.shape.borderRadius * 2,
  [theme.breakpoints.down('sm')]: {
    width: '100vw',
    height: '100vh',
    maxHeight: '100vh',
    maxWidth: '100vw',
    bottom: 0,
    right: 0,
    borderRadius: 0,
  },
}));

const ChatHeader = styled(Box)(({ theme }) => ({
  backgroundColor: theme.palette.primary.main,
  color: theme.palette.primary.contrastText,
  padding: theme.spacing(2),
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  borderTopLeftRadius: theme.shape.borderRadius * 2,
  borderTopRightRadius: theme.shape.borderRadius * 2,
}));

const ChatBotWidget = () => {
  const [isOpen, setIsOpen] = useState(false);

  const toggleChat = () => {
    setIsOpen(!isOpen);
  };

  const handleClose = () => {
    setIsOpen(false);
  };

  return (
    <>
      {/* Окно чата */}
      <Slide direction="up" in={isOpen} mountOnEnter unmountOnExit>
        <ChatWindow elevation={24}>
          <ChatHeader>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <SmartToy />
              <Typography variant="h6">
                AI Книжный консультант
              </Typography>
            </Box>
            <IconButton 
              onClick={handleClose} 
              sx={{ color: 'inherit' }}
              size="small"
            >
              <CloseIcon />
            </IconButton>
          </ChatHeader>
          <Box sx={{ flex: 1, overflow: 'hidden' }}>
            <AIChat />
          </Box>
        </ChatWindow>
      </Slide>

      {/* Плавающая кнопка */}
      <Zoom in={!isOpen} timeout={300}>
        <StyledFab
          aria-label="chat"
          onClick={toggleChat}
          color="primary"
          size="medium"
          sx={{
            transform: isOpen ? 'scale(0)' : 'scale(1)',
            transition: 'transform 0.3s',
          }}
        >
          {isOpen ? <CloseIcon /> : <ChatIcon />}
        </StyledFab>
      </Zoom>
      
      {/* Альтернативная кнопка когда чат открыт (на случай, если хотите кнопку закрытия отдельно) */}
      {isOpen && (
        <Zoom in={isOpen} timeout={300}>
          <StyledFab
            aria-label="close chat"
            onClick={handleClose}
            color="secondary"
            size="small"
            sx={{
              position: 'fixed',
              bottom: 80,
              right: 16,
              zIndex: 1300,
            }}
          >
            <CloseIcon />
          </StyledFab>
        </Zoom>
      )}
    </>
  );
};

export default ChatBotWidget;