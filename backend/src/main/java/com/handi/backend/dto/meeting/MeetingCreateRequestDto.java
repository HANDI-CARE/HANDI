package com.handi.backend.dto.meeting;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Schema(description = "상담 생성 요청 DTO")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class MeetingCreateRequestDto {

    // 간호사 id
    @Schema(description = "간호사 사용자 ID", example = "1")
    private Integer employeeId;

    // 보호자 id
    @Schema(description = "보호자 사용자 ID", example = "2")
    private Integer guardianId;

    // 환자 id
    @Schema(description = "시니어 ID", example = "10")
    private Integer seniorId;

    // 상담 시간
    @Schema(description = "상담 시간", example = "2025-08-07T10:00:00")
    private LocalDateTime meetingTime;

    // 상담 제목
    @Schema(description = "상담 제목", example = "일반 진료 상담")
    private String title;

}
