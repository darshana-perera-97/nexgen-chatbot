import React, { useState, useEffect, useRef } from 'react';
import './ChatInterface.css';
import iframeSocketService from '../services/socket';
import { chatsAPI } from '../services/api';

const ChatInterface = ({ chatbotId, settings }) => {
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [botTyping, setBotTyping] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // Apply dynamic styles based on settings
  const dynamicStyles = {
    '--primary-color': settings?.senderBubbleColor || '#007bff',
    '--text-color': settings?.messageTextColor || '#333333',
    '--background-color': settings?.backgroundColor || '#ffffff',
    '--border-color': settings?.senderBubbleColor || '#007bff',
  };

  useEffect(() => {
    // Connect to socket
    if (chatbotId) {
      const socket = iframeSocketService.connect(chatbotId);
      setIsConnected(iframeSocketService.getConnectionStatus());

      // Listen for messages
      iframeSocketService.onMessage((message) => {
        setMessages(prev => [...prev, message]);
        setBotTyping(false);
      });

      // Listen for typing indicators
      iframeSocketService.onTyping((data) => {
        if (data.sender === 'bot') {
          setBotTyping(data.isTyping);
        }
      });

      // Listen for bot responses
      iframeSocketService.onBotResponse((response) => {
        setMessages(prev => [...prev, {
          id: Date.now(),
          sender: 'bot',
          text: response.text,
          timestamp: new Date().toISOString(),
        }]);
        setBotTyping(false);
      });

      // Add welcome message
      if (settings?.welcomeMessage) {
        setMessages([{
          id: 'welcome',
          sender: 'bot',
          text: settings.welcomeMessage,
          timestamp: new Date().toISOString(),
        }]);
      }

      return () => {
        iframeSocketService.removeAllListeners();
      };
    }
  }, [chatbotId, settings]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    
    if (!inputMessage.trim() || !isConnected) return;

    const messageText = inputMessage.trim();
    setInputMessage('');

    // Add user message to UI immediately
    const userMessage = {
      id: Date.now(),
      sender: 'visitor',
      text: messageText,
      timestamp: new Date().toISOString(),
    };
    setMessages(prev => [...prev, userMessage]);

    // Send via socket
    iframeSocketService.sendMessage(messageText);

    // Also send via API as backup
    try {
      await chatsAPI.sendMessage(chatbotId, {
        sender: 'visitor',
        text: messageText,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      console.error('Failed to send message via API:', error);
    }
  };

  const handleInputChange = (e) => {
    setInputMessage(e.target.value);
    
    // Send typing indicator
    if (e.target.value.length > 0 && !isTyping) {
      setIsTyping(true);
      iframeSocketService.sendTyping(true);
    } else if (e.target.value.length === 0 && isTyping) {
      setIsTyping(false);
      iframeSocketService.sendTyping(false);
    }
  };

  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  return (
    <div className="chat-interface" style={dynamicStyles}>
      <div className="chat-header">
        <div className="connection-status">
          <div className={`status-indicator ${isConnected ? 'connected' : 'disconnected'}`}></div>
          <span>{isConnected ? 'Connected' : 'Connecting...'}</span>
        </div>
        <div className="chat-title">
          {settings?.appName || 'Chat Support'}
        </div>
      </div>

      <div className="messages-container">
        {messages.map((message) => (
          <div key={message.id} className={`message ${message.sender}`}>
            <div className="message-content">
              <div className="message-text">{message.text}</div>
              <div className="message-time">{formatTime(message.timestamp)}</div>
            </div>
          </div>
        ))}
        
        {botTyping && (
          <div className="message bot typing">
            <div className="message-content">
              <div className="typing-indicator">
                <span></span>
                <span></span>
                <span></span>
              </div>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      <form className="message-input-form" onSubmit={handleSendMessage}>
        <div className="input-container">
          <input
            ref={inputRef}
            type="text"
            value={inputMessage}
            onChange={handleInputChange}
            placeholder="Type your message..."
            disabled={!isConnected}
            className="message-input"
          />
          <button 
            type="submit" 
            disabled={!inputMessage.trim() || !isConnected}
            className="send-button"
          >
            Send
          </button>
        </div>
      </form>
    </div>
  );
};

export default ChatInterface;
