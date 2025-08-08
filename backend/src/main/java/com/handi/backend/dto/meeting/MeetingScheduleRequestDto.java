package com.handi.backend.dto.meeting;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Schema(description = "미팅 스케줄 요청 DTO")
@Data
@AllArgsConstructor
@NoArgsConstructor
public class MeetingScheduleRequestDto {
    @Schema(description = "사용자 ID", example = "1")
    private Integer userId;
    
    @Schema(description = "사용자 타입", allowableValues = {"employee", "guardian"}, example = "employee")
    private String userType;
    
    @Schema(description = "관련 시니어 ID 목록", example = "[10, 11]")
    private List<Integer> seniors;
    
    @Schema(description = "가능한 시간 목록", example = "[\"2025-06-05T09:00:00\", \"2025-06-05T10:00:00\"]")
    private List<String> availableTime;
}