package com.handi.backend.dto.medicationSchedules;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class UpdateMedicatonSchedulesRequestDto {
    private String medicationName;

    private String description;

    private String medicationInfo;
}
