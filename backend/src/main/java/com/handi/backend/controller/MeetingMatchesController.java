package com.handi.backend.controller;

import com.handi.backend.dto.common.CommonResponseDto;
import com.handi.backend.dto.meeting.MeetingCreateRequestDto;
import com.handi.backend.dto.meeting.MeetingUpdateRequestDto;
import com.handi.backend.dto.meeting.UpdateClassificationRequestDto;
import com.handi.backend.entity.MeetingMatches;
import com.handi.backend.entity.Users;
import com.handi.backend.entity.Seniors;
import com.handi.backend.exception.NotFoundException;
import com.handi.backend.repository.MeetingMatchesRepository;
import com.handi.backend.repository.UsersRepository;
import com.handi.backend.repository.SeniorsRepository;
import com.handi.backend.service.MeetingMatchesService;
import com.handi.backend.service.MeetingMatchingService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/meeting/matches")
@RequiredArgsConstructor
@Slf4j
@Tag(name = "✅ Meeting Matches", description = "미팅 매칭 결과 조회")
public class MeetingMatchesController {

    private final MeetingMatchesRepository meetingMatchesRepository;
    private final UsersRepository usersRepository;
    private final SeniorsRepository seniorsRepository;
    private final MeetingMatchingService meetingMatchingService;
    private final MeetingMatchesService meetingMatchesService;

