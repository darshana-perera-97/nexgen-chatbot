import React, { useState } from 'react';
import { Nav, Button } from 'react-bootstrap';
import { useNavigate, useLocation } from 'react-router-dom';

const menuItems = [
  { text: 'Dashboard', icon: 'bi-speedometer2', path: '/' },
  { text: 'Chats', icon: 'bi-chat-dots', path: '/chats' },
  { text: 'Contacts', icon: 'bi-people', path: '/contacts' },
  { text: 'Integrations', icon: 'bi-puzzle', path: '/integrations' },
  { text: 'Settings', icon: 'bi-gear', path: '/settings' },
  { text: 'Live Agents', icon: 'bi-person-badge', path: '/live-agents' },
];

const Sidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isCollapsed, setIsCollapsed] = useState(false);

  const toggleSidebar = () => {
    setIsCollapsed(!isCollapsed);
  };

  return (
    <div className={`sidebar ${isCollapsed ? 'collapsed' : ''}`}>
      <div className="sidebar-header">
        <div className="sidebar-brand">
          {!isCollapsed && <span>NexGen Chat</span>}
          {isCollapsed && <span>NC</span>}
        </div>
        <Button
          variant="link"
          className="sidebar-toggle"
          onClick={toggleSidebar}
        >
          <i className={`bi ${isCollapsed ? 'bi-chevron-right' : 'bi-chevron-left'}`}></i>
        </Button>
      </div>
      
      <Nav className="flex-column sidebar-nav">
        {menuItems.map((item) => (
          <Nav.Item key={item.text}>
            <Nav.Link
              className={`sidebar-link ${location.pathname === item.path ? 'active' : ''}`}
              onClick={() => navigate(item.path)}
              title={isCollapsed ? item.text : ''}
            >
              <i className={`bi ${item.icon}`}></i>
              {!isCollapsed && <span className="sidebar-text">{item.text}</span>}
            </Nav.Link>
          </Nav.Item>
        ))}
      </Nav>
    </div>
  );
};

export default Sidebar;
