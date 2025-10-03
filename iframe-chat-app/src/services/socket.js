import { io } from 'socket.io-client';

class IframeSocketService {
  constructor() {
    this.socket = null;
    this.isConnected = false;
    this.chatbotId = null;
  }

  connect(chatbotId, token = null) {
    if (this.socket && this.isConnected && this.chatbotId === chatbotId) {
      return this.socket;
    }

    this.chatbotId = chatbotId;
    const socketUrl = process.env.REACT_APP_SOCKET_URL || 'http://localhost:3001';

    this.socket = io(socketUrl, {
      transports: ['websocket', 'polling'],
      withCredentials: false, // Important for CORS
      auth: token ? { token } : {}, // Send auth token if provided
      timeout: 20000, // 20 second timeout
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    this.socket.on('connect', () => {
      console.log('Socket connected:', this.socket.id);
      this.isConnected = true;
      
      // Join the chatbot room
      if (this.chatbotId) {
        this.socket.emit('join', { chatbotId: this.chatbotId });
      }
    });

    this.socket.on('disconnect', () => {
      console.log('Socket disconnected');
      this.isConnected = false;
    });

    this.socket.on('connect_error', (error) => {
      console.error('Socket connection error:', error);
      this.isConnected = false;
    });

    this.socket.on('reconnect', (attemptNumber) => {
      console.log('Socket reconnected after', attemptNumber, 'attempts');
      this.isConnected = true;
      
      // Rejoin room after reconnection
      if (this.chatbotId) {
        this.socket.emit('join', { chatbotId: this.chatbotId });
      }
    });

    this.socket.on('reconnect_error', (error) => {
      console.error('Socket reconnection error:', error);
    });

    this.socket.on('reconnect_failed', () => {
      console.error('Socket reconnection failed');
      this.isConnected = false;
    });

    return this.socket;
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.isConnected = false;
      this.chatbotId = null;
    }
  }

  // Send a message
  sendMessage(message, meta = {}) {
    if (this.socket && this.chatbotId) {
      const messageData = {
        chatbotId: this.chatbotId,
        sender: 'visitor',
        text: message,
        meta: {
          ...meta,
          timestamp: new Date().toISOString(),
          visitorInfo: this.getVisitorInfo(),
        }
      };
      
      this.socket.emit('send_message', messageData);
      return messageData;
    }
    return null;
  }

  // Listen for new messages
  onMessage(callback) {
    if (this.socket) {
      this.socket.on('message', callback);
    }
  }

  // Listen for typing indicators
  onTyping(callback) {
    if (this.socket) {
      this.socket.on('typing', callback);
    }
  }

  // Send typing indicator
  sendTyping(isTyping) {
    if (this.socket && this.chatbotId) {
      this.socket.emit('typing', {
        chatbotId: this.chatbotId,
        isTyping
      });
    }
  }

  // Listen for bot responses
  onBotResponse(callback) {
    if (this.socket) {
      this.socket.on('bot_response', callback);
    }
  }

  // Listen for chat status updates
  onChatStatus(callback) {
    if (this.socket) {
      this.socket.on('chat_status', callback);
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

  // Get visitor info
  getVisitorInfo() {
    return {
      userAgent: navigator.userAgent,
      language: navigator.language,
      platform: navigator.platform,
      referrer: document.referrer,
      timestamp: new Date().toISOString(),
      url: window.location.href,
    };
  }
}

// Create singleton instance
const iframeSocketService = new IframeSocketService();

export default iframeSocketService;
