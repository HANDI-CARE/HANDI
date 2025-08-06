package com.handi.backend.dto.ai.document.response;

import lombok.Data;

@Data
public class DocumentMaskResponse {
    private byte[] imageData;
    private String filename;
    private String contentType;
}
