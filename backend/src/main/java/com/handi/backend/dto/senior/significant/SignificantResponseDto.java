package com.handi.backend.dto.senior.significant;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class SignificantResponseDto {
    private Integer significantId;

    private Senior senior;

    private String content;

    private String level;

    private String createdAt;

    private Nurse nurse;

    private Guardian guardian;


}
