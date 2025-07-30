package com.handi.backend.repository;

import com.handi.backend.entity.SeniorSignificant;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SeniorSignificantRepository extends JpaRepository<SeniorSignificant, Integer> {
    Page<SeniorSignificant> findBySeniorId(Integer seniorId, Pageable pageable);
}
