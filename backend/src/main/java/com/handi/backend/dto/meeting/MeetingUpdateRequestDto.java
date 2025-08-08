package com.handi.backend.dto.meeting;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Schema(description = "상담 수정 요청 DTO")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class MeetingUpdateRequestDto {

    @Schema(description = "상담 제목", example = "진료 내용 보완")
    private String title;

    @Schema(description = "상담 내용", example = "상세 증상 및 복약 지도 내용 추가")
    private String content;

}
