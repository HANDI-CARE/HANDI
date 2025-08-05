package com.handi.backend.dto.senior.significant;

import com.handi.backend.enums.Gender;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class Senior {
    private Integer id;
    private String name;
    private Gender gender;
    private String note;
    private Integer age;
}
