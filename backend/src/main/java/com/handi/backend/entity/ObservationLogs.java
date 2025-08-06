package com.handi.backend.entity;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDateTime;

@Entity
@Table(name = "observation_logs")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@EntityListeners(AuditingEntityListener.class)
@Schema(description = "관찰 일지")
public class ObservationLogs {
    // PK
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Schema(description = "관찰 일지 ID")
    private Integer id;

    // 환자 PK
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "senior_id", nullable = false)
    @Schema(description = "시니어 정보")
    private Seniors senior;

    // 내용
    @Schema(description = "관찰 내용")
    private String content;

    // 중요도 ( 1:위험 , 2: 경고,  3:안전 )
    @Column(name = "level")
    @Schema(description = "중요도 (1:위험, 2:경고, 3:안전)")
    private Integer level;

    // 생성 시각
    @Schema(description = "생성 시각")
    @CreatedDate
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    // 삭제 여부
    @Column(name = "is_deleted")
    @Schema(description = "삭제 여부")
    private Boolean isDeleted;

    // 생성 시간 default
    @PrePersist
    protected void onCreate() {

    }
}