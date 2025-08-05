package com.handi.backend.dto.vital.signs;

import com.fasterxml.jackson.annotation.JsonFormat;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class VitalSignsResponse {
    private Integer id;
    private Integer seniorId;
    private Integer systolic;
    private Integer diastolic;
    private Integer bloodGlucose;
    private BigDecimal temperature;
    private BigDecimal height;
    private BigDecimal weight;

    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDate measuredDate;


}
