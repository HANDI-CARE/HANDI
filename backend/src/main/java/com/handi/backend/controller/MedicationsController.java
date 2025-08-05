package com.handi.backend.controller;

import com.handi.backend.dto.common.CommonResponseDto;
import com.handi.backend.dto.medication.MedicationUploadRequestDto;
import com.handi.backend.entity.Medications;
import com.handi.backend.service.MedicationsService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import retrofit2.http.Multipart;

import java.util.List;

@RestController
@RequestMapping("api/v1/medications")
@RequiredArgsConstructor
@Slf4j
@Tag(name = "Medications API", description = "투약 스케줄 1개에 대한 투약 내역")
public class MedicationsController {

    private final MedicationsService medicationsService;

    @GetMapping("schedules/{schedulesId}")
    @Operation(summary = "투약 내역 전체 조회 API", description = "투약 스케줄 Id로 해당 투약 내역 전체 조회")
    public ResponseEntity<CommonResponseDto<List<Medications>>> getMedications(
            @PathVariable("schedulesId") Integer schedulesId) {

        log.info("투약 내역 전체 조회 : schedulesId = {}", schedulesId);

        List<Medications> medications = medicationsService.findBySchedulesId(schedulesId);

        return ResponseEntity.ok().body(CommonResponseDto.success("투약 내역 전체 조회 성공", medications));
    }


    // 사진 파일 올리면 MiniO 에 저장 및 투약 이미지 URL 저장
    @PutMapping(consumes = "multipart/form-data", path = "/{id}")
    @Operation(summary = "특정 투약 내역 사진 업로드", description = "해당 시간에 투약 내역 이미지를 업로드 한다")
    public ResponseEntity<CommonResponseDto<Medications>> uploadMedicationImage(
            @PathVariable Integer id,
            @Parameter(description = "업로드할 알약 사진") @ModelAttribute MedicationUploadRequestDto medicationUploadRequestDto) throws Exception{
        log.info("투약 이미지 업로드 요청 : {}", id);

        Medications medications = medicationsService.uploadFileById(id, medicationUploadRequestDto);

        return ResponseEntity.ok().body(CommonResponseDto.success("투약 사진 업로드 성공", medications));
    }


    // 각 투약 내역별 조회
    @GetMapping("/{id}")
    @Operation(summary = "투약 내역 조회", description = "투약 내역 id로 조회")
    public ResponseEntity<CommonResponseDto<Medications>> getMedicationById(
            @PathVariable Integer id){

        log.info("투약 내역 조회 요청 : {}", id);

        Medications medications = medicationsService.findById(id);

        return ResponseEntity.ok().body(CommonResponseDto.success("투약 내역 조회 성공", medications));
    }


}
