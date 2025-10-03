import { io } from 'socket.io-client';

class SocketService {
  constructor() {
    this.socket = null;
    this.isConnected = false;
    this.listeners = new Map();
  }

  connect() {
    if (this.socket && this.isConnected) {
      return this.socket;
    }

    const token = localStorage.getItem('token');
    const socketUrl = process.env.REACT_APP_SOCKET_URL || 'http://localhost:3001';

    this.socket = io(socketUrl, {
      auth: {
        token: token
      },
      transports: ['websocket', 'polling']
    });

    this.socket.on('connect', () => {
      console.log('Socket connected:', this.socket.id);
      this.isConnected = true;
    });

    this.socket.on('disconnect', () => {
      console.log('Socket disconnected');
      this.isConnected = false;
    });

    this.socket.on('connect_error', (error) => {
      console.error('Socket connection error:', error);
      this.isConnected = false;
    });

    return this.socket;
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.isConnected = false;
    }
  }

  // Join a chat room
  joinChat(chatbotId) {
    if (this.socket) {
      this.socket.emit('join-chat', chatbotId);
    }
  }

  // Leave a chat room
  leaveChat(chatbotId) {
    if (this.socket) {
      this.socket.emit('leave-chat', chatbotId);
    }
  }

  // Send a message
  sendMessage(chatbotId, message) {
    if (this.socket) {
      this.socket.emit('send-message', {
        chatbotId,
        message,
        timestamp: new Date().toISOString()
      });
    }
  }

  // Listen for new messages
  onMessage(callback) {
    if (this.socket) {
      this.socket.on('new-message', callback);
    }
  }

  // Listen for typing indicators
  onTyping(callback) {
    if (this.socket) {
      this.socket.on('typing', callback);
    }
  }

  // Send typing indicator
  sendTyping(chatbotId, isTyping) {
    if (this.socket) {
      this.socket.emit('typing', {
        chatbotId,
        isTyping
      });
    }
  }

  // Listen for user status updates
  onUserStatus(callback) {
    if (this.socket) {
      this.socket.on('user-status', callback);
    }
  }

  // Listen for chat status updates
  onChatStatus(callback) {
    if (this.socket) {
      this.socket.on('chat-status', callback);
    }
  }

  // Remove specific listener
  removeListener(event, callback) {
    if (this.socket) {
      this.socket.off(event, callback);
    }
  }

  // Remove all listeners
  removeAllListeners() {
    if (this.socket) {
      this.socket.removeAllListeners();
    }
  }

  // Get connection status
  getConnectionStatus() {
    return this.isConnected;
  }

  // Get socket instance
  getSocket() {
    return this.socket;
  }
}

// Create singleton instance
const socketService = new SocketService();

export default socketService;
