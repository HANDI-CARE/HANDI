package com.handi.backend.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.google.firebase.messaging.FirebaseMessaging;
import com.google.firebase.messaging.Message;
import com.google.firebase.messaging.Notification;
import com.handi.backend.entity.MeetingMatches;
import com.handi.backend.entity.Seniors;
import com.handi.backend.entity.Users;
import com.handi.backend.exception.NotFoundException;
import com.handi.backend.repository.MeetingMatchesRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;

@Service
@RequiredArgsConstructor
@Slf4j
public class MeetingCodeScheduleService {

    private final MeetingMatchesRepository meetingMatchesRepository;

    // ConcurrentHashMap = 읽기 작업에 여러 쓰레드가 동시에 읽을 수 있는 해시맵
    private final Set<String> meetingcodesMap = ConcurrentHashMap.newKeySet();
    private final ObjectMapper objectMapper;

    private final RedisTemplate<String, Object> redisTemplate;

    // 만료 시간
    private static final long MEETING_CODE_EXPIRE_MINUTES = 80; // ( 20분전 생성 + 1시간 )

    // 알림 서비스
    @Scheduled(fixedRate = 300000)  // 5분마다 확인
    public void checkAndCreateMeetingCodes(){
        LocalDateTime now = LocalDateTime.now();
        LocalDate today = LocalDate.now();

        log.info("상담 코드 스케줄 실행 : {}", now);

        // 오늘 상담 중 현재 시간 이후 상담만 가져오기
        List<MeetingMatches> todayMeetings = meetingMatchesRepository.findAll().stream()
                .filter(meeting -> meeting.getMeetingTime() != null)
                .filter(meeting -> meeting.getMeetingTime().toLocalDate().equals(today))
                .filter(meeting -> meeting.getStatus().equals("SCHEDULED"))
                .filter(meeting -> meeting.getMeetingTime().isAfter(now))
                .toList();

        log.info("오늘 상담 개수 : {}", todayMeetings.size());

        // 상담 보면서 체크
        for(MeetingMatches meeting : todayMeetings){
            checkMeetingCodeTiming(meeting, now);
        }
    }

    // 상담 코드 생성
    private void checkMeetingCodeTiming(MeetingMatches meeting, LocalDateTime now) {
        try{
            LocalDateTime meetingTime = meeting.getMeetingTime();
            LocalDateTime codeCreationTime = meetingTime.minusMinutes(20);

            if(isTimeToCreateCode(now, codeCreationTime)){
                // 이미 코드를 만든 상담인지 확인
                String duplicatioeKey = "meeting_code_" + meeting.getId() + ":" + meetingTime.toLocalDate();

                if(meetingcodesMap.contains(duplicatioeKey)){
                    log.debug("이미 코드가 생성된 상담 : {}", meeting.getId());
                    return;
                }

                // 랜덤 코드 만들기
                String meetingCode = generateRandomMeetingCodes();
                String redisKey = "meeting:"+meeting.getId()+":"+meetingCode;

                // Redis 에 저장하기
                savedMeetingCodeToRedis(redisKey, meeting, meetingCode);

                // DB에 코드 업데이트
                updateMeetingWithCode(meeting, meetingCode);

                // FCM 알림
                sendMeetingCodeNotifications(meeting, meetingCode);

                meetingcodesMap.add(duplicatioeKey);

                log.info("상담 코드 생성 완료: meetingId={}, code={}, meetingTime={}", meeting.getId(), meetingCode, meetingTime);
            }
        } catch (Exception e){
            log.error("상담 코드 생성 실패 : {}", meeting.getId(), e);
        }
    }

    private void sendMeetingCodeNotifications(MeetingMatches meeting, String meetingCode) {
        Users employee = meeting.getEmployee();
        Users guardian = meeting.getGuardian();
        Seniors senior = meeting.getSenior();

        if(employee.getFcmToken() != null && !employee.getFcmToken().trim().isEmpty()){
            String employeeTitle = "상담 시작 알림";
            String employeeMessage = String.format("%s환자의 상담이 곧 시작됩니다. 상담 코드: %s", senior.getName(), meetingCode);

            sendMeetingCodeFcm(employee.getFcmToken(), employeeTitle, employeeMessage, meeting, meetingCode, "employee");
            log.info("간호사 상담 코드 알림 전송: employeeId={}, code={}", employee.getId(), meetingCode);
        }

        if (guardian.getFcmToken() != null && !guardian.getFcmToken().trim().isEmpty()) {
            String guardianTitle = "상담 시작 알림";
            String guardianMessage = String.format("%s환자의 상담이 곧 시작됩니다. 상담 코드: %s", senior.getName(), meetingCode);

            sendMeetingCodeFcm(guardian.getFcmToken(), guardianTitle, guardianMessage, meeting, meetingCode, "guardian");
            log.info("보호자 상담 코드 알림 전송: guardianId={}, code={}", guardian.getId(), meetingCode);
        }
    }

