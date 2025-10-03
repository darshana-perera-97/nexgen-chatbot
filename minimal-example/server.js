const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

const PORT = 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Simple file store helper
const dataStore = {
  readData: (filename) => {
    const filePath = path.join(__dirname, 'data', filename);
    if (!fs.existsSync(filePath)) {
      return filename === 'chats.json' ? {} : [];
    }
    const data = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(data);
  },

  writeData: (filename, data) => {
    const dataDir = path.join(__dirname, 'data');
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    const filePath = path.join(dataDir, filename);
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
  }
};

// API endpoint to persist messages
app.post('/api/chats/:chatbotId/message', (req, res) => {
  try {
    const { chatbotId } = req.params;
    const { text, sender = 'visitor', meta = {} } = req.body;

    // Create message object
    const message = {
      id: Date.now().toString(),
      chatbotId,
      sender,
      text,
      meta,
      timestamp: new Date().toISOString()
    };

    // Persist to chats.json
    const chats = dataStore.readData('chats.json');
    
    if (!chats[chatbotId]) {
      chats[chatbotId] = [];
    }
    
    chats[chatbotId].push(message);
    dataStore.writeData('chats.json', chats);

    // Emit to Socket.io room
    io.to(chatbotId).emit('message', message);

    res.status(201).json(message);
  } catch (error) {
    console.error('Error handling message:', error);
    res.status(500).json({ error: 'Failed to send message' });
  }
});

// Serve static files (for iframe chat app)
app.use(express.static('public'));

// Socket.io connection handling
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);

  // Join chatbot room
  socket.on('join', ({ chatbotId }) => {
    socket.join(chatbotId);
    console.log(`Client ${socket.id} joined chatbot room: ${chatbotId}`);
  });

  // Handle message sending via socket
  socket.on('send_message', async (msg) => {
    try {
      const { chatbotId, sender, text, meta } = msg;
      
      if (!chatbotId || !sender || !text) {
        socket.emit('error', { message: 'Missing required fields' });
        return;
      }

      // Create message object
      const message = {
        id: Date.now().toString(),
        chatbotId,
        sender,
        text,
        meta: meta || {},
        timestamp: new Date().toISOString()
      };

      // Persist to chats.json
      const chats = dataStore.readData('chats.json');
      
      if (!chats[chatbotId]) {
        chats[chatbotId] = [];
      }
      
      chats[chatbotId].push(message);
      dataStore.writeData('chats.json', chats);

      // Emit to room
      io.to(chatbotId).emit('message', message);
      
      console.log(`Message sent in chatbot ${chatbotId}:`, message.text.substring(0, 50) + '...');
      
    } catch (error) {
      console.error('Error handling send_message:', error);
      socket.emit('error', { message: 'Failed to send message' });
    }
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

server.listen(PORT, () => {
  console.log(`🚀 Minimal server running on port ${PORT}`);
  console.log(`📡 Socket.io server ready for connections`);
  console.log(`🌍 CORS enabled for all origins`);
});
