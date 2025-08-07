package com.handi.backend.controller;

import com.handi.backend.dto.senior.significant.*;
import com.handi.backend.dto.common.CommonResponseDto;
import com.handi.backend.dto.common.PageResponseDto;
import com.handi.backend.dto.vital.signs.VitalSignsRangeResponseDto;
import com.handi.backend.entity.SeniorSignificant;
import com.handi.backend.enums.SortDirection;
import com.handi.backend.service.SeniorSignificantService;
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

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;


@RestController
@RequestMapping("/api/v1/significant")
@RequiredArgsConstructor
@Slf4j
@Tag(name = "Significant", description = "환자 특이사항 (관찰일지) API")
public class SeniorSignificantController {

    private final SeniorSignificantService seniorSignificantService;

    // 전체 특이사항 조회
    @GetMapping("seniors/{seniorId}")
    @Operation(summary = "시니어의 특이사항 전체조회", description = "특정 환자의 모든 특이사항 조회")
    public ResponseEntity<PageResponseDto<SignificantResponseDto>> getSeniorSignificant(
            @PathVariable Integer seniorId,
            @PageableDefault(size = 10, page = 1) Pageable pageable,
            @Parameter(description = "정렬 기준 필드 (createdAt: 생성일시)", example = "createdAt") @RequestParam(defaultValue = "createdAt") String sortBy,
            @Parameter(description = "정렬 방향", example = "asc") @RequestParam(defaultValue = "asc") SortDirection sortDirection) {

        log.info("환자 특이사항 전체 목록 조회 요청: pageable={}, sortBy={}, sortDirection={}", pageable, sortBy, sortDirection);

        PageResponseDto<SignificantResponseDto> response = seniorSignificantService.getList(seniorId, PageableUtils.addSort(pageable, sortBy, sortDirection));

        return ResponseEntity.ok().body(response);
    }

    // 생성
    @PostMapping("seniors/{seniorId}")
    @Operation(summary = "시니어의 특이사항 생성", description = "시니어의 당일 특이 사항 생성")
    @ApiResponses({@ApiResponse(responseCode = "200", description = "생성 완료")})
    public ResponseEntity<CommonResponseDto<SignificantResponseDto>> createSeniorSignificant(
            @PathVariable Integer seniorId,
            @RequestBody CreateSeniorSignificantRequest createSeniorSignificantRequest) {

        log.info("특이사항 생성 요청 {}", createSeniorSignificantRequest);

        SignificantResponseDto savedSeniorSignificant = seniorSignificantService.createSeniorSignificant(seniorId, createSeniorSignificantRequest);

        return ResponseEntity.ok().body(CommonResponseDto.success("특이사항이 생성되었습니다.", savedSeniorSignificant));
    }

    // 조회
    @GetMapping("/{id}")
    @Operation(summary = "특이사항 조회", description = "특이 사항 조회")
    public ResponseEntity<CommonResponseDto<SignificantResponseDto>> getSeniorSignificant(
            @PathVariable Integer id) {

        log.info("특이사항 수정 요청. id={}", id);

        SignificantResponseDto result = seniorSignificantService.getSeniorSignificant(id);

        return ResponseEntity.ok().body(CommonResponseDto.success("특이사항이 수정되었습니다.", result));
    }


    // 수정
    @PutMapping("/{id}")
    @Operation(summary = "특이사항 수정", description = "특이 사항 수정")
    public ResponseEntity<CommonResponseDto<SignificantUpdateResponseDto>> updateSeniorSignificant(
            @RequestBody SignificantUpdateDto significantUpdateDto,
            @PathVariable Integer id) {

        log.info("특이사항 수정 요청. id={} , {}", id, significantUpdateDto);

        SignificantUpdateResponseDto result = seniorSignificantService.updateSeniorSignificant(id, significantUpdateDto);

        return ResponseEntity.ok().body(CommonResponseDto.success("특이사항이 수정되었습니다.", result));
    }

    // 삭제
    @DeleteMapping("/{id}")
    @Operation(summary = "특이사항 삭제", description = "특이 사항 삭제")
    public ResponseEntity<CommonResponseDto<SeniorSignificant>> deleteSeniorSignificant(
            @PathVariable Integer id) {
        log.info("특이사항 삭제 요청. id={}", id);

        seniorSignificantService.deleteSeniorSignificant(id);

        return ResponseEntity.ok().body(CommonResponseDto.success("특이사항이 삭제되었습니다.", null));
    }



    @GetMapping("/recent")
    @Operation(summary = "최근 7일 위험 특이사항 조회", description = "현재 간호사 담당 환자의 특이사항 중 최근 7일의 특이사항 중 가장 위험한 1개의 특이사항을 조회한다.")
    public ResponseEntity<CommonResponseDto<List<significantRecentResponseDto>>> getRecentSeniorSignificant(HttpServletRequest request) {
        Integer userId = (Integer) request.getAttribute("userId");

        if (userId == null) {
            log.warn("인증되지 않은 사용자");
            return ResponseEntity.status(401).body(CommonResponseDto.error("로그인이 필요합니다."));
        }

        log.info("자신 담당 환자의 최근 7일 중 위험 특이사항 1개씩 조회 : userId={}", userId);

        List<significantRecentResponseDto> recentSeniorSignificant = seniorSignificantService.getRecentSignificant(userId);

        return ResponseEntity.ok().body(CommonResponseDto.success("최근 환자별 특이사항 조회 완료", recentSeniorSignificant));
    }


    @GetMapping("seniors/{seniorId}/range")
    @Operation(summary = "특정 날짜 특이사항 조회", description = "date = yyyyMMdd 형식으로 기재")
    public  ResponseEntity<PageResponseDto<SignificantResponseDto>> getSignificantByDate(
            @PathVariable Integer seniorId,
            @RequestParam String startDate,
            @RequestParam String endDate,
            @PageableDefault(size = 10, page = 1) Pageable pageable,
            @Parameter(description = "정렬 기준 필드 (createdAt: 생성일시)", example = "createdAt") @RequestParam(defaultValue = "createdAt") String sortBy,
            @Parameter(description = "정렬 방향", example = "asc") @RequestParam(defaultValue = "asc") SortDirection sortDirection) {


        log.info("환자 특이사항 특정날짜 목록 조회 요청: pageable={}, sortBy={}, sortDirection={}", pageable, sortBy, sortDirection);

        PageResponseDto<SignificantResponseDto> response = seniorSignificantService.getListByDate(seniorId, startDate, endDate, PageableUtils.addSort(pageable, sortBy, sortDirection));


        return ResponseEntity.ok().body(response);

    }
}
