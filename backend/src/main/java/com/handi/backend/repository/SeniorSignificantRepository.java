package com.handi.backend.repository;

import com.handi.backend.entity.SeniorSignificant;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.List;

public interface SeniorSignificantRepository extends JpaRepository<SeniorSignificant, Integer> {
    Page<SeniorSignificant> findBySeniorIdAndIsDeletedFalse(Integer seniorId, Pageable pageable);

    List<SeniorSignificant> findBySeniorIdInAndCreatedAtBetweenAndIsDeletedFalseOrderByLevelAscCreatedAtDesc(List<Integer> seniorIds, LocalDateTime startDate, LocalDateTime endDate );

    Page<SeniorSignificant> findBySeniorIdAndCreatedAtBetweenAndIsDeletedFalse(Integer seniorId, LocalDateTime start, LocalDateTime end, Pageable pageable);
}
