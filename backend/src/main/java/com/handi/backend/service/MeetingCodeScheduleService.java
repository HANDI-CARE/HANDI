package com.handi.backend.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.google.firebase.messaging.FirebaseMessaging;
import com.google.firebase.messaging.Message;
import com.google.firebase.messaging.Notification;
import com.handi.backend.entity.MeetingMatches;
import com.handi.backend.entity.Seniors;
import com.handi.backend.entity.Users;
import com.handi.backend.repository.MeetingMatchesRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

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
    private final ObjectMapper objectMapper;

    // ConcurrentHashMap = 읽기 작업에 여러 쓰레드가 동시에 읽을 수 있는 해시맵
    private final Set<String> meetingcodesMap = ConcurrentHashMap.newKeySet();


    // 알림 서비스
    // @Scheduled(fixedRate = 300000)  // 5분마다 확인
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
            String meetingId = String.valueOf(meeting.getId());

            if(!meetingcodesMap.contains(meetingId)){
                sendMeetingCodeNotifications(meeting);
                meetingcodesMap.add(meetingId);
            }
            else{
                log.info("이미 알림 전송한 미팅 : {}", meetingId);
            }

        }
    }



    private void sendMeetingCodeNotifications(MeetingMatches meeting) {
        Users employee = meeting.getEmployee();
        Users guardian = meeting.getGuardian();
        Seniors senior = meeting.getSenior();

        if(employee.getFcmToken() != null && !employee.getFcmToken().trim().isEmpty()){
            String employeeTitle = "상담 시작 알림";
            String employeeMessage = String.format("%s환자의 상담이 곧 시작됩니다.", senior.getName());

            sendMeetingCodeFcm(employee.getFcmToken(), employeeTitle, employeeMessage, meeting, "employee");
            log.info("간호사 상담 코드 알림 전송: employeeId={}", employee.getId());
        }

        if (guardian.getFcmToken() != null && !guardian.getFcmToken().trim().isEmpty()) {
            String guardianTitle = "상담 시작 알림";
            String guardianMessage = String.format("%s환자의 상담이 곧 시작됩니다.", senior.getName());

            sendMeetingCodeFcm(guardian.getFcmToken(), guardianTitle, guardianMessage, meeting, "guardian");
            log.info("보호자 상담 코드 알림 전송: guardianId={}", guardian.getId());
        }
    }

    private void sendMeetingCodeFcm(String fcmToken, String title, String messages,
                                    MeetingMatches meeting, String userType) {
        try{
            Map<String, Object> data = new HashMap<>();
            data.put("meetingId", meeting.getId());;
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
                    .putData("data", dataJson)
                    .build();

            FirebaseMessaging.getInstance().send(fcmMessage);
        } catch(Exception e){
            log.error("FCM 상담 코드 알림 전송 실패 : {}", meeting.getId(), e);
            throw new RuntimeException("FCM 상담 코드 알림 전송 실패", e);
        }
    }

    @Scheduled(cron = "0 0 0 * * *")  // 매일 자정
    public void resetMeetingCodeMap() {
        meetingcodesMap.clear();
        log.info("meetingcodesMap 초기화 완료 (자정)");
    }

}
