package com.handi.backend.dto.medication;

import com.handi.backend.enums.MedicationTime;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Schema(description = "투약 내역 단건 조회 응답")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class MedicationOneResponseDto {
    @Schema(description = "투약 내역 ID", example = "1")
    private Integer id;

    @Schema(description = "투약 스케줄 ID", example = "1")
    private Integer schedulesId;

    @Schema(description = "약물 이름", example = "아스피린")
    private String medicationName;

    @Schema(description = "환자 ID", example = "1")
    private Integer seniorId;

    @Schema(description = "환자 이름", example = "김할머니")
    private String seniorName;

    @Schema(description = "투약 사진 경로", example = "https://example.com/medication-photo.jpg", nullable = true)
    private String medicationPhotoPath;

    @Schema(description = "투약 시간", example = "2025-08-03 09:00:00", nullable = true)
    private String medicatedAt;

    @Schema(description = "투약 날짜", example = "2025-08-03")
    private String medicationDate;

    @Schema(description = "투약 시간대", example = "AFTER_BREAKFAST")
    private MedicationTime medicationTime;

    @Schema(description = "생성일자", example = "2025-08-03T09:00:00")
    private LocalDateTime createdAt;

    @Schema(description = "수정일자", example = "2025-08-03T09:10:00")
    private LocalDateTime updatedAt;
}
