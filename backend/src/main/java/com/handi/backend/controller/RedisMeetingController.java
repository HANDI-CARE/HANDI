package com.handi.backend.controller;

import com.handi.backend.dto.meeting.MeetingScheduleRequestDto;
import com.handi.backend.service.RedisMeetingService;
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
import java.util.Map;

@RestController
@RequestMapping("/api/v1/meeting/redis")
@RequiredArgsConstructor
@Slf4j
@Tag(name = "Redis Meeting Management", description = "Redis 기반 미팅 데이터 관리")
public class RedisMeetingController {

    private final RedisMeetingService redisMeetingService;

    @PostMapping("/schedule")
    @Operation(
        summary = "미팅 스케줄 등록", 
        description = "간호사의 가능 시간 또는 보호자의 미팅 요청을 Redis에 저장합니다."
    )
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "등록 성공"),
        @ApiResponse(responseCode = "400", description = "잘못된 요청 데이터"),
        @ApiResponse(responseCode = "500", description = "서버 오류")
    })
    public ResponseEntity<Map<String, Object>> insertMeetingSchedule(
            @Parameter(description = "미팅 스케줄 등록 요청 데이터", required = true)
            @RequestBody MeetingScheduleRequestDto requestDto) {
        
        Map<String, Object> response = new HashMap<>();
        
        try {
            log.info("미팅 스케줄 등록 요청: userId={}, userType={}", 
                requestDto.getUserId(), requestDto.getUserType());
            
            // 입력 데이터 검증
            if (requestDto.getUserId() == null || 
                requestDto.getUserType() == null || 
                requestDto.getSeniors() == null || requestDto.getSeniors().isEmpty() ||
                requestDto.getAvailableTime() == null || requestDto.getAvailableTime().isEmpty()) {
                
                response.put("status", "error");
                response.put("message", "필수 데이터가 누락되었습니다.");
                return ResponseEntity.badRequest().body(response);
            }
            
            // Redis에 저장
            redisMeetingService.insertMeetingSchedule(requestDto);
            
            response.put("status", "success");
            response.put("message", "미팅 스케줄이 성공적으로 등록되었습니다.");
            response.put("userId", requestDto.getUserId());
            response.put("userType", requestDto.getUserType());
            response.put("seniorCount", requestDto.getSeniors().size());
            response.put("timeSlotCount", requestDto.getAvailableTime().size());
            
            log.info("미팅 스케줄 등록 완료: userId={}", requestDto.getUserId());
            
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            log.error("미팅 스케줄 등록 실패: userId={}", requestDto.getUserId(), e);
            response.put("status", "error");
            response.put("message", "미팅 스케줄 등록 중 오류가 발생했습니다: " + e.getMessage());
            return ResponseEntity.internalServerError().body(response);
        }
    }

    @GetMapping("/schedule/{key}")
    @Operation(
        summary = "스케줄 데이터 조회", 
        description = "Redis에 저장된 특정 키의 스케줄 데이터를 조회합니다."
    )
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "조회 성공"),
        @ApiResponse(responseCode = "500", description = "서버 오류")
    })
    public ResponseEntity<Map<String, Object>> getScheduleData(
            @Parameter(description = "조회할 Redis 키", example = "employee:schedule:1")
            @PathVariable String key) {
        
        Map<String, Object> response = new HashMap<>();
        
        try {
            String data = redisMeetingService.getScheduleData(key);
            
            if (data != null) {
                response.put("status", "success");
                response.put("key", key);
                response.put("data", data);
                response.put("message", "데이터 조회 성공");
            } else {
                response.put("status", "not_found");
                response.put("key", key);
                response.put("message", "해당 키에 대한 데이터가 없습니다.");
            }
            
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            log.error("스케줄 데이터 조회 실패: key={}", key, e);
            response.put("status", "error");
            response.put("message", "데이터 조회 중 오류가 발생했습니다: " + e.getMessage());
            return ResponseEntity.internalServerError().body(response);
        }
    }

    @GetMapping("/guardian/senior/{seniorId}")
    @Operation(
        summary = "시니어별 보호자 요청 조회", 
        description = "특정 시니어에 대한 보호자의 미팅 요청을 조회합니다."
    )
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "조회 성공"),
        @ApiResponse(responseCode = "404", description = "요청 없음"),
        @ApiResponse(responseCode = "500", description = "서버 오류")
    })
    public ResponseEntity<Map<String, Object>> getGuardianRequestBySenior(
            @Parameter(description = "시니어 ID", example = "1")
            @PathVariable Integer seniorId) {
        
        Map<String, Object> response = new HashMap<>();
        
        try {
            String data = redisMeetingService.getGuardianRequestBySenior(seniorId);
            
            if (data != null) {
                response.put("status", "success");
                response.put("seniorId", seniorId);
                response.put("guardianRequest", data);
                response.put("message", "보호자 요청 조회 성공");
            } else {
                response.put("status", "not_found");
                response.put("seniorId", seniorId);
                response.put("message", "해당 시니어에 대한 보호자 요청이 없습니다.");
            }
            
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            log.error("보호자 요청 조회 실패: seniorId={}", seniorId, e);
            response.put("status", "error");
            response.put("message", "보호자 요청 조회 중 오류가 발생했습니다: " + e.getMessage());
            return ResponseEntity.internalServerError().body(response);
        }
    }

    @GetMapping("/health")
    @Operation(
        summary = "Redis 헬스체크", 
        description = "Redis 연결 상태를 확인합니다."
    )
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "정상"),
        @ApiResponse(responseCode = "500", description = "서버 오류")
    })
    public ResponseEntity<Map<String, Object>> checkRedisHealth() {
        Map<String, Object> response = new HashMap<>();
        
        try {
            boolean isHealthy = redisMeetingService.isRedisHealthy();
            
            response.put("status", isHealthy ? "UP" : "DOWN");
            response.put("service", "Redis Meeting Service");
            response.put("timestamp", java.time.LocalDateTime.now());
            response.put("message", isHealthy ? "Redis 연결 정상" : "Redis 연결 실패");
            
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            log.error("Redis 헬스체크 실패", e);
            response.put("status", "ERROR");
            response.put("message", "헬스체크 중 오류 발생: " + e.getMessage());
            return ResponseEntity.internalServerError().body(response);
        }
    }
}