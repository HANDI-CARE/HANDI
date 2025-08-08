package com.handi.backend.dto.medicationSchedules;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Schema(description = "투약 스케줄 수정 요청")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class UpdateMedicatonSchedulesRequestDto {
    @Schema(description = "약물 이름", example = "고혈압 치료제")
    private String medicationName;

    @Schema(description = "복용 설명", example = "식사 후 30분 내에 복용, 물과 함께 복용")
    private String description;

    @Schema(description = "약물 정보", example = "혈압 조절 및 심혈관질환 예방을 위한 약물")
    private String medicationInfo;
}
