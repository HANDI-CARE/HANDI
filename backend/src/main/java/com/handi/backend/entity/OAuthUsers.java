package com.handi.backend.entity;

import com.handi.backend.enums.SocialProvider;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Schema(description = "OAuth 계정")
@Entity
@Table(name = "o_auth_users")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class OAuthUsers {
    @Schema(description = "PK")
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    // 소셜 프로바이더 ( google, kakao, naver )
    @Schema(description = "소셜 로그인 프로바이더")
    @Column(name = "social_provider", nullable = false)
    @Enumerated(EnumType.STRING)
    private SocialProvider socialProvider;

    @Schema(description = "소셜 로그인 프로바이더 user ID")
    @Column(name = "provider_user_id", nullable = false)
    private String providerUserId;

    @Schema(description = "email")
    private String email;

    @Schema(description = "이름")
    private String name;

    @Schema(description = "휴대폰 번호")
    @Column(name = "phone_number")
    private String phoneNumber;

    @Schema(description = "프로필 이미지 URL")
    @Column(name = "profile_image_url")
    private String profileImageUrl;

    @Schema(description = "생성일자")
    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @Schema(description = "삭제 여부")
    @Column(name = "is_deleted")
    private Boolean isDeleted;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        isDeleted = false;
    }
}