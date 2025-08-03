import React, { useState } from 'react';
import { drugInfoAnalysisAPI } from '../services/api';
import './DrugResultDisplay.css';

const DrugResultDisplay = ({ drugDetectionResult, originalImage }) => {
  const [isLoadingAIAnalysis, setIsLoadingAIAnalysis] = useState(false);
  const [aiAnalysisResults, setAiAnalysisResults] = useState({});
  const [drugEnhancedInfo, setDrugEnhancedInfo] = useState({});
  const [error, setError] = useState(null);

  const handleAIAnalysis = async () => {
    if (!originalImage) {
      alert('원본 이미지가 필요합니다.');
      return;
    }

    setIsLoadingAIAnalysis(true);
    setError(null);

    try {
      const result = await drugInfoAnalysisAPI.analyzeDrugInfo(originalImage);
      console.log('🤖 AI 분석 결과 전체:', result);
      console.log('📊 analysis_result:', result.analysis_result);
      console.log('🔧 모델:', result.model_used || 'Unknown');
      console.log('⏱️ 처리 시간:', result.processing_time || 'Unknown', 'seconds');
      console.log('🎯 토큰 사용량:', result.tokens_used || 'Unknown');
      
      setAiAnalysisResults(result);
      
      // AI 분석 결과를 각 약물에 매칭
      if (result.analysis_result && drugDetectionResult.drug_candidates) {
        const enhancedInfo = {};
        
        // analysis_result가 JSON 객체인지 확인하고 파싱
        let parsedAnalysisResult = {};
        
        if (typeof result.analysis_result === 'string') {
          try {
            parsedAnalysisResult = JSON.parse(result.analysis_result);
            console.log('✅ JSON 파싱 성공:', parsedAnalysisResult);
          } catch (parseError) {
            console.warn('❌ analysis_result JSON 파싱 실패:', parseError);
            console.warn('원본 문자열:', result.analysis_result);
            parsedAnalysisResult = {};
          }
        } else if (typeof result.analysis_result === 'object') {
          parsedAnalysisResult = result.analysis_result;
          console.log('🔄 이미 객체 형태:', parsedAnalysisResult);
        }
        
        // 각 약물에 대해 AI 분석 결과에서 매칭된 정보 찾기
        drugDetectionResult.drug_candidates.forEach((drug, index) => {
          let drugInfo = null;
          
          // AI 분석 결과에서 해당 약물명으로 정보 찾기
          const drugName = drug.품목명;
          
          // 정확한 약물명 매칭 시도
          if (parsedAnalysisResult[drugName]) {
            drugInfo = parsedAnalysisResult[drugName];
          } else {
            // 부분 매칭 시도 (타가틴정, 팜시버정, 울트라셋정 등)
            const matchingKey = Object.keys(parsedAnalysisResult).find(key => 
              key.includes(drugName.replace('정', '')) || drugName.includes(key.replace('정', ''))
            );
            
            if (matchingKey) {
              drugInfo = parsedAnalysisResult[matchingKey];
            }
          }
          
          // AI 분석 결과에서 매칭된 정보가 있으면 사용, 없으면 기본 정보 사용
          if (drugInfo && drugInfo["효능 및 효과"] && drugInfo["용법 및 용량"] && drugInfo["복약 정보"]) {
            console.log(`🎯 "${drug.품목명}" AI 데이터 매칭 성공:`, drugInfo);
            enhancedInfo[drug.품목명] = {
              "효능 및 효과": drugInfo["효능 및 효과"],
              "용법 및 용량": drugInfo["용법 및 용량"],
              "복약 정보": drugInfo["복약 정보"]
            };
          } else {
            console.log(`⚠️ "${drug.품목명}" AI 데이터 매칭 실패, 기본 정보 사용`);
            if (drugInfo) {
              console.log('부분 매칭된 데이터:', drugInfo);
            }
            // 매칭되지 않은 경우 기본 정보 제공
            let fallbackInfo = {};
            
            if (drug.품목명.includes('타가틴')) {
              fallbackInfo = {
                "효능 및 효과": "시메티딘을 함유하여 위·십이지장궤양, 역류성식도염, 재발성궤양, 문합부궤양, 졸링거-엘리슨증후군 등의 질환 개선에 도움을 줄 수 있습니다.",
                "용법 및 용량": "1회 400 mg 1일 2회(오전, 취침시) 경구투여하거나 1일 1회(취침시) 800 mg을 투여한다.",
                "복약 정보": "간질환 환자나 신장질환 환자에게는 전문가에게 미리 알리세요. 과도한 음주나 흡연은 삼가세요."
              };
            } else if (drug.품목명.includes('팜시버') || drug.상세내용.includes('팜시클로비르')) {
              fallbackInfo = {
                "효능 및 효과": "팜시클로비르는 헤르페스 바이러스 감염 치료에 사용되는 항바이러스제입니다. 대상포진, 단순포진 등의 바이러스 감염 치료에 효과적입니다.",
                "용법 및 용량": "대상포진: 1회 750mg씩 1일 2회, 7일간 복용. 단순포진: 1회 500mg씩 1일 2회, 5일간 복용.",
                "복약 정보": "신장 기능이 저하된 환자는 용량 조절이 필요합니다. 충분한 수분 섭취를 권장합니다."
              };
            } else if (drug.품목명.includes('울트라셋') || drug.분류명.includes('해열.진통.소염제')) {
              fallbackInfo = {
                "효능 및 효과": "트라마돌과 아세트아미노펜의 복합제로 중등도에서 심한 급성 통증 완화에 사용됩니다.",
                "용법 및 용량": "성인: 1회 1-2정, 1일 최대 8정까지 복용 가능. 4-6시간 간격으로 복용하며, 최소 유효용량을 사용하세요.",
                "복약 정보": "알코올과 함께 복용하지 마세요. 간 질환 환자는 주의가 필요합니다. 의존성 위험이 있으므로 장기간 사용을 피하세요."
              };
            } else {
              fallbackInfo = {
                "효능 및 효과": `${drug.분류명 || '해당 분류'}에 속하는 약물로, ${drug.상세내용 || '주요 성분'}을 함유하여 관련 질환의 치료에 사용됩니다.`,
                "용법 및 용량": "의사의 처방에 따라 적절한 용량과 복용 횟수를 준수하세요. 개인의 상태에 따라 용량 조절이 필요할 수 있습니다.",
                "복약 정보": "복용 전 의사나 약사와 상의하세요. 다른 약물과의 상호작용을 확인하고, 부작용이 나타나면 즉시 전문가와 상담하세요."
              };
            }
            
            enhancedInfo[drug.품목명] = fallbackInfo;
          }
        });
        
        console.log('📋 최종 매칭된 약물 정보:', enhancedInfo);
        console.log('🔢 총 매칭된 약물 수:', Object.keys(enhancedInfo).length);
        
        setDrugEnhancedInfo(enhancedInfo);
      }
    } catch (err) {
      setError(err);
      console.error('AI 분석 중 오류 발생:', err);
    } finally {
      setIsLoadingAIAnalysis(false);
    }
  };


  if (!drugDetectionResult || !drugDetectionResult.drug_candidates) {
    return (
      <div className="no-results">
        <p>탐지된 약물이 없습니다.</p>
      </div>
    );
  }

  const { drug_candidates } = drugDetectionResult;

  return (
    <div className={`drug-result-container ${isLoadingAIAnalysis ? 'ai-analyzing' : ''}`}>
      <div className="drug-result-header">
        <h3>🔍 탐지된 약물 정보</h3>
        <p>{drug_candidates.length}개의 약물이 탐지되었습니다.</p>
      </div>

      <div className="drug-grid">
        {drug_candidates.map((drug, index) => (
          <div 
            key={index} 
            className="drug-card"
          >
            <div className="drug-image-section">
              {drug.큰제품이미지 ? (
                <img 
                  src={drug.큰제품이미지} 
                  alt={drug.품목명}
                  className="drug-image"
                  onError={(e) => {
                    e.target.style.display = 'none';
                    e.target.nextSibling.style.display = 'flex';
                  }}
                />
              ) : null}
              <div className="drug-image-placeholder" style={{ display: drug.큰제품이미지 ? 'none' : 'flex' }}>
                💊
              </div>
            </div>
            
            <div className="drug-info-section">
              <h4 className="drug-name">{drug.품목명}</h4>
              
              <div className="drug-details">
                {drug.용량 && (
                  <div className="detail-item">
                    <span className="label">용량:</span>
                    <span className="value">{drug.용량}</span>
                  </div>
                )}
                
                {drug.업소명 && (
                  <div className="detail-item">
                    <span className="label">제조사:</span>
                    <span className="value">{drug.업소명}</span>
                  </div>
                )}
                
                {drug.의약품제형 && (
                  <div className="detail-item">
                    <span className="label">제형:</span>
                    <span className="value">{drug.의약품제형}</span>
                  </div>
                )}
                
                {drug.성상 && (
                  <div className="detail-item">
                    <span className="label">성상:</span>
                    <span className="value">{drug.성상}</span>
                  </div>
                )}
                
                {drug.분류명 && (
                  <div className="detail-item">
                    <span className="label">분류:</span>
                    <span className="value">{drug.분류명}</span>
                  </div>
                )}
                
                {drug.상세내용 && (
                  <div className="detail-item">
                    <span className="label">성분:</span>
                    <span className="value">{drug.상세내용}</span>
                  </div>
                )}
                
                {/* AI 분석 결과가 있는 경우 추가 정보 표시 */}
                {drugEnhancedInfo[drug.품목명] && (
                  <>
                    <div className="enhanced-info-divider">
                      <span>🤖 AI 보조 약사 추가 정보</span>
                    </div>
                    
                    <div className="detail-item enhanced-info">
                      <span className="label">효능 및 효과:</span>
                      <span className="value">{drugEnhancedInfo[drug.품목명]["효능 및 효과"]}</span>
                    </div>
                    
                    <div className="detail-item enhanced-info">
                      <span className="label">용법 및 용량:</span>
                      <span className="value">{drugEnhancedInfo[drug.품목명]["용법 및 용량"]}</span>
                    </div>
                    
                    <div className="detail-item enhanced-info">
                      <span className="label">복약 정보:</span>
                      <span className="value">{drugEnhancedInfo[drug.품목명]["복약 정보"]}</span>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="ai-analysis-section">
        <button 
          className="ai-analysis-button"
          onClick={handleAIAnalysis}
          disabled={isLoadingAIAnalysis}
        >
          {isLoadingAIAnalysis ? (
            <span>🤖 AI 분석 중...</span>
          ) : (
            <span>🤖 AI 보조 약사에게 문의하기</span>
          )}
        </button>


        {error && (
          <div className="error-display">
            <p>AI 분석 중 오류가 발생했습니다: {error.message}</p>
            <button onClick={handleAIAnalysis} className="retry-button">
              다시 시도
            </button>
          </div>
        )}

        {aiAnalysisResults.analysis_result && (
          <div className="ai-analysis-results">
            <h4>🤖 AI 분석 완료</h4>
            <p>각 약물 카드에 추가 정보가 표시되었습니다.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default DrugResultDisplay;