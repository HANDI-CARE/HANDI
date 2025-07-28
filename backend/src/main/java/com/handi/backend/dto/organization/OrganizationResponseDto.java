package com.handi.backend.dto.organization;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.*;

@Schema(description = "소속기관 응답 DTO")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@ToString
public class OrganizationResponseDto {
    @Schema(description = "소속기관명")
    private String name;

    @Schema(description = "아침시간")
    private String breakfastTime;

    @Schema(description = "점심시간")
    private String lunchTime;

    @Schema(description = "저녁시간")
    private String dinnerTime;

    @Schema(description = "취침시간")
    private String sleepTime;
}
