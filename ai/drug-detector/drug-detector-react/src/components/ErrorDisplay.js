import React from 'react';
import './ErrorDisplay.css';

const ErrorDisplay = ({ error, onRetry }) => {
  const getErrorMessage = (error) => {
    if (typeof error === 'string') {
      return error;
    }
    
    if (error?.message) {
      return error.message;
    }
    
    return '알 수 없는 오류가 발생했습니다.';
  };

  const getErrorType = (error) => {
    const message = getErrorMessage(error).toLowerCase();
    
    if (message.includes('network') || message.includes('fetch')) {
      return 'network';
    }
    
    if (message.includes('timeout')) {
      return 'timeout';
    }
    
    if (message.includes('500')) {
      return 'server';
    }
    
    if (message.includes('400')) {
      return 'client';
    }
    
    return 'general';
  };

  const getErrorIcon = (type) => {
    switch (type) {
      case 'network':
        return '🌐';
      case 'timeout':
        return '⏱️';
      case 'server':
        return '🖥️';
      case 'client':
        return '⚠️';
      default:
        return '❌';
    }
  };

  const getErrorTitle = (type) => {
    switch (type) {
      case 'network':
        return '네트워크 연결 오류';
      case 'timeout':
        return '요청 시간 초과';
      case 'server':
        return '서버 오류';
      case 'client':
        return '요청 오류';
      default:
        return '오류 발생';
    }
  };

  const getSuggestion = (type) => {
    switch (type) {
      case 'network':
        return '인터넷 연결을 확인하고 다시 시도해 주세요.';
      case 'timeout':
        return '서버 응답이 지연되고 있습니다. 잠시 후 다시 시도해 주세요.';
      case 'server':
        return '서버에 일시적인 문제가 발생했습니다. 잠시 후 다시 시도해 주세요.';
      case 'client':
        return '요청한 내용을 확인하고 다시 시도해 주세요.';
      default:
        return '문제가 지속되면 관리자에게 문의해 주세요.';
    }
  };

  const errorType = getErrorType(error);
  const errorMessage = getErrorMessage(error);
  const errorIcon = getErrorIcon(errorType);
  const errorTitle = getErrorTitle(errorType);
  const suggestion = getSuggestion(errorType);

  return (
    <div className="error-container">
      <div className="error-content">
        <div className="error-icon">{errorIcon}</div>
        <h3 className="error-title">{errorTitle}</h3>
        <p className="error-message">{errorMessage}</p>
        <p className="error-suggestion">{suggestion}</p>
        
        {onRetry && (
          <button className="retry-button" onClick={onRetry}>
            🔄 다시 시도
          </button>
        )}
        
        <div className="error-details">
          <details>
            <summary>기술적 세부사항</summary>
            <pre className="error-stack">
              {JSON.stringify(error, null, 2)}
            </pre>
          </details>
        </div>
      </div>
    </div>
  );
};

export default ErrorDisplay;