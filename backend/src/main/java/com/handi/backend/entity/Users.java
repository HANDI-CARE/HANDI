package com.handi.backend.entity;

import com.handi.backend.enums.Role;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Schema(description = "사용자")
@Entity
@Table(name = "users")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Users {
    @Schema(description = "PK")
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    // 소속기관
    @Schema(description = "소속기관", example = "1")
    @Column(name = "organization_id")
    private Integer organizationId;

    // Role ( EMPLOYEE, ADMIN, GUARDIAN )
    @Schema(description = "역할", example = "EMPLOYEE")
    @Column(nullable = false)
    @Enumerated(EnumType.STRING)
    private Role role;

    // email
    @Schema(description = "email")
    @Column(nullable = false)
    private String email;

    // 이름
    @Schema(description = "이름")
    @Column(nullable = false)
    private String name;

    // 소셜 프로바이더 ( google, kakao, naver 등 )
    @Schema(description = "소셜 프로바이더")
    @Column(name = "social_provider", nullable = false)
    private String socialProvider;

    // Role ( EMPLOYEE, ADMIN, GUARDIAN )
    @Schema(description = "역할")
    @Enumerated(EnumType.STRING)
    private Role role;

    // 전화번호
    @Schema(description = "전화번호")
    private String phone;

    // 주소
    @Schema(description = "주소")
    private String address;

    // 생성일자
    @Schema(description = "생성일자")
    @Column(name = "created_at")
    private LocalDateTime createdAt;

    // FCM Token
    @Schema(description = "FCM Token")
    @Column(name="fcm_token")
    private String fcmToken;

    // default = now();
    @PrePersist
    protected void onCreate() {
        if (isDeleted == null) {
            isDeleted = false;
        }
        if (createdAt == null) {
            createdAt = LocalDateTime.now();
        }
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        if (role != null) {
            return List.of(new SimpleGrantedAuthority("ROLE_" + role.name()));
        }
        return List.of(new SimpleGrantedAuthority("ROLE_USER"));
    }

    @Override
    public String getUsername() {
        return this.email;  // 로그인 식별자로 email 사용
    }

    @Override
    public String getPassword() {
        return null;
    }

    @Override
    public boolean isAccountNonExpired() {
        return true;
    }

    @Override
    public boolean isAccountNonLocked() {
        return true;
    }

    @Override
    public boolean isCredentialsNonExpired() {
        return true;
    }

    @Override
    public boolean isEnabled() {
        return !Boolean.TRUE.equals(isDeleted);
    }
}