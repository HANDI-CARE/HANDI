package com.handi.backend.dto.ai.document.response;

import com.handi.backend.dto.ai.document.WordBox;
import lombok.Data;

import java.util.List;

@Data
public class DocumentDetectFromImageResponse {
    private List<WordBox> word_boxes;
}
