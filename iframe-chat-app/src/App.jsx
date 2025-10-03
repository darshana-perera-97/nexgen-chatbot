import React, { useState, useEffect } from 'react';
import ChatInterface from './components/ChatInterface';
import LoadingScreen from './components/LoadingScreen';
import ErrorScreen from './components/ErrorScreen';
import { settingsAPI, getChatbotIdFromUrl } from './services/api';
import './App.css';

function App() {
  const [chatbotId, setChatbotId] = useState(null);
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    initializeChat();
  }, []);

  const initializeChat = async () => {
    try {
      setLoading(true);
      setError(null);

      // Get chatbot ID from URL
      const id = getChatbotIdFromUrl();
      if (!id) {
        throw new Error('Chatbot ID is required. Please provide chatbotId in the URL parameters.');
      }

      setChatbotId(id);

      // Fetch settings for the chatbot
      try {
        const response = await settingsAPI.getIframeSettings(id);
        setSettings(response.data);
      } catch (settingsError) {
        console.warn('Failed to fetch settings, using defaults:', settingsError);
        // Use default settings if API fails
        setSettings({
          appName: 'Chat Support',
          welcomeMessage: 'Hello! How can I help you today?',
          senderBubbleColor: '#007bff',
          messageTextColor: '#333333',
          backgroundColor: '#ffffff',
          widgetEnabled: true,
        });
      }

      setLoading(false);
    } catch (err) {
      console.error('Failed to initialize chat:', err);
      setError(err.message);
      setLoading(false);
    }
  };

  const handleRetry = () => {
    initializeChat();
  };

  if (loading) {
    return <LoadingScreen message="Initializing chat..." />;
  }

  if (error) {
    return <ErrorScreen error={error} onRetry={handleRetry} />;
  }

  if (!chatbotId) {
    return <ErrorScreen error="Chatbot ID is required" onRetry={handleRetry} />;
  }

  if (!settings?.widgetEnabled) {
    return <ErrorScreen error="Chat widget is currently disabled" />;
  }

  return (
    <div className="App">
      <ChatInterface chatbotId={chatbotId} settings={settings} />
    </div>
  );
}

export default App;
