import React from 'react';
import './DrugInfoDisplay.css';

const DrugInfoDisplay = ({ analysisData }) => {
  if (!analysisData) return null;

  const { ocr_text, drug_count, analysis_result, model_used, tokens_used, processing_time } = analysisData;

  // analysis_result가 객체가 아닌 경우 처리
  const drugInfo = typeof analysis_result === 'object' ? analysis_result : {};

  return (
    <div className="drug-info-display">
      {/* 메타 정보 섹션 */}
      <div className="meta-info">
        <div className="meta-card">
          <h3>📊 분석 정보</h3>
          <div className="meta-grid">
            <div className="meta-item">
              <span className="meta-label">탐지된 약물 수:</span>
              <span className="meta-value">{drug_count}개</span>
            </div>
            <div className="meta-item">
              <span className="meta-label">사용 모델:</span>
              <span className="meta-value">{model_used}</span>
            </div>
            <div className="meta-item">
              <span className="meta-label">토큰 사용량:</span>
              <span className="meta-value">{tokens_used?.toLocaleString()} tokens</span>
            </div>
            <div className="meta-item">
              <span className="meta-label">처리 시간:</span>
              <span className="meta-value">{processing_time}초</span>
            </div>
          </div>
        </div>

        {/* OCR 결과 섹션 */}
        <div className="ocr-section">
          <h3>🔍 OCR 추출 텍스트</h3>
          <div className="ocr-text">
            {ocr_text || '텍스트를 추출할 수 없습니다.'}
          </div>
        </div>
      </div>

      {/* 약물 정보 섹션 */}
      <div className="drugs-section">
        <h2>💊 노인 환자 맞춤 약물 정보</h2>
        
        {Object.keys(drugInfo).length === 0 ? (
          <div className="no-drugs">
            <p>약물 정보를 분석할 수 없습니다.</p>
            {typeof analysis_result === 'string' && (
              <div className="raw-result">
                <h4>원본 분석 결과:</h4>
                <pre>{analysis_result}</pre>
              </div>
            )}
          </div>
        ) : (
          <div className="drugs-grid">
            {Object.entries(drugInfo).map(([drugName, info], index) => (
              <DrugCard key={index} drugName={drugName} drugInfo={info} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const DrugCard = ({ drugName, drugInfo }) => {
  const { '효능 및 효과': efficacy, '용법 및 용량': dosage, '복약 정보': medication } = drugInfo;

  return (
    <div className="drug-card">
      <div className="drug-header">
        <h3 className="drug-name">{drugName}</h3>
      </div>
      
      <div className="drug-content">
        <div className="info-section">
          <h4 className="info-title">
            <span className="icon">🎯</span>
            효능 및 효과
          </h4>
          <p className="info-text">{efficacy || '정보 없음'}</p>
        </div>

        <div className="info-section">
          <h4 className="info-title">
            <span className="icon">💊</span>
            용법 및 용량
          </h4>
          <p className="info-text">{dosage || '정보 없음'}</p>
        </div>

        <div className="info-section">
          <h4 className="info-title">
            <span className="icon">⚠️</span>
            복약 정보
          </h4>
          <p className="info-text">{medication || '정보 없음'}</p>
        </div>
      </div>
    </div>
  );
};

export default DrugInfoDisplay;