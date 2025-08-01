package com.handi.backend.dto.organization;

import com.fasterxml.jackson.annotation.JsonFormat;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import lombok.*;
import org.springframework.format.annotation.DateTimeFormat;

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
