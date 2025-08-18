package com.handi.backend.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.handi.backend.converter.StringArrayConverter;
import com.vladmihalcea.hibernate.type.json.JsonType;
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
import org.hibernate.annotations.Type;

import java.time.LocalDateTime;
import java.util.Map;

@Entity
@Table(name = "medication_schedules")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class MedicationSchedules {
    // PK
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    // 환자 PK
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "senior_id", nullable = false)
    private Seniors senior;

    // 약 이름
    @Column(name = "medication_name", nullable = false)
    private String medicationName;

    // 투약 시작 날짜
    @Column(name = "medication_startdate")
    private String medicationStartdate;

    // 투약 종료 날짜
    @Column(name = "medication_enddate")
    private String medicationEnddate;

    // 생성 일자
    @Column(name = "created_at")
    private LocalDateTime createdAt;

    // 주의사항
    @Type(JsonType.class) // 핵심 매핑
    @Column(columnDefinition = "jsonb")
    @Schema(description = "주의사항", example = "식후 30분에 복용")
    private Map<String, Object> description;

    // 해당 약을 먹어야하는 시간
    @Schema(description = "투약 시간 배열", example = "[\"BEFORE_LUNCH\", \"AFTER_DINNER\"]")
    @Convert(converter = StringArrayConverter.class)
    @Column(name = "medication_times")
    private String[] medicationTime;

    // 삭제 여부
    @Schema(description = "삭제 여부", example = "false")
    @Column(name = "is_deleted")
    private Boolean isDeleted;

    // 생성일자 default
    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
}