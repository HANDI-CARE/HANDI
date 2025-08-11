package com.handi.backend.entity;

import com.handi.backend.enums.ConsultationStatus;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDateTime;

@Entity
@Table(name = "consultations")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@EntityListeners(AuditingEntityListener.class)
@Schema(description = "상담 정보")
public class Consultations {
    // PK
    @Schema(description = "상담 ID", example = "1")
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // 사용자 확정 스케줄 PK
    @Schema(description = "자동 스케줄 매치 정보")
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "auto_schedule_match_id", nullable = false)
    private AutoScheduleMatches autoScheduleMatch;

    // 상담 제목
    @Schema(description = "상담 제목", example = "주간 건강상담")
    @Column(name = "title")
    private String title;

    // 병원 분류
    @Schema(description = "병원 분류", example = "내과")
    @Column(name = "classification")
    private String classification;

    // 상담 내용 정리 ( whisper AI 사용 )
    @Schema(description = "상담 내용", example = "당단 및 혈압 관리에 대한 상담을 진행했습니다.")
    private String content;

    // 화상 회의 코드
    @Schema(description = "화상 회의 코드", example = "CONSULT789")
    private String code;

    // 생성 시각
    @Schema(description = "생성 시각", example = "2024-01-15T10:00:00")
    @CreatedDate
    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;

    // 수정 시각
    @Schema(description = "수정 시각", example = "2024-01-15T10:30:00")
    @LastModifiedDate
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    // 상태 ( PENDING, CONDUCTED, CANCELED )
    @Schema(description = "상담 상태", allowableValues = {"PENDING", "CONDUCTED", "CANCELED"}, example = "PENDING")
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ConsultationStatus status;

    // 삭제 여부
    @Schema(description = "삭제 여부", example = "false")
    @Column(name = "is_deleted")
    private Boolean isDeleted;

    // 생성시각 default
    @PrePersist
    protected void onCreate() {
        if (createdAt == null) {
            createdAt = LocalDateTime.now();
        }
        if (isDeleted == null) {
            isDeleted = false;
        }
    }

    // 수정시각 default
    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}