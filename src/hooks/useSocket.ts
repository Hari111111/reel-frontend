import { useEffect, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { useAuth } from '../context/AuthContext';
import { ChatMessage } from '../services/chatService';

interface ChatUser {
  id: string;
  name: string;
  username: string;
  avatar: string;
  lastMessage: string;
  time: string;
  unread: number;
  online: boolean;
}

export const useSocket = () => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [connected, setConnected] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [onlineUsers, setOnlineUsers] = useState<string[]>([]);
  const messagesRef = useRef(messages);
  const { user } = useAuth(); // Get user from auth context

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  // Auto-join chat when user becomes available
  useEffect(() => {
    if (socket && connected && user?.id) {
      socket.emit('join_chat', user.id);
      console.log(`User ${user.id} joined chat`);
    }
  }, [user, socket, connected]);

  useEffect(() => {
    // Initialize socket connection
    const serverUrl = process.env.EXPO_PUBLIC_API_URL?.replace('/api', '') || 'http://localhost:5000';
    const newSocket = io(serverUrl, {
      autoConnect: true,
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5,
      timeout: 10000,
    });

    newSocket.on('connect', () => {
      console.log('Connected to server');
      setConnected(true);
      
      // Auto-join chat with user ID when connected
      if (user?.id) {
        newSocket.emit('join_chat', user.id);
        console.log(`User ${user.id} auto-joined chat`);
      }
    });

    newSocket.on('disconnect', () => {
      console.log('Disconnected from server');
      setConnected(false);
    });

    newSocket.on('receive_message', (message: ChatMessage) => {
      console.log('Received message:', message);
      setMessages(prev => [...prev, message]);
    });

    newSocket.on('online_users', (users: string[]) => {
      console.log('Online users updated:', users);
      setOnlineUsers(users);
    });

    newSocket.on('user_connected', (userId: string) => {
      console.log('User connected:', userId);
      setOnlineUsers(prev => [...prev, userId]);
    });

    newSocket.on('user_disconnected', (userId: string) => {
      console.log('User disconnected:', userId);
      setOnlineUsers(prev => prev.filter(id => id !== userId));
    });

    newSocket.on('message_read', (messageId: string) => {
      console.log('Message read:', messageId);
      setMessages(prev => 
        prev.map(msg => 
          msg.id === messageId ? { ...msg, read: true } : msg
        )
      );
    });

    newSocket.on('typing', (data: { userId: string; isTyping: boolean }) => {
      console.log('User typing:', data);
      // Handle typing indicator
    });

    setSocket(newSocket);

    return () => {
      newSocket.close();
    };
  }, []);

  const joinChat = (userId: string) => {
    if (socket) {
      socket.emit('join_chat', userId);
    }
  };

  const leaveChat = (userId: string) => {
    if (socket) {
      socket.emit('leave_chat', userId);
    }
  };

  const sendMessage = (message: Omit<ChatMessage, 'id' | 'timestamp'>) => {
    if (socket && connected) {
      const newMessage: ChatMessage = {
        ...message,
        id: Date.now().toString(),
        timestamp: new Date().toISOString(),
      };
      
      socket.emit('send_message', newMessage);
      setMessages(prev => [...prev, newMessage]);
      
      return newMessage;
    }
    return null;
  };

  const markMessageAsRead = (messageId: string) => {
    if (socket) {
      socket.emit('mark_as_read', messageId);
    }
  };

  const startTyping = (receiverId: string) => {
    if (socket) {
      socket.emit('typing_start', { receiverId });
    }
  };

  const stopTyping = (receiverId: string) => {
    if (socket) {
      socket.emit('typing_stop', { receiverId });
    }
  };

  const clearMessages = () => {
    setMessages([]);
  };

  return {
    socket,
    connected,
    messages,
    onlineUsers,
    joinChat,
    leaveChat,
    sendMessage,
    markMessageAsRead,
    startTyping,
    stopTyping,
    clearMessages,
  };
};
