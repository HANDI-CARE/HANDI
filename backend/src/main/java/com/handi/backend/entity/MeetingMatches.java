package com.handi.backend.entity;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Schema(description = "미팅 매칭 결과")
@Entity
@Table(name = "meeting_matches")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class MeetingMatches {
    
    @Schema(description = "매칭 ID (PK)")
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Schema(description = "간호사 사용자")
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "employee_id", nullable = false)
    private Users employee;

    @Schema(description = "보호자 사용자")
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "guardian_id", nullable = false)
    private Users guardian;

    @Schema(description = "시니어")
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "senior_id", nullable = false)
    private Seniors senior;

    @Schema(description = "매칭된 미팅 시간")
    @Column(name = "meeting_time", nullable = false)
    private LocalDateTime meetingTime;

    @Schema(description = "매칭 생성 시각")
    @Column(name = "matched_at", nullable = false)
    private LocalDateTime matchedAt;

    @Schema(description = "매칭 상태", allowableValues = {"SCHEDULED", "COMPLETED", "CANCELLED"})
    @Column(name = "status", nullable = false)
    private String status;

    @Schema(description = "매칭 알고리즘 정보")
    @Column(name = "algorithm_info")
    private String algorithmInfo;

    @PrePersist
    protected void onCreate() {
        if (matchedAt == null) {
            matchedAt = LocalDateTime.now();
        }
        if (status == null) {
            status = "SCHEDULED";
        }
    }
}