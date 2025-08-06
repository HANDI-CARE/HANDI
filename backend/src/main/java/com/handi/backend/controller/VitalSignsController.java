package com.handi.backend.controller;


import com.handi.backend.dto.common.CommonResponseDto;
import com.handi.backend.dto.vital.signs.VitalSignsRangeResponseDto;
import com.handi.backend.dto.vital.signs.VitalSignsResponse;
import com.handi.backend.dto.vital.signs.VitalSignsUpdateRequest;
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
import java.time.format.DateTimeFormatter;

@RestController
@RequestMapping("/api/v1/vitals")
@RequiredArgsConstructor
@Slf4j
@Tag(name = "VitalSigns", description = "환자별 활력징후 API")
public class VitalSignsController {

    private final VitalSignsService vitalSignsService;

    @GetMapping("seniors/{seniorId}/today")
    @Operation(summary = "환자 활력징후 조회",
            description = "특정 환자의 오늘 날짜 활력징후를 조회합니다. 오늘 데이터가 없으면 null 값으로 새로 생성합니다.")
    @ApiResponses({@ApiResponse(responseCode = "200", description = "조회 성공")})
    public ResponseEntity<CommonResponseDto<VitalSignsResponse>> getVitalInfo(
            @Parameter(description = "시니어 ID", example = "1")
            @PathVariable Integer seniorId) {

        log.info("활력징후 조회 요청: seniorId={}", seniorId);

        VitalSignsResponse vitalSignsResponse = vitalSignsService.getVitalSignsBySeniorId(seniorId);

        // 활력징후는 매일 하나씩 있어야 하므로 따로 create를 만들지 않고 get으로 요청과 동시에 구현
        // 만약 없었으면 새로 만들었고, 있는거면 조회한다
        String message = (vitalSignsResponse.getSystolic() == null &&
                vitalSignsResponse.getDiastolic() == null &&
                vitalSignsResponse.getBloodGlucose() == null &&
                vitalSignsResponse.getTemperature() == null &&
                vitalSignsResponse.getHeight() == null &&
                vitalSignsResponse.getWeight() == null)
                ? "오늘 측정된 활력징후가 없어 빈 데이터를 생성했습니다."
                : "활력징후 조회가 완료되었습니다.";

        log.info("활력징후 조회 완료: seniorId={}, Data={}", seniorId, vitalSignsResponse);

        return ResponseEntity.ok(CommonResponseDto.success(message, vitalSignsResponse));


    }

    @PutMapping("seniors/{seniorId}/today")
    @Operation(summary = "활력 징후 수정", description = "오늘 활력 징후 수정")
    public ResponseEntity<CommonResponseDto<VitalSignsResponse>> updateVitalInfo(
            @PathVariable Integer seniorId, @RequestBody VitalSignsUpdateRequest vitalSignsUpdateRequest) {

        log.info("활력 징후 수정 요청 : seniorId={}", seniorId );

        VitalSignsResponse vitalSignsResponse = vitalSignsService.updateVitalSigns(seniorId, vitalSignsUpdateRequest);


        log.info("활력 징후 수정 성공 : seniorId={}", seniorId );

        return ResponseEntity.ok(CommonResponseDto.success("활력징후 수정 완료", vitalSignsResponse));

    }

    @GetMapping("seniors/{seniorId}/range")
    @Operation(summary = "특정 날짜 활력징후 조회", description = "date = yyyyMMdd 형식으로 기재")
    public ResponseEntity<CommonResponseDto<VitalSignsRangeResponseDto>> getVitalInfoByDate(
            @PathVariable Integer seniorId,
            @RequestParam String startDate,
            @RequestParam String endDate) {

        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyyMMdd");
        LocalDate start = LocalDate.parse(startDate, formatter);
        LocalDate end = LocalDate.parse(endDate, formatter);

        if(start.isAfter(LocalDate.now())) {
            return ResponseEntity.status(400).body(CommonResponseDto.error("현재 날짜는 조회할 수 없습니다."));
        }

        VitalSignsRangeResponseDto response = vitalSignsService.getVitalSignsByDate(seniorId, start, end);

        return ResponseEntity.ok(CommonResponseDto.success(start + "-" + end + " : 활력징후 조회 완료", response));

    }



}