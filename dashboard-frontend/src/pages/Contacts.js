import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Table, Button, Badge, Spinner, Alert, Form, Modal, Tabs, Tab } from 'react-bootstrap';
import { adminAPI } from '../services/api';

const Contacts = () => {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedContact, setSelectedContact] = useState(null);
  const [showContactModal, setShowContactModal] = useState(false);
  const [newContact, setNewContact] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    status: 'active'
  });

  useEffect(() => {
    const fetchContacts = async () => {
      try {
        setLoading(true);
        // Sample contact data with conversation details
        const sampleContacts = [
          {
            id: 'contact-001',
            name: 'John Doe',
            email: 'john@example.com',
            phone: '+1-555-0123',
            company: 'Acme Corp',
            status: 'active',
            lastContact: '2024-01-15T10:30:00Z',
            totalChats: 3,
            tags: ['customer', 'premium'],
            conversationData: {
              totalMessages: 25,
              avgResponseTime: '2.3 min',
              satisfaction: 4.8,
              topics: ['account', 'billing', 'support'],
              lastConversation: {
                date: '2024-01-15T10:30:00Z',
                duration: '15 minutes',
                messages: 10,
                resolved: true
              },
              collectedData: {
                name: 'John Doe',
                email: 'john@example.com',
                company: 'Acme Corp',
                phone: '+1-555-0123',
                industry: 'Technology',
                companySize: '50-100 employees',
                interests: ['Product Demo', 'Pricing', 'Integration'],
                painPoints: ['Login Issues', 'Account Management'],
                budget: '$10,000 - $50,000',
                timeline: 'Q1 2024'
              }
            }
          },
          {
            id: 'contact-002',
            name: 'Sarah Johnson',
            email: 'sarah@techcorp.com',
            phone: '+1-555-0456',
            company: 'TechCorp Solutions',
            status: 'active',
            lastContact: '2024-01-15T14:20:00Z',
            totalChats: 2,
            tags: ['lead', 'enterprise'],
            conversationData: {
              totalMessages: 15,
              avgResponseTime: '1.8 min',
              satisfaction: 4.5,
              topics: ['billing', 'demo'],
              lastConversation: {
                date: '2024-01-15T14:20:00Z',
                duration: '12 minutes',
                messages: 5,
                resolved: true
              },
              collectedData: {
                name: 'Sarah Johnson',
                email: 'sarah@techcorp.com',
                company: 'TechCorp Solutions',
                phone: '+1-555-0456',
                industry: 'Software',
                companySize: '200+ employees',
                interests: ['Enterprise Features', 'Security', 'Compliance'],
                painPoints: ['Billing Questions', 'Invoice Management'],
                budget: '$50,000+',
                timeline: 'Q2 2024'
              }
            }
          },
          {
            id: 'contact-003',
            name: 'Mike Chen',
            email: 'mike@startup.io',
            phone: '+1-555-0789',
            company: 'Startup Inc',
            status: 'lead',
            lastContact: '2024-01-15T16:45:00Z',
            totalChats: 1,
            tags: ['prospect', 'startup'],
            conversationData: {
              totalMessages: 8,
              avgResponseTime: '3.2 min',
              satisfaction: null,
              topics: ['demo', 'sales'],
              lastConversation: {
                date: '2024-01-15T16:45:00Z',
                duration: 'Ongoing',
                messages: 4,
                resolved: false
              },
              collectedData: {
                name: 'Mike Chen',
                email: 'mike@startup.io',
                company: 'Startup Inc',
                phone: '+1-555-0789',
                industry: 'Fintech',
                companySize: '10-50 employees',
                interests: ['Team Demo', 'Pricing Plans', 'Free Trial'],
                painPoints: ['Business Hours', 'Scheduling'],
                budget: '$5,000 - $10,000',
                timeline: 'Q1 2024'
              }
            }
          }
        ];
        
        setContacts(sampleContacts);
      } catch (err) {
        console.error('Error fetching contacts:', err);
        setError('Failed to load contacts');
      } finally {
        setLoading(false);
      }
    };

    fetchContacts();
  }, []);

  const handleAddContact = async () => {
    try {
      // This would typically create a new contact
      console.log('Adding contact:', newContact);
      setShowAddModal(false);
      setNewContact({ name: '', email: '', phone: '', company: '', status: 'active' });
    } catch (err) {
      console.error('Error adding contact:', err);
    }
  };

  const handleViewContact = (contact) => {
    setSelectedContact(contact);
    setShowContactModal(true);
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
      <Row className="mb-4">
        <Col>
          <div className="d-flex justify-content-between align-items-center">
            <h2>Contacts</h2>
            <Button variant="primary" onClick={() => setShowAddModal(true)}>
              <i className="bi bi-plus-circle me-2"></i>
              Add Contact
            </Button>
          </div>
        </Col>
      </Row>

      <Row>
        <Col>
          <Card>
            <Card.Body>
              {contacts.length === 0 ? (
                <div className="text-center py-5">
                  <i className="bi bi-people text-muted" style={{ fontSize: '4rem' }}></i>
                  <h5 className="text-muted mt-3">No contacts found</h5>
                  <p className="text-muted">Add your first contact to get started.</p>
                  <Button variant="primary" onClick={() => setShowAddModal(true)}>
                    <i className="bi bi-plus-circle me-2"></i>
                    Add First Contact
                  </Button>
                </div>
              ) : (
                <Table responsive striped hover>
                  <thead>
                    <tr>
                      <th>Contact</th>
                      <th>Company</th>
                      <th>Status</th>
                      <th>Chats</th>
                      <th>Last Contact</th>
                      <th>Satisfaction</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {contacts.map((contact) => (
                      <tr key={contact.id}>
                        <td>
                          <div>
                            <div className="fw-bold">{contact.name}</div>
                            <small className="text-muted">{contact.email}</small>
                          </div>
                        </td>
                        <td>{contact.company}</td>
                        <td>
                          <Badge bg={contact.status === 'active' ? 'success' : contact.status === 'lead' ? 'warning' : 'secondary'}>
                            {contact.status.charAt(0).toUpperCase() + contact.status.slice(1)}
                          </Badge>
                        </td>
                        <td>
                          <span className="fw-bold">{contact.totalChats}</span>
                          <small className="text-muted d-block">{contact.conversationData.totalMessages} messages</small>
                        </td>
                        <td>
                          <small>{new Date(contact.lastContact).toLocaleDateString()}</small>
                        </td>
                        <td>
                          {contact.conversationData.satisfaction ? (
                            <div className="d-flex align-items-center">
                              <span className="me-1">{contact.conversationData.satisfaction}</span>
                              <i className="bi bi-star-fill text-warning"></i>
                            </div>
                          ) : (
                            <span className="text-muted">N/A</span>
                          )}
                        </td>
                        <td>
                          <Button 
                            size="sm" 
                            variant="outline-primary" 
                            className="me-2"
                            onClick={() => handleViewContact(contact)}
                          >
                            <i className="bi bi-eye"></i>
                          </Button>
                          <Button size="sm" variant="outline-info" className="me-2">
                            <i className="bi bi-chat"></i>
                          </Button>
                          <Button size="sm" variant="outline-warning">
                            <i className="bi bi-pencil"></i>
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Add Contact Modal */}
      <Modal show={showAddModal} onHide={() => setShowAddModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Add New Contact</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Name</Form.Label>
              <Form.Control
                type="text"
                value={newContact.name}
                onChange={(e) => setNewContact({...newContact, name: e.target.value})}
                placeholder="Enter contact name"
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Email</Form.Label>
              <Form.Control
                type="email"
                value={newContact.email}
                onChange={(e) => setNewContact({...newContact, email: e.target.value})}
                placeholder="Enter email address"
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Phone</Form.Label>
              <Form.Control
                type="tel"
                value={newContact.phone}
                onChange={(e) => setNewContact({...newContact, phone: e.target.value})}
                placeholder="Enter phone number"
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Company</Form.Label>
              <Form.Control
                type="text"
                value={newContact.company}
                onChange={(e) => setNewContact({...newContact, company: e.target.value})}
                placeholder="Enter company name"
              />
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowAddModal(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleAddContact}>
            Add Contact
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Contact Details Modal */}
      <Modal show={showContactModal} onHide={() => setShowContactModal(false)} size="xl">
        <Modal.Header closeButton>
          <Modal.Title>
            Contact Details: {selectedContact?.name}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedContact && (
            <Tabs defaultActiveKey="overview" className="mb-3">
              <Tab eventKey="overview" title="Overview">
                <Row>
                  <Col md={6}>
                    <Card>
                      <Card.Header>
                        <h6 className="mb-0">Contact Information</h6>
                      </Card.Header>
                      <Card.Body>
                        <p><strong>Name:</strong> {selectedContact.name}</p>
                        <p><strong>Email:</strong> {selectedContact.email}</p>
                        <p><strong>Phone:</strong> {selectedContact.phone}</p>
                        <p><strong>Company:</strong> {selectedContact.company}</p>
                        <p><strong>Status:</strong> 
                          <Badge bg={selectedContact.status === 'active' ? 'success' : selectedContact.status === 'lead' ? 'warning' : 'secondary'} className="ms-2">
                            {selectedContact.status.charAt(0).toUpperCase() + selectedContact.status.slice(1)}
                          </Badge>
                        </p>
                        <div className="mt-3">
                          <strong>Tags:</strong>
                          <div className="mt-1">
                            {selectedContact.tags.map((tag, index) => (
                              <Badge key={index} bg="outline-secondary" className="me-1">
                                {tag}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      </Card.Body>
                    </Card>
                  </Col>
                  <Col md={6}>
                    <Card>
                      <Card.Header>
                        <h6 className="mb-0">Conversation Statistics</h6>
                      </Card.Header>
                      <Card.Body>
                        <Row>
                          <Col xs={6}>
                            <div className="text-center">
                              <h4 className="text-primary">{selectedContact.totalChats}</h4>
                              <small className="text-muted">Total Chats</small>
                            </div>
                          </Col>
                          <Col xs={6}>
                            <div className="text-center">
                              <h4 className="text-info">{selectedContact.conversationData.totalMessages}</h4>
                              <small className="text-muted">Messages</small>
                            </div>
                          </Col>
                        </Row>
                        <hr />
                        <Row>
                          <Col xs={6}>
                            <div className="text-center">
                              <h4 className="text-success">{selectedContact.conversationData.avgResponseTime}</h4>
                              <small className="text-muted">Avg Response</small>
                            </div>
                          </Col>
                          <Col xs={6}>
                            <div className="text-center">
                              <h4 className="text-warning">
                                {selectedContact.conversationData.satisfaction || 'N/A'}
                                {selectedContact.conversationData.satisfaction && <i className="bi bi-star-fill ms-1"></i>}
                              </h4>
                              <small className="text-muted">Satisfaction</small>
                            </div>
                          </Col>
                        </Row>
                      </Card.Body>
                    </Card>
                  </Col>
                </Row>
              </Tab>
              
              <Tab eventKey="collected-data" title="Collected Data">
                <Card>
                  <Card.Header>
                    <h6 className="mb-0">Data Collected by Chatbot</h6>
                  </Card.Header>
                  <Card.Body>
                    <Row>
                      <Col md={6}>
                        <h6>Basic Information</h6>
                        <ul className="list-unstyled">
                          <li><strong>Industry:</strong> {selectedContact.conversationData.collectedData.industry}</li>
                          <li><strong>Company Size:</strong> {selectedContact.conversationData.collectedData.companySize}</li>
                          <li><strong>Budget Range:</strong> {selectedContact.conversationData.collectedData.budget}</li>
                          <li><strong>Timeline:</strong> {selectedContact.conversationData.collectedData.timeline}</li>
                        </ul>
                      </Col>
                      <Col md={6}>
                        <h6>Interests & Pain Points</h6>
                        <div className="mb-3">
                          <strong>Interests:</strong>
                          <div className="mt-1">
                            {selectedContact.conversationData.collectedData.interests.map((interest, index) => (
                              <Badge key={index} bg="outline-primary" className="me-1 mb-1">
                                {interest}
                              </Badge>
                            ))}
                          </div>
                        </div>
                        <div>
                          <strong>Pain Points:</strong>
                          <div className="mt-1">
                            {selectedContact.conversationData.collectedData.painPoints.map((painPoint, index) => (
                              <Badge key={index} bg="outline-danger" className="me-1 mb-1">
                                {painPoint}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      </Col>
                    </Row>
                  </Card.Body>
                </Card>
              </Tab>
              
              <Tab eventKey="conversations" title="Conversation History">
                <Card>
                  <Card.Header>
                    <h6 className="mb-0">Recent Conversations</h6>
                  </Card.Header>
                  <Card.Body>
                    <div className="conversation-summary">
                      <div className="d-flex justify-content-between align-items-center mb-3">
                        <div>
                          <h6 className="mb-1">Last Conversation</h6>
                          <small className="text-muted">
                            {new Date(selectedContact.conversationData.lastConversation.date).toLocaleString()}
                          </small>
                        </div>
                        <div className="text-end">
                          <Badge bg={selectedContact.conversationData.lastConversation.resolved ? 'success' : 'warning'}>
                            {selectedContact.conversationData.lastConversation.resolved ? 'Resolved' : 'Ongoing'}
                          </Badge>
                        </div>
                      </div>
                      <Row>
                        <Col md={4}>
                          <div className="text-center">
                            <h5 className="text-primary">{selectedContact.conversationData.lastConversation.messages}</h5>
                            <small className="text-muted">Messages</small>
                          </div>
                        </Col>
                        <Col md={4}>
                          <div className="text-center">
                            <h5 className="text-info">{selectedContact.conversationData.lastConversation.duration}</h5>
                            <small className="text-muted">Duration</small>
                          </div>
                        </Col>
                        <Col md={4}>
                          <div className="text-center">
                            <h5 className="text-success">{selectedContact.conversationData.topics.length}</h5>
                            <small className="text-muted">Topics</small>
                          </div>
                        </Col>
                      </Row>
                      <hr />
                      <div>
                        <strong>Topics Discussed:</strong>
                        <div className="mt-1">
                          {selectedContact.conversationData.topics.map((topic, index) => (
                            <Badge key={index} bg="outline-info" className="me-1">
                              {topic}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                  </Card.Body>
                </Card>
              </Tab>
            </Tabs>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowContactModal(false)}>
            Close
          </Button>
          <Button variant="primary">
            <i className="bi bi-envelope me-1"></i>
            Send Email
          </Button>
          <Button variant="success">
            <i className="bi bi-telephone me-1"></i>
            Call
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default Contacts;
