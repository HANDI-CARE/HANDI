package com.handi.backend.controller;

import com.handi.backend.dto.common.CommonResponseDto;
import com.handi.backend.entity.Medications;
import com.handi.backend.service.MedicationsService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/medications")
@RequiredArgsConstructor
@Slf4j
@Tag(name = "투약 내역 API", description = "투약 스케줄 1개에 대한 투약 내역")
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

    // 각 투약 내역별 조회

}
