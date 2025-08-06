package com.handi.backend.dto.vital.signs;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class VitalSignsDto {
    private Integer id;

    private String date;

    private Integer systolic;

    private Integer diastolic;

    private Integer bloodGlucose;

    private BigDecimal temperature;

    private BigDecimal height;

    private BigDecimal weight;
}
