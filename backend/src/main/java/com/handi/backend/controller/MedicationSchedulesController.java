package com.handi.backend.controller;


import com.handi.backend.dto.common.CommonResponseDto;
import com.handi.backend.dto.common.PageResponseDto;
import com.handi.backend.dto.medicationSchedules.CreateMedicationSchedulesRequestDto;
import com.handi.backend.dto.medicationSchedules.UpdateMedicatonSchedulesRequestDto;
import com.handi.backend.dto.medicationSchedules.MedicationSchedulesResponseDto;
import com.handi.backend.dto.senior.significant.SignificantResponseDto;
import com.handi.backend.enums.SortDirection;
import com.handi.backend.service.MedicationSchedulesService;
import com.handi.backend.util.PageableUtils;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("api/v1/medicationSchedules")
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

    @PostMapping("senior/{seniorId}")
    @Operation(summary = "특정 환자 투약 스케줄 생성", description = "특정 환자 투약 스케줄 생성 API")
    public ResponseEntity<CommonResponseDto<MedicationSchedulesResponseDto>> createMedicationSchedule(
            @PathVariable Integer seniorId,
            @RequestBody CreateMedicationSchedulesRequestDto requestDto){

        log.info("투약 스케줄 생성 요청 : seniorId = {}", seniorId);

        MedicationSchedulesResponseDto medicationSchedule = medicationSchedulesService.createBySeniorId(seniorId, requestDto);

        return ResponseEntity.ok().body(CommonResponseDto.success("투약 스케줄 생성 완료", medicationSchedule));
    }

    @PutMapping("/{id}")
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

    @GetMapping("seniors/{seniorId}/range")
    @Operation(summary = "특정 날짜 활력징후 조회", description = "date = yyyyMMdd 형식으로 기재")
    public  ResponseEntity<PageResponseDto<MedicationSchedulesResponseDto>> getMedicationSchedulesByDate(
            @PathVariable Integer seniorId,
            @RequestParam String startDate,
            @RequestParam String endDate,
            @PageableDefault(size = 10, page = 1) Pageable pageable,
            @Parameter(description = "정렬 기준 필드 (createdAt: 생성일시)", example = "createdAt") @RequestParam(defaultValue = "createdAt") String sortBy,
            @Parameter(description = "정렬 방향", example = "asc") @RequestParam(defaultValue = "asc") SortDirection sortDirection) {


        log.info("환자 투약일정 특정날짜 목록 조회 요청: pageable={}, sortBy={}, sortDirection={}", pageable, sortBy, sortDirection);

        PageResponseDto<MedicationSchedulesResponseDto> response = medicationSchedulesService.getListByDate(seniorId, startDate, endDate, PageableUtils.addSort(pageable, sortBy, sortDirection));


        return ResponseEntity.ok().body(response);

    }




}
