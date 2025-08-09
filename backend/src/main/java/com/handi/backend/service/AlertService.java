package com.handi.backend.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.google.firebase.messaging.FirebaseMessaging;
import com.google.firebase.messaging.Message;
import com.google.firebase.messaging.Notification;
import com.handi.backend.entity.MeetingMatches;
import com.handi.backend.entity.Seniors;
import com.handi.backend.entity.Users;
import com.handi.backend.enums.Role;
import com.handi.backend.repository.MeetingMatchesRepository;
import com.handi.backend.repository.SeniorsRepository;
import com.handi.backend.repository.UsersRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.temporal.ChronoUnit;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;

@Service
@RequiredArgsConstructor
@Slf4j
public class AlertService {

    private final UsersRepository usersRepository;
    private final MeetingMatchesRepository meetingMatchesRepository;
    private final SeniorsRepository seniorsRepository;

    // 중복 방지를 위해 set에 저장
    private final Set<String> sendAlerts = ConcurrentHashMap.newKeySet();

    @Scheduled(fixedRate = 300000) // 5분 = 300,000 ms
    public void alert(){
        log.info("Alerting : {}", LocalDateTime.now());

        LocalTime nowTime = LocalTime.now();
        LocalDate today = LocalDate.now();

        List<Users> allUsers = usersRepository.findAll();  // 전체 유저 조회
        
        for (Users user : allUsers) {
            if(user.getRole().equals(Role.EMPLOYEE)){
                checkMeetingMatchAlert(user);
            }

            if(user.getRole().equals(Role.GUARDIAN)){
                checkMeetingMatchAlert(user);
            }
        }

    }

    private void checkMeetingMatchAlert(Users user) {
        List<MeetingMatches> list;
        if(user.getRole().equals(Role.EMPLOYEE)) {
            list = meetingMatchesRepository.findByEmployeeAndStartedAtLessThanEqualAndEndedAtGreaterThanEqual(user, LocalDateTime.now(), LocalDateTime.now());
        }
        else if(user.getRole().equals(Role.GUARDIAN)) {
            list = meetingMatchesRepository.findByGuardianAndStartedAtLessThanEqualAndEndedAtGreaterThanEqual(user, LocalDateTime.now(), LocalDateTime.now());
        }
        else{
            log.info("해당 유저는 간호사 혹은 보호자가 아닙니다.");
            return;
        }

        for (MeetingMatches meetingMatches : list) {

            // 이미 보낸 알람인지 중복 체크
            String alertKey = user.getId() + "_" + meetingMatches.getId() + "_" + "Meeting";
            if(sendAlerts.contains(alertKey)) continue;

            // FCM Token이 있는 경우에만 전송
            if(user.getFcmToken() != null && !user.getFcmToken().trim().isEmpty()){
               Seniors senior = meetingMatches.getSenior();
               long minutesDiff = ChronoUnit.MINUTES.between(LocalDateTime.now(), meetingMatches.getMeetingTime());
               String title = "상담 알림!";
               String message = String.format("%s환자 상담 %d분 전입니다.", senior.getName(),minutesDiff);

               try{
                   // 알람 보내기
                   sendFCMAlerts(user.getFcmToken(), title, message, "Meeting", senior);
                   // 중복 체크
                   sendAlerts.add(alertKey);
               }catch (Exception e){
                   log.error("FCM 상담 알림 전송 실패", e);
               }
            }
        }

    }

    // FCM 으로 알림 보내기
    private void sendFCMAlerts(String fcmToken, String title, String message, String type, Seniors seniors){
        try{
            ObjectMapper mapper = new ObjectMapper();
            Map<String, Object> dataMap = new HashMap<>();
            dataMap.put("seniorId", seniors.getId());
            String dataJson = mapper.writeValueAsString(dataMap);

            com.google.firebase.messaging.Message fcmMessage = Message.builder()
                    .setToken(fcmToken)
                    .setNotification(
                        Notification.builder()
                                .setTitle(title)
                                .setBody(message)
                                .build())
                    .putData("type", type)
                    .putData("data", dataJson)
                    .build();
            FirebaseMessaging.getInstance().send(fcmMessage);
        }catch (Exception e){
            throw new RuntimeException("FCM 메시지 전송 실패", e);
        }
    }

    // 매일 자정에 전송된 알림 기록 초기화
    @Scheduled(cron = "0 0 0 * * *")
    public void resetDayAlert(){
        sendAlerts.clear();
        log.info("일일 알림 기록 초기화 완료");
    }
}
