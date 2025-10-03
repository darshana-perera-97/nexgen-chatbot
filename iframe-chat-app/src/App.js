import React, { useState, useEffect } from 'react';
import { Container } from 'react-bootstrap';
import 'bootstrap/dist/css/bootstrap.min.css';
import ChatInterface from './components/ChatInterface';
import WelcomeScreen from './components/WelcomeScreen';
import './App.css';

function App() {
  const [isChatActive, setIsChatActive] = useState(false);
  const [userInfo, setUserInfo] = useState(null);

  const startChat = (userData) => {
    setUserInfo(userData);
    setIsChatActive(true);
  };

  const endChat = () => {
    setIsChatActive(false);
    setUserInfo(null);
  };

  return (
    <div className="iframe-app">
      <Container className="py-3">
        {!isChatActive ? (
          <WelcomeScreen onStartChat={startChat} />
        ) : (
          <ChatInterface userInfo={userInfo} onEndChat={endChat} />
        )}
      </Container>
    </div>
  );
}

export default App;
