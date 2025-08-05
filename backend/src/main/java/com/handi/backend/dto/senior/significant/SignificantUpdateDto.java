package com.handi.backend.dto.senior.significant;

import com.handi.backend.enums.Level;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class SignificantUpdateDto {
    private String content;
    private String level;
}
