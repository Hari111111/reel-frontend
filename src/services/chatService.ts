import { useAuth } from '../context/AuthContext';
import { useSocket } from '../hooks/useSocket';

export interface ChatMessage {
  id: string;
  text: string;
  sender: string;
  receiver: string;
  timestamp: string;
  senderName?: string;
  read: boolean;
}

export interface ChatRoom {
  id: string;
  name: string;
  participants: string[];
  lastMessage?: ChatMessage;
  unreadCount: number;
  createdAt: string;
}

export interface ChatUser {
  id: string;
  name: string;
  username: string;
  avatar: string;
  lastMessage: string;
  time: string;
  unread: number;
  online: boolean;
}

export const useChatService = () => {
  const { user, token } = useAuth();
  const {
    socket,
    connected,
    messages,
    onlineUsers,
    sendMessage,
    markMessageAsRead,
    startTyping,
    stopTyping,
    joinChat,
    leaveChat,
  } = useSocket();

  const sendChatMessage = async (receiverId: string, text: string) => {
    if (!user || !connected || !token) {
      console.log('Cannot send message: not connected or authenticated');
      return null;
    }

    // Send via Socket.IO first for real-time delivery
    const message = sendMessage({
      text,
      sender: user.id,
      receiver: receiverId,
      read: false,
    });

    if (!message) {
      console.log('Failed to send message via socket');
      return null;
    }

    // Save to backend in background (don't wait for it)
    fetch(`${process.env.EXPO_PUBLIC_API_URL || 'http://localhost:5000/api'}/chat/messages`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({
        receiverId,
        text,
      }),
    }).catch(error => {
      console.error('Error saving message to backend:', error);
    });

    return message;
  };

  const getChatHistory = async (userId: string, page = 1, limit = 50) => {
    if (!user || !token) {
      console.log('User not authenticated, cannot fetch chat history');
      return [];
    }

    try {
      const response = await fetch(
        `${process.env.EXPO_PUBLIC_API_URL || 'http://localhost:5000/api'}/chat/history/${userId}?page=${page}&limit=${limit}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        console.log('API not available, using socket messages only');
        return [];
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching chat history:', error);
      return [];
    }
  };

  const getChatUsers = async () => {
    if (!user || !token) {
      console.log('User not authenticated, returning empty array');
      return [];
    }

    console.log('Fetching real users from database for user:', user.id);
    
    try {
      // Call the real users search endpoint
      const response = await fetch(`${process.env.EXPO_PUBLIC_API_URL || 'http://localhost:5000/api'}/users/search`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Cache-Control': 'no-cache',
        },
      });

      console.log('Users search response status:', response.status);

      if (!response.ok) {
        console.log('API not available, returning empty array. Status:', response.status);
        return [];
      }

      const result = await response.json();
      console.log('Raw API result:', result);
      
      // Check if result has the expected structure - API returns 'items' not 'docs'
      const usersArray = result.items || result.docs || [];
      
      if (!Array.isArray(usersArray)) {
        console.log('Invalid API response structure:', result);
        return [];
      }
      
      // Transform user data to ChatUser format and exclude current user
      const realUsers = usersArray
        .filter((u: any) => u && (u.id !== user.id && u._id !== user.id))
        .map((u: any) => ({
          id: u.id || u._id,
          name: u.name || 'Unknown User',
          username: u.username || 'unknown',
          avatar: u.avatarUrl || "https://via.placeholder.com/50",
          lastMessage: "Start a conversation",
          time: "Now",
          unread: 0,
          online: onlineUsers.includes(u.id || u._id), // Check if user is online
        }))
        .filter((u: any) => u.id); // Ensure user has valid ID

      console.log('Transformed real users:', realUsers);
      console.log('Total real users found:', realUsers.length);
      return realUsers;
    } catch (error) {
      console.error('Error fetching chat users:', error);
      return [];
    }
  };

  const getChatRooms = async () => {
    if (!user || !token) {
      throw new Error('User not authenticated');
    }

    try {
      const response = await fetch(`${process.env.EXPO_PUBLIC_API_URL || 'http://localhost:5000/api'}/chat/rooms`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch chat rooms');
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching chat rooms:', error);
      throw error;
    }
  };

  const markMessagesAsRead = async (senderId: string) => {
    if (!user || !token) {
      console.log('User not authenticated, skipping mark as read');
      return;
    }

    // Mark as read via Socket.IO for real-time updates
    messages.forEach(message => {
      if (message.sender === senderId && !message.read) {
        markMessageAsRead(message.id);
      }
    });

    // Also try to update backend in background
    fetch(`${process.env.EXPO_PUBLIC_API_URL || 'http://localhost:5000/api'}/chat/mark-read`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({ senderId }),
    }).catch(error => {
      console.log('API call failed, socket only:', error);
    });
  };

  const deleteMessage = async (messageId: string) => {
    if (!user || !token) {
      throw new Error('User not authenticated');
    }

    try {
      const response = await fetch(`${process.env.EXPO_PUBLIC_API_URL || 'http://localhost:5000/api'}/chat/messages/${messageId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to delete message');
      }

      return await response.json();
    } catch (error) {
      console.error('Error deleting message:', error);
      throw error;
    }
  };

  const blockUser = async (userId: string) => {
    if (!user || !token) {
      throw new Error('User not authenticated');
    }

    try {
      const response = await fetch(`${process.env.EXPO_PUBLIC_API_URL || 'http://localhost:5000/api'}/chat/block`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ userId }),
      });

      if (!response.ok) {
        throw new Error('Failed to block user');
      }

      return await response.json();
    } catch (error) {
      console.error('Error blocking user:', error);
      throw error;
    }
  };

  const unblockUser = async (userId: string) => {
    if (!user || !token) {
      throw new Error('User not authenticated');
    }

    try {
      const response = await fetch(`${process.env.EXPO_PUBLIC_API_URL || 'http://localhost:5000/api'}/chat/unblock`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ userId }),
      });

      if (!response.ok) {
        throw new Error('Failed to unblock user');
      }

      return await response.json();
    } catch (error) {
      console.error('Error unblocking user:', error);
      throw error;
    }
  };

  return {
    // Socket properties
    socket,
    connected,
    messages,
    onlineUsers,

    // Socket methods
    joinChat,
    leaveChat,
    startTyping,
    stopTyping,

    // Chat service methods
    sendChatMessage,
    getChatHistory,
    getChatUsers,
    getChatRooms,
    markMessagesAsRead,
    deleteMessage,
    blockUser,
    unblockUser,
  };
};