    @GetMapping("/employee/{employeeId}")
    @Operation(
        summary = "✅ 간호사별 매칭 결과 조회", 
        description = "특정 간호사의 모든 매칭 결과를 조회합니다."
    )
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "조회 성공"),
        @ApiResponse(responseCode = "404", description = "간호사를 찾을 수 없음"),
        @ApiResponse(responseCode = "500", description = "서버 오류")
    })
    public ResponseEntity<Map<String, Object>> getMatchesByEmployee(
            @Parameter(description = "간호사 사용자 ID", example = "1") 
            @PathVariable Integer employeeId) {
        
        Map<String, Object> response = new HashMap<>();
        
        try {
            Users employee = usersRepository.findById(employeeId)
                    .orElseThrow(() -> new RuntimeException("간호사를 찾을 수 없습니다: " + employeeId));
            
            List<MeetingMatches> matches = meetingMatchesRepository.findByEmployee(employee);
            
            response.put("status", "success");
            response.put("employeeId", employeeId);
            response.put("employeeName", employee.getUsername());
            response.put("totalMatches", matches.size());
            response.put("matches", matches);
            
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            log.error("간호사 매칭 결과 조회 실패: employeeId={}", employeeId, e);
            response.put("status", "error");
            response.put("message", "조회 중 오류가 발생했습니다: " + e.getMessage());
            return ResponseEntity.internalServerError().body(response);
        }
    }

    @GetMapping("/guardian/{guardianId}")
    @Operation(
        summary = "✅ 보호자별 매칭 결과 조회", 
        description = "특정 보호자의 모든 매칭 결과를 조회합니다."
    )
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "조회 성공"),
        @ApiResponse(responseCode = "404", description = "보호자를 찾을 수 없음"),
        @ApiResponse(responseCode = "500", description = "서버 오류")
    })
    public ResponseEntity<Map<String, Object>> getMatchesByGuardian(
            @Parameter(description = "보호자 사용자 ID", example = "1") 
            @PathVariable Integer guardianId) {
        
        Map<String, Object> response = new HashMap<>();
        
        try {
            Users guardian = usersRepository.findById(guardianId)
                    .orElseThrow(() -> new RuntimeException("보호자를 찾을 수 없습니다: " + guardianId));
            
            List<MeetingMatches> matches = meetingMatchesRepository.findByGuardian(guardian);
            
            response.put("status", "success");
            response.put("guardianId", guardianId);
            response.put("guardianName", guardian.getUsername());
            response.put("totalMatches", matches.size());
            response.put("matches", matches);
            
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            log.error("보호자 매칭 결과 조회 실패: guardianId={}", guardianId, e);
            response.put("status", "error");
            response.put("message", "조회 중 오류가 발생했습니다: " + e.getMessage());
            return ResponseEntity.internalServerError().body(response);
        }
    }

    @GetMapping("/senior/{seniorId}")
    @Operation(
        summary = "✅ 시니어별 매칭 결과 조회", 
        description = "특정 시니어의 모든 매칭 결과를 조회합니다."
    )
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "조회 성공"),
        @ApiResponse(responseCode = "404", description = "시니어를 찾을 수 없음"),
        @ApiResponse(responseCode = "500", description = "서버 오류")
    })
    public ResponseEntity<Map<String, Object>> getMatchesBySenior(
            @Parameter(description = "시니어 ID", example = "1") 
            @PathVariable Integer seniorId) {
        
        Map<String, Object> response = new HashMap<>();
        
        try {
            Seniors senior = seniorsRepository.findByIdAndIsDeletedFalse(seniorId)
                    .orElseThrow(() -> new RuntimeException("시니어를 찾을 수 없습니다: " + seniorId));
            
            List<MeetingMatches> matches = meetingMatchesRepository.findBySenior(senior);
            
            response.put("status", "success");
            response.put("seniorId", seniorId);
            response.put("seniorName", senior.getName());
            response.put("totalMatches", matches.size());
            response.put("matches", matches);
            
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            log.error("시니어 매칭 결과 조회 실패: seniorId={}", seniorId, e);
            response.put("status", "error");
            response.put("message", "조회 중 오류가 발생했습니다: " + e.getMessage());
            return ResponseEntity.internalServerError().body(response);
        }
    }

    @GetMapping("/date-range")
    @Operation(
        summary = "✅ 날짜 범위별 매칭 결과 조회", 
        description = "특정 날짜 범위의 모든 매칭 결과를 조회합니다."
    )
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "조회 성공"),
        @ApiResponse(responseCode = "400", description = "잘못된 요청"),
        @ApiResponse(responseCode = "500", description = "서버 오류")
    })
    public ResponseEntity<Map<String, Object>> getMatchesByDateRange(
            @Parameter(description = "시작 날짜", example = "2025-06-01") 
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @Parameter(description = "종료 날짜", example = "2025-06-07") 
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        
        Map<String, Object> response = new HashMap<>();
        
        try {
            LocalDateTime startDateTime = startDate.atStartOfDay();
            LocalDateTime endDateTime = endDate.atTime(23, 59, 59);
            
            List<MeetingMatches> matches = meetingMatchesRepository.findByMeetingTimeBetween(startDateTime, endDateTime);
            
            response.put("status", "success");
            response.put("startDate", startDate);
            response.put("endDate", endDate);
            response.put("totalMatches", matches.size());
            response.put("matches", matches);
            
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            log.error("날짜 범위 매칭 결과 조회 실패: startDate={}, endDate={}", startDate, endDate, e);
            response.put("status", "error");
            response.put("message", "조회 중 오류가 발생했습니다: " + e.getMessage());
            return ResponseEntity.internalServerError().body(response);
        }
    }

    @GetMapping("/status/{status}")
    @Operation(
        summary = "✅ 상태별 매칭 결과 조회", 
        description = "특정 상태의 모든 매칭 결과를 조회합니다."
    )
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "조회 성공"),
        @ApiResponse(responseCode = "400", description = "잘못된 요청"),
        @ApiResponse(responseCode = "500", description = "서버 오류")
    })
    public ResponseEntity<Map<String, Object>> getMatchesByStatus(
            @Parameter(description = "매칭 상태", example = "SCHEDULED") 
            @PathVariable String status) {
        
        Map<String, Object> response = new HashMap<>();
        
        try {
            List<MeetingMatches> matches = meetingMatchesRepository.findByStatus(status);
            
            response.put("status", "success");
            response.put("matchStatus", status);
            response.put("totalMatches", matches.size());
            response.put("matches", matches);
            
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            log.error("상태별 매칭 결과 조회 실패: status={}", status, e);
            response.put("status", "error");
            response.put("message", "조회 중 오류가 발생했습니다: " + e.getMessage());
            return ResponseEntity.internalServerError().body(response);
        }
    }

    @GetMapping("/statistics")
    @Operation(
        summary = "✅ 매칭 통계 조회", 
        description = "날짜별 매칭 통계를 조회합니다."
    )
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "조회 성공"),
        @ApiResponse(responseCode = "400", description = "잘못된 요청"),
        @ApiResponse(responseCode = "500", description = "서버 오류")
    })
    public ResponseEntity<Map<String, Object>> getMatchingStatistics(
            @Parameter(description = "시작 날짜", example = "2025-06-01") 
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @Parameter(description = "종료 날짜", example = "2025-06-07") 
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        
        Map<String, Object> response = new HashMap<>();
        
        try {
            LocalDateTime startDateTime = startDate.atStartOfDay();
            LocalDateTime endDateTime = endDate.atTime(23, 59, 59);
            
            List<Object[]> statistics = meetingMatchesRepository.getMatchingStatsByDateRange(startDateTime, endDateTime);
            
            response.put("status", "success");
            response.put("startDate", startDate);
            response.put("endDate", endDate);
            response.put("dailyStatistics", statistics);
            
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            log.error("매칭 통계 조회 실패: startDate={}, endDate={}", startDate, endDate, e);
            response.put("status", "error");
            response.put("message", "통계 조회 중 오류가 발생했습니다: " + e.getMessage());
            return ResponseEntity.internalServerError().body(response);
        }
    }


    @GetMapping("/{id}")
    @Operation(summary = "✅ 상담 상세정보 조회", description = "고유 id로 상담 정보 조회")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "조회 성공"),
        @ApiResponse(responseCode = "404", description = "상담을 찾을 수 없음")
    })
    public ResponseEntity<CommonResponseDto<MeetingMatches>> getMatchById(
            @Parameter(description = "상담 ID", example = "1") @PathVariable Integer id){
        log.info("상담 상세정보 조회 : id={}", id);

        MeetingMatches meetingMatches = meetingMatchesRepository.findByIdWithDetails(id).orElseThrow(
                () -> new NotFoundException("해당 상담을 찾을 수 없습니다.")
        );

        return ResponseEntity.ok().body(CommonResponseDto.success("해당 상세정보가 조회되었습니다.", meetingMatches));
    }

    @PostMapping("/{id}")
    @Operation(summary = "✅ 상담 정보 수정", description = "특정 상담 정보 내용 추가 및 수정")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "수정 성공"),
        @ApiResponse(responseCode = "400", description = "잘못된 요청"),
        @ApiResponse(responseCode = "404", description = "상담을 찾을 수 없음")
    })
    public ResponseEntity<CommonResponseDto<MeetingMatches>> updateMatchById(
            @Parameter(description = "상담 ID", example = "1") @PathVariable Integer id,
            @Parameter(description = "요청 데이터") @RequestBody MeetingUpdateRequestDto meetingUpdateRequestDto){

        log.info("상담 정보 추가 및 수정 : id={}", id);

        MeetingMatches meetingMatches = meetingMatchesService.updateById(id, meetingUpdateRequestDto);

        return ResponseEntity.ok().body(CommonResponseDto.success("상담 정보가 수정되었습니다.", meetingMatches));
    }


    @PostMapping("/status/{id}")
    @Operation(summary = "✅ 매칭 상태 수정", description = "상담 매칭 상태 수정")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "수정 성공"),
        @ApiResponse(responseCode = "400", description = "잘못된 요청"),
        @ApiResponse(responseCode = "404", description = "상담을 찾을 수 없음")
    })
    public ResponseEntity<CommonResponseDto<MeetingMatches>> updateMatchStatus(
            @Parameter(description = "상담 ID", example = "1") @PathVariable Integer id,
            @Parameter(description = "상태 코드", example = "SCHEDULED") @RequestParam String statusCode){

        log.info("상담 상태 수정 id={}", id);

        MeetingMatches meetingMatches = meetingMatchesService.updateStatusById(id, statusCode);

        return ResponseEntity.ok().body(CommonResponseDto.success("상담 상태가 수정되었습니다.", meetingMatches));

    }

    // 상담 직접 생성 ( 의사랑 상담은 직접 만드는 방법으로만 구현 )
    @PostMapping()
    @Operation(summary = "✅ 상담 생성", description = "자동 매칭이 아닌 의사와의 상담은 직접 상담 일정 생성")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "생성 성공"),
        @ApiResponse(responseCode = "400", description = "잘못된 요청")
    })
    public ResponseEntity<CommonResponseDto<MeetingMatches>> createMatch(
        @Parameter(description = "요청 데이터") @RequestBody MeetingCreateRequestDto meetingCreateRequestDto){

        log.info("상담 직접 생성 요청");

        MeetingMatches meetingMatches = meetingMatchesService.createMeetingMatches(meetingCreateRequestDto);


        return ResponseEntity.ok().body(CommonResponseDto.success("상담이 생성되었습니다.", meetingMatches));
    }


    @PostMapping("/classification/{id}")
    @Operation(summary = "✅ 진료 분류 수정 API", description = "진료 분류 수정 API")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "수정 성공"),
        @ApiResponse(responseCode = "400", description = "잘못된 요청"),
        @ApiResponse(responseCode = "404", description = "상담을 찾을 수 없음")
    })
    public ResponseEntity<CommonResponseDto<MeetingMatches>> updateClassificationById(
            @Parameter(description = "상담 ID", example = "1") @PathVariable Integer id,
            @Parameter(description = "요청 데이터") @RequestBody UpdateClassificationRequestDto  updateClassificationRequestDto){

        log.info("진료 분류 수정 요청 id={}", id);

        meetingMatchesService.updateClassificationById(id, updateClassificationRequestDto);

        return ResponseEntity.ok().body(CommonResponseDto.success("진료 분류 수정 성공", null));
    }



}