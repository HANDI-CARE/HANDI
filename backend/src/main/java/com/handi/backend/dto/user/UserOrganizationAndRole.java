package com.handi.backend.dto.user;

import com.handi.backend.enums.Role;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Schema(description = "기관 발행 코드 검증 후 응답 DTO")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class UserOrganizationAndRole {
    @Schema(description = "기관 ID", example = "1")
    private Integer organizationId;

    @Schema(description = "역할", example = "EMPLOYEE")
    private Role role;
}
