package com.handi.backend.entity;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "vital_signs")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@EntityListeners(AuditingEntityListener.class)
@Schema(description = "활력징후 정보")
public class VitalSigns {
    // PK
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Schema(description = "활력징후 ID")
    private Integer id;

    // 환자 PK
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "senior_id", nullable = false)
    @Schema(description = "시니어 정보")
    private Seniors senior;

    // 최고 혈압
    @Schema(description = "최고 혈압 (mmHg)")
    private Integer systolic;

    // 최저 혈압
    @Schema(description = "최저 혈압 (mmHg)")
    private Integer diastolic;

    // 혈당
    @Column(name = "blood_glucose")
    @Schema(description = "혈당 (mg/dL)")
    private Integer bloodGlucose;

    // 체온
    @Column(precision = 4, scale = 1)
    @Schema(description = "체온 (°C)")
    private BigDecimal temperature;

    // 키
    @Column(precision = 4, scale = 1)
    @Schema(description = "키 (cm)")
    private BigDecimal height;

    // 몸무게
    @Column(precision = 4, scale = 1)
    @Schema(description = "몸무게 (kg)")
    private BigDecimal weight;

    // 측정일자
    @Schema(description = "활력징후 측정일자")
    @Column(name = "measured_date")
    private LocalDate measuredDate;
    // 생성 시각
    @Schema(description = "생성 시각")
    @CreatedDate
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    // 수정 시각
    @Schema(description = "수정 시각")
    @LastModifiedDate
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    // 삭제 여부
    @Schema(description = "삭제 여부")
    @Column(name = "is_deleted")
    private Boolean isDeleted;

    //  default
    @PrePersist
    protected void onCreate() {
        if (createdAt == null) {
            createdAt = LocalDateTime.now();
        }
        if (isDeleted == null) {
            isDeleted = false;
        }
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}