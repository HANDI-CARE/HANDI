package com.handi.backend.dto.user;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.Data;
import lombok.EqualsAndHashCode;

@EqualsAndHashCode(callSuper = true)
@Schema(description = "사용자 인증 코드 요청 DTO")
@Data
public class CodeVerifyRequestDto extends CodeRequestRequestDto {
    @NotBlank(message = "인증 코드는 필수입니다")
    @Pattern(regexp = "[0-9]{6}", message = "6자리 숫자로 입력해야합니다")
    @Schema(description = "인증 코드", example = "123456")
    private String code;
}
