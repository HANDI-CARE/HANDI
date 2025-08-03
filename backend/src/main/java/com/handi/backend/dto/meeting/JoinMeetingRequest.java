package com.handi.backend.dto.meeting;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class JoinMeetingRequest {
    private String meetingCode;
    private Integer userId;
    private String userType;
}
