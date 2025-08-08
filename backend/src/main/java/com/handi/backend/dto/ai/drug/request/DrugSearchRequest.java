package com.handi.backend.dto.ai.drug.request;

import lombok.Data;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;

@Data
public class DrugSearchRequest {
    @NotBlank(message = "query는 필수입니다")
    private String query;
    
    @Min(value = 1, message = "limit은 1 이상이어야 합니다")
    @Max(value = 20, message = "limit은 20 이하여야 합니다")
    private int limit = 5;
}
