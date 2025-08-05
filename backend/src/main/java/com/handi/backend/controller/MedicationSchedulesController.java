package com.handi.backend.controller;


import com.handi.backend.dto.common.CommonResponseDto;
import com.handi.backend.dto.medicationSchedules.CreateMedicationSchedulesRequestDto;
import com.handi.backend.dto.medicationSchedules.UpdateMedicatonSchedulesRequestDto;
import com.handi.backend.dto.medicationSchedules.MedicationSchedulesResponseDto;
import com.handi.backend.service.MedicationSchedulesService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("api/v1/medication/schedules")
@RequiredArgsConstructor
@Slf4j
@Tag(name = "Medication Schedules API", description = "투약 스케줄 API")
public class MedicationSchedulesController {

    private final MedicationSchedulesService medicationSchedulesService;

    @GetMapping("senior/{seniorId}")
    @Operation(summary = "특정 환자 투약 스케줄 조회", description = "특정 환자 투약 스케줄 조회 API")
    public ResponseEntity<CommonResponseDto<List<MedicationSchedulesResponseDto>>> getMedicationSchedules(
            @PathVariable("seniorId") Integer seniorId) {

        log.info("환자 투약 스케줄 조회 요청 : {}", seniorId);

        List<MedicationSchedulesResponseDto> medicationSchedule = medicationSchedulesService.findBySeniorId(seniorId);

        return ResponseEntity.ok().body(CommonResponseDto.success("투약 스케줄 조회 성공", medicationSchedule));
    }

    @PutMapping("senior/{seniorId}")
    @Operation(summary = "특정 환자 투약 스케줄 생성", description = "특정 환자 투약 스케줄 생성 API")
    public ResponseEntity<CommonResponseDto<MedicationSchedulesResponseDto>> createMedicationSchedule(
            @PathVariable Integer seniorId,
            @RequestBody CreateMedicationSchedulesRequestDto requestDto){

        log.info("투약 스케줄 생성 요청 : seniorId = {}", seniorId);

        MedicationSchedulesResponseDto medicationSchedule = medicationSchedulesService.createBySeniorId(seniorId, requestDto);

        return ResponseEntity.ok().body(CommonResponseDto.success("투약 스케줄 생성 완료", medicationSchedule));
    }

    @PostMapping("/{id}")
    @Operation(summary = "특정 투약 스케줄 수정", description = "수정은 제목, 주의사항, 약품정보 만 가능하도록 구현")
    public ResponseEntity<CommonResponseDto<MedicationSchedulesResponseDto>> updateMedicationSchedule(
            @PathVariable Integer id,
            @RequestBody UpdateMedicatonSchedulesRequestDto requestDto){

        log.info("투약 스케줄 수정 요청 : {}", id);

        MedicationSchedulesResponseDto medicationSchedule = medicationSchedulesService.updateBySeniorId(id, requestDto);

        return ResponseEntity.ok().body(CommonResponseDto.success("투약 스케줄 수정 완료", medicationSchedule));
    }

    @GetMapping("/{id}")
    @Operation(summary = "특정 투약 스케줄 조회", description = "특정 투약 스케줄 조회")
    public ResponseEntity<CommonResponseDto<MedicationSchedulesResponseDto>> getMedicationSchedule(
            @PathVariable Integer id){

        log.info("투약 스케줄 조회 요청 : {}", id);

        MedicationSchedulesResponseDto medicationSchedule = medicationSchedulesService.findById(id);

        return ResponseEntity.ok().body(CommonResponseDto.success("투약 스케줄 조회 완료", medicationSchedule));
    }

}
