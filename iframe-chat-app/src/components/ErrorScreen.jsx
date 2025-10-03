import React from 'react';
import './ErrorScreen.css';

const ErrorScreen = ({ error, onRetry }) => {
  return (
    <div className="error-screen">
      <div className="error-content">
        <div className="error-icon">⚠️</div>
        <div className="error-title">Something went wrong</div>
        <div className="error-message">
          {error || 'Unable to load the chat. Please try again.'}
        </div>
        {onRetry && (
          <button className="retry-button" onClick={onRetry}>
            Try Again
          </button>
        )}
      </div>
    </div>
  );
};

export default ErrorScreen;
