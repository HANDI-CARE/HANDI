package com.handi.backend.controller;

import com.handi.backend.dto.common.CommonResponseDto;
import com.handi.backend.dto.vitalSigns.VitalSignsResponse;
import com.handi.backend.dto.vitalSigns.VitalSignsUpdateRequest;
import com.handi.backend.entity.VitalSigns;
import com.handi.backend.service.VitalSignsService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/v1/vital")
@RequiredArgsConstructor
@Slf4j
@Tag(name = "VitalSignsController", description = "환자별 활력징후 API")
public class VitalSignsController {

    private final VitalSignsService vitalSignsService;

    @GetMapping("/info/{seniorId}")
    @Operation(
            summary = "시니어 활력징후 조회",
            description = "특정 시니어의 오늘 날짜 활력징후를 조회합니다. 데이터가 없으면 null 값으로 새로 생성합니다."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "조회 성공")
    })
    public ResponseEntity<CommonResponseDto<VitalSignsResponse>> getVitalInfo(
            @Parameter(description = "시니어 ID", example = "1")
            @PathVariable Integer seniorId) {

        try {
            log.info("활력징후 조회 요청: seniorId={}", seniorId);

            VitalSignsResponse vitalSignsResponse = vitalSignsService.getVitalSignsBySenoirId(seniorId);

            String message = (vitalSignsResponse.getSystolic() == null &&
                    vitalSignsResponse.getDiastolic() == null &&
                    vitalSignsResponse.getBloodGlucose() == null &&
                    vitalSignsResponse.getTemperature() == null &&
                    vitalSignsResponse.getHeight() == null &&
                    vitalSignsResponse.getWeight() == null)
                    ? "오늘 측정된 활력징후가 없어 빈 데이터를 생성했습니다."
                    : "활력징후 조회가 완료되었습니다.";

            log.info("활력징후 조회 완료: seniorId={}, hasData={}",
                    seniorId, vitalSignsResponse.getSystolic() != null);

            return ResponseEntity.ok(CommonResponseDto.success(message, vitalSignsResponse));

        } catch (RuntimeException e) {
            log.error("활력징후 조회 실패: seniorId={}, error={}", seniorId, e.getMessage());

            if (e.getMessage().contains("시니어를 찾을 수 없습니다")) {
                return ResponseEntity.status(404)
                        .body(CommonResponseDto.error("해당 시니어를 찾을 수 없습니다."));
            }

            return ResponseEntity.status(500)
                    .body(CommonResponseDto.error(e.getMessage()));

        } catch (Exception e) {
            log.error("활력징후 조회 중 예상치 못한 오류: seniorId={}", seniorId, e);
            return ResponseEntity.status(500)
                    .body(CommonResponseDto.error("서버 내부 오류가 발생했습니다."));
        }
    }

    @GetMapping("/info/{seniorId}/{date}")
    @Operation(summary = "특정 날짜 활력징후 조회", description = "date = YYYY-MM-DD 형식으로 기재 \n\n\n\n" +
            " ex) /api/v1/vital/info/1/2025-07-29 ")
    public ResponseEntity<CommonResponseDto<VitalSignsResponse>> getVitalInfoByDate(
            @PathVariable Integer seniorId,
            @PathVariable String date) {

        try {
            LocalDate parsedDate = LocalDate.parse(date);
            VitalSignsResponse response = vitalSignsService.getVitalSignsByDate(seniorId, parsedDate);

            return ResponseEntity.ok(
                    CommonResponseDto.success(date + " 활력징후 조회 완료", response)
            );

        } catch (Exception e) {
            if (e.getMessage().contains("시니어를 찾을 수 없습니다")) {
                return ResponseEntity.status(404).body(CommonResponseDto.error("시니어를 찾을 수 없습니다."));
            }
            if (e.getMessage().contains("활력징후 데이터가 없습니다")) {
                return ResponseEntity.status(404).body(CommonResponseDto.error(date + " 데이터가 없습니다."));
            }
            return ResponseEntity.status(400).body(CommonResponseDto.error("날짜 형식 오류"));
        }
    }

    @PostMapping("update/{seniorId}")
    @Operation(summary = "활력 징후 수정", description = "오늘만 수정이 되도록 구현 \n\n\n\n" +
            "수정된 것만 주면 그것만 수정하고 나머지는 그대로 유지")
    public ResponseEntity<CommonResponseDto<VitalSignsResponse>> updateVitalInfo(
            @PathVariable Integer seniorId, @RequestBody VitalSignsUpdateRequest vitalSignsUpdateRequest) {
        try {
            log.info("활력 징후 수정 요청 : seniorId={}", seniorId );

            VitalSignsResponse vitalSignsResponse = vitalSignsService.updateVitalSigns(seniorId, vitalSignsUpdateRequest);

            String message = "활력징후 수정 성공";
            log.info("활력 징후 수정 성공 : seniorId={}", seniorId );

            return ResponseEntity.ok(CommonResponseDto.success(message, vitalSignsResponse));
        } catch (RuntimeException e) {
            log.error("활력징후 수정 실패: seniorId={}, error={}", seniorId, e.getMessage());

            if (e.getMessage().contains("시니어를 찾을 수 없습니다")) {
                return ResponseEntity.status(404)
                        .body(CommonResponseDto.error("해당 시니어를 찾을 수 없습니다."));
            }

            return ResponseEntity.status(500)
                    .body(CommonResponseDto.error("활력징후 수정 중 오류가 발생했습니다."));

        } catch (Exception e) {
            log.error("활력징후 수정 중 예상치 못한 오류: seniorId={}", seniorId, e);
            return ResponseEntity.status(500)
                    .body(CommonResponseDto.error("서버 내부 오류가 발생했습니다."));
        }
    }

}