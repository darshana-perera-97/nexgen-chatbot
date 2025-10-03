import React from 'react';
import { Container, Row, Col, Card, CardBody, Form, FormCheck, FormGroup, FormLabel, FormControl, Button } from 'react-bootstrap';

const Settings = () => {
  return (
    <Container fluid>
      <h2 className="mb-4">Settings</h2>

      <Card>
        <CardBody>
          <h5 className="mb-3">General Settings</h5>
          
          <FormGroup className="mb-4">
            <FormCheck
              type="switch"
              id="notifications"
              label="Enable real-time notifications"
              defaultChecked
            />
            <FormCheck
              type="switch"
              id="auto-approve"
              label="Auto-approve chat requests"
            />
            <FormCheck
              type="switch"
              id="logging"
              label="Enable chat logging"
              defaultChecked
            />
          </FormGroup>

          <hr className="my-4" />

          <h5 className="mb-3">Chat Configuration</h5>
          
          <Row>
            <Col md={6}>
              <FormGroup className="mb-3">
                <FormLabel>Default Welcome Message</FormLabel>
                <FormControl
                  as="textarea"
                  rows={3}
                  defaultValue="Hello! How can I help you today?"
                />
              </FormGroup>
              <FormGroup className="mb-3">
                <FormLabel>Max Chat Duration (minutes)</FormLabel>
                <FormControl
                  type="number"
                  defaultValue="60"
                />
              </FormGroup>
              <FormGroup className="mb-3">
                <FormLabel>Auto-response Delay (seconds)</FormLabel>
                <FormControl
                  type="number"
                  defaultValue="5"
                />
              </FormGroup>
            </Col>
          </Row>

          <Button variant="primary">
            Save Settings
          </Button>
        </CardBody>
      </Card>
    </Container>
  );
};

export default Settings;
