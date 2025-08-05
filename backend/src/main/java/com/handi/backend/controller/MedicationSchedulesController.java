package com.handi.backend.controller;

import com.handi.backend.dto.common.CommonResponseDto;
import com.handi.backend.dto.medication.schedules.CreateMedicatonSchedulesRequestDto;
import com.handi.backend.dto.medication.schedules.UpdateMedicatonSchedulesRequestDto;
import com.handi.backend.entity.MedicationSchedules;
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
@Tag(name = "투약 스케줄 API", description = "투약 스케줄 API")
public class MedicationSchedulesController {

    private final MedicationSchedulesService medicationSchedulesService;

    @GetMapping("/{seniorId}")
    @Operation(summary = "특정 환자 투약 스케줄 조회", description = "특정 환자 투약 스케줄 조회 API")
    public ResponseEntity<CommonResponseDto<List<MedicationSchedules>>> getMedicationSchedules(
            @PathVariable("seniorId") Integer seniorId) {

        log.info("환자 투약 스케줄 조회 요청 : {}", seniorId);

        List<MedicationSchedules> medicationSchedule = medicationSchedulesService.findBySeniorId(seniorId);

        return ResponseEntity.ok().body(CommonResponseDto.success("투약 스케줄 조회 성공", medicationSchedule));
    }

    @PutMapping("/{seniorId}")
    @Operation(summary = "특정 환자 투약 스케줄 생성", description = "특정 환자 투약 스케줄 생성 API")
    public ResponseEntity<CommonResponseDto<MedicationSchedules>> createMedicationSchedule(
            @PathVariable Integer seniorId,
            @RequestBody CreateMedicatonSchedulesRequestDto requestDto){

        log.info("투약 스케줄 생성 요청 : seniorId = {}", seniorId);

        MedicationSchedules medicationSchedule = medicationSchedulesService.createBySeniorId(seniorId, requestDto);

        return ResponseEntity.ok().body(CommonResponseDto.success("투약 스케줄 생성 완료", medicationSchedule));
    }

    @PostMapping("/{Id}")
    @Operation(summary = "특정 투약 스케줄 수정", description = "수정은 제목, 주의사항, 약품정보 만 가능하도록 구현")
    public ResponseEntity<CommonResponseDto<MedicationSchedules>> updateMedicationSchedule(
            @PathVariable Integer id,
            @RequestBody UpdateMedicatonSchedulesRequestDto requestDto){

        log.info("투약 스케줄 수정 요청 : {}", id);

        MedicationSchedules medicationSchedule = medicationSchedulesService.updateBySeniorId(id, requestDto);

        return ResponseEntity.ok().body(CommonResponseDto.success("투약 스케줄 수정 완료", medicationSchedule));
    }

}
