package com.handi.backend.dto.medicationSchedules;

import com.handi.backend.dto.ai.drug.DrugInfoSimple;
import com.handi.backend.enums.MedicationTime;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class CreateMedicationSchedulesRequestDto {
    private String medicationName;

    private String startDate;

    private String endDate;
    
    private String description;

    private String medicationInfo;

    private String[] medicationTime;

    private List<DrugInfoSimple> drug_summary;
}
