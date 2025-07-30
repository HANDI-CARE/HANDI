package com.handi.backend.controller;

import com.handi.backend.dto.SeniorSignificant.SeniorSignificantDto;
import com.handi.backend.dto.common.CommonResponseDto;
import com.handi.backend.dto.common.PageResponseDto;
import com.handi.backend.entity.SeniorSignificant;
import com.handi.backend.enums.SortDirection;
import com.handi.backend.service.SeniorSignificantService;
import com.handi.backend.util.PageableUtils;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;


@RestController
@RequestMapping("api/v1/significant")
@RequiredArgsConstructor
@Slf4j
@Tag(name = "Significant API", description = "환자 특이사항 (관찰일지) API")
public class SeniorSignificantController {

    private final SeniorSignificantService seniorSignificantService;

    // 생성
    @PostMapping()
    @Operation(summary = "특이사항 생성", description = "당일 특이 사항 생성")
    @ApiResponses({@ApiResponse(responseCode = "200", description = "생성 완료")})
    public ResponseEntity<CommonResponseDto<SeniorSignificant>> createSeniorSignificant(
            @RequestBody SeniorSignificantDto seniorSignificantDto) {

        log.info("특이사항 생성 요청 {}", seniorSignificantDto);

        SeniorSignificant savedSeniorSignificant = seniorSignificantService.createSeniorSignificant(seniorSignificantDto);

        return ResponseEntity.ok().body(CommonResponseDto.success("특이사항이 생성되었습니다.", savedSeniorSignificant));
    }

    // 수정
    @PatchMapping("{id}")
    @Operation(summary = "특이사항 수정" , description = "환자 특이 사항 수정")
    public ResponseEntity<CommonResponseDto<SeniorSignificant>> updateSeniorSignificant(
            @RequestBody SeniorSignificantDto seniorSignificantDto,
            @PathVariable Integer id){

        log.info("특이사항 수정 요청. id={} , {}", id, seniorSignificantDto);

        SeniorSignificant savedSeniorSignificant = seniorSignificantService.updateSeniorSignificant(id, seniorSignificantDto);

        return ResponseEntity.ok().body(CommonResponseDto.success("특이사항이 수정되었습니다.", savedSeniorSignificant));
    }

    // 삭제
    @DeleteMapping("/{id}")
    @Operation(summary = "특이사항 삭제" , description = "특이 사항 삭제")
    public ResponseEntity<CommonResponseDto<SeniorSignificant>> deleteSeniorSignificant(
            @PathVariable Integer id){
        log.info("특이사항 삭제 요청. id={}", id);

        seniorSignificantService.deleteSeniorSignificant(id);

        return ResponseEntity.ok().body(CommonResponseDto.success("특이사항이 삭제되었습니다.", null));
    }

    @GetMapping("/{seniorId}")
    @Operation(summary = "특이사항 조회", description = "특정 환자의 모든 특이사항 조회")
    public ResponseEntity<PageResponseDto<SeniorSignificant>> getSeniorSignificant(
            @PathVariable Integer seniorId,
            @Parameter(description = "페이지 번호 (0부터 시작)", example = "0") @RequestParam(defaultValue = "0") @Min(value = 0, message = "페이지는 0 이상이어야 합니다") int page,
            @Parameter(description = "한 페이지당 항목 수 (1-100)", example = "10") @RequestParam(defaultValue = "10") @Min(value = 1, message = "사이즈는 1 이상이어야 합니다") @Max(value = 100, message = "사이즈는 100 이하여야 합니다") int size,
            @Parameter(description = "정렬 기준 필드 (name: 기관명, createdAt: 생성일시)", example = "name") @RequestParam(defaultValue = "name") String sortBy,
            @Parameter(description = "정렬 방향", example = "asc") @RequestParam(defaultValue = "asc") SortDirection sortDirection) {

        log.info("기관 환자 목록 조회 요청: page={}, size={}, sortBy={}, sortDirection={}", page, size, sortBy, sortDirection);

        Pageable pageable = PageableUtils.createPageable(page, size, sortBy, sortDirection);

        Page<SeniorSignificant> seniorSignificantsPage = seniorSignificantService.getList(seniorId, pageable);

        return ResponseEntity.ok().body(PageResponseDto.success("특정 환자의 특이사항 목록이 조회되었습니다.", seniorSignificantsPage));
    }


}
