package com.handi.backend.dto.admin;

import com.handi.backend.enums.Role;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import lombok.Data;

@Schema(description = "ADMIN 사용자 기관 코드 요청 DTO")
@Data
public class CodeSendRequestDto {
    @Schema(description = "소속 기관 ID", example = "1")
    @NotNull(message = "소속 기관 ID는 필수입니다")
    @Min(1)
    private Integer organizationId;

    @NotBlank(message = "휴대폰 번호는 필수입니다")
    @Pattern(regexp = "^01[0-9][0-9]{4}[0-9]{4}$", message = "휴대폰 번호 형식이 올바르지 않습니다 (01012345678)")
    @Schema(description = "휴대폰 번호", example = "01012345678")
    private String phoneNumber;

    @NotBlank(message = "사용자의 역할은 필수입니다")
    @Schema(description = "역할", example = "EMPLOYEE")
    private Role role;
}
