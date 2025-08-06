package com.handi.backend.dto.ai.document.request;

import lombok.AllArgsConstructor;
import lombok.Data;
import org.springframework.web.multipart.MultipartFile;

@Data
@AllArgsConstructor
public class DocumentMaskRequest {
    private MultipartFile file;
    private String word_boxes;
}
