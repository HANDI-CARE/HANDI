package com.handi.backend.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.handi.backend.dto.meeting.JoinMeetingRequest;
import com.handi.backend.dto.meeting.MeetingCodeInfo;
import com.handi.backend.dto.meeting.RecordingRequest;
import com.handi.backend.entity.MeetingMatches;
import com.handi.backend.entity.Seniors;
import com.handi.backend.exception.NotFoundException;
import com.handi.backend.repository.MeetingMatchesRepository;
import com.handi.backend.repository.SeniorsRepository;
import com.handi.backend.util.MinioUtil;
import io.livekit.server.*;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.annotation.PostConstruct;
import livekit.LivekitEgress;
import livekit.LivekitWebhook.WebhookEvent;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import retrofit2.Call;
import retrofit2.Response;

import java.io.File;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.Instant;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/video")
@RequiredArgsConstructor
@Slf4j
@Tag(name = "Video Meeting", description = "LiveKit 화상 상담 API")
public class VideoController {

    @Value("${livekit.api.key}")
    private String LIVEKIT_API_KEY;

    @Value("${livekit.api.secret}")
    private String LIVEKIT_API_SECRET;

    private static final String LIVEKIT_URL = "http://localhost:7880";
    private final String recordingsPath = "recordings/";


    private final RedisTemplate<String, Object> redisTemplate;
    private final  MeetingMatchesRepository meetingMatchesRepository;
    private final ObjectMapper objectMapper;
    private final MinioUtil minioUtil;
    private final SeniorsRepository seniorsRepository;


    private EgressServiceClient egressClient; // final 제거, 초기화 제거

    // 의존성 주입 후 실행 ( @Value 받고 실행 )
    @PostConstruct
    private void initEgressClient() {
        this.egressClient = EgressServiceClient.createClient(LIVEKIT_URL, LIVEKIT_API_KEY, LIVEKIT_API_SECRET);
    }


    /**
     * 상담 코드로 화상 회의 참가
     */
    @PostMapping("/join")
    @Operation(summary = "상담 참가", description = "6자리 코드로 화상 상담에 참가합니다.")
    public ResponseEntity<?> joinMeeting(@RequestBody JoinMeetingRequest request) {
        try {
            String meetingCode = request.getMeetingCode();
            Integer userId = request.getUserId();
            String userType = request.getUserType();

            if (meetingCode == null || userId == null || userType == null) {
                return ResponseEntity.badRequest()
                        .body(Map.of("errorMessage", "meetingCode, userId, userType are required"));
            }

            // Redis에서 상담 정보 조회
            MeetingCodeInfo codeInfo = validateMeetingCode(meetingCode, userId, userType);
            if (codeInfo == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(Map.of("errorMessage", "Invalid meeting code or unauthorized access"));
            }

            // 방 이름과 참가자 이름 생성
            String roomName = "meeting_" + codeInfo.getMeetingId();
            String participantName = userType + "_" + userId;

            // JWT 토큰 생성
            AccessToken token = new AccessToken(LIVEKIT_API_KEY, LIVEKIT_API_SECRET);
            token.setName(participantName);
            token.setIdentity(participantName);
            token.addGrants(new RoomJoin(true), new RoomName(roomName));

            log.info("사용자 상담 참가: userId={}, userType={}, roomName={}", userId, userType, roomName);

            return ResponseEntity.ok(Map.of(
                    "token", token.toJwt(),
                    "roomName", roomName,
                    "participantName", participantName,
                    "meetingId", codeInfo.getMeetingId(),
                    "seniorName", codeInfo.getSeniorName()
            ));

        } catch (Exception e) {
            log.error("상담 참가 중 오류 발생", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("errorMessage", "Error joining meeting"));
        }
    }

