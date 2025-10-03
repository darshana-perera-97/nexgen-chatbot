import React, { useState, useEffect, useRef } from 'react';
import { Card, CardBody, CardHeader, Form, Button, Badge } from 'react-bootstrap';

const ChatInterface = ({ userInfo, onEndChat }) => {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    // Add welcome message
    setMessages([
      {
        id: 1,
        text: `Hello ${userInfo.name}! How can I help you today?`,
        sender: 'bot',
        timestamp: new Date(),
      },
    ]);
  }, [userInfo]);

  const handleSendMessage = () => {
    if (!newMessage.trim()) return;

    const userMessage = {
      id: Date.now(),
      text: newMessage.trim(),
      sender: 'user',
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setNewMessage('');
    setIsTyping(true);

    // Simulate bot response
    setTimeout(() => {
      const botMessage = {
        id: Date.now() + 1,
        text: "Thank you for your message! I'm here to help. This is a placeholder response - implement with actual AI integration.",
        sender: 'bot',
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, botMessage]);
      setIsTyping(false);
    }, 1500);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const formatTime = (date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <Card className="chat-interface">
      {/* Header */}
      <CardHeader className="bg-primary text-white d-flex justify-content-between align-items-center">
        <div className="d-flex align-items-center">
          <i className="bi bi-person-circle me-2 fs-4"></i>
          <div>
            <h6 className="mb-0">{userInfo.name}</h6>
            <small>Online</small>
          </div>
        </div>
        <Button variant="link" className="text-white p-0" onClick={onEndChat}>
          <i className="bi bi-x-lg"></i>
        </Button>
      </CardHeader>

      {/* Messages */}
      <CardBody className="messages-container p-2">
        <div className="messages-list">
          {messages.map((message) => (
            <div key={message.id} className={`message ${message.sender === 'user' ? 'user-message' : 'bot-message'}`}>
              <div className="message-header">
                <i className={`bi ${message.sender === 'user' ? 'bi-person' : 'bi-robot'} me-1`}></i>
                <small className="text-muted">
                  {message.sender === 'user' ? userInfo.name : 'AI Assistant'}
                </small>
              </div>
              <div className="message-bubble">
                <p className="mb-1">{message.text}</p>
                <small className="message-time">{formatTime(message.timestamp)}</small>
              </div>
            </div>
          ))}
          {isTyping && (
            <div className="message bot-message">
              <div className="message-header">
                <i className="bi bi-robot me-1"></i>
                <small className="text-muted">AI Assistant</small>
              </div>
              <div className="message-bubble">
                <Badge bg="secondary">AI is typing...</Badge>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </CardBody>

      {/* Message Input */}
      <div className="message-input p-3 border-top">
        <Form className="d-flex">
          <Form.Control
            as="textarea"
            rows={1}
            placeholder="Type your message..."
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            className="me-2"
          />
          <Button
            variant="primary"
            onClick={handleSendMessage}
            disabled={!newMessage.trim()}
          >
            <i className="bi bi-send"></i>
          </Button>
        </Form>
      </div>
    </Card>
  );
};

export default ChatInterface;
