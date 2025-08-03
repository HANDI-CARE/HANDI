package com.handi.backend.dto.ai.document;

import lombok.Data;

@Data
public class WordBox {
    private String text;
    private BoundingBox bounding_box;
    private DetectedEntity detected_entity;
}
