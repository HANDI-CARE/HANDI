package com.handi.backend.dto.medicationSchedules;

import com.handi.backend.dto.ai.drug.DrugInfoSimple;
import com.handi.backend.enums.MedicationTime;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.List;

@Schema(description = "투약 스케줄 생성 요청")
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class CreateMedicationSchedulesRequestDto {
    @Schema(description = "약물 이름", example = "녹색영양제")
    private String medicationName;

    @Schema(description = "시작 날짜 (yyyy-MM-dd)", example = "2025-08-10")
    private String startDate;

    @Schema(description = "종료 날짜 (yyyy-MM-dd)", example = "2025-08-17")
    private String endDate;
    
    @Schema(description = "복용 설명", example = "아침 식사 전 1알, 저녁 식사 전 1알 복용")
    private String description;

    @Schema(description = "약물 정보", example = "비타민 및 미네랄 보충제, 면역력 강화")
    private String medicationInfo;

    @Schema(description = "복용 시간 배열", example = "[\"BEFORE_LUNCH\"]")
    private String[] medicationTime;

    @Schema(description = "약물 요약 정보 배열")
    private List<DrugInfoSimple> drug_summary;
}
