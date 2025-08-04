package com.handi.backend.controller;

import com.handi.backend.dto.common.CommonResponseDto;
import com.handi.backend.dto.meeting.*;
import com.handi.backend.entity.MeetingMatches;
import com.handi.backend.exception.NotFoundException;
import com.handi.backend.repository.MeetingMatchesRepository;
import io.livekit.server.*;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.annotation.PostConstruct;
import livekit.LivekitEgress;
import livekit.LivekitWebhook.WebhookEvent;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import retrofit2.Call;
import retrofit2.Response;

import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.Instant;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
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

    private EgressServiceClient egressClient; // final 제거, 초기화 제거

    private final MeetingMatchesRepository meetingMatchesRepository;

    // 의존성 주입 후 실행 ( @Value 받고 실행 )
    @PostConstruct
    private void initEgressClient() {
        this.egressClient = EgressServiceClient.createClient(LIVEKIT_URL, LIVEKIT_API_KEY, LIVEKIT_API_SECRET);
    }


    @PostMapping("/token")
    @Operation(summary = "화상채팅을 위한 Token 발급 API")
    public ResponseEntity<CommonResponseDto<TokenResponseDto>> getToken(
            @RequestBody TokenRequestDto tokenRequestDto) {

        MeetingMatches meetingMatches = meetingMatchesRepository.findById(tokenRequestDto.getMeetingId())
                .orElseThrow(() -> new NotFoundException("해당 미팅이 없습니다."));

        if(tokenRequestDto.getRoomName() == null || tokenRequestDto.getParticipantName() == null){
            throw new RuntimeException("해당 정보가 없습니다.");
        }
        LocalDateTime now = LocalDateTime.now();

        if (now.isBefore(meetingMatches.getMeetingTime().minusMinutes(20))) {
            throw new RuntimeException("아직 토큰을 발급할 수 없습니다. 미팅 20분 전부터 가능합니다.");
        }

        AccessToken token = new AccessToken(LIVEKIT_API_KEY, LIVEKIT_API_SECRET);
        token.setName(tokenRequestDto.getParticipantName());
        token.setIdentity(tokenRequestDto.getParticipantName());
        token.addGrants(new RoomJoin(true), new RoomName(tokenRequestDto.getRoomName()));

        TokenResponseDto tokenResponseDto = new TokenResponseDto();
        tokenResponseDto.setToken(token.toJwt());

        return ResponseEntity.ok().body(CommonResponseDto.success("토큰이 발급되었습니다.",  tokenResponseDto));
    }

    @PostMapping(value = "/livekit/webhook", consumes = "application/webhook+json")
    public ResponseEntity<String> receiveWebhook(@RequestHeader("Authorization") String authHeader, @RequestBody String body) {
        WebhookReceiver webhookReceiver = new WebhookReceiver(LIVEKIT_API_KEY, LIVEKIT_API_SECRET);
        try {
            WebhookEvent event = webhookReceiver.receive(body, authHeader);

            System.out.println("LiveKit Webhook: " + event.toString());
        } catch (Exception e) {
            System.err.println("Error validating webhook event: " + e.getMessage());
        }
        return ResponseEntity.ok("ok");
    }



    @PostMapping("/start")
    public ResponseEntity<?> startRecording(@RequestBody StartRequest req) {
        String roomName = req.getRoomName();
        if (roomName == null || roomName.isBlank()) {
            return ResponseEntity
                    .badRequest()
                    .body(Map.of("errorMessage", "roomName is required"));
        }

        // DB 등에서 이미 진행 중인 녹화가 있는지 확인
        var activeRecording = getActiveRecordingByRoom(roomName);
        if (activeRecording != null) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(
                    Map.of("errorMessage", "Recording already started for this room")
            );
        }

        // 파일 경로 예: /recordings/roomA-1690761600-12345.mp4
        String filepathStr = String.format("%s/%s-%d-%s.ogg",
                recordingsPath,
                roomName,
                Instant.now().getEpochSecond(),
                UUID.randomUUID().toString()
        );
        Path filepath = Paths.get(filepathStr);

        LivekitEgress.EncodedFileOutput fileOutput =
                LivekitEgress.EncodedFileOutput.newBuilder().setFileType(LivekitEgress.EncodedFileType.OGG)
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
        try {
            Response<LivekitEgress.EgressInfo> response = call.execute();

            var recording = Map.of(
                    "name", filepath.getFileName(),
                    "startedAt", response.body().getStartedAt() / 1_000_000
            );
            return ResponseEntity.ok(Map.of(
                    "message", "Recording started",
                    "recording", recording
            ));
        } catch (Exception e) {
            System.out.println("Error starting recording.");
            System.out.println(e);
            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("errorMessage", "Error starting recording"));
        }
    }

    @PostMapping("/stop")
    public ResponseEntity<?> stopRecording(@RequestBody StopRequest req) {
        String roomName = req.getRoomName();
        if (roomName == null || roomName.isBlank()) {
            return ResponseEntity
                    .badRequest()
                    .body(Map.of("errorMessage", "roomName is required"));
        }

        String activeRecording = getActiveRecordingByRoom(roomName);
        if (activeRecording == null) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(
                    Map.of("errorMessage", "Recording not started for this room")
            );
        }

        Call<LivekitEgress.EgressInfo> call = egressClient.stopEgress(activeRecording);
        try {
            Response<LivekitEgress.EgressInfo> response = call.execute();
            LivekitEgress.FileInfo file = response.body().getFileResults(0);
            String filepathStr = file.getFilename();
            Path filepath = Paths.get(filepathStr);

            var recording = Map.of("name", filepath.getFileName());
            return ResponseEntity.ok(Map.of(
                    "message", "Recording stopped",
                    "recording", recording));
        } catch (Exception e) {
            System.out.println("Error stopping recording.");
            System.out.println(e);
            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("errorMessage", "Error stopping recording"));
        }
    }

    /**
     * 주어진 roomName에 대해 활성(active) 상태인 egress가 존재하면
     * 그 egressId를, 그렇지 않으면 null을 반환합니다.
     */
    private String getActiveRecordingByRoom(String roomName) {
        Call<List<LivekitEgress.EgressInfo>> call = egressClient.listEgress(
                roomName, null, true
        );
        try {
            Response<List<LivekitEgress.EgressInfo>> response = call.execute();
            if (response.isSuccessful() && response.body() != null && !response.body().isEmpty()) {
                // 첫 번째 항목의 egressId 반환
                return response.body().get(0).getEgressId();
            }
        } catch (Exception e) {
            System.out.println("Error listing egresses for room " + roomName);
            System.out.println(e.toString());
        }
        return null;
    }


}