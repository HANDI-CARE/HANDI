package com.handi.backend.dto.senior;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.handi.backend.enums.Gender;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Schema(description = "시니어 응답 DTO")
@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class SeniorResponseDto {
    @Schema(description = "시니어 ID", example = "1")
    private Integer id;

    @Schema(description = "소속기관 ID", example = "1")
    private Integer organizationId;

    @Schema(description = "소속기관명", example = "하는대학요양원")
    private String organizationName;

    @Schema(description = "시니어 이름", example = "김할머니")
    private String name;

    @JsonFormat(pattern = "yyyy-MM-dd")
    @Schema(description = "생년월일", example = "1930-01-01")
    private LocalDate birthDate;

    @Schema(description = "성별", example = "FEMALE")
    private Gender gender;
    
    @JsonFormat(pattern = "yyyy-MM-dd")
    @Schema(description = "입소일자", example = "2024-01-01")
    private LocalDate admissionDate;

    @JsonFormat(pattern = "yyyy-MM-dd")
    @Schema(description = "퇴소일자", example = "2024-12-31")
    private LocalDate dischargeDate;

    @Schema(description = "기타 메모", example = "특별한 주의사항")
    private String note;

    @Schema(description = "활성 상태", example = "true")
    private Boolean isActive;

    @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss")
    @Schema(description = "생성일자", example = "2025-08-06T12:34:56")
    private LocalDateTime createdAt;

    @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss")
    @Schema(description = "수정일자", example = "2025-08-06T12:34:56")
    private LocalDateTime updatedAt;

    @Schema(description = "나이 (계산된 값)", example = "95")
    private Integer age;
}