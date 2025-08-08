package com.handi.backend.dto.medicationSchedules;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.Map;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class UpdateMedicatonSchedulesRequestDto {
    private String medicationName;

    private Map<String, Object> description;
}
