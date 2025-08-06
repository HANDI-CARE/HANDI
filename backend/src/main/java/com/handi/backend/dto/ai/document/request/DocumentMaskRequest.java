package com.handi.backend.dto.ai.document.request;

import com.handi.backend.dto.ai.document.WordBox;
import lombok.Data;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@Data
public class DocumentMaskRequest {
    private MultipartFile file;
    private List<WordBox> word_boxes;
}
