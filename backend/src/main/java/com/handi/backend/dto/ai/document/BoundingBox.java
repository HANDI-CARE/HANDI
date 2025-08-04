package com.handi.backend.dto.ai.document;

import lombok.Data;

@Data
public class BoundingBox {
    private int x1;
    private int y1;
    private int x2;
    private int y2;
}
