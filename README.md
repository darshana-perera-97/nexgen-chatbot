# NexGen Chatbot Monorepo

A modern chatbot application with backend API, admin dashboard, and embeddable chat interface.

## Project Structure

```
nexgen-chatbot/
├── backend/                      # Node.js + Express + Socket.io backend
├── dashboard-frontend/           # React.js dashboard (admin/user dashboard)
├── iframe-chat-app/              # React.js full-screen chat UI (embeddable via iframe)
├── data/                         # JSON data files (users.json, requests.json, chats.json, settings.json)
├── .env.example                  # Environment variables template
└── README.md                     # This file
```

## Prerequisites

- Node.js >= 18
- npm

## Quick Start

### 1. Environment Setup
```bash
# Create .env file in backend directory
cp env.example backend/.env

# Edit backend/.env and configure these required variables:
# ADMIN_EMAIL=admin@yourdomain.com
# SMTP_HOST=smtp.gmail.com
# SMTP_PORT=587
# SMTP_USER=your_email@gmail.com
# SMTP_PASS=your_app_password
# JWT_SECRET=your_jwt_secret_key_replace_with_strong_random_string
# ADMIN_SECRET=your_admin_secret_replace_with_strong_random_string
```

### 2. Backend (API Server)
```bash
cd backend
npm install
npm run dev
```
Runs on: http://localhost:3001

### 3. Dashboard Frontend (Admin Panel)
```bash
cd dashboard-frontend
npm install
npm run start
```
Runs on: http://localhost:3000

### 4. Iframe Chat App (Embeddable Chat)
```bash
cd iframe-chat-app
npm install
npm run start
```
Runs on: http://localhost:3002

## Development Workflow

1. Start the backend server first: `cd backend && npm run dev`
2. Start the dashboard: `cd dashboard-frontend && npm run dev`
3. Start the chat app: `cd iframe-chat-app && npm run dev`

## Data Storage

All data is stored in JSON files within the `data/` directory:
- `users.json` - User accounts and profiles
- `requests.json` - Chat requests and conversations
- `chats.json` - Chat messages and history
- `settings.json` - Application settings and configuration

## Environment Variables

Copy `.env.example` to `.env` in each project directory and configure as needed.

**⚠️ SECURITY REQUIREMENTS:**
- Generate strong, random strings for `JWT_SECRET` and `ADMIN_SECRET`
- Never commit real SMTP credentials to the repository
- Use environment-specific configurations for production

### Required Security Variables:
```env
JWT_SECRET="your_jwt_secret_key_replace_with_strong_random_string"
ADMIN_SECRET="your_admin_secret_replace_with_strong_random_string"
BCRYPT_SALT_ROUNDS=12
```

## Security Features

### Authentication & Authorization
- **JWT Authentication**: Secure token-based authentication for dashboard access
- **Password Security**: bcrypt hashing with 12 salt rounds for maximum security
- **Admin Protection**: Admin endpoints protected with `ADMIN_SECRET` environment variable
- **Role-based Access**: User-specific data access controls

### Input Validation & Sanitization
- **Email Validation**: Proper email format validation and normalization
- **Password Requirements**: Strong password policies (8-128 chars, mixed case, numbers, symbols)
- **Input Sanitization**: XSS protection through input escaping and validation
- **Length Limits**: Maximum length restrictions on all text inputs

### Rate Limiting & DoS Protection
- **General Rate Limiting**: 100 requests per 15 minutes per IP
- **Sensitive Operations**: 5 attempts per 15 minutes for login/admin operations
- **Concurrent Write Protection**: File locks prevent data corruption during concurrent writes

### Data Security
- **Atomic Writes**: fs-extra with atomic file operations and rollback capability
- **File Locks**: Prevents concurrent write conflicts to JSON files
- **Backup & Recovery**: Automatic backup creation before writes with rollback on failure
- **Secure Headers**: Helmet.js for security headers (CSP, HSTS, etc.)

### Production Security
- **Environment Secrets**: Never commit real credentials to repository
- **CORS Configuration**: Proper cross-origin resource sharing setup
- **Content Security Policy**: XSS protection through CSP headers
- **Database Migration**: Ready for PostgreSQL/Redis migration in production

## Features

- **Backend**: RESTful API with WebSocket support for real-time chat
- **Dashboard**: Admin interface for managing users, chats, and settings
- **Chat App**: Full-screen chat interface designed for iframe embedding
- **Real-time**: Socket.io integration for live messaging
- **Data Persistence**: JSON file-based storage (no external database required)
- **Security**: Comprehensive security measures for production deployment

## Security Best Practices

### Development
1. **Never commit secrets**: Use `.env` files and add them to `.gitignore`
2. **Generate strong secrets**: Use tools like `openssl rand -base64 32` for JWT secrets
3. **Validate all inputs**: Use the provided validation middleware for all endpoints
4. **Test security**: Regularly test authentication and authorization flows

### Production Deployment
1. **Environment Variables**: Set all security variables in production environment
2. **HTTPS Only**: Use SSL/TLS certificates for all production deployments
3. **Database Migration**: Move from JSON files to PostgreSQL/Redis for production
4. **Monitoring**: Implement logging and monitoring for security events
5. **Updates**: Keep all dependencies updated for security patches

### Admin Operations
- Use CLI scripts (`backend/scripts/`) for user creation instead of API endpoints
- Rotate `ADMIN_SECRET` regularly in production
- Monitor admin endpoint access logs
- Use strong, unique passwords for all admin accounts

### API Security
- All sensitive endpoints require JWT authentication
- Admin endpoints require `ADMIN_SECRET` header
- Rate limiting prevents brute force attacks
- Input validation prevents injection attacks

