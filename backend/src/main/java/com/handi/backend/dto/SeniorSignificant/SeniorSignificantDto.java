package com.handi.backend.dto.SeniorSignificant;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class SeniorSignificantDto {
    private Integer seniorId;
    private String content;
    private Integer level;
    private LocalDateTime createdAt;
    private boolean isDeleted;
}
