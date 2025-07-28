package com.handi.backend.dto.organization;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.*;

import java.time.LocalTime;

@Schema(description = "소속기관 요청 DTO")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@ToString
public class OrganizationRequestDto {
    @NotBlank(message="기관명은 필수입니다.")
    @Size(min = 3, max = 25, message="기관명은 3~25자여야 합니다.")
    @Valid()
    @Schema(description = "소속기관명")
    private String name;

    @Schema(description = "아침시간")
    private LocalTime breakfastTime;

    @Schema(description = "점심시간")
    private LocalTime lunchTime;

    @Schema(description = "저녁시간")
    private LocalTime dinnerTime;

    @Schema(description = "취침시간")
    private LocalTime sleepTime;
}
