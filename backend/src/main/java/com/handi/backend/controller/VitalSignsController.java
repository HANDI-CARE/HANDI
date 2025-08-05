package com.handi.backend.controller;


import com.handi.backend.dto.common.CommonResponseDto;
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
@RequestMapping("/api/v1/vital")
@RequiredArgsConstructor
@Slf4j
@Tag(name = "VitalSigns", description = "환자별 활력징후 API")
public class VitalSignsController {

    private final VitalSignsService vitalSignsService;

    @GetMapping("/{seniorId}")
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

    @GetMapping("/{seniorId}/{date}")
    @Operation(summary = "특정 날짜 활력징후 조회", description = "date = yyyyMMdd 형식으로 기재 " +
            " ex) /api/v1/vital/1/20250729")
    public ResponseEntity<CommonResponseDto<VitalSignsResponse>> getVitalInfoByDate(
            @PathVariable Integer seniorId,
            @PathVariable String date) {

        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyyMMdd");
        LocalDate parsedDate = LocalDate.parse(date, formatter);


        if(parsedDate.isAfter(LocalDate.now())) {
            return ResponseEntity.status(400).body(CommonResponseDto.error("현재 날짜는 조회할 수 없습니다."));
        }

        VitalSignsResponse response = vitalSignsService.getVitalSignsByDate(seniorId, parsedDate);

        return ResponseEntity.ok(CommonResponseDto.success(date + " : 활력징후 조회 완료", response));

    }

    @PutMapping("/{seniorId}")
    @Operation(summary = "활력 징후 수정", description = "오늘만 수정이 되도록 구현" +
            "수정된 것만 주면 그것만 수정하고 나머지는 그대로 유지")
    public ResponseEntity<CommonResponseDto<VitalSignsResponse>> updateVitalInfo(
            @PathVariable Integer seniorId, @RequestBody VitalSignsUpdateRequest vitalSignsUpdateRequest) {

        log.info("활력 징후 수정 요청 : seniorId={}", seniorId );

        VitalSignsResponse vitalSignsResponse = vitalSignsService.updateVitalSigns(seniorId, vitalSignsUpdateRequest);


        log.info("활력 징후 수정 성공 : seniorId={}", seniorId );

        return ResponseEntity.ok(CommonResponseDto.success("활력징후 수정 완료", vitalSignsResponse));

    }

}