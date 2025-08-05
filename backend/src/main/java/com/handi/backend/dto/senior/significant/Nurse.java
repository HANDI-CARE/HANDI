package com.handi.backend.dto.senior.significant;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class Nurse {
    private Integer id;

    private String name;

    private String email;

    private String phoneNumber;
}
