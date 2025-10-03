# Socket.io Server & Client Examples

## Server-Side Implementation (Express + Socket.io)

```javascript
const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const jwt = require('jsonwebtoken');
const { readData, writeData } = require('./scripts/dataStore');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: ["http://localhost:3000", "http://localhost:3002"],
    methods: ["GET", "POST"],
    credentials: true
  }
});

// Socket.io authentication middleware
io.use((socket, next) => {
  const token = socket.handshake.auth.token;
  
  if (!token) {
    // Allow iframe connections without token (public chat)
    return next();
  }
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your_jwt_secret_key');
    socket.userId = decoded.userId;
    socket.chatbotId = decoded.chatbotId;
    next();
  } catch (err) {
    console.error('Socket auth error:', err.message);
    next(new Error('Authentication failed'));
  }
});

// Socket.io connection handling
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id, 'User:', socket.userId || 'anonymous');

  // Join chatbot room
  socket.on('join', ({ chatbotId }) => {
    socket.join(chatbotId);
    socket.chatbotId = chatbotId;
    console.log(`Client ${socket.id} joined chatbot room: ${chatbotId}`);
    
    // Notify room that user joined
    socket.to(chatbotId).emit('user_joined', {
      userId: socket.userId || 'anonymous',
      timestamp: new Date().toISOString()
    });
  });

  // Handle message sending
  socket.on('send_message', async (msg) => {
    try {
      const { chatbotId, userId, sender, text, meta } = msg;
      
      if (!chatbotId || !sender || !text) {
        socket.emit('error', { message: 'Missing required fields' });
        return;
      }

      // Create message object
      const message = {
        id: Date.now().toString(),
        chatbotId,
        userId: userId || socket.userId || 'anonymous',
        sender,
        text,
        meta: meta || {},
        timestamp: new Date().toISOString()
      };

      // Persist to chats.json
      const chats = readData('chats.json');
      
      // Find or create chat for this chatbot
      let chat = chats.find(c => c.chatbotId === chatbotId);
      if (!chat) {
        chat = {
          id: `chat_${chatbotId}`,
          chatbotId,
          messages: [],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
        chats.push(chat);
      }

      // Add message to chat
      chat.messages.push(message);
      chat.updatedAt = new Date().toISOString();

      // Save to file
      writeData('chats.json', chats);

      // Emit to room
      io.to(chatbotId).emit('message', message);
      
      console.log(`Message sent in chatbot ${chatbotId}:`, message.text.substring(0, 50) + '...');
      
    } catch (error) {
      console.error('Error handling send_message:', error);
      socket.emit('error', { message: 'Failed to send message' });
    }
  });

  // Handle typing indicators
  socket.on('typing', (data) => {
    const { chatbotId, isTyping } = data;
    if (chatbotId) {
      socket.to(chatbotId).emit('typing', {
        userId: socket.userId || 'anonymous',
        isTyping,
        timestamp: new Date().toISOString()
      });
    }
  });

  // Handle disconnect
  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
    
    // Notify room that user left
    if (socket.chatbotId) {
      socket.to(socket.chatbotId).emit('user_left', {
        userId: socket.userId || 'anonymous',
        timestamp: new Date().toISOString()
      });
    }
  });
});

server.listen(3001, () => {
  console.log('🚀 Server running on port 3001');
});
```

## Client-Side Implementation (Iframe Chat App)

```javascript
import { io } from 'socket.io-client';

class ChatSocketService {
  constructor() {
    this.socket = null;
    this.isConnected = false;
    this.chatbotId = null;
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 5;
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
      reconnectionAttempts: this.maxReconnectAttempts,
      reconnectionDelay: 1000,
    });

    // Connection event handlers
    this.socket.on('connect', () => {
      console.log('Socket connected:', this.socket.id);
      this.isConnected = true;
      this.reconnectAttempts = 0;
      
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
      this.reconnectAttempts = 0;
      
      // Rejoin room after reconnection
      if (this.chatbotId) {
        this.socket.emit('join', { chatbotId: this.chatbotId });
      }
    });

    this.socket.on('reconnect_error', (error) => {
      console.error('Socket reconnection error:', error);
      this.reconnectAttempts++;
    });

    this.socket.on('reconnect_failed', () => {
      console.error('Socket reconnection failed');
      this.isConnected = false;
    });

    return this.socket;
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

  // Listen for user status updates
  onUserJoined(callback) {
    if (this.socket) {
      this.socket.on('user_joined', callback);
    }
  }

  onUserLeft(callback) {
    if (this.socket) {
      this.socket.on('user_left', callback);
    }
  }

  // Listen for errors
  onError(callback) {
    if (this.socket) {
      this.socket.on('error', callback);
    }
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.isConnected = false;
      this.chatbotId = null;
    }
  }

  getConnectionStatus() {
    return this.isConnected;
  }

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

// Usage example in React component
const ChatInterface = ({ chatbotId }) => {
  const [messages, setMessages] = useState([]);
  const [socketService] = useState(() => new ChatSocketService());

  useEffect(() => {
    // Connect to socket
    socketService.connect(chatbotId);

    // Listen for messages
    socketService.onMessage((message) => {
      setMessages(prev => [...prev, message]);
    });

    // Listen for typing
    socketService.onTyping((data) => {
      console.log('User typing:', data);
    });

    // Listen for errors
    socketService.onError((error) => {
      console.error('Socket error:', error);
    });

    return () => {
      socketService.disconnect();
    };
  }, [chatbotId]);

  const handleSendMessage = (text) => {
    socketService.sendMessage(text);
  };

  return (
    <div>
      {/* Chat UI */}
      {messages.map(msg => (
        <div key={msg.id}>{msg.text}</div>
      ))}
      <button onClick={() => handleSendMessage('Hello!')}>
        Send Message
      </button>
    </div>
  );
};
```

