package com.handi.backend.controller;

import com.handi.backend.dto.observation.logs.*;
import com.handi.backend.dto.common.CommonResponseDto;
import com.handi.backend.dto.common.PageResponseDto;
import com.handi.backend.entity.ObservationLogs;
import com.handi.backend.enums.SortDirection;
import com.handi.backend.service.ObservationLogService;
import com.handi.backend.util.PageableUtils;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;


@RestController
@RequestMapping("/api/v1/observation-logs")
@RequiredArgsConstructor
@Slf4j
@Tag(name = "✅ Observation Log", description = "관찰일지")
public class ObservationLogController {

    private final ObservationLogService observationLogService;

    // 전체 관찰일지 조회
    @GetMapping("/seniors/{seniorId}")
    @Operation(summary = "✅ 시니어의 관찰일지 전체조회", description = "특정 환자의 모든 관찰일지 조회")
    @ApiResponses({@ApiResponse(responseCode = "200", description = "조회 성공"), @ApiResponse(responseCode = "400", description = "잘못된 요청"), @ApiResponse(responseCode = "404", description = "환자를 찾을 수 없음")})
    public ResponseEntity<PageResponseDto<ObservationLogResponseFullDto>> getSeniorObservationLogs(
            @Parameter(description = "시니어 ID", example = "1")
            @PathVariable Integer seniorId,
            @PageableDefault(size = 10, page = 1) Pageable pageable,
            @Parameter(description = "정렬 기준 필드 (createdAt: 생성일시)", example = "createdAt") @RequestParam(defaultValue = "createdAt") String sortBy,
            @Parameter(description = "정렬 방향", example = "asc") @RequestParam(defaultValue = "asc") SortDirection sortDirection) {

        log.info("환자 관찰일지 전체 목록 조회 요청: pageable={}, sortBy={}, sortDirection={}", pageable, sortBy, sortDirection);

        PageResponseDto<ObservationLogResponseFullDto> response = observationLogService.getList(seniorId, PageableUtils.addSort(pageable, sortBy, sortDirection));

        return ResponseEntity.ok().body(response);
    }

    // 생성
    @PostMapping("/seniors/{seniorId}")
    @Operation(summary = "✅ 시니어의 관찰일지 생성", description = "시니어의 당일 관찰일지 생성")
    @ApiResponses({@ApiResponse(responseCode = "200", description = "생성 완료"), @ApiResponse(responseCode = "400", description = "잘못된 요청"), @ApiResponse(responseCode = "401", description = "인증 실패"), @ApiResponse(responseCode = "403", description = "권한 없음"), @ApiResponse(responseCode = "404", description = "환자를 찾을 수 없음")})
    public ResponseEntity<CommonResponseDto<ObservationLogResponseFullDto>> createSeniorObservationLog(
            @Parameter(description = "시니어 ID", example = "1")
            @PathVariable Integer seniorId,
            @Parameter(description = "요청 데이터")
            @RequestBody ObservationLogRequestDto createSeniorObservationLogRequest) {

        log.info("관찰일지 생성 요청 {}", createSeniorObservationLogRequest);

        ObservationLogResponseFullDto savedSeniorObservationLog = observationLogService.createOne(seniorId, createSeniorObservationLogRequest);

        return ResponseEntity.ok().body(CommonResponseDto.success("관찰일지이 생성되었습니다.", savedSeniorObservationLog));
    }

    // 조회
    @GetMapping("/{id}")
    @Operation(summary = "✅ 관찰일지 조회", description = "관찰일지 조회")
    @ApiResponses({@ApiResponse(responseCode = "200", description = "조회 성공"), @ApiResponse(responseCode = "400", description = "잘못된 요청"), @ApiResponse(responseCode = "404", description = "관찰일지를 찾을 수 없음")})
    public ResponseEntity<CommonResponseDto<ObservationLogResponseFullDto>> getObservationLog(
            @Parameter(description = "ID", example = "1")
            @PathVariable Integer id) {

        log.info("관찰일지 수정 요청. id={}", id);

        ObservationLogResponseFullDto result = observationLogService.getOne(id);

        return ResponseEntity.ok().body(CommonResponseDto.success("관찰일지이 수정되었습니다.", result));
    }


