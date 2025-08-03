import React, { useState } from 'react';
import './App.css';
import ImageUpload from './components/ImageUpload';
import LoadingSpinner from './components/LoadingSpinner';
import ErrorDisplay from './components/ErrorDisplay';
import DrugInfoDisplay from './components/DrugInfoDisplay';
import DrugResultDisplay from './components/DrugResultDisplay';
import {drugDetectionAPI } from './services/api';

function App() {
  // 모달 상태
  const [showUploadModal, setShowUploadModal] = useState(false);
  
  // 기존 drug-detector 기능 상태들
  const [selectedFile, setSelectedFile] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [drugDetectionResult, setDrugDetectionResult] = useState(null);
  const [error, setError] = useState(null);
  
  // 약물 데이터 목록 (예시 데이터)
  const [drugData] = useState([
    {
      id: 1,
      title: "타이레놀정 500mg",
      date: "2024-01-15",
      status: "completed",
      thumbnail: "/api/placeholder/200/250"
    },
    {
      id: 2,
      title: "아스피린정 100mg",
      date: "2024-01-14",
      status: "processing",
      thumbnail: "/api/placeholder/200/250"
    },
    {
      id: 3,
      title: "부루펜정 200mg",
      date: "2024-01-13",
      status: "completed",
      thumbnail: "/api/placeholder/200/250"
    }
  ]);

  // 모달 관리 함수들
  const openUploadModal = () => {
    setShowUploadModal(true);
    // 모달 열 때 상태 초기화
    setSelectedFile(null);
    setAnalysisResult(null);
    setDrugDetectionResult(null);
    setError(null);
  };

  const closeUploadModal = () => {
    setShowUploadModal(false);
    // 상태 초기화
    setSelectedFile(null);
    setAnalysisResult(null);
    setDrugDetectionResult(null);
    setError(null);
  };

  const handleImageSelect = (file) => {
    setSelectedFile(file);
    setAnalysisResult(null);
    setDrugDetectionResult(null);
    setError(null);
  };

  const handleAnalyze = async () => {
    if (!selectedFile) {
      alert('이미지를 선택해주세요.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setAnalysisResult(null);
    setDrugDetectionResult(null);

    try {
      // 먼저 약물 탐지 API 호출
      const detectionResult = await drugDetectionAPI.detectDrugFromImage(selectedFile);
      setDrugDetectionResult(detectionResult);
    } catch (err) {
      setError(err);
      console.error('약물 탐지 중 오류 발생:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRetry = () => {
    setError(null);
    handleAnalyze();
  };

  const handleReset = () => {
    setSelectedFile(null);
    setAnalysisResult(null);
    setDrugDetectionResult(null);
    setError(null);
  };

  return (
    <div className="App">
      <header className="app-header">
        <div className="header-content">
          <div className="header-left">
            <div className="logo">💊</div>
            <div className="header-info">
              <h1>AI 약물 정보 분석 시스템</h1>
              <p>이미지에서 약물을 탐지하고 노인 환자를 위한 맞춤 정보를 제공합니다</p>
            </div>
          </div>
          <div className="header-actions">
            <button onClick={openUploadModal} className="btn btn-primary">
              ➕ 새 약물 분석
            </button>
          </div>
        </div>
      </header>

      <div className="main-content">
        {/* 검색 섹션 */}
        <div className="search-section">
          <div className="search-input-wrapper">
            <span className="search-icon">🔍</span>
            <input
              type="text"
              placeholder="약물 검색..."
              className="search-input"
            />
          </div>
        </div>

        {/* 통계 그리드 */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-content">
              <div>
                <div className="stat-label">총 약물</div>
                <div className="stat-value">{drugData.length}</div>
              </div>
              <div className="stat-icon stat-icon-blue">💊</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-content">
              <div>
                <div className="stat-label">분석 완료</div>
                <div className="stat-value stat-value-green">
                  {drugData.filter(drug => drug.status === 'completed').length}
                </div>
              </div>
              <div className="stat-icon stat-icon-green">✅</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-content">
              <div>
                <div className="stat-label">분석 중</div>
                <div className="stat-value stat-value-orange">
                  {drugData.filter(drug => drug.status === 'processing').length}
                </div>
              </div>
              <div className="stat-icon stat-icon-orange">⏳</div>
            </div>
          </div>
        </div>

        {/* 약물 그리드 */}
        <div className="document-grid">
          {drugData.map((drug) => (
            <div key={drug.id} className="document-card">
              <div className="document-thumbnail">
                <div style={{
                  width: '100%',
                  height: '100%',
                  background: '#f3f4f6',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '3rem'
                }}>
                  💊
                </div>
              </div>
              <div className="document-info">
                <div className="document-badges">
                  <div className={`badge ${drug.status === 'completed' ? 'badge-completed' : 'badge-processing'}`}>
                    {drug.status === 'completed' ? '✅ 완료' : '⏳ 분석중'}
                  </div>
                </div>
                <div className="document-title">{drug.title}</div>
                <div className="document-date">
                  📅 {drug.date}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 약물 분석 모달 */}
      {showUploadModal && (
        <div className="upload-modal-overlay">
          <div className="upload-modal-content">
            <div className="upload-modal-header">
              <h3>새 약물 분석</h3>
              <button onClick={closeUploadModal} className="close-button">✕</button>
            </div>
            <div className="upload-modal-body">
              <div className="modal-drug-analyzer">
                <div className="upload-section">
                  <ImageUpload 
                    onImageSelect={handleImageSelect} 
                    disabled={isLoading}
                  />
                  
                  {selectedFile && !isLoading && (
                    <div className="action-buttons">
                      <button 
                        className="analyze-button"
                        onClick={handleAnalyze}
                        disabled={isLoading}
                      >
                        🔍 약물 탐지하기
                      </button>
                      
                      <button 
                        className="reset-button"
                        onClick={handleReset}
                        disabled={isLoading}
                      >
                        🔄 다시 시작
                      </button>
                    </div>
                  )}
                </div>

                {isLoading && (
                  <LoadingSpinner message="이미지에서 약물을 탐지하고 있습니다. 잠시만 기다려주세요..." />
                )}

                {error && (
                  <ErrorDisplay 
                    error={error} 
                    onRetry={handleRetry}
                  />
                )}

                {drugDetectionResult && !isLoading && !error && (
                  <DrugResultDisplay 
                    drugDetectionResult={drugDetectionResult} 
                    originalImage={selectedFile}
                  />
                )}

                {analysisResult && !isLoading && !error && (
                  <DrugInfoDisplay analysisData={analysisResult} />
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
