package com.handi.backend.dto.meeting;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class MeetingCreateRequestDto {

    // 간호사 id
    private Integer employeeId;

    // 보호자 id
    private Integer guardianId;

    // 환자 id
    private Integer seniorId;

    // 상담 시간
    private LocalDateTime meetingTime;

    // 상담 제목
    private String title;

}
