package com.handi.backend.dto.medication;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.ArrayList;
import java.util.List;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class MedicationsResponseDto {
    private Integer schedulesId;

    private Integer seniorId;

    private String seniorName;

    private String medicationName;

    private List<MedicationsDto> medications = new ArrayList<>();
}
