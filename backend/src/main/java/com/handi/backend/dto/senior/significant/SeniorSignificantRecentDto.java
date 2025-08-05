package com.handi.backend.dto.senior.significant;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.handi.backend.entity.Seniors;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class SeniorSignificantRecentDto {
    private Integer significantId;

    private Seniors senior;

    private String content;

    private Integer level;

    private String levelText;

    @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss")
    private LocalDateTime createdAt;

    public void setLevel(Integer level) {
        this.level = level;
        switch (level) {
            case 1:
                this.levelText = "위험";
                break;
            case 2:
                this.levelText = "경고";
                break;
            case 3:
                this.levelText = "안전";
                break;
            default:
                this.levelText = "알 수 없음";
        }
    }
}
