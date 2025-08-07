package com.handi.backend.dto.senior;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class SeniorMemoDto {
    private Integer seniorId;

    private String note;
}
