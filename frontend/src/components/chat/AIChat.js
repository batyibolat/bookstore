import React, { useState, useRef, useEffect } from 'react';
import {
  Box,
  Paper,
  TextField,
  IconButton,
  Typography,
  Avatar,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  CircularProgress,
  Divider,
  Alert,
} from '@mui/material';
import { Send, SmartToy, Person } from '@mui/icons-material';
import { chatService } from '../../services/chatService';

const AIChat = () => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState(null);
  const [error, setError] = useState(null);
  const messagesEndRef = useRef(null);
  useEffect(() => {
    const welcomeMessage = {
      id: 'welcome',
      text: 'Привет! Я ваш консультант по книгам. Задайте мне вопрос о книгах, авторах или жанрах, и я постараюсь помочь!',
      isUser: false,
      timestamp: new Date(),
    };
    setMessages([welcomeMessage]);
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSend = async () => {
    if (!input.trim() || loading) return;
    
    const userInput = input.trim();
    setInput('');
    
    const userMessage = {
      id: Date.now(),
      text: userInput,
      isUser: true,
      timestamp: new Date(),
    };
    
    setMessages(prev => [...prev, userMessage]);
    setLoading(true);
    setError(null);

    try {
      const response = await chatService.sendMessage(userInput, sessionId);
      
      if (!response.success) {
        throw new Error(response.error?.message || 'Ошибка сервера');
      }
      
      const { response: aiResponse, session_id: newSessionId } = response.data;
      
      if (newSessionId && !sessionId) {
        setSessionId(newSessionId);
      }

      const aiMessage = {
        id: Date.now() + 1,
        text: aiResponse,
        isUser: false,
        timestamp: new Date(),
      };
      
      setMessages(prev => [...prev, aiMessage]);
      
    } catch (error) {
      console.error('Error sending message:', error);
      setError('Не удалось отправить сообщение. Проверьте соединение с сервером.');
      
      // Добавляем сообщение об ошибке
      const errorMessage = {
        id: Date.now() + 1,
        text: 'Извините, произошла ошибка. Пожалуйста, попробуйте позже.',
        isUser: false,
        timestamp: new Date(),
      };
      
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };
  const formatTime = (date) => {
    return date.toLocaleTimeString('ru-RU', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  return (
    <Box sx={{ height: '500px', display: 'flex', flexDirection: 'column' }}>
      <Paper
        elevation={3}
        sx={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        {/* Заголовок */}
        <Box sx={{ 
          bgcolor: 'primary.main', 
          color: 'white', 
          p: 2,
          display: 'flex',
          alignItems: 'center',
          gap: 1,
        }}>
          <SmartToy />
          <Typography variant="h6">
            AI Консультант по книгам
          </Typography>
        </Box>

        {/* Сообщения */}
        <Box sx={{ 
          flex: 1, 
          overflow: 'auto', 
          p: 2,
          display: 'flex',
          flexDirection: 'column',
          gap: 2,
        }}>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}
          
          {messages.map((msg) => (
            <Box
              key={msg.id}
              sx={{
                display: 'flex',
                justifyContent: msg.isUser ? 'flex-end' : 'flex-start',
                mb: 1,
              }}
            >
              {!msg.isUser && (
                <Avatar sx={{ mr: 1, bgcolor: 'primary.main' }}>
                  <SmartToy />
                </Avatar>
              )}
              
              <Box
                sx={{
                  maxWidth: '70%',
                  bgcolor: msg.isUser ? 'primary.main' : 'grey.100',
                  color: msg.isUser ? 'white' : 'text.primary',
                  p: 2,
                  borderRadius: 2,
                  position: 'relative',
                }}
              >
                <Typography variant="body1">
                  {msg.text}
                </Typography>
                <Typography 
                  variant="caption" 
                  sx={{ 
                    display: 'block',
                    mt: 1,
                    opacity: 0.7,
                    textAlign: 'right',
                    color: msg.isUser ? 'white' : 'text.secondary',
                  }}
                >
                  {formatTime(new Date(msg.timestamp))}
                </Typography>
              </Box>
              
              {msg.isUser && (
                <Avatar sx={{ ml: 1, bgcolor: 'grey.500' }}>
                  <Person />
                </Avatar>
              )}
            </Box>
          ))}
          
          {loading && (
            <Box sx={{ display: 'flex', justifyContent: 'flex-start', mb: 1 }}>
              <Avatar sx={{ mr: 1, bgcolor: 'primary.main' }}>
                <SmartToy />
              </Avatar>
              <Box
                sx={{
                  bgcolor: 'grey.100',
                  p: 2,
                  borderRadius: 2,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1,
                }}
              >
                <CircularProgress size={20} />
                <Typography variant="body2" color="text.secondary">
                  Консультант думает...
                </Typography>
              </Box>
            </Box>
          )}
          
          <div ref={messagesEndRef} />
        </Box>

        {/* Поле ввода */}
        <Box sx={{ 
          p: 2, 
          borderTop: 1, 
          borderColor: 'divider',
          display: 'flex',
          gap: 1,
          alignItems: 'center',
        }}>
          <TextField
            fullWidth
            multiline
            maxRows={3}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Задайте вопрос о книгах..."
            disabled={loading}
            variant="outlined"
            size="small"
          />
          <IconButton
            color="primary"
            onClick={handleSend}
            disabled={loading || !input.trim()}
            sx={{ 
              bgcolor: 'primary.main', 
              color: 'white',
              '&:hover': { bgcolor: 'primary.dark' },
              '&:disabled': { bgcolor: 'grey.300' },
            }}
          >
            <Send />
          </IconButton>
        </Box>
      </Paper>

      <Typography variant="caption" color="text.secondary" sx={{ mt: 1 }}>
        AI консультант может рекомендовать книги, отвечать на вопросы об авторах и жанрах
      </Typography>
    </Box>
  );
};

export default AIChat;