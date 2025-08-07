package com.handi.backend.dto.senior.significant;

import com.handi.backend.enums.Gender;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.Column;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class Senior {
    @Schema(description = "환자 PK", example = "1")
    private Integer id;

    @Schema(description = "환자 이름", example = "김시니어")
    private String name;

    @Schema(description = "성별")
    @Enumerated(EnumType.STRING)
    private Gender gender;

    @Schema(description = "기타 메모")
    @Column(length= 10000)
    private String note;

    @Schema(description = "나이", example = "77")
    private Integer age;
}
