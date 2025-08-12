package com.handi.backend.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.handi.backend.dto.meeting.EmployeeScheduleData;
import com.handi.backend.dto.meeting.GuardianRequestData;
import com.handi.backend.dto.meeting.MeetingScheduleRequestDto;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.concurrent.TimeUnit;

@Service
@RequiredArgsConstructor
@Slf4j
public class RedisMeetingService {

    private final RedisTemplate<String, Object> redisTemplate;
    private final ObjectMapper objectMapper;

    private static final long DEFAULT_TTL_DAYS = 7; // 7일 TTL

    /**
     * 미팅 스케줄 데이터를 Redis에 저장
     */
    public void insertMeetingSchedule(MeetingScheduleRequestDto requestDto) {
        try {
            String userType = requestDto.getUserType().toLowerCase();
            
            if ("employee".equals(userType)) {
                insertEmployeeSchedule(requestDto);
            } else if ("guardian".equals(userType)) {
                insertGuardianRequest(requestDto);
            } else {
                throw new IllegalArgumentException("지원하지 않는 사용자 타입입니다: " + userType);
            }
            
        } catch (Exception e) {
            log.error("미팅 스케줄 저장 중 오류: {}", e.getMessage(), e);
            throw new RuntimeException("미팅 스케줄 저장에 실패했습니다.", e);
        }
    }

    /**
     * 간호사 스케줄 데이터 저장
     */
    private void insertEmployeeSchedule(MeetingScheduleRequestDto requestDto) {
        try {
            String key = "employee:schedule:" + requestDto.getUserId();
            
            EmployeeScheduleData scheduleData = new EmployeeScheduleData();
            scheduleData.setSeniors(requestDto.getSeniors());
            scheduleData.setAvailableTime(requestDto.getAvailableTime());
            scheduleData.setCreatedAt(LocalDateTime.now().format(DateTimeFormatter.ISO_LOCAL_DATE_TIME));
            scheduleData.setExpiresAt(LocalDateTime.now().plusDays(DEFAULT_TTL_DAYS).format(DateTimeFormatter.ISO_LOCAL_DATE_TIME));
            
            String jsonData = objectMapper.writeValueAsString(scheduleData);
            redisTemplate.opsForValue().set(key, jsonData, DEFAULT_TTL_DAYS, TimeUnit.DAYS);
            
            log.info("간호사 스케줄 저장 완료: userId={}, key={}", requestDto.getUserId(), key);
            
        } catch (Exception e) {
            log.error("간호사 스케줄 저장 실패: userId={}", requestDto.getUserId(), e);
            throw new RuntimeException("간호사 스케줄 저장에 실패했습니다.", e);
        }
    }

    /**
     * 보호자 요청 데이터 저장 (시니어별)
     */
    private void insertGuardianRequest(MeetingScheduleRequestDto requestDto) {
        try {
            // 각 시니어별로 별도 키로 저장
            for (Integer seniorId : requestDto.getSeniors()) {
                String key = "senior:request:" + seniorId;
                
                GuardianRequestData requestData = new GuardianRequestData();
                requestData.setUserId(requestDto.getUserId());
                requestData.setAvailableTime(requestDto.getAvailableTime());
                requestData.setUrgency("MEDIUM"); // 기본값
                requestData.setRequestedAt(LocalDateTime.now().format(DateTimeFormatter.ISO_LOCAL_DATE_TIME));
                requestData.setStatus("WAITING");
                
                String jsonData = objectMapper.writeValueAsString(requestData);
                redisTemplate.opsForValue().set(key, jsonData, DEFAULT_TTL_DAYS, TimeUnit.DAYS);
                
                log.info("보호자 요청 저장 완료: userId={}, seniorId={}, key={}", 
                    requestDto.getUserId(), seniorId, key);
            }
            
        } catch (Exception e) {
            log.error("보호자 요청 저장 실패: userId={}", requestDto.getUserId(), e);
            throw new RuntimeException("보호자 요청 저장에 실패했습니다.", e);
        }
    }

    /**
     * 특정 키의 스케줄 데이터 조회
     */
    public String getScheduleData(String key) {
        try {
            String data = (String) redisTemplate.opsForValue().get(key);
            log.info("스케줄 데이터 조회: key={}, found={}", key, data != null);
            return data;
            
        } catch (Exception e) {
            log.error("스케줄 데이터 조회 실패: key={}", key, e);
            throw new RuntimeException("스케줄 데이터 조회에 실패했습니다.", e);
        }
    }

    /**
     * 특정 시니어의 보호자 요청 조회
     */
    public String getGuardianRequestBySenior(Integer seniorId) {
        try {
            String key = "senior:request:" + seniorId;
            return getScheduleData(key);
            
        } catch (Exception e) {
            log.error("보호자 요청 조회 실패: seniorId={}", seniorId, e);
            throw new RuntimeException("보호자 요청 조회에 실패했습니다.", e);
        }
    }

    /**
     * Redis 연결 상태 확인
     */
    public boolean isRedisHealthy() {
        try {
            redisTemplate.opsForValue().set("health:check", "ping");
            String result = (String) redisTemplate.opsForValue().get("health:check");
            redisTemplate.delete("health:check");
            
            return "ping".equals(result);
            
        } catch (Exception e) {
            log.error("Redis 헬스체크 실패: {}", e.getMessage());
            return false;
        }
    }
}