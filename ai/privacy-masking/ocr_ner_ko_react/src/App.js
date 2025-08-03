import React, { useState } from 'react';
import axios from 'axios';
import { ScaleLoader } from 'react-spinners';
import './App.css';

function App() {
  // 모달 상태
  const [showUploadModal, setShowUploadModal] = useState(false);
  
  // 기존 마스킹 기능 상태들
  const [selectedFile, setSelectedFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [wordBoxes, setWordBoxes] = useState([]);
  const [checkedItems, setCheckedItems] = useState({});
  const [loading, setLoading] = useState(null); // null, 'scanning', 'generating'
  const [maskedImage, setMaskedImage] = useState(null);
  const [searchText, setSearchText] = useState('');
  
  // 사용자 드래그 박스 기능 상태들
  const [isDrawing, setIsDrawing] = useState(false);
  const [drawStart, setDrawStart] = useState({ x: 0, y: 0 });
  const [drawEnd, setDrawEnd] = useState({ x: 0, y: 0 });
  const [userBoxes, setUserBoxes] = useState([]);
  const [isDrawMode, setIsDrawMode] = useState(false);
  
  // 문서 목록 (예시 데이터)
  const [documents, setDocuments] = useState([
    {
      id: 1,
      title: "개인정보처리방침.pdf",
      date: "2024-01-15",
      status: "completed",
      thumbnail: "/api/placeholder/200/250"
    },
    {
      id: 2,
      title: "회원가입신청서.jpg",
      date: "2024-01-14",
      status: "processing",
      thumbnail: "/api/placeholder/200/250"
    },
    {
      id: 3,
      title: "신분증사본.png",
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
    setImagePreview(null);
    setWordBoxes([]);
    setCheckedItems({});
    setMaskedImage(null);
    setSearchText('');
    setUserBoxes([]);
    setIsDrawMode(false);
  };

  const closeUploadModal = () => {
    setShowUploadModal(false);
    // 상태 초기화
    setSelectedFile(null);
    setImagePreview(null);
    setWordBoxes([]);
    setCheckedItems({});
    setMaskedImage(null);
    setSearchText('');
    setUserBoxes([]);
    setIsDrawMode(false);
  };

  // 파일 선택 핸들러
  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (file) {
      setSelectedFile(file);
      
      // 이미지 미리보기
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target.result);
      };
      reader.readAsDataURL(file);
      
      // 자동으로 API 호출
      processImage(file);
    }
  };

  // 드래그 앤 드롭 핸들러
  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      const file = files[0];
      setSelectedFile(file);
      
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target.result);
      };
      reader.readAsDataURL(file);
      
      processImage(file);
    }
  };

  // API 호출하여 이미지 처리
  const processImage = async (file) => {
    setLoading('scanning');
    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await axios.post('http://localhost:9090/api/v1/document/detect-all-from-image', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      const data = response.data;
      setWordBoxes(data.word_boxes || []);
      
      // entity가 있는 항목들을 자동으로 체크
      const initialChecked = {};
      data.word_boxes.forEach((box, index) => {
        if (box.entity) {
          initialChecked[index] = true;
        }
      });
      setCheckedItems(initialChecked);
      
    } catch (error) {
      console.error('API 호출 실패:', error);
      alert('이미지 처리 중 오류가 발생했습니다.');
    } finally {
      setLoading(null);
    }
  };

  // 체크박스 토글 핸들러
  const handleCheckToggle = (index) => {
    setCheckedItems(prev => ({
      ...prev,
      [index]: !prev[index]
    }));
  };

  // 이미지 드래그 이벤트 핸들러들
  const handleImageMouseDown = (e) => {
    if (!isDrawMode) return;
    
    e.preventDefault();
    e.stopPropagation();
    
    const imageElement = e.target;
    const rect = imageElement.getBoundingClientRect();
    
    // 클릭 좌표 (이미지 컨테이너 기준)
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;
    
    // 이미지의 실제 표시 크기와 자연 크기 비율 계산
    const containerRect = imageElement.parentElement.getBoundingClientRect();
    const imageAspectRatio = imageElement.naturalWidth / imageElement.naturalHeight;
    const containerAspectRatio = containerRect.width / containerRect.height;
    
    let displayWidth, displayHeight, offsetX = 0, offsetY = 0;
    
    if (imageAspectRatio > containerAspectRatio) {
      displayWidth = containerRect.width;
      displayHeight = containerRect.width / imageAspectRatio;
      offsetY = (containerRect.height - displayHeight) / 2;
    } else {
      displayHeight = containerRect.height;
      displayWidth = containerRect.height * imageAspectRatio;
      offsetX = (containerRect.width - displayWidth) / 2;
    }
    
    // 실제 이미지 영역 내 클릭인지 확인
    const imageClickX = clickX - offsetX;
    const imageClickY = clickY - offsetY;
    
    if (imageClickX < 0 || imageClickX > displayWidth || imageClickY < 0 || imageClickY > displayHeight) {
      return; // 이미지 외부 클릭은 무시
    }
    
    // 스케일 계산
    const scaleX = displayWidth / imageElement.naturalWidth;
    const scaleY = displayHeight / imageElement.naturalHeight;
    
    // 원본 이미지 좌표로 변환
    const originalX = imageClickX / scaleX;
    const originalY = imageClickY / scaleY;
    
    setIsDrawing(true);
    setDrawStart({ x: originalX, y: originalY });
    setDrawEnd({ x: originalX, y: originalY });
  };

  const handleImageMouseMove = (e) => {
    if (!isDrawMode || !isDrawing) return;
    
    e.preventDefault();
    
    const imageElement = e.target;
    const rect = imageElement.getBoundingClientRect();
    
    // 클릭 좌표 (이미지 컨테이너 기준)
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;
    
    // 이미지의 실제 표시 크기와 자연 크기 비율 계산
    const containerRect = imageElement.parentElement.getBoundingClientRect();
    const imageAspectRatio = imageElement.naturalWidth / imageElement.naturalHeight;
    const containerAspectRatio = containerRect.width / containerRect.height;
    
    let displayWidth, displayHeight, offsetX = 0, offsetY = 0;
    
    if (imageAspectRatio > containerAspectRatio) {
      displayWidth = containerRect.width;
      displayHeight = containerRect.width / imageAspectRatio;
      offsetY = (containerRect.height - displayHeight) / 2;
    } else {
      displayHeight = containerRect.height;
      displayWidth = containerRect.height * imageAspectRatio;
      offsetX = (containerRect.width - displayWidth) / 2;
    }
    
    // 실제 이미지 영역 내 클릭인지 확인
    const imageClickX = clickX - offsetX;
    const imageClickY = clickY - offsetY;
    
    if (imageClickX < 0 || imageClickX > displayWidth || imageClickY < 0 || imageClickY > displayHeight) {
      return; // 이미지 외부 클릭은 무시
    }
    
    // 스케일 계산
    const scaleX = displayWidth / imageElement.naturalWidth;
    const scaleY = displayHeight / imageElement.naturalHeight;
    
    // 원본 이미지 좌표로 변환
    const originalX = imageClickX / scaleX;
    const originalY = imageClickY / scaleY;
    
    setDrawEnd({ x: originalX, y: originalY });
  };

  const handleImageMouseUp = (e) => {
    if (!isDrawMode || !isDrawing) return;
    
    e.preventDefault();
    e.stopPropagation();
    
    // 최소 크기 체크 (5px x 5px)
    const width = Math.abs(drawEnd.x - drawStart.x);
    const height = Math.abs(drawEnd.y - drawStart.y);
    
    if (width > 5 && height > 5) {
      const newBox = {
        id: Date.now(),
        bounding_box: {
          x1: Math.min(drawStart.x, drawEnd.x),
          y1: Math.min(drawStart.y, drawEnd.y),
          x2: Math.max(drawStart.x, drawEnd.x),
          y2: Math.max(drawStart.y, drawEnd.y)
        }
      };
      
      setUserBoxes(prev => [...prev, newBox]);
    }
    
    setIsDrawing(false);
  };

  // 사용자 박스 클릭 핸들러 (삭제)
  const handleUserBoxClick = (boxId) => {
    setUserBoxes(prev => prev.filter(box => box.id !== boxId));
  };

  // 이미지 클릭 핸들러 (기존 wordBoxes 선택용)
  const handleImageClick = (e) => {
    if (isDrawMode) return; // 드로잉 모드일 때는 기존 클릭 기능 비활성화
    
    const imageElement = e.target;
    const rect = imageElement.getBoundingClientRect();
    
    // 클릭 좌표 (이미지 컨테이너 기준)
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;
    
    // 이미지의 실제 표시 크기와 자연 크기 비율 계산
    const containerRect = imageElement.parentElement.getBoundingClientRect();
    const imageAspectRatio = imageElement.naturalWidth / imageElement.naturalHeight;
    const containerAspectRatio = containerRect.width / containerRect.height;
    
    let displayWidth, displayHeight, offsetX = 0, offsetY = 0;
    
    if (imageAspectRatio > containerAspectRatio) {
      displayWidth = containerRect.width;
      displayHeight = containerRect.width / imageAspectRatio;
      offsetY = (containerRect.height - displayHeight) / 2;
    } else {
      displayHeight = containerRect.height;
      displayWidth = containerRect.height * imageAspectRatio;
      offsetX = (containerRect.width - displayWidth) / 2;
    }
    
    // 실제 이미지 영역 내 클릭인지 확인
    const imageClickX = clickX - offsetX;
    const imageClickY = clickY - offsetY;
    
    if (imageClickX < 0 || imageClickX > displayWidth || imageClickY < 0 || imageClickY > displayHeight) {
      return; // 이미지 외부 클릭은 무시
    }
    
    // 스케일 계산
    const scaleX = displayWidth / imageElement.naturalWidth;
    const scaleY = displayHeight / imageElement.naturalHeight;
    
    // 원본 이미지 좌표로 변환
    const originalX = imageClickX / scaleX;
    const originalY = imageClickY / scaleY;
    
    // 클릭된 위치에 해당하는 바운딩박스 찾기
    for (let i = 0; i < wordBoxes.length; i++) {
      const box = wordBoxes[i];
      if (!box.bounding_box) continue;
      
      const { x1, y1, x2, y2 } = box.bounding_box;
      
      // 바운딩박스 내부에 클릭이 있는지 확인
      if (originalX >= x1 && originalX <= x2 && originalY >= y1 && originalY <= y2) {
        // 해당 박스의 체크 상태를 토글
        handleCheckToggle(i);
        break;
      }
    }
  };

  // 최종 마스킹 이미지 생성
  const generateMaskedImage = async () => {
    if (!selectedFile) {
      alert('이미지를 먼저 선택해주세요.');
      return;
    }

    setLoading('generating');
    try {
      const formData = new FormData();
      formData.append('file', selectedFile);

      // 선택된 항목들만 필터링
      const selectedTargets = wordBoxes
        .filter((_, index) => checkedItems[index])
        .map(box => ({
          text: box.text,
          bounding_box: box.bounding_box
        }));

      // 사용자 박스들도 마스킹 대상에 추가
      const userTargets = userBoxes.map(box => ({
        text: '', // 사용자 박스는 텍스트가 없음
        bounding_box: box.bounding_box
      }));

      const maskData = {
        targets: [...selectedTargets, ...userTargets]
      };

      formData.append('mask_data', JSON.stringify(maskData));

      const response = await axios.post('http://localhost:9090/api/v1/document/mask-image', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        responseType: 'blob'
      });

      // Blob을 이미지 URL로 변환
      const imageBlob = new Blob([response.data], { type: 'image/jpeg' });
      const imageUrl = URL.createObjectURL(imageBlob);
      setMaskedImage(imageUrl);

    } catch (error) {
      console.error('마스킹 이미지 생성 실패:', error);
      alert('마스킹 이미지 생성 중 오류가 발생했습니다.');
    } finally {
      setLoading(null);
    }
  };

  // 마스킹된 이미지 다운로드
  const downloadMaskedImage = () => {
    if (maskedImage) {
      const link = document.createElement('a');
      link.href = maskedImage;
      link.download = 'masked_image.jpg';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  return (
    <div className="App">
      <header className="app-header">
        <div className="header-content">
          <div className="header-left">
            <div className="logo">📄</div>
            <div className="header-info">
              <h1>개인정보 마스킹 시스템</h1>
              <p>문서의 개인정보를 자동으로 탐지하고 마스킹하여 안전하게 보관하세요</p>
            </div>
          </div>
          <div className="header-actions">
            <button onClick={openUploadModal} className="btn btn-primary">
              ➕ 새 문서 추가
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
              placeholder="문서 검색..."
              className="search-input"
            />
          </div>
        </div>

        {/* 통계 그리드 */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-content">
              <div>
                <div className="stat-label">총 문서</div>
                <div className="stat-value">{documents.length}</div>
              </div>
              <div className="stat-icon stat-icon-blue">📄</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-content">
              <div>
                <div className="stat-label">처리 완료</div>
                <div className="stat-value stat-value-green">
                  {documents.filter(doc => doc.status === 'completed').length}
                </div>
              </div>
              <div className="stat-icon stat-icon-green">✅</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-content">
              <div>
                <div className="stat-label">처리 중</div>
                <div className="stat-value stat-value-orange">
                  {documents.filter(doc => doc.status === 'processing').length}
                </div>
              </div>
              <div className="stat-icon stat-icon-orange">⏳</div>
            </div>
          </div>
        </div>

        {/* 문서 그리드 */}
        <div className="document-grid">
          {documents.map((doc) => (
            <div key={doc.id} className="document-card">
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
                  📄
                </div>
              </div>
              <div className="document-info">
                <div className="document-badges">
                  <div className={`badge ${doc.status === 'completed' ? 'badge-completed' : 'badge-processing'}`}>
                    {doc.status === 'completed' ? '✅ 완료' : '⏳ 처리중'}
                  </div>
                </div>
                <div className="document-title">{doc.title}</div>
                <div className="document-date">
                  📅 {doc.date}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 업로드 모달 */}
      {showUploadModal && (
        <div className="upload-modal-overlay">
          <div className="upload-modal-content">
            <div className="upload-modal-header">
              <h3>새 문서 추가</h3>
              <button onClick={closeUploadModal} className="close-button">✕</button>
            </div>
            <div className="upload-modal-body">
              {!imagePreview ? (
                <div className="upload-container">
                  <div 
                    className="upload-area"
                    onDragOver={handleDragOver}
                    onDrop={handleDrop}
                  >
                    <div className="upload-content">
                      <div className="upload-icon">📄</div>
                      <h3>문서 이미지를 업로드하세요</h3>
                      <p>JPG, PNG 형식의 문서 이미지를 드래그하거나 클릭하여 선택하세요</p>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileSelect}
                        className="file-input"
                        id="file-input"
                      />
                      <label htmlFor="file-input" className="upload-button">
                        📁 파일 선택
                      </label>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="processing-container">
                  <div className="image-section">
                                  <div 
                className={`image-container ${loading === 'scanning' ? 'scanning' : ''}`}
                onMouseMove={handleImageMouseMove}
                onMouseUp={handleImageMouseUp}
              >
                <img 
                  src={imagePreview} 
                  alt="업로드된 이미지" 
                  className="uploaded-image"
                  onClick={handleImageClick}
                  onMouseDown={handleImageMouseDown}
                  style={{ cursor: isDrawMode ? 'crosshair' : 'pointer' }}
                />
                
                {/* 스캔 애니메이션 */}
                {loading === 'scanning' && (
                  <div className="scan-animation"></div>
                )}
                
                {/* 바운딩박스 오버레이 */}
                <div className="overlay-container">
                  {wordBoxes.map((box, index) => {
                    if (!box.bounding_box) return null;
                    
                    const { x1, y1, x2, y2 } = box.bounding_box;
                    const imageElement = document.querySelector('.uploaded-image');
                    
                    if (!imageElement) return null;
                    
                    // 이미지의 실제 표시 크기와 자연 크기 비율 계산
                    const imageRect = imageElement.getBoundingClientRect();
                    const containerRect = imageElement.parentElement.getBoundingClientRect();
                    
                    // 이미지가 container 내에서 실제로 차지하는 공간 계산
                    const imageAspectRatio = imageElement.naturalWidth / imageElement.naturalHeight;
                    const containerAspectRatio = containerRect.width / containerRect.height;
                    
                    let displayWidth, displayHeight, offsetX = 0, offsetY = 0;
                    
                    if (imageAspectRatio > containerAspectRatio) {
                      // 이미지가 가로로 더 넓음 (width에 맞춤)
                      displayWidth = containerRect.width;
                      displayHeight = containerRect.width / imageAspectRatio;
                      offsetY = (containerRect.height - displayHeight) / 2;
                    } else {
                      // 이미지가 세로로 더 높음 (height에 맞춤)
                      displayHeight = containerRect.height;
                      displayWidth = containerRect.height * imageAspectRatio;
                      offsetX = (containerRect.width - displayWidth) / 2;
                    }
                    
                    // 스케일 계산
                    const scaleX = displayWidth / imageElement.naturalWidth;
                    const scaleY = displayHeight / imageElement.naturalHeight;
                    
                    // 체크된 항목과 체크되지 않은 항목을 다르게 표시
                    const isChecked = checkedItems[index];
                    const overlayClass = isChecked ? 'bounding-box-overlay selected' : 'bounding-box-overlay unselected';
                    
                    return (
                      <div
                        key={index}
                        className={overlayClass}
                        style={{
                          left: `${offsetX + x1 * scaleX}px`,
                          top: `${offsetY + y1 * scaleY}px`,
                          width: `${(x2 - x1) * scaleX}px`,
                          height: `${(y2 - y1) * scaleY}px`,
                          pointerEvents: 'auto',
                        }}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleCheckToggle(index);
                        }}
                        title={`${box.text} ${isChecked ? '(선택됨)' : '(클릭하여 선택)'}`}
                      />
                    );
                  })}
                  
                  {/* 사용자 박스 오버레이 */}
                  {userBoxes.map((box) => {
                    const { x1, y1, x2, y2 } = box.bounding_box;
                    const imageElement = document.querySelector('.uploaded-image');
                    
                    if (!imageElement) return null;
                    
                    // 이미지의 실제 표시 크기와 자연 크기 비율 계산
                    const containerRect = imageElement.parentElement.getBoundingClientRect();
                    const imageAspectRatio = imageElement.naturalWidth / imageElement.naturalHeight;
                    const containerAspectRatio = containerRect.width / containerRect.height;
                    
                    let displayWidth, displayHeight, offsetX = 0, offsetY = 0;
                    
                    if (imageAspectRatio > containerAspectRatio) {
                      displayWidth = containerRect.width;
                      displayHeight = containerRect.width / imageAspectRatio;
                      offsetY = (containerRect.height - displayHeight) / 2;
                    } else {
                      displayHeight = containerRect.height;
                      displayWidth = containerRect.height * imageAspectRatio;
                      offsetX = (containerRect.width - displayWidth) / 2;
                    }
                    
                    // 스케일 계산
                    const scaleX = displayWidth / imageElement.naturalWidth;
                    const scaleY = displayHeight / imageElement.naturalHeight;
                    
                    return (
                      <div
                        key={box.id}
                        className="bounding-box-overlay selected"
                        style={{
                          left: `${offsetX + x1 * scaleX}px`,
                          top: `${offsetY + y1 * scaleY}px`,
                          width: `${(x2 - x1) * scaleX}px`,
                          height: `${(y2 - y1) * scaleY}px`,
                          pointerEvents: 'auto',
                        }}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleUserBoxClick(box.id);
                        }}
                        title="클릭하여 삭제"
                      />
                    );
                  })}
                  
                  {/* 드래그 중인 박스 미리보기 */}
                  {isDrawing && (
                    (() => {
                      const imageElement = document.querySelector('.uploaded-image');
                      if (!imageElement) return null;
                      
                      const containerRect = imageElement.parentElement.getBoundingClientRect();
                      const imageAspectRatio = imageElement.naturalWidth / imageElement.naturalHeight;
                      const containerAspectRatio = containerRect.width / containerRect.height;
                      
                      let displayWidth, displayHeight, offsetX = 0, offsetY = 0;
                      
                      if (imageAspectRatio > containerAspectRatio) {
                        displayWidth = containerRect.width;
                        displayHeight = containerRect.width / imageAspectRatio;
                        offsetY = (containerRect.height - displayHeight) / 2;
                      } else {
                        displayHeight = containerRect.height;
                        displayWidth = containerRect.height * imageAspectRatio;
                        offsetX = (containerRect.width - displayWidth) / 2;
                      }
                      
                      const scaleX = displayWidth / imageElement.naturalWidth;
                      const scaleY = displayHeight / imageElement.naturalHeight;
                      
                      const x1 = Math.min(drawStart.x, drawEnd.x);
                      const y1 = Math.min(drawStart.y, drawEnd.y);
                      const x2 = Math.max(drawStart.x, drawEnd.x);
                      const y2 = Math.max(drawStart.y, drawEnd.y);
                      
                      return (
                        <div
                          className="bounding-box-overlay selected"
                          style={{
                            left: `${offsetX + x1 * scaleX}px`,
                            top: `${offsetY + y1 * scaleY}px`,
                            width: `${(x2 - x1) * scaleX}px`,
                            height: `${(y2 - y1) * scaleY}px`,
                            pointerEvents: 'none',
                          }}
                        />
                      );
                    })()
                  )}
                </div>
              </div>
              
              <div className="image-controls">
                <div className="control-buttons">
                  <button 
                    onClick={() => setIsDrawMode(!isDrawMode)} 
                    className={`draw-mode-button ${isDrawMode ? 'active' : ''}`}
                  >
                    {isDrawMode ? '✏️ 드로잉 모드 ON' : '✏️ 드로잉 모드 OFF'}
                  </button>
                  <button onClick={() => {
                    setSelectedFile(null);
                    setImagePreview(null);
                    setWordBoxes([]);
                    setCheckedItems({});
                    setSearchText('');
                    setUserBoxes([]);
                    setIsDrawMode(false);
                  }} className="reset-button">
                    🔄 새 이미지 업로드
                  </button>
                </div>

              </div>
            </div>

            <div className="sidebar">
              <div className="sidebar-header">
                <h3>🔍 탐지된 텍스트</h3>
                <p>마스킹할 항목을 선택하세요</p>
                <div className="search-container">
                  <input
                    type="text"
                    placeholder="텍스트 검색..."
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                    className="search-input"
                  />
                  <span className="search-icon">🔍</span>
                </div>
              </div>
              
              <div className="word-list">
                {loading === 'scanning' ? (
                  <div className="loading">텍스트 스캔 중...</div>
                ) : (
                  wordBoxes
                    .filter(box => 
                      searchText === '' || 
                      box.text.toLowerCase().includes(searchText.toLowerCase())
                    )
                    .map((box, originalIndex) => {
                      // 원본 인덱스 찾기
                      const realIndex = wordBoxes.findIndex(wb => wb === box);
                      return (
                        <div 
                          key={realIndex} 
                          className={`word-item ${box.entity ? 'entity-item' : 'normal-item'}`}
                        >
                          <label className="word-label">
                            <input
                              type="checkbox"
                              checked={checkedItems[realIndex] || false}
                              onChange={() => handleCheckToggle(realIndex)}
                              className="word-checkbox"
                            />
                            <div className="word-content">
                              <span className="word-text">{box.text}</span>
                              {box.entity && (
                                <span className="entity-badge">
                                  {box.entity_type_ko || box.entity}
                                </span>
                              )}
                            </div>
                          </label>
                        </div>
                      );
                    })
                )}
              </div>

              <div className="sidebar-actions">
                <button 
                  onClick={generateMaskedImage}
                  disabled={loading || Object.keys(checkedItems).filter(key => checkedItems[key]).length === 0}
                  className="generate-button"
                >
                  {loading === 'generating' ? '마스킹 생성 중...' : '🎭 마스킹 이미지 생성'}
                </button>
              </div>
            </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 마스킹된 이미지 모달 */}
      {maskedImage && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>마스킹 완료</h3>
              <button onClick={() => setMaskedImage(null)} className="close-button">✕</button>
            </div>
            <div className="modal-body">
              <img src={maskedImage} alt="마스킹된 이미지" className="masked-image" />
            </div>
            <div className="modal-actions">
              <button onClick={downloadMaskedImage} className="download-button">
                💾 다운로드
              </button>
              <button onClick={() => setMaskedImage(null)} className="close-modal-button">
                닫기
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 마스킹 생성 중 오버레이 */}
      {loading === 'generating' && (
        <div className="generating-overlay">
          <div className="generating-text">생성 중...</div>
          <ScaleLoader 
            color="#ffffff" 
            height={60} 
            width={6} 
            radius={3} 
            margin={4}
          />
        </div>
      )}
    </div>
  );
}

export default App;
