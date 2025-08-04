package com.handi.backend.controller;

import com.handi.backend.dto.common.CommonResponseDto;
import com.handi.backend.dto.common.PageResponseDto;
import com.handi.backend.dto.user.UserRequestDto;
import com.handi.backend.dto.user.UserResponseDto;
import com.handi.backend.entity.Users;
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
import org.springframework.security.core.annotation.AuthenticationPrincipal;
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
            @AuthenticationPrincipal Users user,
            @Valid
            @RequestBody
            UserRequestDto requestDto) {
        log.info("보호자 등록 신청: {}", requestDto);

        UserResponseDto savedUser = guardianService.applyAsGuardian(user.getEmail(), requestDto);

        return ResponseEntity.ok().body(CommonResponseDto.success("보호자 등록 신청이 완료되었습니다", savedUser));
    }

    @GetMapping("/family-members")
    @Operation(summary = "가족 구성원 조회", description = "보호하고 있는 가족 구성원(환자)들을 조회합니다.")
    @ApiResponses({@ApiResponse(responseCode = "200", description = "조회 성공")})
    public ResponseEntity<PageResponseDto<Object>> getFamilyMembers(
            @AuthenticationPrincipal UserDetails userDetails,
            Pageable pageable,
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
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable
            @Min(value = 1, message = "ID는 1 이상이어야 합니다")
            Integer seniorId) {
        log.info("가족 구성원 상세 조회: guardian={}, seniorId={}", userDetails.getUsername(), seniorId);
        Object familyMember = guardianService.getFamilyMember(userDetails.getUsername(), seniorId);
        return ResponseEntity.ok(CommonResponseDto.success(familyMember));
    }

}