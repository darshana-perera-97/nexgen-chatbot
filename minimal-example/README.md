# Minimal Chatbot Example

A minimal working example demonstrating the iframe embed and server socket flow integration.

## Quick Start

1. **Install dependencies:**
   ```bash
   cd minimal-example
   npm install
   ```

2. **Start the server:**
   ```bash
   npm start
   ```
   Server runs on: http://localhost:3001

3. **Test the integration:**
   - Open http://localhost:3001 in your browser
   - Click "Open Demo Chat" to test iframe embed
   - Use the direct socket test to send messages
   - Verify real-time messaging works between both interfaces

## How It Works

### Server Flow
1. **API Endpoint**: `POST /api/chats/:chatbotId/message` persists messages to `./data/chats.json`
2. **Socket.io**: Clients join rooms equal to `chatbotId`
3. **Real-time**: When server receives POST, it emits message to the room
4. **CORS**: Enabled for all origins to allow iframe embedding

### Client Flow
1. **Socket Connection**: Client connects to Socket.io server
2. **Room Join**: Client joins room matching `chatbotId`
3. **Message Sending**: Via socket `send_message` event or API POST
4. **Message Receiving**: Via socket `message` event

## Test Scenarios

### 1. Direct Socket Test
- Use the chat interface on the main page
- Messages are sent via Socket.io `send_message` event
- Messages are received via Socket.io `message` event
- Data is persisted to `./data/chats.json`

### 2. Iframe Embed Test
- Click "Open Demo Chat" button
- Opens iframe pointing to `http://localhost:3001/?chatbotId=demo-chatbot`
- Iframe can send/receive messages via the same Socket.io room
- Demonstrates cross-origin iframe communication

### 3. API Test
```bash
# Send message via API
curl -X POST http://localhost:3001/api/chats/demo-chatbot/message \
  -H "Content-Type: application/json" \
  -d '{
    "text": "Hello from API!",
    "sender": "api",
    "meta": {"source": "curl"}
  }'
```

## File Structure

```
minimal-example/
├── server.js              # Express + Socket.io server
├── package.json           # Dependencies
├── public/
│   └── index.html         # Test page with embed demo
├── data/                  # Auto-created for JSON storage
│   └── chats.json         # Message persistence
└── README.md              # This file
```

## Key Features Demonstrated

- ✅ **Socket.io Integration**: Real-time messaging
- ✅ **Room Management**: Clients join chatbot-specific rooms
- ✅ **Message Persistence**: API endpoint saves to JSON files
- ✅ **CORS Support**: Cross-origin iframe embedding
- ✅ **Dual Communication**: Both socket and API message sending
- ✅ **Real-time Sync**: Messages appear instantly across all clients

## Production Considerations

This is a minimal example for testing. For production:
- Add authentication and authorization
- Implement proper error handling
- Use a real database instead of JSON files
- Add input validation and sanitization
- Implement rate limiting
- Add security headers and HTTPS
