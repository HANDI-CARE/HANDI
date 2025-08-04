package com.handi.backend.dto.organization;

import com.fasterxml.jackson.annotation.JsonFormat;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.*;

import java.time.LocalTime;

@Schema(description = "소속기관 응답 DTO")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class OrganizationResponseDto {
    @Schema(description = "소속기관 ID")
    private Integer id;

    @Schema(description = "소속기관명")
    private String name;

    // Json 요청 처리시 JsonFormat annotation을 사용함
    @JsonFormat(pattern = "HH:mm")
    @Schema(description = "아침시간")
    private LocalTime breakfastTime;

    @JsonFormat(pattern = "HH:mm")
    @Schema(description = "점심시간")
    private LocalTime lunchTime;

    @JsonFormat(pattern = "HH:mm")
    @Schema(description = "저녁시간")
    private LocalTime dinnerTime;

    @JsonFormat(pattern = "HH:mm")
    @Schema(description = "취침시간")
    private LocalTime sleepTime;
}
