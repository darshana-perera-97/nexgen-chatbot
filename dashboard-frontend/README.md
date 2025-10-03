# NexGen Chatbot Dashboard

React-based admin dashboard for managing the NexGen Chatbot application.

## Features

- User management interface
- Chat monitoring and analytics
- Request tracking and management
- Real-time updates via Socket.io
- Responsive Material-UI design
- Data visualization with charts

## Prerequisites

- Node.js >= 18
- npm
- Backend server running on port 3001

## Installation

```bash
npm install
```

## Development

```bash
npm run dev
# or
npm start
```

The dashboard will start on `http://localhost:3000`

## Production Build

```bash
npm run build
```

## Testing

```bash
npm test
```

## Environment Variables

Create a `.env` file in the dashboard-frontend directory:

```env
REACT_APP_API_URL=http://localhost:3001
REACT_APP_SOCKET_URL=http://localhost:3001
REACT_APP_DASHBOARD_TITLE=NexGen Chatbot Admin
```

## Project Structure

```
src/
├── components/          # Reusable UI components
├── pages/              # Page components
├── services/           # API and Socket.io services
├── hooks/              # Custom React hooks
├── utils/              # Utility functions
├── styles/             # Global styles
└── App.js              # Main app component
```

## Key Features

- **Dashboard Overview**: Statistics and metrics
- **User Management**: View, create, edit users
- **Chat Monitoring**: Real-time chat activity
- **Request Management**: Handle chat requests
- **Analytics**: Charts and data visualization
- **Settings**: Application configuration

## API Integration

The dashboard connects to the backend API at `http://localhost:3001` and uses Socket.io for real-time updates.
