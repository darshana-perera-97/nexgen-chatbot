import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Container, Row, Col } from 'react-bootstrap';
import 'bootstrap/dist/css/bootstrap.min.css';
import './App.css';

// Components
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import ProtectedRoute from './components/ProtectedRoute';

// Pages
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Chats from './pages/Chats';
import Contacts from './pages/Contacts';
import Integrations from './pages/Integrations';
import Settings from './pages/Settings';
import LiveAgents from './pages/LiveAgents';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/*" element={
          <ProtectedRoute>
            <div className="app-container">
              <Navbar />
              <div className="app-content">
                <Sidebar />
                <main className="main-content">
                  <Container fluid>
                    <Routes>
                      <Route path="/" element={<Dashboard />} />
                      <Route path="/chats" element={<Chats />} />
                      <Route path="/contacts" element={<Contacts />} />
                      <Route path="/integrations" element={<Integrations />} />
                      <Route path="/settings" element={<Settings />} />
                      <Route path="/live-agents" element={<LiveAgents />} />
                    </Routes>
                  </Container>
                </main>
              </div>
            </div>
          </ProtectedRoute>
        } />
      </Routes>
    </Router>
  );
}

export default App;
