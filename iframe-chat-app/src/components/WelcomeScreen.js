import React, { useState } from 'react';
import { Card, CardBody, Form, Button, Badge } from 'react-bootstrap';

const WelcomeScreen = ({ onStartChat }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [isConnecting, setIsConnecting] = useState(false);

  const handleStartChat = async () => {
    if (!name.trim()) return;
    
    setIsConnecting(true);
    
    // Simulate connection delay
    setTimeout(() => {
      onStartChat({
        name: name.trim(),
        email: email.trim(),
        id: Date.now().toString(),
      });
      setIsConnecting(false);
    }, 1000);
  };

  return (
    <Card className="welcome-screen">
      <CardBody className="text-center p-4">
        <div className="mb-4">
          <i className="bi bi-chat-dots-fill text-primary" style={{ fontSize: '4rem' }}></i>
          
          <h2 className="mt-3 mb-3">
            {process.env.REACT_APP_CHAT_TITLE || 'NexGen Chatbot'}
          </h2>
          
          <p className="text-muted">
            Welcome! Start a conversation with our AI assistant.
          </p>
        </div>

        <div className="mx-auto" style={{ maxWidth: '400px' }}>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Your Name</Form.Label>
              <div className="input-group">
                <span className="input-group-text">
                  <i className="bi bi-person"></i>
                </span>
                <Form.Control
                  type="text"
                  placeholder="Enter your name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Email (Optional)</Form.Label>
              <div className="input-group">
                <span className="input-group-text">
                  <i className="bi bi-envelope"></i>
                </span>
                <Form.Control
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </Form.Group>
            
            <Button
              variant="primary"
              size="lg"
              onClick={handleStartChat}
              disabled={!name.trim() || isConnecting}
              className="w-100 py-2"
            >
              {isConnecting ? 'Connecting...' : 'Start Chat'}
            </Button>
          </Form>
        </div>

        <div className="mt-4">
          <Badge bg="outline-primary" className="px-3 py-2">
            Powered by NexGen AI
          </Badge>
        </div>
      </CardBody>
    </Card>
  );
};

export default WelcomeScreen;
