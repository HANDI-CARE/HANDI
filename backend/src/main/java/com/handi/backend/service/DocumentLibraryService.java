package com.handi.backend.service;

import com.handi.backend.dto.documentLibrary.DocumentResponseDto;
import com.handi.backend.dto.documentLibrary.DocumentUploadRequestDto;
import com.handi.backend.entity.DocumentLibrary;
import com.handi.backend.entity.Seniors;
import com.handi.backend.exception.NotFoundException;
import com.handi.backend.repository.DocumentLibraryRepository;
import com.handi.backend.repository.SeniorsRepository;
import com.handi.backend.util.MinioUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class DocumentLibraryService {

    private final SeniorsRepository seniorsRepository;
    private final DocumentLibraryRepository documentLibraryRepository;
    private final MinioUtil minioUtil;

    public Page<DocumentLibrary> getDocumentList(Integer seniorId, String keyword, Pageable pageable) {
        Seniors senior = seniorsRepository.findById(seniorId)
                .orElseThrow(()->new NotFoundException("해당 환자가 없습니다."));

        return documentLibraryRepository.findBySeniorAndIsDeletedFalseAndDocumentNameContaining(senior, keyword, pageable);

    }

    public void deleteDocumentById(Integer id) {
        DocumentLibrary documentLibrary = documentLibraryRepository.findById(id).orElseThrow(()-> new NotFoundException("해당 문서를 조회할 수 없습니다."));

        if(documentLibrary.getIsDeleted()){
            throw new NotFoundException("이미 삭제된 문서입니다");
        }

        documentLibrary.setIsDeleted(true);
        documentLibraryRepository.save(documentLibrary);

    }


    // 파일 업로드
    public DocumentLibrary uploadFileBySeniorId(Integer seniorId, DocumentUploadRequestDto documentUploadRequestDto) throws Exception{
        Seniors senior = seniorsRepository.findById(seniorId).orElseThrow(
                ()-> new NotFoundException("환자가 없습니다."));


        DocumentLibrary documentLibrary = new DocumentLibrary();

        String url = minioUtil.generateFileUrl(minioUtil.uploadFile(seniorId, documentUploadRequestDto.getFile()));

        documentLibrary.setSenior(senior);
        documentLibrary.setDocumentName(documentUploadRequestDto.getFileName());
        documentLibrary.setOriginalPhotoPaths(url);
        documentLibrary.setUploadedAt(LocalDateTime.now());
        documentLibrary.setIsDeleted(false);

        documentLibraryRepository.save(documentLibrary);

        return documentLibrary;
    }

    public List<DocumentLibrary> getList(Integer seniorId) {
        Seniors senior = seniorsRepository.findById(seniorId)
                .orElseThrow(()->new NotFoundException("해당 환자가 없습니다."));

        return documentLibraryRepository.findBySeniorAndIsDeletedFalse(senior);
    }
}
