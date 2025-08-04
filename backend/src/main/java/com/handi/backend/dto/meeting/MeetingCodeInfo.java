package com.handi.backend.dto.meeting;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class MeetingCodeInfo {
    private Integer meetingId;
    private Integer employeeId;
    private Integer guardianId;
    private Integer seniorId;
    private String seniorName;
}
