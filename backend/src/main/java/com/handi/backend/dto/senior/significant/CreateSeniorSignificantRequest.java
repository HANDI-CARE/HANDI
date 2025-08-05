package com.handi.backend.dto.senior.significant;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class CreateSeniorSignificantRequest {
    private String content;
    private Integer level;
}
