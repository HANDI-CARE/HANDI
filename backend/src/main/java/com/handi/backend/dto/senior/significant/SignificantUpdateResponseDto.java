package com.handi.backend.dto.senior.significant;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class SignificantUpdateResponseDto {
    private Integer significantId;

    private String content;

    private String level;
}
