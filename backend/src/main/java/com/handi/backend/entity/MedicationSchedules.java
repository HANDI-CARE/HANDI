package com.handi.backend.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.handi.backend.util.StringArrayConverter;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import jakarta.persistence.Convert;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "medication_schedules")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@EntityListeners(AuditingEntityListener.class)
@Schema(description = "투약 스케줄")
public class MedicationSchedules {
    // PK
    @Schema(description = "투약 스케줄 ID")
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    // 환자 PK
    @Schema(description = "시니어 정보")
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "senior_id", nullable = false)
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler", "medicationSchedules"})
    private Seniors senior;

    // 약 이름
    @Schema(description = "약물 이름")
    @Column(name = "medication_name")
    private String medicationName;

    // 투약 시작 날짜
    @Schema(description = "투약 시작 일자")
    @Column(name = "medication_startdate")
    private LocalDate medicationStartdate;

    // 투약 종료 날짜
    @Schema(description = "투약 종료 일자")
    @Column(name = "medication_enddate")
    private LocalDate medicationEnddate;

    // 생성 일자
    @Schema(description = "생성 시각")
    @Column(name = "created_at", updatable = false)
    @CreatedDate
    private LocalDateTime createdAt;

    // 수정 시각
    @Schema(description = "수정 시각")
    @LastModifiedDate
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    // 주의사항
    @Schema(description = "주의사항")
    private String description;

    // 약품정보
    @Schema(description = "약품 정보")
    @Column(name = "medication_info")
    private String medicationInfo;

    // 해당 약을 먹어야하는 시간
    @Schema(description = "투약 시간 배열")
    @Convert(converter = StringArrayConverter.class)
    @Column(name = "medication_times")
    private String[] medicationTime;

    // 삭제 여부
    @Schema(description = "삭제 여부")
    @Column(name = "is_deleted")
    private Boolean isDeleted;

    // 생성일자 default
    @PrePersist
    protected void onCreate() {
        if (createdAt == null) {
            createdAt = LocalDateTime.now();
        }
        if (isDeleted == null) {
            isDeleted = false;
        }
    }

    // 수정 시각 default
    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}