## Testing Guide

### 1. Test Registration Request (Email Notification)
```bash
# Submit a registration request
curl -X POST http://localhost:3001/api/register-request \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "company": "Test Company",
    "phone": "+1-555-0123",
    "message": "I would like to request access to the chatbot system for our customer support."
  }'

# Expected response: {"message": "Request submitted successfully", "requestId": "..."}
# Check your ADMIN_EMAIL for the notification
```

### 2. Create User (Admin Script)
```bash
# Option A: Use admin script (recommended)
cd backend/scripts
node createUser.js --email "test@example.com" --password "TestPass123!" --name "Test User" --role "user"

# Option B: Use API endpoint
curl -X POST http://localhost:3001/api/admin/create-user \
  -H "Content-Type: application/json" \
  -H "x-admin-secret: your_admin_secret_replace_with_strong_random_string" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "TestPass123!",
    "company": "Test Company"
  }'
```

### 3. Test User Login
```bash
# Login and get JWT token
curl -X POST http://localhost:3001/api/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "TestPass123!"
  }'

# Expected response: {"message": "Login successful", "token": "eyJ...", "user": {...}}
# Copy the token for authenticated requests
```

### 4. Test Protected Endpoints
```bash
# Get user stats (replace TOKEN with actual JWT token)
curl -X GET http://localhost:3001/api/stats/550e8400-e29b-41d4-a716-446655440002 \
  -H "Authorization: Bearer YOUR_JWT_TOKEN_HERE"

# Get user settings
curl -X GET http://localhost:3001/api/settings/550e8400-e29b-41d4-a716-446655440002 \
  -H "Authorization: Bearer YOUR_JWT_TOKEN_HERE"

# Update user settings
curl -X PUT http://localhost:3001/api/settings/550e8400-e29b-41d4-a716-446655440002 \
  -H "Authorization: Bearer YOUR_JWT_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{
    "masterPrompt": "You are a helpful customer support assistant.",
    "style": {
      "bubbleVisitor": "#ffffff",
      "bubbleAgent": "#007bff",
      "textColor": "#333333",
      "background": "#f8f9fa",
      "widgetEnabled": true
    }
  }'
```

### 5. Test Iframe Settings
```bash
# Get iframe settings for chatbot (public endpoint)
curl -X GET http://localhost:3001/api/settings/iframe/550e8400-e29b-41d4-a716-446655440102

# Expected response: {"appName": "...", "welcomeMessage": "...", "senderBubbleColor": "...", ...}
```

### 6. Test Chat Messaging
```bash
# Send a message to chatbot
curl -X POST http://localhost:3001/api/chats/550e8400-e29b-41d4-a716-446655440102/message \
  -H "Content-Type: application/json" \
  -d '{
    "text": "Hello, I need help with my account",
    "sender": "visitor",
    "meta": {
      "userAgent": "Mozilla/5.0...",
      "referrer": "https://example.com"
    }
  }'
```

### 7. Test Real-time Chat
1. **Deploy iframe-chat-app** to a web server (or use localhost:3002)
2. **Update embed snippet** with actual chatbot ID:
   ```html
   <script>
     (function(){
       window.openChatbot = function(chatbotId){
         const overlay = document.createElement('div');
         overlay.id = 'chat-overlay';
         overlay.style = 'position:fixed;inset:0;z-index:2147483647;background:rgba(0,0,0,0.6);';
         const iframe = document.createElement('iframe');
         iframe.src = 'http://localhost:3002/?chatbotId=550e8400-e29b-41d4-a716-446655440102';
         iframe.style = 'position:absolute;right:0;bottom:0;width:420px;height:700px;border:0;border-radius:8px;';
         overlay.appendChild(iframe);
         overlay.onclick = function(e){ if(e.target===overlay) overlay.remove(); };
         document.body.appendChild(overlay);
       };
       const btn = document.createElement('button');
       btn.innerText = 'Chat';
       btn.style = 'position:fixed;right:20px;bottom:20px;z-index:2147483647;padding:12px;border-radius:50px;background:#007bff;color:white;border:none;cursor:pointer;';
       btn.onclick = function(){ openChatbot('550e8400-e29b-41d4-a716-446655440102'); };
       document.body.appendChild(btn);
     })();
   </script>
   ```

3. **Test bidirectional messaging**:
   - Open dashboard chat page (http://localhost:3000/chats)
   - Open a website with the embed snippet
   - Send messages from both sides and verify real-time delivery

### 8. Test Socket.io Connection
```bash
# Test WebSocket connection (using wscat if installed)
npm install -g wscat
wscat -c http://localhost:3001

# In wscat console:
# {"event": "join", "data": {"chatbotId": "550e8400-e29b-41d4-a716-446655440102"}}
# {"event": "send_message", "data": {"chatbotId": "550e8400-e29b-41d4-a716-446655440102", "sender": "visitor", "text": "Hello!"}}
```

### 9. Verify Data Persistence
```bash
# Check that data is saved to JSON files
cat data/users.json
cat data/requests.json
cat data/chats.json
cat data/settings.json
```

## Troubleshooting

### Common Issues
1. **Port conflicts**: Ensure ports 3000, 3001, 3002 are available
2. **CORS errors**: Check CORS_ORIGIN in backend/.env
3. **JWT errors**: Verify JWT_SECRET is set and consistent
4. **Email not sending**: Check SMTP credentials in backend/.env
5. **Socket connection failed**: Verify SOCKET_CORS_ORIGIN settings

### Debug Mode
```bash
# Enable debug logging
NODE_ENV=development npm run dev

# Check logs for detailed error information
```
