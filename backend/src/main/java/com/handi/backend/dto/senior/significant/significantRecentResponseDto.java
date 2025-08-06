package com.handi.backend.dto.senior.significant;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class significantRecentResponseDto {
    private Integer significantId;

    private Senior senior;

    private String content;

    private String level;

    private String createdAt;

    private Nurse nurse;

    private Guardian guardian;

    private String lastHospitalVisit;
}
