package com.handi.backend.repository;

import com.handi.backend.entity.MedicationSchedules;
import com.handi.backend.entity.Seniors;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;

public interface MedicationSchedulesRepository extends JpaRepository<MedicationSchedules, Integer> {
    List<MedicationSchedules> findBySenior(Seniors seniors);
    Page<MedicationSchedules> findBySeniorIdAndMedicationEnddateGreaterThanEqualAndMedicationStartdateLessThanEqual(Integer seniorId, LocalDate startDate, LocalDate endDate, Pageable pageable);
}
