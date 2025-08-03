package com.handi.backend.dto.ai.drug.request;

import lombok.Data;

@Data
public class DrugSearchRequest {
    private String query;
    private int limit;
}
