package com.handi.backend.dto.oauthUser;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.handi.backend.entity.OauthUsers;
import com.handi.backend.enums.Role;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.NonNull;

import java.time.LocalDateTime;

@Schema(description = "OAuth 유저 응답 DTO")
@Data
@AllArgsConstructor
@NoArgsConstructor
public class OauthUserResponseDto {
    @Schema(description = "ID")
    private Integer id;

    @Schema(description = "이름")
    private String name;

    @Schema(description = "이메일")
    private String email;

    @Schema(description = "휴대폰 번호")
    private String phoneNumber;

    @Schema(description = "프로필 이미지 URL")
    private String profileImageUrl;

    // ISO 8601 형식
    @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss")
    @Schema(description = "생성일자")
    private LocalDateTime createdAt;
}
