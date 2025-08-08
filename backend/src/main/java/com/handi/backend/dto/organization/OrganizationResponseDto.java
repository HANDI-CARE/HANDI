package com.handi.backend.dto.organization;

import com.fasterxml.jackson.annotation.JsonFormat;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.*;

import java.time.LocalDateTime;
import java.time.LocalTime;

@Schema(description = "소속기관 응답 DTO")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class OrganizationResponseDto {
    @Schema(description = "소속기관 ID", example = "1")
    private Integer id;

    @Schema(description = "소속기관명", example = "하는대학요양원")
    private String name;

    // Json 요청 처리시 JsonFormat annotation을 사용함
    @JsonFormat(pattern = "HH:mm")
    @Schema(description = "아침시간", example = "08:00")
    private LocalTime breakfastTime;

    @JsonFormat(pattern = "HH:mm")
    @Schema(description = "점심시간", example = "12:30")
    private LocalTime lunchTime;

    @JsonFormat(pattern = "HH:mm")
    @Schema(description = "저녁시간", example = "18:00")
    private LocalTime dinnerTime;

    @JsonFormat(pattern = "HH:mm")
    @Schema(description = "취침시간", example = "21:30")
    private LocalTime sleepTime;

    @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss")
    @Schema(description = "생성일자")
    private LocalDateTime createdAt;

    @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss")
    @Schema(description = "수정일자")
    private LocalDateTime updatedAt;
}
