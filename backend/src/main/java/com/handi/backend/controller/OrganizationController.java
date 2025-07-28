package com.handi.backend.controller;

import com.handi.backend.dto.organization.OrganizationRequestDto;
import com.handi.backend.entity.Organizations;
import com.handi.backend.service.OrganizationService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.apache.coyote.Response;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/organizations")
@RequiredArgsConstructor
@Slf4j
@Tag(name = "Organizations", description = "소속기관 관리 API")
public class OrganizationController {

    private final OrganizationService organizationService;

    @PostMapping
    @Operation(summary = "기관 생성", description = "기관을 생성합니다.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "등록 성공"),
            @ApiResponse(responseCode = "400", description = "잘못된 요청"),
            @ApiResponse(responseCode = "500", description = "서버 오류")})
    public ResponseEntity<Map<String, Object>> insertOrganization(@RequestBody OrganizationRequestDto requestDto) {
        Map<String, Object> response = new HashMap<>();

        try {
            log.info("기관 생성 요청: {}", requestDto);

            // Service 호출 (비즈니스 로직은 Service에서 처리)
            Organizations savedOrganization = organizationService.createOrganization(requestDto);

            // HTTP 응답 구성
            response.put("status", "success");
            response.put("message", "기관이 성공적으로 생성되었습니다.");
            response.put("organizationId", savedOrganization.getId());
            response.put("organization", savedOrganization);

            return ResponseEntity.ok().body(response);

        } catch (IllegalArgumentException e) {
            // 비즈니스 로직 예외 (중복 기관명 등)
            log.warn("기관 생성 실패 - 잘못된 요청: {}", e.getMessage());
            
            response.put("status", "error");
            response.put("message", e.getMessage());
            
            return ResponseEntity.badRequest().body(response);
            
        } catch (Exception e) {
            // 시스템 예외
            log.error("기관 생성 중 시스템 오류 발생: {}", e.getMessage(), e);

            response.put("status", "error");
            response.put("message", "기관 생성 중 오류가 발생했습니다.");

            return ResponseEntity.internalServerError().body(response);
        }
    }

    @GetMapping("")
    @Operation(summary = "기관 목록 조회", description = "기관 목록을 조회합니다.")
    @ApiResponses({@ApiResponse(responseCode = "200", description = "조회 성공")})
    public ResponseEntity<Map<String, Object>> getOrganizations() {
        return null;
    }

    @GetMapping("/{organizationId}")
    @Operation(summary = "기관 정보 조회 (by id)", description = "기관 정보(이름, 식사시간, 취침시간)를 조회합니다.")
    @ApiResponses({@ApiResponse(responseCode = "200", description = "조회 성공")})
    public ResponseEntity<Map<String, Object>> getOrganization(@PathVariable String organizationId) {
        Map<String, Object> response = new HashMap<>();
        return ResponseEntity.ok().body(response);
    }


    @PutMapping("/{organizationId}")
    @Operation(summary = "기관 정보 수정", description = "기관 정보(이름, 식사시간, 취침시간)를 수정합니다.")
    @ApiResponses({@ApiResponse(responseCode = "200", description = "조회 성공")})
    public ResponseEntity<Map<String, Object>> updateOrganization(@PathVariable String organizationId, @RequestBody OrganizationRequestDto requestDto) {
        return null;
    }

    @DeleteMapping("/{organizationId}")
    @Operation(summary = "기관 삭제", description = "기관을 삭제합니다.")
    @ApiResponses({@ApiResponse(responseCode = "200", description = "조회 성공")})
    public ResponseEntity<Map<String, Object>> deleteOrganization(@PathVariable String organizationId) {
        return null;
    }

    @GetMapping("/{organizationId}/users")
    @Operation(summary = "사용자 조회", description = "해당 기관의 사용자를 조회합니다.")
    @ApiResponses({@ApiResponse(responseCode = "200", description = "조회 성공")})
    public ResponseEntity<Map<String, Object>> getOrganizationUsers(@PathVariable String organizationId) {
        return null;
    }

    @GetMapping("/{organizationId}/seniors")
    @Operation(summary = "환자 조회", description = "해당 기관의 환자를 조회합니다.")
    @ApiResponses({@ApiResponse(responseCode = "200", description = "조회 성공")})
    public ResponseEntity<Map<String, Object>> getOrganizationSeniors(@PathVariable String organizationId) {
        return null;
    }
}