    private void sendMeetingCodeFcm(String fcmToken, String title, String messages,
                                    MeetingMatches meeting, String meetingCode, String userType) {
        try{
            Map<String, Object> data = new HashMap<>();
            data.put("meetingId", meeting.getId());
            data.put("code", meetingCode);
            data.put("seniorId", meeting.getSenior().getId());
            data.put("meetingTime", meeting.getMeetingTime().toString());
            data.put("userType", userType);

            String dataJson = objectMapper.writeValueAsString(data);

            Message fcmMessage = Message.builder()
                    .setToken(fcmToken)
                    .setNotification(Notification.builder()
                            .setTitle(title)
                            .setBody(messages)
                            .build())
                    .putData("type", "meeting_code")
                    .putData("data", dataJson)
                    .build();

            FirebaseMessaging.getInstance().send(fcmMessage);
        } catch(Exception e){
            log.error("FCM 상담 코드 알림 전송 실패 : {}", meeting.getId(), e);
            throw new RuntimeException("FCM 상담 코드 알림 전송 실패", e);
        }
    }

    private void updateMeetingWithCode(MeetingMatches meeting, String meetingCode) {
        meeting.setCode(meetingCode);
        meeting.setUpdatedAt(LocalDateTime.now());
        meetingMatchesRepository.save(meeting);

        log.info("DB에 상담 코드 업데이트 : {}", meeting.getId());
    }

    // Redis 에 저장
    private void savedMeetingCodeToRedis(String redisKey, MeetingMatches meeting, String meetingCode) {
        try{
            Map<String, Object> codeInfo = new HashMap<>();
            codeInfo.put("meetingId", meeting.getId());
            codeInfo.put("meetingCode", meetingCode);
            codeInfo.put("employeeId", meeting.getEmployee().getId());
            codeInfo.put("guardianId", meeting.getGuardian().getId());
            codeInfo.put("seniorId", meeting.getSenior().getId());
            codeInfo.put("meetingTime", meeting.getMeetingTime());
            codeInfo.put("createdAt", LocalDateTime.now());

            String jsonData = objectMapper.writeValueAsString(codeInfo);

            redisTemplate.opsForValue().set(redisKey, jsonData, MEETING_CODE_EXPIRE_MINUTES);

            log.info("Redis에 상담 코드 저장: key={}, meetingCode={}", redisKey, meetingCode);

        } catch (Exception e){
            log.error("Redis 상담 코드 저장 실패 : {}", meeting.getId(), e);
            throw new RuntimeException("상담 코드 Redis 저장 실패", e);
        }
    }

    // 6자리 랜덤 코드 생성
    private String generateRandomMeetingCodes() {
        String characters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
        SecureRandom random = new SecureRandom();
        StringBuilder code = new StringBuilder();

        for (int i = 0; i < 6; i++) {
            code.append(characters.charAt(random.nextInt(characters.length())));
        }

        return code.toString();
    }


    // 너 지금 20분 전이니?
    private boolean isTimeToCreateCode(LocalDateTime now, LocalDateTime targetTime) {
        return now.isAfter(targetTime) || now.isEqual(targetTime);
    }

    @Scheduled(cron = "0 0 0 * * *")
    public void resetDailyMeetingCodes() {
        meetingcodesMap.clear();
        log.info("🔄 일일 상담 코드 생성 기록 초기화 완료");
    }

    // 수동으로 코드 생성하기
    public MeetingMatches createCodeById(Integer meetingId) {
        MeetingMatches meeting = meetingMatchesRepository.findById(meetingId).orElseThrow(
                () -> new NotFoundException("해당 상담을 찾을 수 없습니다."));

        if(meeting.getCode() != null){
            throw new RuntimeException("이미 코드가 생성되어 있습니다.");
        }

        String code = generateRandomMeetingCodes();

        meeting.setCode(code);

        meetingMatchesRepository.save(meeting);

        return meeting;
    }
}
