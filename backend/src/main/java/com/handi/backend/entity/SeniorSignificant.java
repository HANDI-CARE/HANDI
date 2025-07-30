package com.handi.backend.entity;

import com.handi.backend.enums.Level;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Entity
@Table(name = "senior_significant")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class SeniorSignificant {
    // PK
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    // 환자 PK
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "senior_id", nullable = false)
    private Seniors senior;

    // 내용
    private String content;

    // 중요도 ( 1:위험 , 2: 경고,  3:안전 )
    @Column(name = "level")
    private Integer level;

    // 생성 시간
    @Column(name = "created_at")
    private LocalDateTime createdAt;

    // 삭제 여부
    @Column(name = "isdeleted")
    private Boolean isDeleted;

    // 생성 시간 default
    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
}