package com.handi.backend.dto.organization;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import lombok.*;

import java.time.LocalTime;

@Schema(description = "소속기관 요청 DTO")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@ToString
public class OrganizationRequestDto {
    @NotBlank(message = "기관명은 필수입니다.")
    @Size(min = 3, max = 25, message = "기관명은 3~25자여야 합니다.")
    @Valid()
    @Schema(description = "소속기관명")
    private String name;

    @Pattern(regexp = "^([01]?[0-9]|2[0-3]):[0-5][0-9]$", message = "시간 형식이 올바르지 않습니다 (HH:mm)")
    @Schema(description = "아침시간")
    private LocalTime breakfastTime;

    @Pattern(regexp = "^([01]?[0-9]|2[0-3]):[0-5][0-9]$", message = "시간 형식이 올바르지 않습니다 (HH:mm)")
    @Schema(description = "점심시간")
    private LocalTime lunchTime;

    @Pattern(regexp = "^([01]?[0-9]|2[0-3]):[0-5][0-9]$", message = "시간 형식이 올바르지 않습니다 (HH:mm)")
    @Schema(description = "저녁시간")
    private LocalTime dinnerTime;

    @Pattern(regexp = "^([01]?[0-9]|2[0-3]):[0-5][0-9]$", message = "시간 형식이 올바르지 않습니다 (HH:mm)")
    @Schema(description = "취침시간")
    private LocalTime sleepTime;
}