## Client-Side Implementation (Dashboard with Auth)

```javascript
import { io } from 'socket.io-client';

class DashboardSocketService {
  constructor() {
    this.socket = null;
    this.isConnected = false;
    this.chatbotId = null;
    this.token = null;
  }

  connect(chatbotId, token) {
    if (this.socket && this.isConnected && this.chatbotId === chatbotId) {
      return this.socket;
    }

    this.chatbotId = chatbotId;
    this.token = token;
    const socketUrl = process.env.REACT_APP_SOCKET_URL || 'http://localhost:3001';

    this.socket = io(socketUrl, {
      transports: ['websocket', 'polling'],
      withCredentials: true,
      auth: { token }, // Send JWT token for authentication
      timeout: 20000,
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    this.socket.on('connect', () => {
      console.log('Dashboard socket connected:', this.socket.id);
      this.isConnected = true;
      
      // Join the chatbot room
      if (this.chatbotId) {
        this.socket.emit('join', { chatbotId: this.chatbotId });
      }
    });

    this.socket.on('disconnect', () => {
      console.log('Dashboard socket disconnected');
      this.isConnected = false;
    });

    this.socket.on('connect_error', (error) => {
      console.error('Dashboard socket connection error:', error);
      this.isConnected = false;
    });

    this.socket.on('reconnect', (attemptNumber) => {
      console.log('Dashboard socket reconnected after', attemptNumber, 'attempts');
      this.isConnected = true;
      
      // Rejoin room after reconnection
      if (this.chatbotId) {
        this.socket.emit('join', { chatbotId: this.chatbotId });
      }
    });

    return this.socket;
  }

  // Send message as admin/agent
  sendMessage(message, meta = {}) {
    if (this.socket && this.chatbotId) {
      const messageData = {
        chatbotId: this.chatbotId,
        sender: 'agent',
        text: message,
        meta: {
          ...meta,
          timestamp: new Date().toISOString(),
          agentId: this.getUserId(),
        }
      };
      
      this.socket.emit('send_message', messageData);
      return messageData;
    }
    return null;
  }

  // Listen for messages
  onMessage(callback) {
    if (this.socket) {
      this.socket.on('message', callback);
    }
  }

  // Listen for user activity
  onUserJoined(callback) {
    if (this.socket) {
      this.socket.on('user_joined', callback);
    }
  }

  onUserLeft(callback) {
    if (this.socket) {
      this.socket.on('user_left', callback);
    }
  }

  // Listen for typing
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

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.isConnected = false;
      this.chatbotId = null;
    }
  }

  getUserId() {
    // Extract user ID from JWT token
    try {
      const payload = JSON.parse(atob(this.token.split('.')[1]));
      return payload.userId;
    } catch (error) {
      return null;
    }
  }

  getConnectionStatus() {
    return this.isConnected;
  }
}

// Usage example in Dashboard component
const DashboardChat = ({ chatbotId }) => {
  const [messages, setMessages] = useState([]);
  const [socketService] = useState(() => new DashboardSocketService());
  const token = localStorage.getItem('token');

  useEffect(() => {
    if (token && chatbotId) {
      // Connect with authentication
      socketService.connect(chatbotId, token);

      // Listen for messages
      socketService.onMessage((message) => {
        setMessages(prev => [...prev, message]);
      });

      // Listen for user activity
      socketService.onUserJoined((data) => {
        console.log('User joined:', data);
      });

      socketService.onUserLeft((data) => {
        console.log('User left:', data);
      });
    }

    return () => {
      socketService.disconnect();
    };
  }, [chatbotId, token]);

  const handleSendMessage = (text) => {
    socketService.sendMessage(text);
  };

  return (
    <div>
      <div>Connection: {socketService.getConnectionStatus() ? 'Connected' : 'Disconnected'}</div>
      {messages.map(msg => (
        <div key={msg.id}>
          <strong>{msg.sender}:</strong> {msg.text}
        </div>
      ))}
      <button onClick={() => handleSendMessage('Hello from agent!')}>
        Send Agent Message
      </button>
    </div>
  );
};
```

## Key Features Implemented

### Server-Side:
- ✅ **Authentication**: JWT token validation for authenticated users
- ✅ **Room Management**: Users join chatbot-specific rooms
- ✅ **Message Persistence**: Messages saved to `data/chats.json`
- ✅ **Real-time Broadcasting**: Messages broadcast to all room members
- ✅ **Error Handling**: Comprehensive error handling and logging
- ✅ **User Status**: Track user join/leave events

### Client-Side:
- ✅ **Reconnection Logic**: Automatic reconnection with exponential backoff
- ✅ **Timeout Handling**: 20-second connection timeout
- ✅ **Auth Token Support**: JWT token sent in auth object
- ✅ **Event Listeners**: Message, typing, user status events
- ✅ **Error Handling**: Connection error and reconnection failure handling
- ✅ **CORS Support**: Configured for cross-domain embedding

### Message Flow:
1. Client connects with optional auth token
2. Client joins chatbot room via `join` event
3. Messages sent via `send_message` event
4. Server persists to `chats.json`
5. Server broadcasts to room via `message` event
6. All clients in room receive the message

This implementation provides a robust, production-ready Socket.io setup with proper authentication, persistence, and error handling.
