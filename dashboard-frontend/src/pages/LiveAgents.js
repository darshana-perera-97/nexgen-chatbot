import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Table, Button, Badge, Spinner, Alert, Modal, Form } from 'react-bootstrap';
import { adminAPI } from '../services/api';

const LiveAgents = () => {
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newAgent, setNewAgent] = useState({
    name: '',
    email: '',
    department: 'support',
    status: 'offline'
  });

  useEffect(() => {
    const fetchAgents = async () => {
      try {
        setLoading(true);
        // For now, we'll simulate agent data
        const mockAgents = [
          {
            id: 1,
            name: 'Sarah Johnson',
            email: 'sarah@nexgen.com',
            department: 'Technical Support',
            status: 'online',
            activeChats: 3,
            totalChats: 45,
            responseTime: '2.3 min',
            lastActive: new Date().toISOString()
          },
          {
            id: 2,
            name: 'Mike Chen',
            email: 'mike@nexgen.com',
            department: 'Sales',
            status: 'busy',
            activeChats: 5,
            totalChats: 32,
            responseTime: '1.8 min',
            lastActive: new Date(Date.now() - 300000).toISOString()
          },
          {
            id: 3,
            name: 'Emily Davis',
            email: 'emily@nexgen.com',
            department: 'Customer Success',
            status: 'offline',
            activeChats: 0,
            totalChats: 28,
            responseTime: 'N/A',
            lastActive: new Date(Date.now() - 3600000).toISOString()
          }
        ];
        setAgents(mockAgents);
      } catch (err) {
        console.error('Error fetching agents:', err);
        setError('Failed to load live agents');
      } finally {
        setLoading(false);
      }
    };

    fetchAgents();
  }, []);

  const handleAddAgent = async () => {
    try {
      console.log('Adding agent:', newAgent);
      setShowAddModal(false);
      setNewAgent({ name: '', email: '', department: 'support', status: 'offline' });
    } catch (err) {
      console.error('Error adding agent:', err);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'online':
        return <Badge bg="success">Online</Badge>;
      case 'busy':
        return <Badge bg="warning">Busy</Badge>;
      case 'offline':
        return <Badge bg="secondary">Offline</Badge>;
      default:
        return <Badge bg="secondary">Unknown</Badge>;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'online':
        return '#28a745';
      case 'busy':
        return '#ffc107';
      case 'offline':
        return '#6c757d';
      default:
        return '#6c757d';
    }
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
            <h2>Live Agents</h2>
            <Button variant="primary" onClick={() => setShowAddModal(true)}>
              <i className="bi bi-person-plus me-2"></i>
              Add Agent
            </Button>
          </div>
        </Col>
      </Row>

      {/* Agent Status Overview */}
      <Row className="mb-4">
        <Col xs={12} md={3}>
          <Card className="text-center">
            <Card.Body>
              <div className="d-flex align-items-center justify-content-center mb-2">
                <div 
                  className="status-indicator me-2"
                  style={{ 
                    width: '12px', 
                    height: '12px', 
                    borderRadius: '50%', 
                    backgroundColor: '#28a745' 
                  }}
                ></div>
                <h5 className="mb-0">Online</h5>
              </div>
              <h3 className="text-success">{agents.filter(a => a.status === 'online').length}</h3>
            </Card.Body>
          </Card>
        </Col>
        <Col xs={12} md={3}>
          <Card className="text-center">
            <Card.Body>
              <div className="d-flex align-items-center justify-content-center mb-2">
                <div 
                  className="status-indicator me-2"
                  style={{ 
                    width: '12px', 
                    height: '12px', 
                    borderRadius: '50%', 
                    backgroundColor: '#ffc107' 
                  }}
                ></div>
                <h5 className="mb-0">Busy</h5>
              </div>
              <h3 className="text-warning">{agents.filter(a => a.status === 'busy').length}</h3>
            </Card.Body>
          </Card>
        </Col>
        <Col xs={12} md={3}>
          <Card className="text-center">
            <Card.Body>
              <div className="d-flex align-items-center justify-content-center mb-2">
                <div 
                  className="status-indicator me-2"
                  style={{ 
                    width: '12px', 
                    height: '12px', 
                    borderRadius: '50%', 
                    backgroundColor: '#6c757d' 
                  }}
                ></div>
                <h5 className="mb-0">Offline</h5>
              </div>
              <h3 className="text-secondary">{agents.filter(a => a.status === 'offline').length}</h3>
            </Card.Body>
          </Card>
        </Col>
        <Col xs={12} md={3}>
          <Card className="text-center">
            <Card.Body>
              <h5 className="mb-2">Total Agents</h5>
              <h3 className="text-primary">{agents.length}</h3>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Row>
        <Col>
          <Card>
            <Card.Body>
              <Table responsive striped hover>
                <thead>
                  <tr>
                    <th>Agent</th>
                    <th>Department</th>
                    <th>Status</th>
                    <th>Active Chats</th>
                    <th>Total Chats</th>
                    <th>Avg Response Time</th>
                    <th>Last Active</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {agents.map((agent) => (
                    <tr key={agent.id}>
                      <td>
                        <div className="d-flex align-items-center">
                          <div 
                            className="agent-avatar me-2"
                            style={{ 
                              width: '32px', 
                              height: '32px', 
                              borderRadius: '50%', 
                              backgroundColor: '#007bff',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              color: 'white',
                              fontSize: '0.9rem',
                              fontWeight: 'bold'
                            }}
                          >
                            {agent.name.split(' ').map(n => n[0]).join('')}
                          </div>
                          <div>
                            <div className="fw-bold">{agent.name}</div>
                            <small className="text-muted">{agent.email}</small>
                          </div>
                        </div>
                      </td>
                      <td>{agent.department}</td>
                      <td>{getStatusBadge(agent.status)}</td>
                      <td>
                        <span className="fw-bold">{agent.activeChats}</span>
                      </td>
                      <td>{agent.totalChats}</td>
                      <td>{agent.responseTime}</td>
                      <td>
                        <small>{new Date(agent.lastActive).toLocaleString()}</small>
                      </td>
                      <td>
                        <Button size="sm" variant="outline-primary" className="me-2">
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
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Add Agent Modal */}
      <Modal show={showAddModal} onHide={() => setShowAddModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Add New Agent</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Name</Form.Label>
              <Form.Control
                type="text"
                value={newAgent.name}
                onChange={(e) => setNewAgent({...newAgent, name: e.target.value})}
                placeholder="Enter agent name"
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Email</Form.Label>
              <Form.Control
                type="email"
                value={newAgent.email}
                onChange={(e) => setNewAgent({...newAgent, email: e.target.value})}
                placeholder="Enter email address"
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Department</Form.Label>
              <Form.Select
                value={newAgent.department}
                onChange={(e) => setNewAgent({...newAgent, department: e.target.value})}
              >
                <option value="support">Technical Support</option>
                <option value="sales">Sales</option>
                <option value="success">Customer Success</option>
                <option value="general">General</option>
              </Form.Select>
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowAddModal(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleAddAgent}>
            Add Agent
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default LiveAgents;
