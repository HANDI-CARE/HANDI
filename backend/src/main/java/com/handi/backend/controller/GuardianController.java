package com.handi.backend.controller;

import com.handi.backend.dto.common.CommonResponseDto;
import com.handi.backend.dto.common.PageResponseDto;
import com.handi.backend.dto.user.UserRequestDto;
import com.handi.backend.dto.user.UserResponseDto;
import com.handi.backend.enums.SortDirection;
import com.handi.backend.service.GuardianService;
import com.handi.backend.util.PageableUtils;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/guardians")
@RequiredArgsConstructor
@Slf4j
@Validated
@Tag(name = "Guardians", description = "보호자 전용 기능")
@PreAuthorize("hasRole('GUARDIAN')")
public class GuardianController {

    private final GuardianService guardianService;

    @PostMapping
    @Operation(summary = "보호자 등록 신청", description = "보호자로 등록을 신청합니다.")
    @ApiResponses({@ApiResponse(responseCode = "200", description = "신청 성공"), @ApiResponse(responseCode = "400", description = "잘못된 요청")})
    public ResponseEntity<CommonResponseDto<UserResponseDto>> applyAsGuardian(
            @Valid
            @RequestBody
            UserRequestDto requestDto) {
        log.info("보호자 등록 신청: {}", requestDto);

        UserResponseDto savedUser = guardianService.applyAsGuardian(requestDto);

        return ResponseEntity.ok().body(CommonResponseDto.success("보호자 등록 신청이 완료되었습니다", savedUser));
    }

    @GetMapping("/me")
    @Operation(summary = "내 정보 조회", description = "현재 로그인한 보호자의 정보를 조회합니다.")
    @ApiResponses({@ApiResponse(responseCode = "200", description = "조회 성공")})
    public ResponseEntity<CommonResponseDto<UserResponseDto>> getMyInfo(UserDetails userDetails) {
        log.info("보호자 본인 정보 조회: {}", userDetails.getUsername());
        UserResponseDto user = guardianService.getMyInfo(userDetails.getUsername());
        return ResponseEntity.ok().body(CommonResponseDto.success(user));
    }

    @PutMapping("/me")
    @Operation(summary = "내 정보 수정", description = "현재 로그인한 보호자의 정보를 수정합니다.")
    @ApiResponses({@ApiResponse(responseCode = "200", description = "수정 성공")})
    public ResponseEntity<CommonResponseDto<UserResponseDto>> updateMyInfo(
            UserDetails userDetails,
            @Valid
            @RequestBody
            UserRequestDto requestDto) {
        log.info("보호자 본인 정보 수정: email={}, requestDto={}", userDetails.getUsername(), requestDto);
        UserResponseDto user = guardianService.updateMyInfo(userDetails.getUsername(), requestDto);
        return ResponseEntity.ok().body(CommonResponseDto.success("정보가 성공적으로 수정되었습니다", user));
    }

    @GetMapping("/family-members")
    @Operation(summary = "가족 구성원 조회", description = "보호하고 있는 가족 구성원(환자)들을 조회합니다.")
    @ApiResponses({@ApiResponse(responseCode = "200", description = "조회 성공")})
    public ResponseEntity<PageResponseDto<Object>> getFamilyMembers(
            UserDetails userDetails,
            @PageableDefault(sort = {"name"}) Pageable pageable,
            @Parameter(description = "검색 키워드 (가족 구성원명에 포함된 문자열 검색)", example = "김할머니")
            @RequestParam(required = false)
            String keyword,
            @Parameter(description = "정렬 기준 필드 (name: 이름, createdAt: 등록일)", example = "name")
            @RequestParam(defaultValue = "name")
            String sortBy,
            @Parameter(description = "정렬 방향", example = "asc")
            @RequestParam(defaultValue = "asc")
            SortDirection sortDirection
    ) {
        log.info("가족 구성원 조회: guardian={}, keyword={}", userDetails.getUsername(), keyword);

        Page<Object> familyMembers = guardianService.getFamilyMembers(
                userDetails.getUsername(),
                keyword,
                PageableUtils.addSort(pageable, sortBy, sortDirection)
        );

        return ResponseEntity.ok().body(PageResponseDto.success("가족 구성원이 성공적으로 조회되었습니다", familyMembers));
    }

    @GetMapping("/family-members/{seniorId}")
    @Operation(summary = "가족 구성원 상세 조회", description = "특정 가족 구성원의 상세 정보를 조회합니다.")
    @ApiResponses({@ApiResponse(responseCode = "200", description = "조회 성공"), @ApiResponse(responseCode = "403", description = "권한 없음")})
    public ResponseEntity<CommonResponseDto<Object>> getFamilyMember(
            UserDetails userDetails,
            @PathVariable
            @Min(value = 1, message = "ID는 1 이상이어야 합니다")
            Integer seniorId) {
        log.info("가족 구성원 상세 조회: guardian={}, seniorId={}", userDetails.getUsername(), seniorId);
        Object familyMember = guardianService.getFamilyMember(userDetails.getUsername(), seniorId);
        return ResponseEntity.ok(CommonResponseDto.success(familyMember));
    }

