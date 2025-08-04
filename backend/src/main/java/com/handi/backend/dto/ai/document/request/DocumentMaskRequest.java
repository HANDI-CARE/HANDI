package com.handi.backend.dto.ai.document.request;

import com.handi.backend.dto.ai.document.WordBox;
import lombok.Data;

import java.util.List;

@Data
public class DocumentMaskRequest {
    private String file_url;
    private List<WordBox> word_boxes;
}
