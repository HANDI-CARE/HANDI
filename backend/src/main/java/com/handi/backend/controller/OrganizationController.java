package com.handi.backend.controller;

import com.handi.backend.dto.common.CommonResponseDto;
import com.handi.backend.dto.common.PageResponseDto;
import com.handi.backend.dto.organization.OrganizationRequestDto;
import com.handi.backend.entity.Organizations;
import com.handi.backend.entity.Seniors;
import com.handi.backend.entity.Users;
import com.handi.backend.enums.SortDirection;
import com.handi.backend.service.OrganizationService;
import com.handi.backend.util.PageableUtils;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Max;
import org.springframework.validation.annotation.Validated;


@RestController
@RequestMapping("/api/v1/organizations")
@RequiredArgsConstructor
@Slf4j
@Validated
@Tag(name = "Organizations", description = "소속기관 관리 API")
public class OrganizationController {

    private final OrganizationService organizationService;

    @PostMapping
    @Operation(summary = "기관 생성", description = "기관을 생성합니다.")
    @ApiResponses({@ApiResponse(responseCode = "200", description = "등록 성공"), @ApiResponse(responseCode = "400", description = "잘못된 요청"), @ApiResponse(responseCode = "500", description = "서버 오류")})
    public ResponseEntity<CommonResponseDto<Organizations>> insertOrganization(
            @Valid
            @RequestBody
            OrganizationRequestDto requestDto) {
        log.info("기관 생성 요청: {}", requestDto);

        // Service 호출 (비즈니스 로직은 Service에서 처리)
        Organizations savedOrganization = organizationService.createOne(requestDto);

        // HTTP 응답 구성
        return ResponseEntity.ok().body(CommonResponseDto.success("기관이 성공적으로 생성되었습니다", savedOrganization));
    }


    @GetMapping("/{id}")
    @Operation(summary = "기관 정보 조회 (by id)", description = "기관 정보(이름, 식사시간, 취침시간)를 조회합니다.")
    @ApiResponses({@ApiResponse(responseCode = "200", description = "조회 성공"), @ApiResponse(responseCode = "404", description = "기관을 찾을 수 없음"),})
    public ResponseEntity<CommonResponseDto<Organizations>> getOrganization(
            @PathVariable @Min(value = 1, message = "ID는 1 이상이어야 합니다") Integer id) {
        log.info("기관 조회 요청: {}", id);
        Organizations org = organizationService.getOne(id);
        return ResponseEntity.ok(CommonResponseDto.success(org));
    }


    @PutMapping("/{id}")
    @Operation(summary = "기관 정보 수정", description = "기관 정보(이름, 식사시간, 취침시간)를 수정합니다.")
    @ApiResponses({@ApiResponse(responseCode = "200", description = "조회 성공")})
    public ResponseEntity<CommonResponseDto<Organizations>> updateOrganization(
            @PathVariable @Min(value = 1, message = "ID는 1 이상이어야 합니다") Integer id,
            @Valid
            @RequestBody
            OrganizationRequestDto requestDto) {
        log.info("기관 수정 요청: id={}, requestDto={}", id, requestDto);
        Organizations org = organizationService.updateOne(id, requestDto);
        return ResponseEntity.ok().body(CommonResponseDto.success(org));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "기관 삭제", description = "기관을 삭제합니다.")
    @ApiResponses({@ApiResponse(responseCode = "200", description = "조회 성공")})
    public ResponseEntity<CommonResponseDto<Integer>> deleteOrganization(
            @PathVariable @Min(value = 1, message = "ID는 1 이상이어야 합니다") Integer id) {
        log.info("기관 삭제 요청: id={}", id);
        organizationService.deleteOne(id);
        return ResponseEntity.ok().body(CommonResponseDto.success(id));
    }

    @GetMapping("/{id}/users")
    @Operation(summary = "기관 사용자 목록 조회", description = "해당 기관에 소속된 사용자 목록을 페이징하여 조회합니다.")
    @ApiResponses({@ApiResponse(responseCode = "200", description = "조회 성공")})
    public ResponseEntity<PageResponseDto<Users>> getOrganizationUsers(
            @Parameter(description = "기관 ID", example = "1") @PathVariable @Min(value = 1, message = "ID는 1 이상이어야 합니다") Integer id,
            @Parameter(description = "페이지 번호 (0부터 시작)", example = "0") @RequestParam(defaultValue = "0") @Min(value = 0, message = "페이지는 0 이상이어야 합니다") int page,
            @Parameter(description = "한 페이지당 항목 수 (1-100)", example = "10") @RequestParam(defaultValue = "10") @Min(value = 1, message = "사이즈는 1 이상이어야 합니다") @Max(value = 100, message = "사이즈는 100 이하여야 합니다") int size,
            @Parameter(description = "검색 키워드 (사용자명에 포함된 문자열 검색)", example = "김철수") @RequestParam(required = false) String keyword,
            @Parameter(description = "정렬 기준 필드 (name: 이름, createdAt: 생성일시)", example = "name") @RequestParam(defaultValue = "name") String sortBy,
            @Parameter(description = "정렬 방향", example = "asc") @RequestParam(defaultValue = "asc") SortDirection sortDirection) {
        log.info("기관 사용자 목록 조회 요청: page={}, size={}, keyword={}, sortBy={}, sortDirection={}", page, size, keyword, sortBy, sortDirection);

        Pageable pageable = PageableUtils.createPageable(page, size, sortBy, sortDirection);

        Page<Users> usersPage = organizationService.getUserList(id, keyword, pageable);

        return ResponseEntity.ok().body(PageResponseDto.success(usersPage));
    }

