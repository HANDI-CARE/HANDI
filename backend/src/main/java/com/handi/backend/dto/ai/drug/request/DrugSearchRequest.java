package com.handi.backend.dto.ai.drug.request;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;

@Schema(description = "의약품 이름 검색 요청 DTO")
@Data
public class DrugSearchRequest {
    @Schema(description = "검색어", example = "타이레놀")
    private String query;
    @Schema(description = "최대 결과 수", example = "10")
    private int limit;
}
