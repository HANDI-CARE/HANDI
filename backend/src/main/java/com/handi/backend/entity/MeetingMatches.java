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

    @Schema(description = "상담 제목")
    @Column(name = "title")
    private String title;

    @Schema(description = "상담 분류", allowableValues = {"withEmployee", "withDoctor"})
    @Column(name = "meeting_type")
    private String meetingType;

    @Schema(description = "상담 내용")
    @Column(name = "content", columnDefinition = "TEXT")
    private String content;

    @Schema(description = "수정 시각")
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @Schema(description = "화상회의 코드")
    @Column(name = "code")
    private String code;

    @Schema(description = "Minio 저장 주소")
    @Column(name ="minioUrl")
    private String minioUrl;

    @Schema(description = "진료 분류")
    @Column(name = "classification")
    private String classification;

    @Schema(description = "병원 이름")
    @Column(name = "hosipital_name")
    private String hosipitalName;

    @Schema(description = "화상 채팅방 입장 가능 시간")
    @Column(name = "started_at")
    private LocalDateTime startedAt;

    @Schema(description = "화상 채팅방 입장 종료 시간")
    @Column(name = "ended_at")
    private LocalDateTime endedAt;


    @PrePersist
    protected void onCreate() {
        if (matchedAt == null) {
            matchedAt = LocalDateTime.now();
        }
        if (status == null) {
            status = "SCHEDULED";
        }
        if(meetingType == null){
            meetingType = "withEmployee";
        }
    }


}