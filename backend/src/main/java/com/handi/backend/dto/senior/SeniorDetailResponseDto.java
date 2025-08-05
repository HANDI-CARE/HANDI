package com.handi.backend.dto.senior;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.handi.backend.enums.Gender;
import com.handi.backend.enums.Role;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Schema(description = "시니어 상세 응답 DTO")
@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class SeniorDetailResponseDto {
    @Schema(description = "시니어 ID")
    private Integer id;

    @Schema(description = "소속기관 ID")
    private Integer organizationId;

    @Schema(description = "소속기관명")
    private String organizationName;

    @Schema(description = "시니어 이름")
    private String name;

    @JsonFormat(pattern = "yyyy-MM-dd")
    @Schema(description = "생년월일")
    private LocalDate birthDate;

    @Schema(description = "성별")
    private Gender gender;


    @JsonFormat(pattern = "yyyy-MM-dd")
    @Schema(description = "입소일자")
    private LocalDate admissionDate;

    @JsonFormat(pattern = "yyyy-MM-dd")
    @Schema(description = "퇴소일자")
    private LocalDate dischargeDate;

    @Schema(description = "기타 메모")
    private String note;

    @Schema(description = "활성 상태")
    private Boolean isActive;

    @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss")
    @Schema(description = "생성일자")
    private LocalDateTime createdAt;

    @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss")
    @Schema(description = "수정일자")
    private LocalDateTime updatedAt;

    @Schema(description = "나이 (계산된 값)")
    private Integer age;

    @Schema(description = "관련 사용자 목록")
    private List<RelatedUserDto> relatedUsers;

    @Schema(description = "관련 사용자 정보")
    @Data
    @Builder
    @AllArgsConstructor
    @NoArgsConstructor
    public static class RelatedUserDto {
        @Schema(description = "사용자 ID")
        private Integer userId;

        @Schema(description = "사용자 이름")
        private String userName;

        @Schema(description = "사용자 이메일")
        private String userEmail;

        @Schema(description = "휴대폰 번호")
        private String phoneNumber;

        @Schema(description = "역할 (EMPLOYEE, GUARDIAN)")
        private Role role;

        @Schema(description = "프로필 이미지 URL")
        private String profileImageUrl;

        @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss")
        @Schema(description = "관계 생성일자")
        private LocalDateTime relationCreatedAt;
    }
}