package com.handi.backend.dto.senior.significant;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Pattern;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class Guardian {
    @Schema(description = "보호자 PK", example = "1")
    private Integer id;

    @Schema(description = "보호자 이름", example = "김간호사")
    private String name;

    @Schema(description = "보호자 이메일", example = "example@naver.com")
    private String email;

    @Pattern(regexp = "^01[0-9][0-9]{4}[0-9]{4}$", message = "휴대폰 번호 형식이 올바르지 않습니다 (01012345678)")
    @Schema(description = "보호자 휴대폰 번호", example = "01012345678")
    private String phoneNumber;
}
