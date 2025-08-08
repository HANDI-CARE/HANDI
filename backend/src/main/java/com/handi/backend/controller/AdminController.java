package com.handi.backend.controller;

import com.handi.backend.dto.admin.AdminOrganizationResponseDto;
import com.handi.backend.dto.admin.CodeSendRequestDto;
import com.handi.backend.dto.admin.CodeSendResponseDto;
import com.handi.backend.dto.common.CommonResponseDto;
import com.handi.backend.dto.common.PageResponseDto;
import com.handi.backend.dto.organization.OrganizationResponseDto;
import com.handi.backend.dto.user.*;
import com.handi.backend.entity.Users;
import com.handi.backend.enums.SortDirection;
import com.handi.backend.service.AdminService;
import com.handi.backend.service.VerificationService;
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
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/admin")
@RequiredArgsConstructor
@Slf4j
@Validated
@Tag(name = "Admin", description = "관리자 전용 기능")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final AdminService adminService;
    private final VerificationService verificationService;

    @PostMapping("/users/code/send")
    @Operation(summary = "기관 코드 전송 요청", description = "소속기관과 휴대폰 번호를 입력하면 인증 번호가 SMS로 전송됩니다.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "인증 코드 전송 성공"),
            @ApiResponse(responseCode = "400", description = "잘못된 요청 데이터"),
            @ApiResponse(responseCode = "401", description = "인증 실패"),
            @ApiResponse(responseCode = "404", description = "기관을 찾을 수 없음")
    })
    public ResponseEntity<CommonResponseDto<CodeSendResponseDto>> sendCode(
            @AuthenticationPrincipal Users user,
            @Parameter(description = "기관 코드 요청 정보") @Valid @RequestBody CodeSendRequestDto requestDto
    ) {
        log.info("기관 코드 요청: organizationId={}, phoneNumber={}", requestDto.getOrganizationId(), requestDto.getPhoneNumber());

        CodeSendResponseDto dto = verificationService.sendOrgCode(
                requestDto.getOrganizationId(),
                requestDto.getPhoneNumber());

        return ResponseEntity.ok().body(CommonResponseDto.success("기관 코드가 성공적으로 전송되었습니다.", dto));
    }

    @PostMapping("/users")
    @Operation(summary = "사용자 생성 (관리자)", description = "관리자가 새로운 사용자를 생성합니다.")
    @ApiResponses({@ApiResponse(responseCode = "200", description = "등록 성공"), @ApiResponse(responseCode = "400", description = "잘못된 요청"), @ApiResponse(responseCode = "401", description = "인증 실패"), @ApiResponse(responseCode = "403", description = "권한 없음")})
    public ResponseEntity<CommonResponseDto<UserResponseDto>> createUser(
            @Parameter(description = "요청 데이터")
            @Valid
            @RequestBody
            UserRequestDto requestDto) {
        log.info("관리자 사용자 생성 요청: {}", requestDto);

        UserResponseDto savedUser = adminService.createUser(requestDto);

        return ResponseEntity.ok().body(CommonResponseDto.success("사용자가 성공적으로 생성되었습니다", savedUser));
    }

    @GetMapping("/users")
    @Operation(summary = "전체 사용자 목록 조회 (관리자)", description = "관리자가 전체 사용자 목록을 조회합니다. 삭제된 사용자도 포함됩니다.")
    @ApiResponses({@ApiResponse(responseCode = "200", description = "조회 성공"), @ApiResponse(responseCode = "400", description = "잘못된 요청"), @ApiResponse(responseCode = "401", description = "인증 실패"), @ApiResponse(responseCode = "403", description = "권한 없음")})
    public ResponseEntity<PageResponseDto<UserResponseDto>> getAllUsers(
            Pageable pageable,
            @Parameter(description = "검색 키워드 (사용자명 또는 이메일에 포함된 문자열 검색)", example = "김철수")
            @RequestParam(required = false)
            String keyword,
            @Parameter(description = "정렬 기준 필드 (name: 사용자명, email: 이메일, createdAt: 생성일시)", example = "name")
            @RequestParam(defaultValue = "name")
            String sortBy,
            @Parameter(description = "정렬 방향", example = "asc")
            @RequestParam(defaultValue = "asc")
            SortDirection sortDirection,
            @Parameter(description = "삭제된 사용자 포함 여부", example = "false")
            @RequestParam(defaultValue = "false")
            boolean includeDeleted
    ) {
        log.info("관리자 전체 사용자 목록 조회 요청: pageable={}, keyword={}, sortBy={}, sortDirection={}, includeDeleted={}",
                pageable, keyword, sortBy, sortDirection, includeDeleted);

        Page<UserResponseDto> usersPage = adminService.getAllUsers(keyword, PageableUtils.addSort(pageable, sortBy, sortDirection), includeDeleted);

        return ResponseEntity.ok().body(PageResponseDto.success("전체 사용자 목록이 성공적으로 조회되었습니다", usersPage));
    }

    @GetMapping("/users/{id}")
    @Operation(summary = "사용자 상세 조회 (관리자)", description = "관리자가 특정 사용자의 상세 정보를 조회합니다.")
    @ApiResponses({@ApiResponse(responseCode = "200", description = "조회 성공"), @ApiResponse(responseCode = "400", description = "잘못된 요청"), @ApiResponse(responseCode = "401", description = "인증 실패"), @ApiResponse(responseCode = "403", description = "권한 없음"), @ApiResponse(responseCode = "404", description = "사용자를 찾을 수 없음")})
    public ResponseEntity<CommonResponseDto<UserResponseDto>> getUserById(
            @Parameter(description = "ID", example = "1")
            @PathVariable
            @Min(value = 1, message = "ID는 1 이상이어야 합니다")
            Integer id) {
        log.info("관리자 사용자 상세 조회 요청: {}", id);
        UserResponseDto user = adminService.getUserById(id);
        return ResponseEntity.ok(CommonResponseDto.success(user));
    }

    @PutMapping("/users/{id}")
    @Operation(summary = "사용자 정보 수정 (관리자)", description = "관리자가 사용자 정보를 수정합니다.")
    @ApiResponses({@ApiResponse(responseCode = "200", description = "수정 성공"), @ApiResponse(responseCode = "400", description = "잘못된 요청"), @ApiResponse(responseCode = "401", description = "인증 실패"), @ApiResponse(responseCode = "403", description = "권한 없음"), @ApiResponse(responseCode = "404", description = "사용자를 찾을 수 없음")})
    public ResponseEntity<CommonResponseDto<UserResponseDto>> updateUser(
            @Parameter(description = "ID", example = "1")
            @PathVariable
            @Min(value = 1, message = "ID는 1 이상이어야 합니다")
            Integer id,
            @Parameter(description = "요청 데이터")
            @Valid
            @RequestBody
            UserRequestDto requestDto) {
        log.info("관리자 사용자 수정 요청: id={}, requestDto={}", id, requestDto);
        UserResponseDto user = adminService.updateUser(id, requestDto);
        return ResponseEntity.ok().body(CommonResponseDto.success("사용자 정보가 성공적으로 수정되었습니다", user));
    }

    @DeleteMapping("/users/{id}")
    @Operation(summary = "사용자 삭제 (관리자)", description = "관리자가 사용자를 삭제합니다.")
    @ApiResponses({@ApiResponse(responseCode = "200", description = "삭제 성공"), @ApiResponse(responseCode = "400", description = "잘못된 요청"), @ApiResponse(responseCode = "401", description = "인증 실패"), @ApiResponse(responseCode = "403", description = "권한 없음"), @ApiResponse(responseCode = "404", description = "사용자를 찾을 수 없음")})
    public ResponseEntity<CommonResponseDto<Integer>> deleteUser(
            @Parameter(description = "ID", example = "1")
            @PathVariable
            @Min(value = 1, message = "ID는 1 이상이어야 합니다")
            Integer id) {
        log.info("관리자 사용자 삭제 요청: id={}", id);
        adminService.deleteUser(id);
        return ResponseEntity.ok().body(CommonResponseDto.success("사용자가 성공적으로 삭제되었습니다", id));
    }

    @PutMapping("/users/{id}/approve")
    @Operation(summary = "사용자 승인 (관리자)", description = "관리자가 기관 소속 사용자를 승인합니다.")
    @ApiResponses({@ApiResponse(responseCode = "200", description = "승인 성공"), @ApiResponse(responseCode = "400", description = "잘못된 요청"), @ApiResponse(responseCode = "401", description = "인증 실패"), @ApiResponse(responseCode = "403", description = "권한 없음"), @ApiResponse(responseCode = "404", description = "사용자를 찾을 수 없음")})
    public ResponseEntity<CommonResponseDto<UserResponseDto>> approveUser(
            @Parameter(description = "ID", example = "1")
            @PathVariable
            @Min(value = 1, message = "ID는 1 이상이어야 합니다")
            Integer id) {
        log.info("관리자 사용자 승인 요청: id={}", id);
        UserResponseDto user = adminService.approveUser(id);
        return ResponseEntity.ok().body(CommonResponseDto.success("사용자가 승인되었습니다", user));
    }

    @PutMapping("/users/{id}/reject")
    @Operation(summary = "사용자 승인 거부 (관리자)", description = "관리자가 기관 소속 사용자 승인을 거부합니다.")
    @ApiResponses({@ApiResponse(responseCode = "200", description = "거부 성공"), @ApiResponse(responseCode = "400", description = "잘못된 요청"), @ApiResponse(responseCode = "401", description = "인증 실패"), @ApiResponse(responseCode = "403", description = "권한 없음"), @ApiResponse(responseCode = "404", description = "사용자를 찾을 수 없음")})
    public ResponseEntity<CommonResponseDto<UserResponseDto>> rejectUser(
            @Parameter(description = "ID", example = "1")
            @PathVariable
            @Min(value = 1, message = "ID는 1 이상이어야 합니다")
            Integer id) {
        log.info("관리자 사용자 승인 거부 요청: id={}", id);
        UserResponseDto user = adminService.rejectUser(id);
        return ResponseEntity.ok().body(CommonResponseDto.success("사용자 승인이 거부되었습니다", user));
    }

    @GetMapping("/users/pending-approval")
    @Operation(summary = "승인 대기 사용자 목록 (관리자)", description = "관리자가 승인 대기 중인 사용자 목록을 조회합니다.")
    @ApiResponses({@ApiResponse(responseCode = "200", description = "조회 성공"), @ApiResponse(responseCode = "400", description = "잘못된 요청"), @ApiResponse(responseCode = "401", description = "인증 실패"), @ApiResponse(responseCode = "403", description = "권한 없음")})
    public ResponseEntity<PageResponseDto<UserResponseDto>> getPendingApprovalUsers(
            Pageable pageable,
            @Parameter(description = "검색 키워드 (사용자명 또는 이메일에 포함된 문자열 검색)", example = "김철수")
            @RequestParam(required = false)
            String keyword,
            @Parameter(description = "정렬 기준 필드 (name: 사용자명, email: 이메일, createdAt: 생성일시)", example = "createdAt")
            @RequestParam(defaultValue = "createdAt")
            String sortBy,
            @Parameter(description = "정렬 방향", example = "desc")
            @RequestParam(defaultValue = "desc")
            SortDirection sortDirection
    ) {
        log.info("관리자 승인 대기 사용자 목록 조회 요청: pageable={}, keyword={}, sortBy={}, sortDirection={}",
                pageable, keyword, sortBy, sortDirection);

        Page<UserResponseDto> pendingUsers = adminService.getPendingApprovalUsers(keyword, PageableUtils.addSort(pageable, sortBy, sortDirection));

        return ResponseEntity.ok().body(PageResponseDto.success("승인 대기 사용자 목록이 성공적으로 조회되었습니다", pendingUsers));
    }

    @GetMapping("/users/by-organization/{organizationId}")
    @Operation(summary = "기관별 사용자 목록 조회 (관리자)", description = "관리자가 특정 기관의 사용자 목록을 조회합니다.")
    @ApiResponses({@ApiResponse(responseCode = "200", description = "조회 성공"), @ApiResponse(responseCode = "400", description = "잘못된 요청"), @ApiResponse(responseCode = "401", description = "인증 실패"), @ApiResponse(responseCode = "403", description = "권한 없음"), @ApiResponse(responseCode = "404", description = "기관을 찾을 수 없음")})
    public ResponseEntity<PageResponseDto<UserResponseDto>> getUsersByOrganization(
            @Parameter(description = "기관 ID", example = "1")
            @PathVariable
            @Min(value = 1, message = "기관 ID는 1 이상이어야 합니다")
            Integer organizationId,
            Pageable pageable,
            @Parameter(description = "검색 키워드 (사용자명에 포함된 문자열 검색)", example = "김철수")
            @RequestParam(required = false)
            String keyword,
            @Parameter(description = "정렬 기준 필드 (name: 사용자명, createdAt: 생성일시)", example = "name")
            @RequestParam(defaultValue = "name")
            String sortBy,
            @Parameter(description = "정렬 방향", example = "asc")
            @RequestParam(defaultValue = "asc")
            SortDirection sortDirection
    ) {
        log.info("관리자 기관별 사용자 목록 조회 요청: organizationId={}, pageable={}, keyword={}, sortBy={}, sortDirection={}",
                organizationId, pageable, keyword, sortBy, sortDirection);

        Page<UserResponseDto> usersPage = adminService.getUsersByOrganization(organizationId, keyword, PageableUtils.addSort(pageable, sortBy, sortDirection));

        return ResponseEntity.ok().body(PageResponseDto.success("기관별 사용자 목록이 성공적으로 조회되었습니다", usersPage));
    }

    @PutMapping("/users/{id}/restore")
    @Operation(summary = "삭제된 사용자 복구 (관리자)", description = "관리자가 삭제된 사용자를 복구합니다.")
    @ApiResponses({@ApiResponse(responseCode = "200", description = "복구 성공"), @ApiResponse(responseCode = "400", description = "잘못된 요청"), @ApiResponse(responseCode = "401", description = "인증 실패"), @ApiResponse(responseCode = "403", description = "권한 없음"), @ApiResponse(responseCode = "404", description = "사용자를 찾을 수 없음")})
    public ResponseEntity<CommonResponseDto<UserResponseDto>> restoreUser(
            @Parameter(description = "ID", example = "1")
            @PathVariable
            @Min(value = 1, message = "ID는 1 이상이어야 합니다")
            Integer id) {
        log.info("관리자 사용자 복구 요청: id={}", id);
        UserResponseDto user = adminService.restoreUser(id);
        return ResponseEntity.ok().body(CommonResponseDto.success("사용자가 성공적으로 복구되었습니다", user));
    }


    @GetMapping("/organizations")
    @Operation(summary = "모든 기관 조회 (관리자)", description = "관리자가 모든 기관을 조회합니다. (필터에 사용)")
    @ApiResponses({@ApiResponse(responseCode = "200", description = "조회 성공"), @ApiResponse(responseCode = "400", description = "잘못된 요청"), @ApiResponse(responseCode = "401", description = "인증 실패"), @ApiResponse(responseCode = "403", description = "권한 없음"), @ApiResponse(responseCode = "404", description = "기관을 찾을 수 없음")})
    public ResponseEntity<CommonResponseDto<AdminOrganizationResponseDto>> getOrganizations(

    ) {
        log.info("관리자 모든 기관 조회 요청");

        AdminOrganizationResponseDto organizations = adminService.getOrganizations();

        return ResponseEntity.ok().body(CommonResponseDto.success("모든 기관이 성공적으로 조회되었습니다", organizations));
    }

}
