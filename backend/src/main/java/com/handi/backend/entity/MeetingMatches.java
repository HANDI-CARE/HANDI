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

import java.time.LocalDateTime;

@Schema(description = "미팅 매칭 결과")
@Entity
@Table(name = "meeting_matches")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@EntityListeners(AuditingEntityListener.class)
public class MeetingMatches {

    @Schema(description = "매칭 ID (PK)", example = "1")
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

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

    @Schema(description = "매칭된 미팅 시간", example = "2024-01-15T14:00:00")
    @Column(name = "meeting_time", nullable = false)
    private LocalDateTime meetingTime;

    @Schema(description = "매칭 생성 시각", example = "2024-01-15T10:00:00")
    @CreatedDate
    @Column(name = "matched_at", nullable = false, updatable = false)
    private LocalDateTime matchedAt;

    @Schema(description = "생성 시각", example = "2024-01-15T10:00:00")
    @CreatedDate
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @Schema(description = "매칭 상태", allowableValues = {"SCHEDULED", "COMPLETED", "CANCELLED"}, example = "SCHEDULED")
    @LastModifiedDate
    @Column(nullable = false)
    private String status;

    @Schema(description = "매칭 알고리즘 정보", example = "시니어 선호도 및 사용가능 시간 기반 매칭")
    @Column(name = "algorithm_info")
    private String algorithmInfo;

    @Schema(description = "상담 제목", example = "주간 건강상담")
    private String title;

    @Schema(description = "상담 분류", allowableValues = {"withEmployee", "withDoctor"}, example = "withEmployee")
    @Column(name = "meeting_type")
    private String meetingType;

    @Schema(description = "상담 내용", example = "주간 전반적인 건강상태 점검 및 상담")
    @Column(length = 5000)
    private String content;

    @Schema(description = "수정 시각", example = "2024-01-15T10:30:00")
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @Schema(description = "화상회의 코드", example = "MEET123456")
    private String code;

    @Schema(description = "Minio 저장 주소", example = "minio://bucket/meeting-recordings/20240115_140000.mp4")
    @Column(name = "minio_url")
    private String minioUrl;

    @Schema(description = "진료 분류", example = "일반상담")
    private String classification;

    @Schema(description = "병원 이름", example = "한디요양병원")
    @Column(name = "hosipital_name")
    private String hosipitalName;

    @Schema(description = "화상 채팅방 입장 가능 시간", example = "2024-01-15T13:50:00")
    @Column(name = "started_at")
    private LocalDateTime startedAt;

    @Schema(description = "화상 채팅방 입장 종료 시간", example = "2024-01-15T15:00:00")
    @Column(name = "ended_at")
    private LocalDateTime endedAt;

    // 삭제 여부
    @Schema(description = "삭제 여부", example = "false")
    @Column(name = "is_deleted")
    private Boolean isDeleted;


    @PrePersist
    protected void onCreate() {
        if (matchedAt == null) {
            matchedAt = LocalDateTime.now();
        }
        if (createdAt == null) {
            createdAt = LocalDateTime.now();
        }
        if (status == null) {
            status = "SCHEDULED";
        }
        if (meetingType == null) {
            meetingType = "withEmployee";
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