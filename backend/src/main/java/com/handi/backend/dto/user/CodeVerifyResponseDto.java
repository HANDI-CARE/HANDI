package com.handi.backend.dto.user;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Schema(description = "사용자 인증 코드 응답 DTO")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class CodeVerifyResponseDto {
    @Schema(description = "일치 여부")
    private Boolean isVerified;

    @Schema(description = "보조 유저 메시지")
    private String userMessage;
}
