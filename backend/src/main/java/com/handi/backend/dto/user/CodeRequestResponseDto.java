package com.handi.backend.dto.user;

import com.fasterxml.jackson.annotation.JsonFormat;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Schema(description = "기관별 코드 생성 응답 DTO")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class CodeRequestResponseDto {
    @Schema(description = "기관 ID")
    private Integer organizationId;

    @Schema(description = "만료 기한")
    private Integer expiresIn;

    // ISO 8601 형식
    @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss")
    @Schema(description = "만료 시각")
    private LocalDateTime expiresAt;

    @Schema(description = "보조 유저 메시지")
    private String userMessage;
}
