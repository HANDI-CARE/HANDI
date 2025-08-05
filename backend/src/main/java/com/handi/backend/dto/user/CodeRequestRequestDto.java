package com.handi.backend.dto.user;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.*;
import lombok.Data;

@Schema(description = "사용자 인증 코드 요청 DTO")
@Data
public class CodeRequestRequestDto {
    @Schema(description = "소속 기관 ID", example = "1")
    @NotNull(message = "소속 기관 ID는 필수입니다")
    @Min(1)
    private Integer organizationId;

    @NotBlank(message = "휴대폰 번호는 필수입니다")
    @Pattern(regexp = "^01[0-9][0-9]{4}[0-9]{4}$", message = "휴대폰 번호 형식이 올바르지 않습니다 (01012345678)")
    @Schema(description = "휴대폰 번호", example = "01012345678")
    private String phoneNumber;
}