    @GetMapping("/family-members/{seniorId}/care-records")
    @Operation(summary = "가족 돌봄 기록 조회", description = "특정 가족 구성원의 돌봄 기록을 조회합니다.")
    @ApiResponses({@ApiResponse(responseCode = "200", description = "조회 성공"), @ApiResponse(responseCode = "403", description = "권한 없음")})
    public ResponseEntity<PageResponseDto<Object>> getCareRecords(
            UserDetails userDetails,
            @PathVariable
            @Min(value = 1, message = "ID는 1 이상이어야 합니다")
            Integer seniorId,
            @PageableDefault(sort = {"recordDate"}) Pageable pageable,
            @Parameter(description = "조회 시작일 (yyyy-MM-dd)", example = "2024-01-01")
            @RequestParam(required = false)
            String startDate,
            @Parameter(description = "조회 종료일 (yyyy-MM-dd)", example = "2024-01-31")
            @RequestParam(required = false)
            String endDate
    ) {
        log.info("가족 돌봄 기록 조회: guardian={}, seniorId={}, startDate={}, endDate={}", 
                userDetails.getUsername(), seniorId, startDate, endDate);

        Page<Object> careRecords = guardianService.getCareRecords(
                userDetails.getUsername(),
                seniorId,
                startDate,
                endDate,
                pageable
        );

        return ResponseEntity.ok().body(PageResponseDto.success("돌봄 기록이 성공적으로 조회되었습니다", careRecords));
    }

    @GetMapping("/visit-schedule")
    @Operation(summary = "방문 일정 조회", description = "보호자의 방문 일정을 조회합니다.")
    @ApiResponses({@ApiResponse(responseCode = "200", description = "조회 성공")})
    public ResponseEntity<PageResponseDto<Object>> getVisitSchedule(
            UserDetails userDetails,
            @PageableDefault(sort = {"visitDate"}) Pageable pageable,
            @Parameter(description = "조회 시작일 (yyyy-MM-dd)", example = "2024-01-01")
            @RequestParam(required = false)
            String startDate,
            @Parameter(description = "조회 종료일 (yyyy-MM-dd)", example = "2024-01-31")
            @RequestParam(required = false)
            String endDate
    ) {
        log.info("방문 일정 조회: guardian={}, startDate={}, endDate={}", userDetails.getUsername(), startDate, endDate);

        Page<Object> visitSchedule = guardianService.getVisitSchedule(
                userDetails.getUsername(),
                startDate,
                endDate,
                pageable
        );

        return ResponseEntity.ok().body(PageResponseDto.success("방문 일정이 성공적으로 조회되었습니다", visitSchedule));
    }

    @PostMapping("/visit-schedule")
    @Operation(summary = "방문 일정 등록", description = "새로운 방문 일정을 등록합니다.")
    @ApiResponses({@ApiResponse(responseCode = "200", description = "등록 성공")})
    public ResponseEntity<CommonResponseDto<Object>> createVisitSchedule(
            UserDetails userDetails,
            @Valid
            @RequestBody
            Object visitScheduleRequest) {
        log.info("방문 일정 등록: guardian={}, request={}", userDetails.getUsername(), visitScheduleRequest);

        Object createdSchedule = guardianService.createVisitSchedule(userDetails.getUsername(), visitScheduleRequest);

        return ResponseEntity.ok().body(CommonResponseDto.success("방문 일정이 성공적으로 등록되었습니다", createdSchedule));
    }

    @GetMapping("/notifications")
    @Operation(summary = "알림 조회", description = "보호자에게 발송된 알림을 조회합니다.")
    @ApiResponses({@ApiResponse(responseCode = "200", description = "조회 성공")})
    public ResponseEntity<PageResponseDto<Object>> getNotifications(
            UserDetails userDetails,
            @PageableDefault(sort = {"createdAt"}) Pageable pageable,
            @Parameter(description = "읽음 상태 필터 (true: 읽음, false: 안읽음)", example = "false")
            @RequestParam(required = false)
            Boolean isRead
    ) {
        log.info("알림 조회: guardian={}, isRead={}", userDetails.getUsername(), isRead);

        Page<Object> notifications = guardianService.getNotifications(
                userDetails.getUsername(),
                isRead,
                pageable
        );

        return ResponseEntity.ok().body(PageResponseDto.success("알림이 성공적으로 조회되었습니다", notifications));
    }

    @PutMapping("/notifications/{notificationId}/read")
    @Operation(summary = "알림 읽음 처리", description = "특정 알림을 읽음으로 처리합니다.")
    @ApiResponses({@ApiResponse(responseCode = "200", description = "처리 성공")})
    public ResponseEntity<CommonResponseDto<String>> markNotificationAsRead(
            UserDetails userDetails,
            @PathVariable
            @Min(value = 1, message = "ID는 1 이상이어야 합니다")
            Integer notificationId) {
        log.info("알림 읽음 처리: guardian={}, notificationId={}", userDetails.getUsername(), notificationId);

        guardianService.markNotificationAsRead(userDetails.getUsername(), notificationId);

        return ResponseEntity.ok().body(CommonResponseDto.success("알림이 읽음으로 처리되었습니다", "success"));
    }

}