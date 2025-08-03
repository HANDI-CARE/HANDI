package com.handi.backend.controller;

import com.handi.backend.dto.common.CommonResponseDto;
import com.handi.backend.dto.common.PageResponseDto;
import com.handi.backend.dto.user.UserRequestDto;
import com.handi.backend.dto.user.UserResponseDto;
import com.handi.backend.enums.SortDirection;
import com.handi.backend.service.EmployeeService;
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
@RequestMapping("/api/v1/employees")
@RequiredArgsConstructor
@Slf4j
@Validated
@Tag(name = "Employees", description = "기관 직원 전용 기능")
@PreAuthorize("hasRole('EMPLOYEE')")
public class EmployeeController {

    private final EmployeeService employeeService;

    @PostMapping
    @Operation(summary = "직원 등록 신청", description = "기관에 직원 등록을 신청합니다.")
    @ApiResponses({@ApiResponse(responseCode = "200", description = "신청 성공"), @ApiResponse(responseCode = "400", description = "잘못된 요청")})
    public ResponseEntity<CommonResponseDto<UserResponseDto>> applyAsEmployee(
            @Valid
            @RequestBody
            UserRequestDto requestDto) {
        log.info("직원 등록 신청: {}", requestDto);

        UserResponseDto savedUser = employeeService.applyAsEmployee(requestDto);

        return ResponseEntity.ok().body(CommonResponseDto.success("직원 등록 신청이 완료되었습니다", savedUser));
    }

    @GetMapping("/me")
    @Operation(summary = "내 정보 조회", description = "현재 로그인한 직원의 정보를 조회합니다.")
    @ApiResponses({@ApiResponse(responseCode = "200", description = "조회 성공")})
    public ResponseEntity<CommonResponseDto<UserResponseDto>> getMyInfo(UserDetails userDetails) {
        log.info("직원 본인 정보 조회: {}", userDetails.getUsername());
        UserResponseDto user = employeeService.getMyInfo(userDetails.getUsername());
        return ResponseEntity.ok().body(CommonResponseDto.success(user));
    }

    @PutMapping("/me")
    @Operation(summary = "내 정보 수정", description = "현재 로그인한 직원의 정보를 수정합니다.")
    @ApiResponses({@ApiResponse(responseCode = "200", description = "수정 성공")})
    public ResponseEntity<CommonResponseDto<UserResponseDto>> updateMyInfo(
            UserDetails userDetails,
            @Valid
            @RequestBody
            UserRequestDto requestDto) {
        log.info("직원 본인 정보 수정: email={}, requestDto={}", userDetails.getUsername(), requestDto);
        UserResponseDto user = employeeService.updateMyInfo(userDetails.getUsername(), requestDto);
        return ResponseEntity.ok().body(CommonResponseDto.success("정보가 성공적으로 수정되었습니다", user));
    }

    @GetMapping("/colleagues")
    @Operation(summary = "동료 직원 목록 조회", description = "같은 기관의 다른 직원들을 조회합니다.")
    @ApiResponses({@ApiResponse(responseCode = "200", description = "조회 성공")})
    public ResponseEntity<PageResponseDto<UserResponseDto>> getColleagues(
            UserDetails userDetails,
            @PageableDefault(sort = {"name"}) Pageable pageable,
            @Parameter(description = "검색 키워드 (직원명에 포함된 문자열 검색)", example = "김철수")
            @RequestParam(required = false)
            String keyword,
            @Parameter(description = "정렬 기준 필드 (name: 직원명, createdAt: 입사일)", example = "name")
            @RequestParam(defaultValue = "name")
            String sortBy,
            @Parameter(description = "정렬 방향", example = "asc")
            @RequestParam(defaultValue = "asc")
            SortDirection sortDirection
    ) {
        log.info("동료 직원 목록 조회: requestUser={}, keyword={}", userDetails.getUsername(), keyword);

        Page<UserResponseDto> colleagues = employeeService.getColleagues(
                userDetails.getUsername(),
                keyword,
                PageableUtils.addSort(pageable, sortBy, sortDirection)
        );

        return ResponseEntity.ok().body(PageResponseDto.success("동료 직원 목록이 성공적으로 조회되었습니다", colleagues));
    }

