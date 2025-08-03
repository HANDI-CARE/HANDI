const API_BASE_URL = 'http://localhost:9090';

export const drugInfoAnalysisAPI = {
  // 이미지에서 약물 정보 분석 (AI 보조 약사)
  analyzeDrugInfo: async (imageFile, maxTokens = 8192, temperature = 0.3) => {
    const formData = new FormData();
    formData.append('file', imageFile);
    formData.append('max_tokens', maxTokens.toString());
    formData.append('temperature', temperature.toString());

    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/llm/drug-info-analysis`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || `HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      // analysis_result가 JSON 문자열인 경우 마크다운 제거 후 파싱
      if (typeof data.analysis_result === 'string') {
        try {
          // 마크다운 문법 제거
          let cleanedResult = data.analysis_result.trim();
          
          // ```json과 ``` 제거
          if (cleanedResult.startsWith('```json')) {
            cleanedResult = cleanedResult.substring(7);
          } else if (cleanedResult.startsWith('```')) {
            cleanedResult = cleanedResult.substring(3);
          }
          
          if (cleanedResult.endsWith('```')) {
            cleanedResult = cleanedResult.substring(0, cleanedResult.length - 3);
          }
          
          // json 타입 명시 제거 (예: "json\n{..." -> "{...")
          cleanedResult = cleanedResult.replace(/^json\s*\n?/i, '');
          
          // 앞뒤 공백 제거
          cleanedResult = cleanedResult.trim();
          
          // JSON 파싱 시도
          data.analysis_result = JSON.parse(cleanedResult);
        } catch (parseError) {
          console.warn('analysis_result 파싱 실패:', parseError);
          console.warn('원본 데이터:', data.analysis_result);
          // 파싱 실패 시 원본 문자열 유지
        }
      }
      
      return data;
    } catch (error) {
      console.error('API 호출 오류:', error);
      throw error;
    }
  }
};

export const drugDetectionAPI = {
  // 이미지에서 약물 탐지
  detectDrugFromImage: async (imageFile) => {
    const formData = new FormData();
    formData.append('file', imageFile);

    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/drug/detect-drug-from-image`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || `HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('약물 탐지 API 호출 오류:', error);
      throw error;
    }
  }
};

export const healthAPI = {
  // LLM 서비스 상태 확인
  checkLLMHealth: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/llm/llm-health`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error('LLM 헬스체크 오류:', error);
      throw error;
    }
  },

  // ChromaDB 상태 확인
  checkChromaDBHealth: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/drug/health-chromadb`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error('ChromaDB 헬스체크 오류:', error);
      throw error;
    }
  }
};