    /**
     * 녹화 시작
     */
    @PostMapping("/recording/start")
    @Operation(summary = "녹화 시작", description = "상담 녹화를 시작합니다.")
    public ResponseEntity<?> startRecording(@RequestBody RecordingRequest request) {
        try {
            Integer meetingId = request.getMeetingId();
            String meetingCode = request.getMeetingCode();

            if (meetingId == null || meetingCode == null) {
                return ResponseEntity.badRequest()
                        .body(Map.of("errorMessage", "meetingId and meetingCode are required"));
            }

            // 코드 검증
            if (!isValidMeetingCode(meetingId, meetingCode)) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(Map.of("errorMessage", "Invalid meeting code"));
            }

            String roomName = "meeting_" + meetingId;

            // 이미 진행 중인 녹화가 있는지 확인
            String activeRecording = getActiveRecordingByRoom(roomName);
            if (activeRecording != null) {
                return ResponseEntity.status(HttpStatus.CONFLICT)
                        .body(Map.of("errorMessage", "Recording already started for this room"));
            }

            // 파일 경로 생성
            String filepathStr = String.format("%s/meeting_%d-%d-%s.ogg",
                    recordingsPath,
                    meetingId,
                    Instant.now().getEpochSecond(),
                    UUID.randomUUID().toString()
            );
            Path filepath = Paths.get(filepathStr);

            LivekitEgress.EncodedFileOutput fileOutput =
                    LivekitEgress.EncodedFileOutput.newBuilder()
                            .setFileType(LivekitEgress.EncodedFileType.OGG)
                            .setFilepath(filepath.toString())
                            .setDisableManifest(true)
                            .build();

            Call<LivekitEgress.EgressInfo> call = egressClient.startRoomCompositeEgress(
                    roomName,
                    fileOutput,
                    "",
                    null,
                    null,
                    true);

            Response<LivekitEgress.EgressInfo> response = call.execute();

            if (response.isSuccessful()) {
                var recording = Map.of(
                        "name", filepath.getFileName().toString(),
                        "startedAt", response.body().getStartedAt() / 1_000_000,
                        "meetingId", meetingId
                );

                log.info("녹화 시작: meetingId={}, fileName={}", meetingId, filepath.getFileName());

                return ResponseEntity.ok(Map.of(
                        "message", "Recording started",
                        "recording", recording
                ));
            } else {
                throw new RuntimeException("Failed to start recording");
            }

        } catch (Exception e) {
            log.error("녹화 시작 중 오류 발생", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("errorMessage", "Error starting recording"));
        }
    }

    /**
     * 녹화 종료
     */
    @PostMapping("/recording/stop")
    @Operation(summary = "녹화 종료", description = "상담 녹화를 종료하고 파일을 저장합니다.")
    public ResponseEntity<?> stopRecording(@RequestBody RecordingRequest request) {
        try {
            Integer meetingId = request.getMeetingId();
            String meetingCode = request.getMeetingCode();

            if (meetingId == null || meetingCode == null) {
                return ResponseEntity.badRequest()
                        .body(Map.of("errorMessage", "meetingId and meetingCode are required"));
            }

            // 코드 검증
            if (!isValidMeetingCode(meetingId, meetingCode)) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(Map.of("errorMessage", "Invalid meeting code"));
            }

            String roomName = "meeting_" + meetingId;

            String activeRecording = getActiveRecordingByRoom(roomName);
            if (activeRecording == null) {
                return ResponseEntity.status(HttpStatus.CONFLICT)
                        .body(Map.of("errorMessage", "Recording not started for this room"));
            }

            Call<LivekitEgress.EgressInfo> call = egressClient.stopEgress(activeRecording);
            Response<LivekitEgress.EgressInfo> response = call.execute();

            if (response.isSuccessful()) {
                LivekitEgress.FileInfo file = response.body().getFileResults(0);
                String localFilePath = file.getFilename();
                Path filepath = Paths.get(localFilePath);

                // MinIO에 파일 업로드
                String minioUrl = uploadRecordingToMinio(localFilePath, meetingId);

                // DB에 MinIO URL 저장
                saveRecordingUrlToDatabase(meetingId, minioUrl);

                // 로컬 파일 삭제
                deleteLocalFile(localFilePath);

                log.info("녹화 종료 및 저장 완료: meetingId={}, minioUrl={}", meetingId, minioUrl);

                var recording = Map.of(
                        "name", filepath.getFileName().toString(),
                        "minioUrl", minioUrl,
                        "meetingId", meetingId
                );

                return ResponseEntity.ok(Map.of(
                        "message", "Recording stopped and saved",
                        "recording", recording
                ));
            } else {
                throw new RuntimeException("Failed to stop recording");
            }

        } catch (Exception e) {
            log.error("녹화 종료 중 오류 발생", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("errorMessage", "Error stopping recording"));
        }
    }

    /**
     * LiveKit 웹훅 처리
     */
    @PostMapping("/webhook")
    @Operation(summary = "LiveKit 웹훅", description = "LiveKit 이벤트를 처리합니다.")
    public ResponseEntity<String> receiveWebhook(
            @RequestHeader("Authorization") String authHeader,
            @RequestBody String body) {

        WebhookReceiver webhookReceiver = new WebhookReceiver(LIVEKIT_API_KEY, LIVEKIT_API_SECRET);
        try {
            WebhookEvent event = webhookReceiver.receive(body, authHeader);
            log.info("LiveKit Webhook: {}", event.toString());
        } catch (Exception e) {
            log.error("Error validating webhook event: {}", e.getMessage());
        }
        return ResponseEntity.ok("ok");
    }

    /**
     * Redis에서 상담 코드 검증
     */
    private MeetingCodeInfo validateMeetingCode(String code, Integer userId, String userType) {
        try {
            // Redis에서 패턴으로 키 검색: meeting:*:code
            Set<String> keys = redisTemplate.keys("meeting:*:" + code);

            if (keys == null || keys.isEmpty()) {
                return null;
            }

            for (String key : keys) {
                String jsonData = (String) redisTemplate.opsForValue().get(key);
                if (jsonData != null) {
                    Map<String, Object> codeData = objectMapper.readValue(jsonData, Map.class);

                    Integer meetingId = (Integer) codeData.get("meetingId");
                    Integer employeeId = (Integer) codeData.get("employeeId");
                    Integer guardianId = (Integer) codeData.get("guardianId");
                    Integer seniorId = (Integer) codeData.get("seniorId");

                    // 사용자 권한 확인
                    boolean isAuthorized = false;
                    if ("employee".equals(userType) && userId.equals(employeeId)) {
                        isAuthorized = true;
                    } else if ("guardian".equals(userType) && userId.equals(guardianId)) {
                        isAuthorized = true;
                    }

                    if (isAuthorized) {
                        // 시니어 이름 조회 (DB에서)
                        String seniorName = getSeniorNameById(seniorId);

                        return new MeetingCodeInfo(meetingId, employeeId, guardianId, seniorId, seniorName);
                    }
                }
            }
            return null;

        } catch (Exception e) {
            log.error("상담 코드 검증 중 오류 발생", e);
            return null;
        }
    }

    /**
     * 간단한 코드 검증 (녹화용)
     */
    private boolean isValidMeetingCode(Integer meetingId, String code) {
        try {
            String key = "meeting:" + meetingId + ":" + code;
            return redisTemplate.hasKey(key);
        } catch (Exception e) {
            log.error("코드 검증 중 오류 발생", e);
            return false;
        }
    }

    /**
     * 활성 녹화 확인
     */
    private String getActiveRecordingByRoom(String roomName) {
        Call<List<LivekitEgress.EgressInfo>> call = egressClient.listEgress(
                roomName, null, true
        );
        try {
            Response<List<LivekitEgress.EgressInfo>> response = call.execute();
            if (response.isSuccessful() && response.body() != null && !response.body().isEmpty()) {
                return response.body().get(0).getEgressId();
            }
        } catch (Exception e) {
            log.error("Error listing egresses for room {}", roomName, e);
        }
        return null;
    }

    /**
     * 녹화 파일 MinIO 업로드
     */
    private String uploadRecordingToMinio(String localFilePath, Integer meetingId) throws Exception {
        File file = new File(localFilePath);
        if (!file.exists()) {
            throw new RuntimeException("Recording file not found: " + localFilePath);
        }

        // MinIO에 업로드하고 URL 반환
        String minioPath = minioUtil.uploadFile(meetingId, null); // 실제 구현은 파일 객체로 수정 필요
        return minioUtil.generateFileUrl(minioPath);
    }

    /**
     * DB에 녹화 URL 저장
     */
    private void saveRecordingUrlToDatabase(Integer meetingId, String minioUrl) {
        MeetingMatches meeting = meetingMatchesRepository.findById(meetingId)
                .orElseThrow(() -> new RuntimeException("Meeting not found: " + meetingId));

        meeting.setMinioUrl(minioUrl);
        meeting.setUpdatedAt(LocalDateTime.now());
        meetingMatchesRepository.save(meeting);
    }

    /**
     * 로컬 파일 삭제
     */
    private void deleteLocalFile(String filePath) {
        try {
            File file = new File(filePath);
            if (file.exists()) {
                file.delete();
                log.info("로컬 파일 삭제 완료: {}", filePath);
            }
        } catch (Exception e) {
            log.error("로컬 파일 삭제 실패: {}", filePath, e);
        }
    }

    /**
     * 시니어 이름 조회
     */
    private String getSeniorNameById(Integer seniorId) {
        Seniors seniors = seniorsRepository.findById(seniorId).orElseThrow(
                () -> new NotFoundException("해당 환자를 찾을 수 없습니다."));

        return "Senior_" + seniors.getName();

    }





}