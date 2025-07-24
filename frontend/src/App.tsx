import './App.css';

import React, { useEffect, useState } from 'react';

interface ApiResponse {
  status?: string;
  message?: string;
  timestamp?: string;
  name?: string;
  version?: string;
  description?: string;
}

function App() {
  const [healthData, setHealthData] = useState<ApiResponse | null>(null);
  const [infoData, setInfoData] = useState<ApiResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const API_BASE_URL = 'http://localhost:8080';

  const fetchHealthCheck = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE_URL}/api/health`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setHealthData(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to fetch health data'
      );
    } finally {
      setLoading(false);
    }
  };

  const fetchInfo = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE_URL}/api/info`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setInfoData(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to fetch info data'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // 컴포넌트 마운트 시 자동으로 health check 실행
    fetchHealthCheck();
  }, []);

  return (
    <div className="App">
      <header className="App-header">
        <h1>🚀 Backend API Test</h1>
        <p>React Frontend (Port: 3000) ↔ Spring Boot Backend (Port: 8080)</p>

        <div style={{ marginTop: '2rem', display: 'flex', gap: '1rem' }}>
          <button
            onClick={fetchHealthCheck}
            disabled={loading}
            style={{
              padding: '10px 20px',
              fontSize: '16px',
              backgroundColor: '#4CAF50',
              color: 'white',
              border: 'none',
              borderRadius: '5px',
              cursor: loading ? 'not-allowed' : 'pointer',
            }}
          >
            {loading ? 'Loading...' : 'Health Check'}
          </button>

          <button
            onClick={fetchInfo}
            disabled={loading}
            style={{
              padding: '10px 20px',
              fontSize: '16px',
              backgroundColor: '#2196F3',
              color: 'white',
              border: 'none',
              borderRadius: '5px',
              cursor: loading ? 'not-allowed' : 'pointer',
            }}
          >
            {loading ? 'Loading...' : 'App Info'}
          </button>
        </div>

        {error && (
          <div
            style={{
              marginTop: '2rem',
              padding: '1rem',
              backgroundColor: '#f44336',
              color: 'white',
              borderRadius: '5px',
              maxWidth: '600px',
            }}
          >
            <strong>Error:</strong> {error}
            <div style={{ marginTop: '0.5rem', fontSize: '14px' }}>
              Make sure the backend server is running on http://localhost:8080
            </div>
          </div>
        )}

        {healthData && (
          <div
            style={{
              marginTop: '2rem',
              padding: '1rem',
              backgroundColor: '#4CAF50',
              color: 'white',
              borderRadius: '5px',
              maxWidth: '600px',
              textAlign: 'left',
            }}
          >
            <h3>Health Check Response:</h3>
            <pre style={{ margin: 0, fontSize: '14px' }}>
              {JSON.stringify(healthData, null, 2)}
            </pre>
          </div>
        )}

        {infoData && (
          <div
            style={{
              marginTop: '2rem',
              padding: '1rem',
              backgroundColor: '#2196F3',
              color: 'white',
              borderRadius: '5px',
              maxWidth: '600px',
              textAlign: 'left',
            }}
          >
            <h3>App Info Response:</h3>
            <pre style={{ margin: 0, fontSize: '14px' }}>
              {JSON.stringify(infoData, null, 2)}
            </pre>
          </div>
        )}

        <div style={{ marginTop: '2rem', fontSize: '14px', color: '#ccc' }}>
          <p>
            🔗 Backend Swagger UI:{' '}
            <a
              href="http://localhost:8080/swagger-ui.html"
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: '#61dafb' }}
            >
              http://localhost:8080/swagger-ui.html
            </a>
          </p>
        </div>
      </header>
    </div>
  );
}

export default App;
