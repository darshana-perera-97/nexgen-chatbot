import React from 'react';
import { Navbar as BootstrapNavbar, Nav, Container, Dropdown } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { getTokenData } from '../services/api';

const Navbar = () => {
  const navigate = useNavigate();
  const tokenData = getTokenData();
  const user = tokenData ? JSON.parse(localStorage.getItem('user') || '{}') : null;

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <BootstrapNavbar bg="dark" variant="dark" fixed="top" className="admin-navbar">
      <Container fluid>
        <BootstrapNavbar.Brand>
          {process.env.REACT_APP_DASHBOARD_TITLE || 'NexGen Chatbot Admin'}
        </BootstrapNavbar.Brand>
        <Nav className="ms-auto">
          <Nav.Link href="#notifications">
            <i className="bi bi-bell"></i>
          </Nav.Link>
          {user && (
            <Dropdown align="end">
              <Dropdown.Toggle as={Nav.Link} id="user-dropdown">
                <i className="bi bi-person-circle me-1"></i>
                {user.name}
              </Dropdown.Toggle>
              <Dropdown.Menu>
                <Dropdown.ItemText>
                  <small className="text-muted">{user.email}</small>
                </Dropdown.ItemText>
                <Dropdown.Divider />
                <Dropdown.Item onClick={handleLogout}>
                  <i className="bi bi-box-arrow-right me-2"></i>
                  Logout
                </Dropdown.Item>
              </Dropdown.Menu>
            </Dropdown>
          )}
        </Nav>
      </Container>
    </BootstrapNavbar>
  );
};

export default Navbar;
