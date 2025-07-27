package com.handi.backend.dto.meeting;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Schema(description = "보호자 미팅 요청 데이터")
@Data
@AllArgsConstructor
@NoArgsConstructor
public class GuardianRequestData {
    @Schema(description = "보호자 사용자 ID")
    private Integer userId;
    
    @Schema(description = "요청 가능한 시간 목록", example = "[\"2025-06-05T10:00:00\", \"2025-06-05T11:00:00\"]")
    private List<String> availableTime;
    
    @Schema(description = "긴급도", allowableValues = {"HIGH", "MEDIUM", "LOW"})
    private String urgency;
    
    @Schema(description = "요청 생성 시각")
    private String requestedAt;
    
    @Schema(description = "요청 상태", allowableValues = {"WAITING", "MATCHED", "EXPIRED"})
    private String status;
}