    @GetMapping("/colleagues/{id}")
    @Operation(summary = "동료 직원 상세 조회", description = "같은 기관의 특정 직원 정보를 조회합니다.")
    @ApiResponses({@ApiResponse(responseCode = "200", description = "조회 성공"), @ApiResponse(responseCode = "403", description = "권한 없음")})
    public ResponseEntity<CommonResponseDto<UserResponseDto>> getColleague(
            UserDetails userDetails,
            @PathVariable
            @Min(value = 1, message = "ID는 1 이상이어야 합니다")
            Integer id) {
        log.info("동료 직원 상세 조회: requestUser={}, targetId={}", userDetails.getUsername(), id);
        UserResponseDto colleague = employeeService.getColleague(userDetails.getUsername(), id);
        return ResponseEntity.ok(CommonResponseDto.success(colleague));
    }

    @GetMapping("/seniors")
    @Operation(summary = "담당 환자 목록 조회", description = "담당하고 있는 환자들의 목록을 조회합니다.")
    @ApiResponses({@ApiResponse(responseCode = "200", description = "조회 성공")})
    public ResponseEntity<PageResponseDto<Object>> getAssignedSeniors(
            UserDetails userDetails,
            @PageableDefault(sort = {"name"}) Pageable pageable,
            @Parameter(description = "검색 키워드 (환자명에 포함된 문자열 검색)", example = "김할머니")
            @RequestParam(required = false)
            String keyword,
            @Parameter(description = "정렬 기준 필드 (name: 환자명, createdAt: 등록일)", example = "name")
            @RequestParam(defaultValue = "name")
            String sortBy,
            @Parameter(description = "정렬 방향", example = "asc")
            @RequestParam(defaultValue = "asc")
            SortDirection sortDirection
    ) {
        log.info("담당 환자 목록 조회: employee={}, keyword={}", userDetails.getUsername(), keyword);

        Page<Object> seniors = employeeService.getAssignedSeniors(
                userDetails.getUsername(),
                keyword,
                PageableUtils.addSort(pageable, sortBy, sortDirection)
        );

        return ResponseEntity.ok().body(PageResponseDto.success("담당 환자 목록이 성공적으로 조회되었습니다", seniors));
    }

    @GetMapping("/organization/info")
    @Operation(summary = "소속 기관 정보 조회", description = "현재 소속된 기관의 정보를 조회합니다.")
    @ApiResponses({@ApiResponse(responseCode = "200", description = "조회 성공")})
    public ResponseEntity<CommonResponseDto<Object>> getOrganizationInfo(UserDetails userDetails) {
        log.info("소속 기관 정보 조회: employee={}", userDetails.getUsername());
        Object organizationInfo = employeeService.getOrganizationInfo(userDetails.getUsername());
        return ResponseEntity.ok(CommonResponseDto.success(organizationInfo));
    }

    @GetMapping("/schedule")
    @Operation(summary = "내 일정 조회", description = "직원의 근무 일정을 조회합니다.")
    @ApiResponses({@ApiResponse(responseCode = "200", description = "조회 성공")})
    public ResponseEntity<PageResponseDto<Object>> getMySchedule(
            UserDetails userDetails,
            @PageableDefault(sort = {"scheduleDate"}) Pageable pageable,
            @Parameter(description = "조회 시작일 (yyyy-MM-dd)", example = "2024-01-01")
            @RequestParam(required = false)
            String startDate,
            @Parameter(description = "조회 종료일 (yyyy-MM-dd)", example = "2024-01-31")
            @RequestParam(required = false)
            String endDate
    ) {
        log.info("직원 일정 조회: employee={}, startDate={}, endDate={}", userDetails.getUsername(), startDate, endDate);

        Page<Object> schedule = employeeService.getMySchedule(
                userDetails.getUsername(),
                startDate,
                endDate,
                pageable
        );

        return ResponseEntity.ok().body(PageResponseDto.success("일정이 성공적으로 조회되었습니다", schedule));
    }

}