package com.handi.backend.dto.medicationSchedules;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.List;
import java.util.Map;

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

    private Map<String, Object> description;

    private String[] medicationTimes;
}