    @GetMapping("/{id}/seniors")
    @Operation(summary = "기관 환자 목록 조회", description = "해당 기관에 소속된 환자 목록을 페이징하여 조회합니다.")
    @ApiResponses({@ApiResponse(responseCode = "200", description = "조회 성공")})
    public ResponseEntity<PageResponseDto<Seniors>> getOrganizationSeniors(
            @Parameter(description = "기관 ID", example = "1") @PathVariable @Min(value = 1, message = "ID는 1 이상이어야 합니다") Integer id,
            @Parameter(description = "페이지 번호 (0부터 시작)", example = "0") @RequestParam(defaultValue = "0") @Min(value = 0, message = "페이지는 0 이상이어야 합니다") int page,
            @Parameter(description = "한 페이지당 항목 수 (1-100)", example = "10") @RequestParam(defaultValue = "10") @Min(value = 1, message = "사이즈는 1 이상이어야 합니다") @Max(value = 100, message = "사이즈는 100 이하여야 합니다") int size,
            @Parameter(description = "검색 키워드 (환자명에 포함된 문자열 검색)", example = "이영희") @RequestParam(required = false) String keyword,
            @Parameter(description = "정렬 기준 필드 (name: 이름, createdAt: 생성일시)", example = "name") @RequestParam(defaultValue = "name") String sortBy,
            @Parameter(description = "정렬 방향", example = "asc") @RequestParam(defaultValue = "asc") SortDirection sortDirection) {
        log.info("기관 환자 목록 조회 요청: page={}, size={}, keyword={}, sortBy={}, sortDirection={}", page, size, keyword, sortBy, sortDirection);

        Pageable pageable = PageableUtils.createPageable(page, size, sortBy, sortDirection);

        Page<Seniors> seniorsPage = organizationService.getSeniorList(id, keyword, pageable);

        return ResponseEntity.ok().body(PageResponseDto.success(seniorsPage));
    }


    @GetMapping
    @Operation(summary = "기관 목록 조회", description = "전체 기관 목록을 페이징하여 조회합니다. 키워드로 기관명 검색이 가능합니다.")
    @ApiResponses({@ApiResponse(responseCode = "200", description = "조회 성공"), @ApiResponse(responseCode = "500", description = "서버 오류")})
    public ResponseEntity<PageResponseDto<Organizations>> getOrganizations(
            @Parameter(description = "페이지 번호 (0부터 시작)", example = "0") @RequestParam(defaultValue = "0") @Min(value = 0, message = "페이지는 0 이상이어야 합니다") int page,
            @Parameter(description = "한 페이지당 항목 수 (1-100)", example = "10") @RequestParam(defaultValue = "10") @Min(value = 1, message = "사이즈는 1 이상이어야 합니다") @Max(value = 100, message = "사이즈는 100 이하여야 합니다") int size,
            @Parameter(description = "검색 키워드 (기관명에 포함된 문자열 검색)", example = "대한병원") @RequestParam(required = false) String keyword,
            @Parameter(description = "정렬 기준 필드 (name: 기관명, createdAt: 생성일시)", example = "name") @RequestParam(defaultValue = "name") String sortBy,
            @Parameter(description = "정렬 방향", example = "asc") @RequestParam(defaultValue = "asc") SortDirection sortDirection) {
        log.info("기관 목록 조회 요청: page={}, size={}, keyword={}, sortBy={}, sortDirection={}", page, size, keyword, sortBy, sortDirection);

        Pageable pageable = PageableUtils.createPageable(page, size, sortBy, sortDirection);

        Page<Organizations> organizationsPage = organizationService.getList(keyword, pageable);

        return ResponseEntity.ok().body(PageResponseDto.success("기관 목록이 성공적으로 조회되었습니다", organizationsPage));
    }
}
