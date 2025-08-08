package com.handi.backend.controller;

import com.handi.backend.dto.meeting.MatchedMeeting;
import com.handi.backend.service.MeetingMatchingService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/meeting/matching")
@RequiredArgsConstructor
@Slf4j
@Tag(name = "Meeting Matching", description = "간호사-보호자 미팅 매칭 시스템")
public class MeetingMatchingController {

    private final MeetingMatchingService meetingMatchingService;

    @PostMapping("/execute")
    @Operation(
        summary = "미팅 매칭 실행", 
        description = "특정 날짜에 대해 간호사와 보호자 간의 최적 매칭을 수행합니다. 백트래킹 알고리즘을 사용하여 최대 매칭 수를 찾습니다."
    )
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "매칭 성공"),
        @ApiResponse(responseCode = "400", description = "잘못된 날짜 형식"),
        @ApiResponse(responseCode = "500", description = "서버 오류")
    })
    public ResponseEntity<Map<String, Object>> executeMatching(
            @Parameter(
                description = "매칭할 날짜 (YYYY-MM-DD 형식)", 
                example = "2025-06-05",
                required = true
            )
            @RequestParam String targetDate) {
        
        Map<String, Object> response = new HashMap<>();
        
        try {
            log.info("미팅 매칭 실행 시작: 날짜={}", targetDate);
            
            // 날짜 형식 검증
            if (!isValidDateFormat(targetDate)) {
                response.put("status", "error");
                response.put("message", "날짜 형식이 올바르지 않습니다. YYYY-MM-DD 형식을 사용해주세요.");
                response.put("targetDate", targetDate);
                return ResponseEntity.badRequest().body(response);
            }
            
            // 매칭 실행
            List<MatchedMeeting> matchedMeetings = meetingMatchingService.performMatching(targetDate);
            
            response.put("status", "success");
            response.put("targetDate", targetDate);
            response.put("totalMatches", matchedMeetings.size());
            response.put("matchedMeetings", matchedMeetings);
            response.put("message", matchedMeetings.isEmpty() ? 
                "해당 날짜에 매칭 가능한 일정이 없습니다." : 
                "매칭이 성공적으로 완료되었습니다.");
            
            log.info("미팅 매칭 실행 완료: 날짜={}, 매칭 수={}", targetDate, matchedMeetings.size());
            
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            log.error("미팅 매칭 실행 중 오류 발생: 날짜={}", targetDate, e);
            response.put("status", "error");
            response.put("message", "매칭 실행 중 오류가 발생했습니다: " + e.getMessage());
            response.put("targetDate", targetDate);
            return ResponseEntity.internalServerError().body(response);
        }
    }

    @GetMapping("/status")
    @Operation(
        summary = "매칭 시스템 상태 조회", 
        description = "현재 Redis에 저장된 매칭 대기 데이터의 상태를 조회합니다."
    )
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "상태 조회 성공"),
        @ApiResponse(responseCode = "500", description = "서버 오류")
    })
    public ResponseEntity<Map<String, Object>> getMatchingStatus() {
        Map<String, Object> response = new HashMap<>();
        
        try {
            // TODO: Redis에서 현재 대기 중인 간호사/보호자 데이터 통계 조회
            response.put("status", "success");
            response.put("message", "매칭 시스템이 정상 동작 중입니다.");
            response.put("timestamp", java.time.LocalDateTime.now());
            
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            log.error("매칭 상태 조회 중 오류 발생", e);
            response.put("status", "error");
            response.put("message", "매칭 상태 조회 중 오류가 발생했습니다: " + e.getMessage());
            return ResponseEntity.internalServerError().body(response);
        }
    }

    /**
     * 날짜 형식 검증 (YYYY-MM-DD)
     */
    private boolean isValidDateFormat(String date) {
        if (date == null || date.length() != 10) {
            return false;
        }
        
        try {
            String[] parts = date.split("-");
            if (parts.length != 3) {
                return false;
            }
            
            int year = Integer.parseInt(parts[0]);
            int month = Integer.parseInt(parts[1]);
            int day = Integer.parseInt(parts[2]);
            
            return year >= 2020 && year <= 2030 && 
                   month >= 1 && month <= 12 && 
                   day >= 1 && day <= 31;
        } catch (NumberFormatException e) {
            return false;
        }
    }
}