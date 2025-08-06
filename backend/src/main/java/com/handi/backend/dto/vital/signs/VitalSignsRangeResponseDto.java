package com.handi.backend.dto.vital.signs;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.ArrayList;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class VitalSignsRangeResponseDto {

    private Integer seniorId;

    private String seniorName;

    private List<VitalSignsDto> signs = new ArrayList<>();

}
