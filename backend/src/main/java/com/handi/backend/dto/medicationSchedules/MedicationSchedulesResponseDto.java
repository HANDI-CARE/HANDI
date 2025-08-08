package com.handi.backend.dto.medicationSchedules;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Schema(description = "투약 스케줄 응답")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class MedicationSchedulesResponseDto {
    @Schema(description = "투약 스케줄 ID", example = "1")
    private Integer id;

    @Schema(description = "환자 ID", example = "1")
    private Integer seniorId;

    @Schema(description = "환자 이름", example = "김할머니")
    private String seniorName;

    @Schema(description = "약물 이름", example = "아스피린")
    private String medicationName;

    @Schema(description = "시작 날짜", example = "2025-08-03")
    private String startDate;

    @Schema(description = "종료 날짜", example = "2025-08-10")
    private String endDate;

    @Schema(description = "복용 설명", example = "식후 30분에 복용")
    private String description;

    @Schema(description = "약물 정보", example = "혈압 조절을 위한 약물")
    private String medicationInfo;

    @Schema(description = "복용 시간 배열", example = "[\"AFTER_BREAKFAST\", \"AFTER_DINNER\"]")
    private String[] medicationTimes;

    @Schema(description = "생성일자", example = "2025-08-03T09:00:00")
    private LocalDateTime createdAt;

    @Schema(description = "수정일자", example = "2025-08-03T09:10:00")
    private LocalDateTime updatedAt;
}
