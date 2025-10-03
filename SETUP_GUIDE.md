# NexGen Chatbot System - Setup Guide

This guide will help you set up the NexGen Chatbot system from scratch with real data (no mock data).

## System Overview

The NexGen Chatbot system consists of:
- **Backend API** (Node.js/Express) - Handles authentication, data management, and real-time chat
- **Dashboard Frontend** (React) - Admin interface for managing users, requests, and chats
- **Iframe Chat App** (React) - Embeddable chat widget for websites
- **Data Storage** (JSON files) - Simple file-based data storage

## Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- Git

## Quick Start

### 1. Clone and Install Dependencies

```bash
# Clone the repository
git clone <your-repo-url>
cd nexgen-chatbot

# Install backend dependencies
cd backend
npm install

# Install dashboard frontend dependencies
cd ../dashboard-frontend
npm install

# Install iframe chat app dependencies
cd ../iframe-chat-app
npm install
```

### 2. Environment Setup

Create a `.env` file in the backend directory:

```bash
cd ../backend
cp ../env.example .env
```

Edit the `.env` file with your configuration:

```env
# Server Configuration
PORT=3001
NODE_ENV=development

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_here

# Admin Configuration
ADMIN_SECRET=your_admin_secret_key_here

# CORS Configuration
CORS_ORIGIN=http://localhost:3000,http://localhost:3002
SOCKET_CORS_ORIGIN=http://localhost:3000,http://localhost:3002
```

### 3. Create Your First Admin User

```bash
cd backend
node scripts/createAdminUser.js
```

Follow the interactive prompts to create your first admin user. This will be the only user initially in the system.

### 4. Start the Services

Open three terminal windows:

**Terminal 1 - Backend:**
```bash
cd backend
npm start
```

**Terminal 2 - Dashboard Frontend:**
```bash
cd dashboard-frontend
npm start
```

**Terminal 3 - Iframe Chat App:**
```bash
cd iframe-chat-app
npm start
```

### 5. Access the System

- **Dashboard**: http://localhost:3000
- **Chat Widget**: http://localhost:3002
- **Backend API**: http://localhost:3001

## System Workflow

### 1. Admin Setup
1. Create your first admin user using the script
2. Log in to the dashboard at http://localhost:3000
3. Use the admin credentials to access the system

### 2. User Registration Flow
1. **Public Request**: Visitors can submit chatbot requests via the public API
2. **Admin Review**: Admins review requests in the dashboard
3. **User Creation**: Approved requests can be converted to user accounts
4. **Chatbot Activation**: Users get their own chatbot widget

### 3. Chat System
1. **Widget Embedding**: Users embed the chat widget on their websites
2. **Real-time Chat**: Visitors can chat with the AI assistant
3. **Admin Monitoring**: Admins can monitor all chat activity

## API Endpoints

### Public Endpoints
- `POST /api/register-request` - Submit chatbot request
- `GET /api/settings/iframe/:chatbotId` - Get chatbot settings for iframe
- `POST /api/chats/:chatbotId/message` - Send chat message

### Admin Endpoints (require admin authentication)
- `GET /api/admin/users` - List all users
- `GET /api/admin/requests` - List all requests
- `PUT /api/admin/requests/:id/status` - Update request status
- `GET /api/admin/stats` - Get system statistics
- `POST /api/admin/create-user` - Create new user

### User Endpoints (require user authentication)
- `POST /api/login` - User login
- `GET /api/settings/:userId` - Get user settings
- `PUT /api/settings/:userId` - Update user settings
- `GET /api/stats/:userId` - Get user statistics

## Data Management

### File Structure
```
data/
├── users.json      # User accounts and authentication
├── requests.json   # Chatbot requests from visitors
├── chats.json      # Chat messages organized by chatbot
└── settings.json   # User-specific chatbot settings
```

### Creating Additional Users

**Method 1: Command Line Script**
```bash
cd backend
node scripts/createUser.js --name "John Doe" --email "john@example.com" --password "SecurePass123" --company "Acme Corp"
```

**Method 2: Admin Dashboard**
1. Log in to the dashboard
2. Use the admin interface to create users
3. Or approve requests to automatically create users

## Embedding the Chat Widget

### Basic Embedding
```html
<iframe 
  src="http://localhost:3002?chatbotId=YOUR_CHATBOT_ID"
  width="400" 
  height="600"
  frameborder="0">
</iframe>
```

### Advanced Embedding
```html
<div id="nexgen-chat-widget"></div>
<script>
  window.NexGenChatConfig = {
    chatbotId: 'YOUR_CHATBOT_ID',
    apiUrl: 'http://localhost:3001',
    theme: {
      primaryColor: '#007bff',
      backgroundColor: '#ffffff'
    }
  };
</script>
<script src="http://localhost:3002/embed.js"></script>
```

## Customization

### Chatbot Settings
Each user can customize their chatbot through the dashboard:
- **Master Prompt**: The AI's personality and instructions
- **Styling**: Colors, fonts, and appearance
- **Widget Settings**: Enable/disable features

### Styling Options
- `bubbleVisitor`: Visitor message bubble color
- `bubbleAgent`: AI message bubble color
- `textColor`: Text color
- `background`: Background color
- `widgetEnabled`: Enable/disable the widget

## Security Features

- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: bcrypt with high salt rounds
- **Rate Limiting**: Protection against abuse
- **CORS Protection**: Configurable cross-origin policies
- **Input Validation**: Comprehensive request validation
- **Admin Secrets**: Protected admin operations

## Troubleshooting

### Common Issues

**1. "No users found" in dashboard**
- Solution: Create an admin user using `node scripts/createAdminUser.js`

**2. CORS errors**
- Solution: Check your `.env` file CORS_ORIGIN settings

**3. Authentication failures**
- Solution: Verify JWT_SECRET and ADMIN_SECRET in `.env`

**4. Port conflicts**
- Solution: Change PORT in `.env` or stop conflicting services

### Logs and Debugging

**Backend logs**: Check terminal output for detailed error messages
**Frontend logs**: Check browser console for client-side errors
**API testing**: Use tools like Postman to test endpoints directly

## Production Deployment

### Environment Variables for Production
```env
NODE_ENV=production
PORT=3001
JWT_SECRET=your_production_jwt_secret
ADMIN_SECRET=your_production_admin_secret
CORS_ORIGIN=https://yourdomain.com,https://chat.yourdomain.com
SOCKET_CORS_ORIGIN=https://yourdomain.com,https://chat.yourdomain.com
```

### Security Checklist
- [ ] Change default secrets
- [ ] Use HTTPS in production
- [ ] Set up proper CORS origins
- [ ] Enable rate limiting
- [ ] Set up monitoring and logging
- [ ] Regular backups of data files

## Support

For issues and questions:
1. Check the troubleshooting section
2. Review the API documentation
3. Check the console logs for errors
4. Verify your environment configuration

## Next Steps

Once your system is running:
1. Create your first admin user
2. Test the chat widget functionality
3. Customize chatbot settings
4. Embed the widget on a test website
5. Monitor the dashboard for activity

The system is now ready for real-world use with no mock data!
