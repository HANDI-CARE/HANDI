package com.handi.backend.service;

import com.handi.backend.dto.medication.schedules.CreateMedicatonSchedulesRequestDto;
import com.handi.backend.dto.medication.schedules.UpdateMedicatonSchedulesRequestDto;
import com.handi.backend.entity.MedicationSchedules;
import com.handi.backend.entity.Seniors;
import com.handi.backend.exception.NotFoundException;
import com.handi.backend.repository.MedicationSchedulesRepository;
import com.handi.backend.repository.SeniorsRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class MedicationSchedulesService {

    private final MedicationsService medicationsService;
    private final MedicationSchedulesRepository medicationSchedulesRepository;
    private final SeniorsRepository seniorsRepository;

    public List<MedicationSchedules> findBySeniorId(Integer seniorId) {
        Seniors seniors =  seniorsRepository.findById(seniorId).orElseThrow(
                () -> new NotFoundException("해당 환자를 찾을 수 없습니다."));

        List<MedicationSchedules> result = medicationSchedulesRepository.findBySenior(seniors);

        if(result == null) {
            throw new NotFoundException("해당 환자의 투약 스케줄이 없습니다.");
        }

        return result;
    }

    // 스케줄 생성
    // 이때 투약 내역을 미리 만들어둔다
    public MedicationSchedules createBySeniorId(Integer seniorId, CreateMedicatonSchedulesRequestDto requestDto) {
        Seniors seniors =  seniorsRepository.findById(seniorId).orElseThrow(
                () -> new NotFoundException("해당 환자를 찾을 수 없습니다."));

        MedicationSchedules medicationSchedules = new MedicationSchedules();
        medicationSchedules.setSenior(seniors);
        medicationSchedules.setMedicationName(requestDto.getMedicationName());
        medicationSchedules.setMedicationStartdate(requestDto.getStartDate());
        medicationSchedules.setMedicationEnddate(requestDto.getEndDate());
        medicationSchedules.setCreatedAt(LocalDateTime.now());

        MedicationSchedules result = medicationSchedulesRepository.save(medicationSchedules);

        // 각 스케줄 마다 투약일정 미리 만들기
        medicationsService.createBySchedulesId(result.getId(), requestDto);

        return result;
    }

    public MedicationSchedules updateBySeniorId(Integer id, UpdateMedicatonSchedulesRequestDto requestDto) {
        MedicationSchedules medicationSchedules = medicationSchedulesRepository.findById(id).orElseThrow(
                () -> new NotFoundException("해당 일정을 찾을 수 없습니다.")
        );

        if(requestDto.getMedicationName() != null) medicationSchedules.setMedicationName(requestDto.getMedicationName());
        if(requestDto.getDescription() != null) medicationSchedules.setDescription(requestDto.getDescription());
        if(requestDto.getMedicationInfo() != null) medicationSchedules.setMedicationInfo(requestDto.getMedicationInfo());

        medicationSchedulesRepository.save(medicationSchedules);
        return medicationSchedules;
    }
}
