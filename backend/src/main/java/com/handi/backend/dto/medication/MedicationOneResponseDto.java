package com.handi.backend.dto.medication;

import com.handi.backend.enums.MedicationTime;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class MedicationOneResponseDto {
    private Integer id;

    private Integer schedulesId;

    private String medicationName;

    private Integer seniorId;

    private String seniorName;

    private String medicationPhotoPath;

    private String medicatedAt;

    private String medicationDate;

    private MedicationTime medicationTime;

}
