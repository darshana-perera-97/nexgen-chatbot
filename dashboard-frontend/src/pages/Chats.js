import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, CardBody, ListGroup, ListGroupItem, Badge, Button, Spinner, Alert, Modal, Form } from 'react-bootstrap';
import { adminAPI } from '../services/api';

const Chats = () => {
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [showConversationModal, setShowConversationModal] = useState(false);

  useEffect(() => {
    const fetchConversations = async () => {
      try {
        setLoading(true);
        // Sample conversation data (in real app, this would come from API)
        const sampleConversations = [
          {
            id: 'conv-001',
            visitorName: 'John Doe',
            visitorEmail: 'john@example.com',
            company: 'Acme Corp',
            startTime: '2024-01-15T10:30:00Z',
            endTime: '2024-01-15T10:45:00Z',
            duration: '15 minutes',
            status: 'completed',
            messages: [
              {
                id: 'msg-001',
                sender: 'visitor',
                text: 'Hello, I need help with my account',
                timestamp: '2024-01-15T10:30:00Z'
              },
              {
                id: 'msg-002',
                sender: 'bot',
                text: 'Hello! I\'d be happy to help you with your account. What specific issue are you experiencing?',
                timestamp: '2024-01-15T10:30:15Z'
              },
              {
                id: 'msg-003',
                sender: 'visitor',
                text: 'I can\'t seem to log in to my dashboard',
                timestamp: '2024-01-15T10:31:00Z'
              },
              {
                id: 'msg-004',
                sender: 'bot',
                text: 'Let me help you troubleshoot this. Are you getting any specific error messages when you try to log in?',
                timestamp: '2024-01-15T10:31:20Z'
              },
              {
                id: 'msg-005',
                sender: 'visitor',
                text: 'It says "Invalid credentials" but I\'m sure my password is correct',
                timestamp: '2024-01-15T10:32:00Z'
              },
              {
                id: 'msg-006',
                sender: 'bot',
                text: 'That error usually means either the email or password is incorrect. Let me help you reset your password. I\'ll send a reset link to your email address.',
                timestamp: '2024-01-15T10:32:30Z'
              },
              {
                id: 'msg-007',
                sender: 'visitor',
                text: 'Thank you! I received the email and was able to reset my password.',
                timestamp: '2024-01-15T10:35:00Z'
              },
              {
                id: 'msg-008',
                sender: 'bot',
                text: 'Great! I\'m glad that worked. You should now be able to log in with your new password. Is there anything else I can help you with?',
                timestamp: '2024-01-15T10:35:20Z'
              },
              {
                id: 'msg-009',
                sender: 'visitor',
                text: 'No, that\'s all for now. Thank you for your help!',
                timestamp: '2024-01-15T10:36:00Z'
              },
              {
                id: 'msg-010',
                sender: 'bot',
                text: 'You\'re welcome! Have a great day!',
                timestamp: '2024-01-15T10:36:15Z'
              }
            ],
            satisfaction: 5,
            tags: ['account', 'login', 'password-reset']
          },
          {
            id: 'conv-002',
            visitorName: 'Sarah Johnson',
            visitorEmail: 'sarah@techcorp.com',
            company: 'TechCorp Solutions',
            startTime: '2024-01-15T14:20:00Z',
            endTime: '2024-01-15T14:35:00Z',
            duration: '15 minutes',
            status: 'completed',
            messages: [
              {
                id: 'msg-011',
                sender: 'visitor',
                text: 'Hi, I have a question about billing',
                timestamp: '2024-01-15T14:20:00Z'
              },
              {
                id: 'msg-012',
                sender: 'bot',
                text: 'Hello! I can help you with billing questions. What would you like to know?',
                timestamp: '2024-01-15T14:20:15Z'
              },
              {
                id: 'msg-013',
                sender: 'visitor',
                text: 'When will my next invoice be generated?',
                timestamp: '2024-01-15T14:21:00Z'
              },
              {
                id: 'msg-014',
                sender: 'bot',
                text: 'Your next invoice will be generated on February 1st, 2024. You can view your billing history and upcoming charges in your account dashboard.',
                timestamp: '2024-01-15T14:21:20Z'
              },
              {
                id: 'msg-015',
                sender: 'visitor',
                text: 'Perfect, thank you!',
                timestamp: '2024-01-15T14:22:00Z'
              }
            ],
            satisfaction: 4,
            tags: ['billing', 'invoice']
          },
          {
            id: 'conv-003',
            visitorName: 'Mike Chen',
            visitorEmail: 'mike@startup.io',
            company: 'Startup Inc',
            startTime: '2024-01-15T16:45:00Z',
            endTime: null,
            duration: 'Ongoing',
            status: 'active',
            messages: [
              {
                id: 'msg-016',
                sender: 'visitor',
                text: 'What are your business hours?',
                timestamp: '2024-01-15T16:45:00Z'
              },
              {
                id: 'msg-017',
                sender: 'bot',
                text: 'Our business hours are Monday through Friday, 9 AM to 6 PM EST. We\'re also available 24/7 through this chat for urgent matters!',
                timestamp: '2024-01-15T16:45:15Z'
              },
              {
                id: 'msg-018',
                sender: 'visitor',
                text: 'Great! I need to schedule a demo for our team',
                timestamp: '2024-01-15T16:46:00Z'
              },
              {
                id: 'msg-019',
                sender: 'bot',
                text: 'I\'d be happy to help you schedule a demo! Let me connect you with our sales team. They\'ll be able to find the best time for your team.',
                timestamp: '2024-01-15T16:46:20Z'
              }
            ],
            satisfaction: null,
            tags: ['demo', 'sales']
          }
        ];
        
        setConversations(sampleConversations);
      } catch (err) {
        console.error('Error fetching conversations:', err);
        setError('Failed to load conversations');
      } finally {
        setLoading(false);
      }
    };

    fetchConversations();
  }, []);

  const handleViewConversation = (conversation) => {
    setSelectedConversation(conversation);
    setShowConversationModal(true);
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'active':
        return <Badge bg="success">Active</Badge>;
      case 'completed':
        return <Badge bg="primary">Completed</Badge>;
      case 'abandoned':
        return <Badge bg="secondary">Abandoned</Badge>;
      default:
        return <Badge bg="secondary">Unknown</Badge>;
    }
  };

  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleString();
  };

  if (loading) {
    return (
      <Container fluid className="d-flex justify-content-center align-items-center" style={{ minHeight: '400px' }}>
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Loading...</span>
        </Spinner>
      </Container>
    );
  }

  if (error) {
    return (
      <Container fluid>
        <Alert variant="danger">
          <Alert.Heading>Error</Alert.Heading>
          {error}
        </Alert>
      </Container>
    );
  }

  return (
    <Container fluid>
      <h2 className="mb-4">Chat Conversations</h2>

      <Card>
        <CardBody>
          {conversations.length === 0 ? (
            <div className="text-center py-5">
              <i className="bi bi-chat-dots text-muted" style={{ fontSize: '4rem' }}></i>
              <h5 className="text-muted mt-3">No conversations found</h5>
              <p className="text-muted">Conversations will appear here when visitors start chatting.</p>
            </div>
          ) : (
          <ListGroup>
              {conversations.map((conversation) => (
                <ListGroupItem key={conversation.id} className="d-flex justify-content-between align-items-center">
                  <div className="flex-grow-1">
                    <div className="d-flex align-items-center mb-2">
                      <h6 className="mb-0 me-3">{conversation.visitorName}</h6>
                      {getStatusBadge(conversation.status)}
                    </div>
                    <p className="mb-1 text-muted">{conversation.company} • {conversation.visitorEmail}</p>
                    <div className="d-flex align-items-center gap-3">
                      <small className="text-muted">
                        <i className="bi bi-clock me-1"></i>
                        Started: {formatTime(conversation.startTime)}
                      </small>
                      <small className="text-muted">
                        <i className="bi bi-chat-text me-1"></i>
                        {conversation.messages.length} messages
                      </small>
                      <small className="text-muted">
                        <i className="bi bi-stopwatch me-1"></i>
                        {conversation.duration}
                      </small>
                    </div>
                    <div className="mt-2">
                      {conversation.tags.map((tag, index) => (
                        <Badge key={index} bg="outline-secondary" className="me-1">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                </div>
                <div className="d-flex align-items-center gap-2">
                    <Button 
                      size="sm" 
                      variant="outline-primary"
                      onClick={() => handleViewConversation(conversation)}
                    >
                      <i className="bi bi-eye me-1"></i>
                      View Chat
                  </Button>
                    <Button size="sm" variant="outline-info">
                      <i className="bi bi-download"></i>
                  </Button>
                </div>
              </ListGroupItem>
            ))}
          </ListGroup>
          )}
        </CardBody>
      </Card>

      {/* Conversation Modal */}
      <Modal show={showConversationModal} onHide={() => setShowConversationModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>
            Conversation with {selectedConversation?.visitorName}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body style={{ maxHeight: '500px', overflowY: 'auto' }}>
          {selectedConversation && (
            <div>
              <div className="mb-3 p-3 bg-light rounded">
                <div className="row">
                  <div className="col-md-6">
                    <strong>Visitor:</strong> {selectedConversation.visitorName}<br/>
                    <strong>Email:</strong> {selectedConversation.visitorEmail}<br/>
                    <strong>Company:</strong> {selectedConversation.company}
                  </div>
                  <div className="col-md-6">
                    <strong>Started:</strong> {formatTime(selectedConversation.startTime)}<br/>
                    <strong>Duration:</strong> {selectedConversation.duration}<br/>
                    <strong>Status:</strong> {getStatusBadge(selectedConversation.status)}
                  </div>
                </div>
              </div>
              
              <div className="conversation-messages">
                {selectedConversation.messages.map((message) => (
                  <div key={message.id} className={`message mb-3 ${message.sender === 'visitor' ? 'text-end' : 'text-start'}`}>
                    <div className={`d-inline-block p-3 rounded ${message.sender === 'visitor' ? 'bg-primary text-white' : 'bg-light'}`} style={{ maxWidth: '80%' }}>
                      <div className="message-text">{message.text}</div>
                      <small className={`d-block mt-1 ${message.sender === 'visitor' ? 'text-white-50' : 'text-muted'}`}>
                        {formatTime(message.timestamp)}
                      </small>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowConversationModal(false)}>
            Close
          </Button>
          <Button variant="primary">
            <i className="bi bi-download me-1"></i>
            Export Chat
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default Chats;
