import React, { useState, useRef } from 'react';
import './ImageUpload.css';

const ImageUpload = ({ onImageSelect, disabled }) => {
  const [dragActive, setDragActive] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const fileInputRef = useRef(null);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleFile = (file) => {
    // 파일 유효성 검사
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/bmp', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      alert('지원되지 않는 파일 형식입니다. JPG, PNG, GIF, BMP, WebP 파일만 업로드 가능합니다.');
      return;
    }

    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      alert('파일 크기가 10MB를 초과합니다.');
      return;
    }

    // 미리보기 이미지 생성
    const reader = new FileReader();
    reader.onload = (e) => {
      setSelectedImage(e.target.result);
    };
    reader.readAsDataURL(file);

    // 부모 컴포넌트에 파일 전달
    onImageSelect(file);
  };

  const onButtonClick = () => {
    fileInputRef.current?.click();
  };

  const clearImage = () => {
    setSelectedImage(null);
    onImageSelect(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="image-upload-container">
      <div className="upload-section">
        {!selectedImage ? (
          <div
            className={`drop-zone ${dragActive ? 'drag-active' : ''} ${disabled ? 'disabled' : ''}`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            onClick={onButtonClick}
          >
            <div className="upload-icon">📷</div>
            <p className="upload-text">
              클릭하여 이미지를 선택하거나<br />
              이미지를 드래그해서 업로드하세요
            </p>
            <p className="upload-hint">
              지원 형식: JPG, PNG, GIF, BMP, WebP (최대 10MB)
            </p>
          </div>
        ) : (
          <div className="preview-container">
            <img src={selectedImage} alt="미리보기" className="preview-image" />
            <div className="preview-overlay">
              <button 
                className="clear-button" 
                onClick={clearImage}
                disabled={disabled}
              >
                ✕
              </button>
            </div>
          </div>
        )}
        
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleChange}
          style={{ display: 'none' }}
          disabled={disabled}
        />
      </div>
    </div>
  );
};

export default ImageUpload;