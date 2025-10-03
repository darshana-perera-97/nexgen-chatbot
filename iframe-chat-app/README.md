# NexGen Chatbot - Iframe Chat App

This is the React.js iframe chat application that can be embedded on customer websites. It provides a full-screen chat interface that reads chatbot settings and connects to the appropriate chat room.

## Quick Start

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start development server:**
   ```bash
   npm run dev
   ```
   The app will be available at: http://localhost:3002

3. **Test with chatbot ID:**
   ```
   http://localhost:3002/?chatbotId=test123
   ```

4. **Build for production:**
   ```bash
   npm run build
   ```

## Features

- **Dynamic Theming**: Reads chatbot settings and applies custom colors, fonts, and branding
- **Real-time Messaging**: Socket.io integration for instant message delivery
- **Responsive Design**: Optimized for both mobile and desktop iframe embedding
- **CORS-Friendly**: Configured for cross-domain embedding on any website
- **Error Handling**: Graceful fallbacks for connection issues and missing settings
- **Loading States**: Professional loading and error screens
- **Accessibility**: Keyboard navigation and screen reader support

## Architecture

### Components
- `App.jsx` - Main application component with initialization logic
- `ChatInterface.jsx` - Core chat UI with message list and input
- `LoadingScreen.jsx` - Loading state component
- `ErrorScreen.jsx` - Error state component with retry functionality

### Services
- `api.js` - Axios instance with CORS configuration and utility functions
- `socket.js` - Socket.io client with chatbot room management

### Styling
- CSS Variables for dynamic theming based on chatbot settings
- Responsive design with mobile-first approach
- Custom scrollbars and smooth animations

## API Integration

The app expects these backend endpoints:

### Settings API
```
GET /api/settings/iframe/:chatbotId
```
Returns chatbot-specific settings including:
- `appName` - Chat widget title
- `welcomeMessage` - Initial bot message
- `senderBubbleColor` - User message bubble color
- `messageTextColor` - Text color
- `backgroundColor` - Background color
- `widgetEnabled` - Whether widget is active

### Chat API
```
POST /api/chats/:chatbotId/message
```
Sends messages to the backend for storage and processing.

## Socket.io Events

### Client → Server
- `join-chat` - Join chatbot room
- `send_message` - Send user message
- `typing` - Send typing indicator

### Server → Client
- `message` - Receive new message
- `typing` - Receive typing indicator
- `bot_response` - Receive bot response
- `chat_status` - Chat status updates

## Embedding on Websites

### Basic Embed Code
```html
<script>
  (function(){
    window.openChatbot = function(chatbotId){
      const overlay = document.createElement('div');
      overlay.id = 'chat-overlay';
      overlay.style = 'position:fixed;inset:0;z-index:2147483647;background:rgba(0,0,0,0.6);';
      
      const iframe = document.createElement('iframe');
      iframe.src = 'https://chat.YOUR_DOMAIN/?chatbotId=' + encodeURIComponent(chatbotId);
      iframe.style = 'position:absolute;right:0;bottom:0;width:420px;height:700px;border:0;border-radius:8px;';
      
      overlay.appendChild(iframe);
      overlay.onclick = function(e){ if(e.target===overlay) overlay.remove(); };
      document.body.appendChild(overlay);
    };
    
    const btn = document.createElement('button');
    btn.innerText = 'Chat';
    btn.style = 'position:fixed;right:20px;bottom:20px;z-index:2147483647;padding:12px;border-radius:50px;background:#007bff;color:white;border:none;cursor:pointer;';
    btn.onclick = function(){ openChatbot('REPLACE_CHATBOT_ID'); };
    document.body.appendChild(btn);
  })();
</script>
```

### Mobile-Optimized Version
```html
<script>
  (function(){
    const isMobile = window.innerWidth <= 768;
    
    window.openChatbot = function(chatbotId){
      const overlay = document.createElement('div');
      overlay.id = 'chat-overlay';
      overlay.style = 'position:fixed;inset:0;z-index:2147483647;background:rgba(0,0,0,0.6);';
      
      const iframe = document.createElement('iframe');
      iframe.src = 'https://chat.YOUR_DOMAIN/?chatbotId=' + encodeURIComponent(chatbotId);
      
      if (isMobile) {
        iframe.style = 'position:absolute;top:0;left:0;width:100%;height:100%;border:0;';
      } else {
        iframe.style = 'position:absolute;right:0;bottom:0;width:420px;height:700px;border:0;border-radius:8px;';
      }
      
      overlay.appendChild(iframe);
      overlay.onclick = function(e){ if(e.target===overlay) overlay.remove(); };
      document.body.appendChild(overlay);
    };
    
    const btn = document.createElement('button');
    btn.innerText = '💬';
    btn.style = 'position:fixed;right:15px;bottom:15px;z-index:2147483647;width:50px;height:50px;border-radius:50%;background:#007bff;color:white;border:none;cursor:pointer;font-size:20px;';
    btn.onclick = function(){ openChatbot('REPLACE_CHATBOT_ID'); };
    document.body.appendChild(btn);
  })();
</script>
```

## Hosting Instructions

1. **Build the application:**
   ```bash
   npm run build
   ```

2. **Upload build files:**
   - Upload the contents of the `build` folder to your web server
   - Ensure the server supports SPA routing (serve `index.html` for all routes)

3. **Configure CORS:**
   - Ensure your backend server allows cross-origin requests
   - Configure appropriate CORS headers for iframe embedding

4. **Test the deployment:**
   ```
   https://yourdomain.com/?chatbotId=test123
   ```

5. **Update embed codes:**
   - Replace `YOUR_DOMAIN` with your actual domain
   - Replace `REPLACE_CHATBOT_ID` with actual chatbot IDs

## Environment Variables

Create a `.env` file in the root directory:

```env
REACT_APP_API_URL=http://localhost:3001/api
REACT_APP_SOCKET_URL=http://localhost:3001
```

For production, update these to your actual API and Socket.io URLs.

## Development Scripts

- `npm start` - Start development server
- `npm run dev` - Start development server (alias)
- `npm run build` - Build for production
- `npm test` - Run tests
- `npm run eject` - Eject from Create React App (not recommended)

## Technologies Used

- **React 18** - Modern React with hooks and functional components
- **Socket.io Client** - Real-time communication
- **Axios** - HTTP client with CORS support
- **CSS3** - Modern styling with CSS variables and flexbox
- **ES6+** - Modern JavaScript features

## Browser Support

- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+
- Mobile browsers (iOS Safari, Chrome Mobile)

## Security Considerations

- The app is designed for public embedding and doesn't store sensitive data
- All API calls include proper error handling
- Socket connections are authenticated via chatbot ID
- CORS is properly configured for cross-domain embedding