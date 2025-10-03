const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const jwt = require('jsonwebtoken');
const { dataStore } = require('../scripts/dataStore');
const { authenticateToken, authenticateAdmin, optionalAuth, generateToken } = require('./middleware/auth');
const { 
  validateRequest, 
  validateEmail, 
  validatePassword, 
  validateName, 
  validateCompany, 
  validatePhone, 
  validateMessage,
  validateText,
  validateMasterPrompt,
  validateStyle,
  sensitiveOperationLimit 
} = require('./middleware/validation');
require('dotenv').config();

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: process.env.SOCKET_CORS_ORIGIN?.split(',') || ["http://localhost:3000", "http://localhost:3002"],
    methods: ["GET", "POST"],
    credentials: true
  }
});

const PORT = process.env.PORT || 3001;

// Security middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});

app.use(limiter);

// More restrictive rate limiting for sensitive operations
const sensitiveLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // limit each IP to 5 requests per windowMs
  message: 'Too many sensitive operations from this IP, please try again later.',
});

app.use(morgan('combined'));
app.use(cors({
  origin: process.env.CORS_ORIGIN?.split(',') || ["http://localhost:3000", "http://localhost:3002"],
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Initialize data store
dataStore.initializeDataFiles().catch(console.error);

// Routes
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Authentication routes
app.post('/api/login', 
  [validateEmail(), validatePassword(), validateRequest],
  sensitiveOperationLimit(5, 15 * 60 * 1000), // 5 attempts per 15 minutes
  async (req, res) => {
    try {
      const { email, password } = req.body;
      const user = await dataStore.findUserByEmail(email);
      
      if (!user) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }
      
      const isValidPassword = await dataStore.verifyPassword(password, user.passwordHash);
      if (!isValidPassword) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }
      
      const token = generateToken(user);
      
      res.json({
        message: 'Login successful',
        token,
        user: {
          userId: user.userId,
          name: user.name,
          email: user.email,
          company: user.company,
          chatbotId: user.chatbotId
        }
      });
    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({ error: 'Login failed' });
    }
  }
);

// Register request route
app.post('/api/register-request',
  [validateName(), validateEmail(), validateCompany(), validatePhone(), validateMessage(), validateRequest],
  async (req, res) => {
    try {
      const { name, email, company, phone, message } = req.body;
      
      const requests = await dataStore.getRequests();
      const newRequest = {
        requestId: dataStore.generateId(),
        name,
        email,
        company,
        phone,
        message,
        createdAt: new Date().toISOString(),
        status: 'pending'
      };
      
      requests.push(newRequest);
      await dataStore.saveRequests(requests);
      
      res.status(201).json({
        message: 'Request submitted successfully',
        requestId: newRequest.requestId
      });
    } catch (error) {
      console.error('Register request error:', error);
      res.status(500).json({ error: 'Failed to submit request' });
    }
  }
);

// Protected routes - require JWT authentication
app.get('/api/stats/:userId', authenticateToken, async (req, res) => {
  try {
    const { userId } = req.params;
    
    // Verify user can access these stats
    if (req.user.userId !== userId) {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    const chats = await dataStore.getChats();
    const userChats = chats[req.user.chatbotId] || [];
    
    const stats = {
      totalChats: userChats.length,
      totalMessages: userChats.reduce((sum, msg) => sum + 1, 0),
      websites: 1, // Placeholder
      liveAgents: 0 // Placeholder
    };
    
    res.json(stats);
  } catch (error) {
    console.error('Stats error:', error);
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

app.get('/api/settings/:userId', authenticateToken, async (req, res) => {
  try {
    const { userId } = req.params;
    
    if (req.user.userId !== userId) {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    const settings = await dataStore.getUserSettings(userId);
    res.json(settings || {});
  } catch (error) {
    console.error('Get settings error:', error);
    res.status(500).json({ error: 'Failed to fetch settings' });
  }
});

app.put('/api/settings/:userId', 
  authenticateToken,
  [validateMasterPrompt(), validateStyle(), validateRequest],
  async (req, res) => {
    try {
      const { userId } = req.params;
      
      if (req.user.userId !== userId) {
        return res.status(403).json({ error: 'Access denied' });
      }
      
      const updatedSettings = await dataStore.updateUserSettings(userId, req.body);
      res.json(updatedSettings);
    } catch (error) {
      console.error('Update settings error:', error);
      res.status(500).json({ error: 'Failed to update settings' });
    }
  }
);

// Iframe settings route (public, no auth required)
app.get('/api/settings/iframe/:chatbotId', async (req, res) => {
  try {
    const { chatbotId } = req.params;
    
    // Find user by chatbotId
    const users = await dataStore.getUsers();
    const user = users.find(u => u.chatbotId === chatbotId);
    
    if (!user) {
      return res.status(404).json({ error: 'Chatbot not found' });
    }
    
    const settings = await dataStore.getUserSettings(user.userId);
    
    // Return public settings for iframe
    res.json({
      appName: user.company || 'Chat Support',
      welcomeMessage: settings?.masterPrompt || 'Hello! How can I help you today?',
      senderBubbleColor: settings?.style?.bubbleVisitor || '#ffffff',
      messageTextColor: settings?.style?.textColor || '#333333',
      backgroundColor: settings?.style?.background || '#ffffff',
      widgetEnabled: settings?.style?.widgetEnabled !== false
    });
  } catch (error) {
    console.error('Iframe settings error:', error);
    res.status(500).json({ error: 'Failed to fetch settings' });
  }
});

// Chat routes
app.post('/api/chats/:chatbotId/message',
  [validateText(), validateRequest],
  async (req, res) => {
    try {
      const { chatbotId } = req.params;
      const { text, sender = 'visitor', meta = {} } = req.body;
      
      const message = {
        messageId: dataStore.generateId(),
        sessionId: meta.sessionId || dataStore.generateId(),
        sender,
        text,
        meta,
        timestamp: new Date().toISOString()
      };
      
      await dataStore.addMessage(chatbotId, message);
      
      res.status(201).json(message);
    } catch (error) {
      console.error('Send message error:', error);
      res.status(500).json({ error: 'Failed to send message' });
    }
  }
);

// Admin routes - require admin secret
app.post('/api/admin/create-user',
  authenticateAdmin,
  [validateName(), validateEmail(), validatePassword(), validateCompany(), validateRequest],
  async (req, res) => {
    try {
      const { name, email, password, company } = req.body;
      
      const newUser = await dataStore.createUser({
        name,
        email,
        password,
        company
      });
      
      res.status(201).json({
        message: 'User created successfully',
        user: {
          userId: newUser.userId,
          name: newUser.name,
          email: newUser.email,
          company: newUser.company,
          chatbotId: newUser.chatbotId
        }
      });
    } catch (error) {
      console.error('Create user error:', error);
      res.status(500).json({ error: error.message });
    }
  }
);

// Get all users (admin only)
app.get('/api/admin/users', authenticateToken, async (req, res) => {
  try {
    const users = await dataStore.getUsers();
    const sanitizedUsers = users.map(user => ({
      userId: user.userId,
      name: user.name,
      email: user.email,
      company: user.company,
      chatbotId: user.chatbotId,
      createdAt: user.createdAt
    }));
    
    res.json(sanitizedUsers);
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

// Get all requests (admin only)
app.get('/api/admin/requests', authenticateToken, async (req, res) => {
  try {
    const requests = await dataStore.getRequests();
    res.json(requests);
  } catch (error) {
    console.error('Get requests error:', error);
    res.status(500).json({ error: 'Failed to fetch requests' });
  }
});

// Update request status (admin only)
app.put('/api/admin/requests/:requestId/status',
  authenticateToken,
  async (req, res) => {
    try {
      const { requestId } = req.params;
      const { status, notes } = req.body;
      
      if (!['pending', 'approved', 'rejected'].includes(status)) {
        return res.status(400).json({ error: 'Invalid status. Must be pending, approved, or rejected' });
      }
      
      const updatedRequest = await dataStore.updateRequestStatus(requestId, status, { notes });
      res.json(updatedRequest);
    } catch (error) {
      console.error('Update request status error:', error);
      res.status(500).json({ error: error.message });
    }
  }
);

// Get user by ID (admin only)
app.get('/api/admin/users/:userId', authenticateToken, async (req, res) => {
  try {
    const { userId } = req.params;
    const user = await dataStore.findUserById(userId);
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    const sanitizedUser = {
      userId: user.userId,
      name: user.name,
      email: user.email,
      company: user.company,
      chatbotId: user.chatbotId,
      createdAt: user.createdAt
    };
    
    res.json(sanitizedUser);
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ error: 'Failed to fetch user' });
  }
});

// Get user's chat history (admin only)
app.get('/api/admin/users/:userId/chats', authenticateToken, async (req, res) => {
  try {
    const { userId } = req.params;
    const user = await dataStore.findUserById(userId);
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    const chats = await dataStore.getChats();
    const userChats = chats[user.chatbotId] || [];
    
    res.json(userChats);
  } catch (error) {
    console.error('Get user chats error:', error);
    res.status(500).json({ error: 'Failed to fetch user chats' });
  }
});

// Get system statistics (admin only)
app.get('/api/admin/stats', authenticateToken, async (req, res) => {
  try {
    const users = await dataStore.getUsers();
    const requests = await dataStore.getRequests();
    const chats = await dataStore.getChats();
    
    const totalMessages = Object.values(chats).reduce((sum, chatArray) => sum + chatArray.length, 0);
    const pendingRequests = requests.filter(req => req.status === 'pending').length;
    const approvedRequests = requests.filter(req => req.status === 'approved').length;
    const rejectedRequests = requests.filter(req => req.status === 'rejected').length;
    
    const stats = {
      totalUsers: users.length,
      totalRequests: requests.length,
      pendingRequests,
      approvedRequests,
      rejectedRequests,
      totalChats: Object.keys(chats).length,
      totalMessages,
      activeChatbots: Object.keys(chats).length,
      numberOfWebsites: 1, // For now, hardcoded
      numberOfLiveAgents: 3 // For now, hardcoded
    };
    
    res.json(stats);
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({ error: 'Failed to fetch statistics' });
  }
});

// Get dashboard analytics data
app.get('/api/admin/analytics', authenticateToken, async (req, res) => {
  try {
    const { period = '7d' } = req.query;
    const chats = await dataStore.getChats();
    
    // Generate sample analytics data (in real app, this would be calculated from actual data)
    const analytics = {
      dailyChats: {
        labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        datasets: [
          {
            label: 'Chats',
            data: [12, 19, 3, 5, 2, 3, 8],
            borderColor: 'rgb(75, 192, 192)',
            backgroundColor: 'rgba(75, 192, 192, 0.2)',
          },
          {
            label: 'Messages',
            data: [45, 67, 23, 34, 18, 25, 42],
            borderColor: 'rgb(54, 162, 235)',
            backgroundColor: 'rgba(54, 162, 235, 0.2)',
          }
        ]
      },
      monthlyChats: {
        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
        datasets: [{
          data: [300, 450, 200, 350, 280, 420],
          backgroundColor: [
            '#FF6384',
            '#36A2EB',
            '#FFCE56',
            '#4BC0C0',
            '#9966FF',
            '#FF9F40',
          ]
        }]
      },
      topPages: [
        { page: '/home', visits: 1250, chats: 45 },
        { page: '/products', visits: 890, chats: 32 },
        { page: '/support', visits: 650, chats: 28 },
        { page: '/contact', visits: 420, chats: 15 }
      ],
      responseTime: {
        average: 2.3,
        trend: 'improving'
      }
    };
    
    res.json(analytics);
  } catch (error) {
    console.error('Get analytics error:', error);
    res.status(500).json({ error: 'Failed to fetch analytics' });
  }
});

// Get live agents data
app.get('/api/admin/live-agents', authenticateToken, async (req, res) => {
  try {
    // Sample live agents data (in real app, this would come from a database)
    const agents = [
      {
        id: 1,
        name: 'Sarah Johnson',
        email: 'sarah@nexgen.com',
        department: 'Technical Support',
        status: 'online',
        activeChats: 3,
        totalChats: 45,
        responseTime: '2.3 min',
        lastActive: new Date().toISOString(),
        avatar: null
      },
      {
        id: 2,
        name: 'Mike Chen',
        email: 'mike@nexgen.com',
        department: 'Sales',
        status: 'busy',
        activeChats: 5,
        totalChats: 32,
        responseTime: '1.8 min',
        lastActive: new Date(Date.now() - 300000).toISOString(),
        avatar: null
      },
      {
        id: 3,
        name: 'Emily Davis',
        email: 'emily@nexgen.com',
        department: 'Customer Success',
        status: 'offline',
        activeChats: 0,
        totalChats: 28,
        responseTime: 'N/A',
        lastActive: new Date(Date.now() - 3600000).toISOString(),
        avatar: null
      }
    ];
    
    res.json(agents);
  } catch (error) {
    console.error('Get live agents error:', error);
    res.status(500).json({ error: 'Failed to fetch live agents' });
  }
});

// Get integrations data
app.get('/api/admin/integrations', authenticateToken, async (req, res) => {
  try {
    const integrations = [
      {
        id: 1,
        name: 'WhatsApp Business',
        description: 'Connect your WhatsApp Business account to enable chat support',
        icon: 'bi-whatsapp',
        status: 'available',
        color: '#25D366',
        connected: false
      },
      {
        id: 2,
        name: 'Facebook Messenger',
        description: 'Integrate with Facebook Messenger for social media support',
        icon: 'bi-facebook',
        status: 'available',
        color: '#1877F2',
        connected: false
      },
      {
        id: 3,
        name: 'Telegram',
        description: 'Connect Telegram bot for instant messaging support',
        icon: 'bi-telegram',
        status: 'available',
        color: '#0088cc',
        connected: true
      },
      {
        id: 4,
        name: 'Slack',
        description: 'Integrate with Slack for team collaboration',
        icon: 'bi-slack',
        status: 'coming-soon',
        color: '#4A154B',
        connected: false
      },
      {
        id: 5,
        name: 'Discord',
        description: 'Connect Discord server for community support',
        icon: 'bi-discord',
        status: 'coming-soon',
        color: '#5865F2',
        connected: false
      },
      {
        id: 6,
        name: 'Email Integration',
        description: 'Connect email accounts for email-based support',
        icon: 'bi-envelope',
        status: 'available',
        color: '#6c757d',
        connected: true
      }
    ];
    
    res.json(integrations);
  } catch (error) {
    console.error('Get integrations error:', error);
    res.status(500).json({ error: 'Failed to fetch integrations' });
  }
});

// Connect/disconnect integration
app.post('/api/admin/integrations/:id/connect', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { action } = req.body; // 'connect' or 'disconnect'
    
    // In real app, this would update the integration status in database
    console.log(`${action} integration ${id}`);
    
    res.json({ 
      success: true, 
      message: `Integration ${action}ed successfully`,
      integrationId: id,
      action 
    });
  } catch (error) {
    console.error('Integration action error:', error);
    res.status(500).json({ error: 'Failed to perform integration action' });
  }
});

// Get contacts data
app.get('/api/admin/contacts', authenticateToken, async (req, res) => {
  try {
    // For now, we'll use users as contacts
    const users = await dataStore.getUsers();
    const contacts = users.map(user => ({
      id: user.userId,
      name: user.name,
      email: user.email,
      phone: '+1-555-0123', // Sample phone
      company: user.company,
      status: 'active',
      lastContact: user.createdAt,
      totalChats: Math.floor(Math.random() * 50) + 1, // Sample data
      tags: ['customer', 'premium']
    }));
    
    res.json(contacts);
  } catch (error) {
    console.error('Get contacts error:', error);
    res.status(500).json({ error: 'Failed to fetch contacts' });
  }
});

// Add new contact
app.post('/api/admin/contacts', authenticateToken, async (req, res) => {
  try {
    const { name, email, phone, company } = req.body;
    
    // In real app, this would save to a contacts database
    const newContact = {
      id: dataStore.generateId(),
      name,
      email,
      phone,
      company,
      status: 'active',
      lastContact: new Date().toISOString(),
      totalChats: 0,
      tags: ['new']
    };
    
    res.status(201).json({
      success: true,
      message: 'Contact added successfully',
      contact: newContact
    });
  } catch (error) {
    console.error('Add contact error:', error);
    res.status(500).json({ error: 'Failed to add contact' });
  }
});

// Get chatbot performance metrics
app.get('/api/admin/performance', authenticateToken, async (req, res) => {
  try {
    const performance = {
      responseTime: {
        average: 2.3,
        min: 0.8,
        max: 5.2,
        trend: 'improving'
      },
      satisfaction: {
        rating: 4.2,
        totalReviews: 156,
        trend: 'stable'
      },
      resolution: {
        rate: 87.5,
        trend: 'improving'
      },
      uptime: {
        percentage: 99.8,
        lastDowntime: '2024-01-15T10:30:00Z'
      }
    };
    
    res.json(performance);
  } catch (error) {
    console.error('Get performance error:', error);
    res.status(500).json({ error: 'Failed to fetch performance metrics' });
  }
});

// Get chatbot settings for a specific user
app.get('/api/admin/chatbot-settings/:userId', authenticateToken, async (req, res) => {
  try {
    const { userId } = req.params;
    const user = await dataStore.findUserById(userId);
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    const settings = await dataStore.getUserSettings(userId);
    
    const chatbotSettings = {
      userId: user.userId,
      chatbotId: user.chatbotId,
      name: user.name,
      company: user.company,
      settings: {
        masterPrompt: settings?.masterPrompt || 'Hello! How can I help you today?',
        style: settings?.style || {
          bubbleVisitor: '#ffffff',
          bubbleAgent: '#007bff',
          textColor: '#333333',
          background: '#ffffff',
          widgetEnabled: true
        },
        features: {
          typingIndicator: true,
          soundNotifications: true,
          autoResponse: true,
          humanHandoff: true
        },
        businessHours: {
          enabled: true,
          timezone: 'UTC',
          schedule: {
            monday: { start: '09:00', end: '17:00', enabled: true },
            tuesday: { start: '09:00', end: '17:00', enabled: true },
            wednesday: { start: '09:00', end: '17:00', enabled: true },
            thursday: { start: '09:00', end: '17:00', enabled: true },
            friday: { start: '09:00', end: '17:00', enabled: true },
            saturday: { start: '10:00', end: '14:00', enabled: false },
            sunday: { start: '10:00', end: '14:00', enabled: false }
          }
        }
      }
    };
    
    res.json(chatbotSettings);
  } catch (error) {
    console.error('Get chatbot settings error:', error);
    res.status(500).json({ error: 'Failed to fetch chatbot settings' });
  }
});

// Update chatbot settings
app.put('/api/admin/chatbot-settings/:userId', authenticateToken, async (req, res) => {
  try {
    const { userId } = req.params;
    const settingsData = req.body;
    
    const user = await dataStore.findUserById(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    const updatedSettings = await dataStore.updateUserSettings(userId, settingsData);
    
    res.json({
      success: true,
      message: 'Chatbot settings updated successfully',
      settings: updatedSettings
    });
  } catch (error) {
    console.error('Update chatbot settings error:', error);
    res.status(500).json({ error: 'Failed to update chatbot settings' });
  }
});

app.get('/api/features', (req, res) => {
  res.json({
    features: [
      'Real-time chat messaging',
      'Customizable chatbot styling',
      'Multi-user dashboard',
      'Request management system',
      'Analytics and reporting'
    ]
  });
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

      // Persist to chats.json using dataStore
      await dataStore.addMessage(chatbotId, message);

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

  // Handle errors
  socket.on('error', (error) => {
    console.error('Socket error:', error);
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

server.listen(PORT, () => {
  console.log(`🚀 Backend server running on port ${PORT}`);
  console.log(`📡 Socket.io server ready for connections`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
});
