# NexGen Chatbot Backend

Node.js backend server with Express and Socket.io for the NexGen Chatbot application.

## Features

- RESTful API endpoints
- Real-time WebSocket communication via Socket.io
- JSON file-based data storage
- CORS enabled for frontend integration
- Environment-based configuration

## Prerequisites

- Node.js >= 18
- npm

## Installation

```bash
npm install
```

## Development

```bash
npm run dev
```

The server will start on `http://localhost:3001` (or PORT from .env)

## Production

```bash
npm start
```

## Testing

```bash
npm test
npm run test:watch
```

## Environment Variables

Create a `.env` file in the backend directory:

```env
NODE_ENV=development
PORT=3001
CORS_ORIGIN=http://localhost:3000,http://localhost:3002
DATA_DIR=../data
SOCKET_CORS_ORIGIN=http://localhost:3000,http://localhost:3002
```

## API Endpoints

- `GET /api/health` - Health check
- `GET /api/users` - Get all users
- `POST /api/users` - Create new user
- `GET /api/chats` - Get all chats
- `POST /api/chats` - Create new chat
- `GET /api/requests` - Get all requests
- `POST /api/requests` - Create new request

## Socket.io Events

- `connection` - Client connects
- `join-chat` - Join a chat room
- `send-message` - Send a message
- `disconnect` - Client disconnects

## Data Storage

Data is stored in JSON files in the `../data/` directory:
- `users.json`
- `chats.json`
- `requests.json`
- `settings.json`
