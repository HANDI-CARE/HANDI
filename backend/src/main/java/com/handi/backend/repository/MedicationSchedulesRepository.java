package com.handi.backend.repository;

import com.handi.backend.entity.MedicationSchedules;
import com.handi.backend.entity.Seniors;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MedicationSchedulesRepository extends JpaRepository<MedicationSchedules, Integer> {
    List<MedicationSchedules> findBySenior(Seniors seniors);
}
