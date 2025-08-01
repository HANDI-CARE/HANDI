package com.handi.backend.controller;

import com.handi.backend.dto.common.CommonResponseDto;
import com.handi.backend.dto.common.PageResponseDto;
import com.handi.backend.dto.documentLibrary.DocumentResponseDto;
import com.handi.backend.dto.documentLibrary.DocumentUploadRequestDto;
import com.handi.backend.entity.DocumentLibrary;
import com.handi.backend.enums.SortDirection;
import com.handi.backend.service.DocumentLibraryService;
import com.handi.backend.util.PageableUtils;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/v1/documents")
@RequiredArgsConstructor
@Slf4j
@Tag(name = "Document Library API", description = "문서 관련 API")
public class DocumentLibraryController {

    private final DocumentLibraryService documentLibraryService;

    @GetMapping("/{seniorId}")
    @Operation(summary = "환자별 문서 목록 조회", description = "특정 환자의 삭제되지 않은 모든 문서 조회")
    public ResponseEntity<PageResponseDto<DocumentLibrary>> getDocumentsById(
            @PathVariable Integer seniorId,
            @Parameter(description = "페이지 번호 (0부터 시작)", example = "0") @RequestParam(defaultValue = "0") @Min(value = 0, message = "페이지는 0 이상이어야 합니다") int page,
            @Parameter(description = "한 페이지당 항목 수 (1-100)", example = "10") @RequestParam(defaultValue = "10") @Min(value = 1, message = "사이즈는 1 이상이어야 합니다") @Max(value = 100, message = "사이즈는 100 이하여야 합니다") int size,
            @Parameter(description = "검색 키워드 (사용자명에 포함된 문자열 검색)", example = "김철수") @RequestParam(required = false) String keyword,
            @Parameter(description = "정렬 기준 필드 (name: 이름, createdAt: 생성일시)", example = "name") @RequestParam(defaultValue = "name") String sortBy,
            @Parameter(description = "정렬 방향", example = "asc") @RequestParam(defaultValue = "asc") SortDirection sortDirection){

        log.info("전체 문서 목록 조회 요청 : seniorId = {}", seniorId);

        Pageable pageable = PageableUtils.createPageable(page, size, sortBy, sortDirection);

        Page<DocumentLibrary> documentLibraryPage = documentLibraryService.getDocumentList(seniorId, keyword, pageable);

        log.info("총 문서 수 {}", documentLibraryPage.getTotalElements());

        return ResponseEntity.ok().body(PageResponseDto.success(documentLibraryPage));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "특정 문서 삭제", description = "특정 문서 삭제 기능")
    public ResponseEntity<CommonResponseDto<?>> deleteDocumentById(@PathVariable Integer id){
        log.info("특정 문서 삭제 id={}", id);

        documentLibraryService.deleteDocumentById(id);
        return ResponseEntity.ok().body(CommonResponseDto.success("문서 삭제 성공", null));
    }

    @PostMapping(consumes = "multipart/form-data", path = "/{seniorId}")
    @Operation(summary = "문서 업로드", description = "환자 문서 업로드 API")
    public ResponseEntity<CommonResponseDto<DocumentLibrary>> updateDocumentBySeniorId (
            @Parameter(description = "환자 ID", example = "1", required = true) @PathVariable Integer seniorId,
            @Parameter(description = "업로드할 파일", required = true) @ModelAttribute DocumentUploadRequestDto documentUploadRequestDto ) throws Exception {

        log.info("문서 업로드 요청, fileName={}, Type={}", documentUploadRequestDto.getFileName(), documentUploadRequestDto.getFile().getSize());

        documentLibraryService.uploadFileBySeniorId(seniorId, documentUploadRequestDto);

        if(documentUploadRequestDto.getFile().isEmpty()){
            return ResponseEntity.badRequest().body(CommonResponseDto.error("파일이 없습니다"));
        }

        DocumentLibrary  document = documentLibraryService.uploadFileBySeniorId(seniorId, documentUploadRequestDto);


        return ResponseEntity.ok().body(CommonResponseDto.success("파일이 업로드 되었습니다.", document));

    }


}