    // 수정
    @PutMapping("/{id}")
    @Operation(summary = "✅ 관찰일지 수정", description = "관찰일지 수정")
    @ApiResponses({@ApiResponse(responseCode = "200", description = "수정 성공"), @ApiResponse(responseCode = "400", description = "잘못된 요청"), @ApiResponse(responseCode = "401", description = "인증 실패"), @ApiResponse(responseCode = "403", description = "권한 없음"), @ApiResponse(responseCode = "404", description = "관찰일지를 찾을 수 없음")})
    public ResponseEntity<CommonResponseDto<ObservationLogResponseSimpleDto>> updateObservationLog(
            @Parameter(description = "요청 데이터")
            @RequestBody ObservationLogRequestDto observationLogUpdateRequestDto,
            @Parameter(description = "ID", example = "1")
            @PathVariable Integer id) {

        log.info("관찰일지 수정 요청. id={} , {}", id, observationLogUpdateRequestDto);

        ObservationLogResponseSimpleDto result = observationLogService.updateOne(id, observationLogUpdateRequestDto);

        return ResponseEntity.ok().body(CommonResponseDto.success("관찰일지이 수정되었습니다.", result));
    }

    // 삭제
    @DeleteMapping("/{id}")
    @Operation(summary = "✅ 관찰일지 삭제", description = "관찰일지 삭제")
    @ApiResponses({@ApiResponse(responseCode = "200", description = "삭제 성공"), @ApiResponse(responseCode = "400", description = "잘못된 요청"), @ApiResponse(responseCode = "401", description = "인증 실패"), @ApiResponse(responseCode = "403", description = "권한 없음"), @ApiResponse(responseCode = "404", description = "관찰일지를 찾을 수 없음")})
    public ResponseEntity<CommonResponseDto<ObservationLogs>> deleteObservationLog(
            @Parameter(description = "ID", example = "1")
            @PathVariable Integer id) {

        log.info("관찰일지 삭제 요청. id={}", id);

        observationLogService.deleteOne(id);

        return ResponseEntity.ok().body(CommonResponseDto.success("관찰일지이 삭제되었습니다.", null));
    }


    @GetMapping("/recent")
    @Operation(summary = "✅ 최근 7일 위험 관찰일지 조회", description = "현재 간호사 담당 환자의 관찰일지 중 최근 7일의 관찰일지 중 가장 위험한 1개의 관찰일지을 조회한다.")
    @ApiResponses({@ApiResponse(responseCode = "200", description = "조회 성공"), @ApiResponse(responseCode = "401", description = "인증 실패 - 로그인 필요"), @ApiResponse(responseCode = "403", description = "권한 없음")})
    public ResponseEntity<CommonResponseDto<List<RecentObservationLogResponseDto>>> getRecentObservationLog(HttpServletRequest request) {
        Integer userId = (Integer) request.getAttribute("userId");

        if (userId == null) {
            log.warn("인증되지 않은 사용자");
            return ResponseEntity.status(401).body(CommonResponseDto.error("로그인이 필요합니다."));
        }

        log.info("자신 담당 환자의 최근 7일 중 위험 관찰일지 1개씩 조회 : userId={}", userId);

        List<RecentObservationLogResponseDto> recentObservationLog = observationLogService.getRecentList(userId);

        return ResponseEntity.ok().body(CommonResponseDto.success("최근 환자별 관찰일지 조회 완료", recentObservationLog));
    }


    @GetMapping("/seniors/{seniorId}/range")
    @Operation(summary = "✅ 특정 날짜 관찰일지 조회", description = "date = yyyyMMdd 형식으로 기재")
    @ApiResponses({@ApiResponse(responseCode = "200", description = "조회 성공"), @ApiResponse(responseCode = "400", description = "잘못된 요청 - 날짜 형식 오류"), @ApiResponse(responseCode = "404", description = "환자를 찾을 수 없음")})
    public ResponseEntity<PageResponseDto<ObservationLogResponseFullDto>> getObservationLogByDate(
            @Parameter(description = "시니어 ID", example = "1")
            @PathVariable Integer seniorId,
            @Parameter(description = "시작 날짜 (yyyyMMdd)", example = "20250805")
            @RequestParam String startDate,
            @Parameter(description = "종료 날짜 (yyyyMMdd)", example = "20250807")
            @RequestParam String endDate,
            @PageableDefault(size = 10, page = 1) Pageable pageable,
            @Parameter(description = "정렬 기준 필드 (createdAt: 생성일시)", example = "createdAt") @RequestParam(defaultValue = "createdAt") String sortBy,
            @Parameter(description = "정렬 방향", example = "asc") @RequestParam(defaultValue = "asc") SortDirection sortDirection) {

        log.info("환자 관찰일지 특정날짜 목록 조회 요청: pageable={}, sortBy={}, sortDirection={}", pageable, sortBy, sortDirection);

        PageResponseDto<ObservationLogResponseFullDto> response = observationLogService.getListByDate(seniorId, startDate, endDate, PageableUtils.addSort(pageable, sortBy, sortDirection));

        return ResponseEntity.ok().body(response);

    }
}
