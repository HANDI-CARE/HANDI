package com.handi.backend.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.handi.backend.util.StringArrayConverter;
import com.vladmihalcea.hibernate.type.json.JsonType;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import jakarta.persistence.Convert;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.annotations.Type;
import org.hibernate.type.SqlTypes;

import java.time.LocalDate;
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
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler", "medicationSchedules"})
    private Seniors senior;

    // 약 이름
    @Column(name = "medication_name")
    private String medicationName;

    // 투약 시작 날짜
    @Column(name = "medication_startdate")
    private LocalDate medicationStartdate;

    // 투약 종료 날짜
    @Column(name = "medication_enddate")
    private LocalDate medicationEnddate;

    // 생성 일자
    @Column(name = "created_at")
    private LocalDateTime createdAt;

    // 주의사항
    @Type(JsonType.class) // 핵심 매핑
    @Column(columnDefinition = "jsonb")
    private Map<String, Object> description;

    // 약품정보
//    @Column(name = "medication_info")
//    private String medicationInfo;

    // 해당 약을 먹어야하는 시간
    @Convert(converter = StringArrayConverter.class)
    @Column(name = "medication_times")
    private String[] medicationTime;

    // 생성일자 default
    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
}