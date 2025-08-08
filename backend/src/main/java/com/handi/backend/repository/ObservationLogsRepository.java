package com.handi.backend.repository;

import com.handi.backend.entity.ObservationLogs;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.List;

public interface ObservationLogsRepository extends JpaRepository<ObservationLogs, Integer> {
    Page<ObservationLogs> findBySeniorIdAndIsDeletedFalse(Integer seniorId, Pageable pageable);

    List<ObservationLogs> findBySeniorIdInAndCreatedAtBetweenAndIsDeletedFalseOrderByLevelAscCreatedAtDesc(List<Integer> seniorIds, LocalDateTime startDate, LocalDateTime endDate );

    Page<ObservationLogs> findBySeniorIdAndCreatedAtBetweenAndIsDeletedFalse(Integer seniorId, LocalDateTime start, LocalDateTime end, Pageable pageable);
}
