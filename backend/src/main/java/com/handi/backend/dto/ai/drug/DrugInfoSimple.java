package com.handi.backend.dto.ai.drug;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;

@Schema(description = "약물 간단 정보")
@Data
public class DrugInfoSimple {
    @Schema(description = "약물 이름", example = "녹색영양제")
    private String name;
    
    @Schema(description = "용량", example = "1일 2정, 1정당 500mg")
    private String capacity;
}
