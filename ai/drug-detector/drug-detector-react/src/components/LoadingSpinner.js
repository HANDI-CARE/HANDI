import React from 'react';
import './LoadingSpinner.css';

const LoadingSpinner = ({ message = "분석 중입니다..." }) => {
  return (
    <div className="loading-container">
      <div className="loading-spinner">
        <div className="spinner-ring"></div>
        <div className="spinner-ring"></div>
        <div className="spinner-ring"></div>
      </div>
      <div className="loading-content">
        <h3 className="loading-title">🔬 AI 약물 분석</h3>
        <p className="loading-message">{message}</p>
        <div className="loading-steps">
          <div className="step">📷 이미지 처리</div>
          <div className="step">🔍 텍스트 추출</div>
          <div className="step">💊 약물 탐지</div>
          <div className="step">🤖 AI 분석</div>
        </div>
      </div>
    </div>
  );
};

export default LoadingSpinner;