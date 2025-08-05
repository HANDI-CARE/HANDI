package com.handi.backend.repository;

import com.handi.backend.entity.DocumentLibrary;
import com.handi.backend.entity.Seniors;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface DocumentLibraryRepository extends JpaRepository<DocumentLibrary, Integer> {
    Page<DocumentLibrary> findBySeniorAndIsDeletedFalseAndDocumentNameContaining(Seniors senior, String keyword, Pageable pageable);
    Page<DocumentLibrary> findBySeniorAndIsDeletedFalse(Seniors senior, Pageable pageable);

    List<DocumentLibrary> findBySeniorAndIsDeletedFalse(Seniors senior);
}
