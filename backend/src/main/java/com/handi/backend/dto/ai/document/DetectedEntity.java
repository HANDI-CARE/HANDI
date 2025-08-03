package com.handi.backend.dto.ai.document;

import lombok.Data;

@Data
public class DetectedEntity {
    private String word;
    private String entity;
    private String entity_type;
    private String entity_type_ko;
    private double score;
}

