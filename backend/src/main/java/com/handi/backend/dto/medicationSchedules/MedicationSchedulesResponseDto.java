package com.handi.backend.dto.medicationSchedules;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class MedicationSchedulesResponseDto {
    private Integer id;

    private Integer seniorId;

    private String seniorName;

    private String medicationName;

    private String startDate;

    private String endDate;

    private String description;

    private String medicationInfo;

    private String[] medicationTimes;
}
