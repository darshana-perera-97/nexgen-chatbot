import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, CardBody, ListGroup, ListGroupItem, Badge, Button, Spinner, Alert } from 'react-bootstrap';
import { adminAPI } from '../services/api';

const Requests = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchRequests = async () => {
      try {
        setLoading(true);
        const response = await adminAPI.getRequests();
        setRequests(response.data);
      } catch (err) {
        console.error('Error fetching requests:', err);
        setError('Failed to load requests');
      } finally {
        setLoading(false);
      }
    };

    fetchRequests();
  }, []);

  const handleStatusUpdate = async (requestId, status) => {
    try {
      await adminAPI.updateRequestStatus(requestId, status);
      setRequests(requests.map(req => 
        req.requestId === requestId ? { ...req, status } : req
      ));
    } catch (err) {
      console.error('Error updating request status:', err);
      alert('Failed to update request status');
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
      <h2 className="mb-4">Chat Requests</h2>

      <Card>
        <CardBody>
          {requests.length === 0 ? (
            <div className="text-center py-5">
              <i className="bi bi-clipboard-check text-muted" style={{ fontSize: '4rem' }}></i>
              <h5 className="text-muted mt-3">No requests found</h5>
              <p className="text-muted">New chatbot requests will appear here when submitted.</p>
            </div>
          ) : (
            <ListGroup>
              {requests.map((request) => (
                <ListGroupItem key={request.requestId} className="d-flex justify-content-between align-items-center">
                  <div>
                    <h6 className="mb-1">{request.name}</h6>
                    <p className="mb-1 text-muted">{request.message}</p>
                    <small className="text-muted">
                      {request.company} • {new Date(request.createdAt).toLocaleString()}
                    </small>
                  </div>
                  <div className="d-flex align-items-center gap-2">
                    <Badge bg={
                      request.status === 'pending' ? 'warning' :
                      request.status === 'approved' ? 'success' : 'danger'
                    }>
                      {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
                    </Badge>
                    {request.status === 'pending' && (
                      <>
                        <Button 
                          size="sm" 
                          variant="success"
                          onClick={() => handleStatusUpdate(request.requestId, 'approved')}
                        >
                          <i className="bi bi-check-circle me-1"></i>
                          Approve
                        </Button>
                        <Button 
                          size="sm" 
                          variant="danger"
                          onClick={() => handleStatusUpdate(request.requestId, 'rejected')}
                        >
                          <i className="bi bi-x-circle me-1"></i>
                          Reject
                        </Button>
                      </>
                    )}
                  </div>
                </ListGroupItem>
              ))}
            </ListGroup>
          )}
        </CardBody>
      </Card>
    </Container>
  );
};

export default Requests;
