package com.handi.backend.dto.user;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.handi.backend.enums.Role;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Schema(description = "유저 응답 DTO")
@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class UserResponseDto {
    @Schema(description = "유저 ID")
    private Integer id;

    @Schema(description = "유저 OAuth ID")
    private Integer oauthUserId;

    @Schema(description = "소속기관 ID")
    private Integer organizationId;

    @Schema(description = "소속기관 인가 여부")
    private Boolean isApproved;

    @Schema(description = "역할")
    private Role role;

    @Schema(description = "이름")
    private String name;

    @Schema(description = "이메일")
    private String email;

    @Schema(description = "휴대폰 번호")
    private String phoneNumber;

    @Schema(description = "프로필 이미지 URL")
    private String profileImageUrl;

    @Schema(description = "주소")
    private String address;

    @Schema(description = "FCM Token")
    private String fcmToken;

    // ISO 8601 형식
    @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss")
    @Schema(description = "생성일자")
    private LocalDateTime createdAt;

    @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss")
    @Schema(description = "수정일자")
    private LocalDateTime updatedAt;

    @Schema(description = "추가 정보 기입이 필요한 경우")
    private Boolean needsAdditionalInfo;
}
