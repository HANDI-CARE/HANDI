package com.handi.backend.controller;

import com.handi.backend.dto.common.CommonResponseDto;
import com.handi.backend.entity.MeetingMatches;
import com.handi.backend.service.MeetingCodeScheduleService;
import io.swagger.v3.oas.annotations.Operation;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@RequestMapping("api/v1/meeting/code")
@Slf4j
public class MeetingCodeController {

    private final MeetingCodeScheduleService meetingCodeScheduleService;

    @PostMapping("/{meetingId}")
    @Operation(summary = "수동 상담 코드 생성", description = "자동 매칭이 아닌 수동으로 상담을 잡은 경우 코드를 바로 생성하도록 구현")
    public ResponseEntity<CommonResponseDto<MeetingMatches>> createMeetingCode(
            @PathVariable Integer meetingId){
        
        log.info("수동 상담 코드 생성 요청 : {}", meetingId);

        MeetingMatches meetingMatches = meetingCodeScheduleService.createCodeById(meetingId);
        
        return ResponseEntity.ok().body(CommonResponseDto.success("코드가 성공적으로 생성되었습니다.", meetingMatches));
        
    }
}
