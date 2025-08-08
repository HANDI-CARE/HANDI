package com.handi.backend.service;

import com.handi.backend.dto.ai.drug.request.DrugSummaryRequest;
import com.handi.backend.dto.common.PageResponseDto;
import com.handi.backend.dto.medicationSchedules.CreateMedicationSchedulesRequestDto;
import com.handi.backend.dto.medicationSchedules.UpdateMedicatonSchedulesRequestDto;
import com.handi.backend.dto.medicationSchedules.MedicationSchedulesResponseDto;
import com.handi.backend.entity.MedicationSchedules;
import com.handi.backend.entity.Seniors;
import com.handi.backend.exception.NotFoundException;
import com.handi.backend.repository.MedicationSchedulesRepository;
import com.handi.backend.repository.SeniorsRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class MedicationSchedulesService {

    private final MedicationsService medicationsService;
    private final MedicationSchedulesRepository medicationSchedulesRepository;
    private final SeniorsRepository seniorsRepository;
    private final RabbitMQService rabbitMQService;

    public List<MedicationSchedulesResponseDto> findBySeniorId(Integer seniorId) {
        Seniors senior =  seniorsRepository.findByIdAndIsDeletedFalse(seniorId).orElseThrow(
                () -> new NotFoundException("해당 환자를 찾을 수 없습니다."));

        List<MedicationSchedules> medList = medicationSchedulesRepository.findBySenior(senior);

        if (medList == null || medList.isEmpty()) {
            throw new NotFoundException("해당 환자의 투약 스케줄이 없습니다.");
        }

        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd");

        List<MedicationSchedulesResponseDto> result = new ArrayList<>();
        for (MedicationSchedules med : medList) {
            MedicationSchedulesResponseDto dto = new MedicationSchedulesResponseDto();
            dto.setId(med.getId());
            dto.setSeniorId(senior.getId());
            dto.setSeniorName(senior.getName());
            dto.setMedicationName(med.getMedicationName());
            dto.setStartDate(med.getMedicationStartdate().format(formatter));
            dto.setEndDate(med.getMedicationEnddate().format(formatter));
            dto.setDescription(med.getDescription());
            dto.setMedicationInfo(med.getMedicationInfo());
            dto.setMedicationTimes(med.getMedicationTime());
            dto.setCreatedAt(med.getCreatedAt());
            dto.setUpdatedAt(med.getUpdatedAt());

            result.add(dto);
        }

        return result;
    }

    // 스케줄 생성
    // 이때 투약 내역을 미리 만들어둔다
    public MedicationSchedulesResponseDto createBySeniorId(Integer seniorId, CreateMedicationSchedulesRequestDto requestDto) {
        Seniors senior =  seniorsRepository.findByIdAndIsDeletedFalse(seniorId).orElseThrow(
                () -> new NotFoundException("해당 환자를 찾을 수 없습니다."));

        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd");
        LocalDate startDate = LocalDate.parse(requestDto.getStartDate(), formatter);
        LocalDate endDate = LocalDate.parse(requestDto.getEndDate(), formatter);

        MedicationSchedules medicationSchedules = new MedicationSchedules();
        medicationSchedules.setSenior(senior);
        medicationSchedules.setMedicationName(requestDto.getMedicationName());
        medicationSchedules.setMedicationStartdate(startDate);
        medicationSchedules.setMedicationEnddate(endDate);
        medicationSchedules.setCreatedAt(LocalDateTime.now());
        medicationSchedules.setDescription(requestDto.getDescription());
        medicationSchedules.setMedicationInfo(requestDto.getMedicationInfo());
        medicationSchedules.setMedicationTime(requestDto.getMedicationTime());
        MedicationSchedules med = medicationSchedulesRepository.save(medicationSchedules);


        // 각 스케줄 마다 투약일정 미리 만들기
        medicationsService.createBySchedulesId(med.getId(), requestDto);


        MedicationSchedulesResponseDto dto = new MedicationSchedulesResponseDto();
        dto.setId(med.getId());
        dto.setSeniorId(senior.getId());
        dto.setSeniorName(senior.getName());
        dto.setMedicationName(med.getMedicationName());
        dto.setStartDate(med.getMedicationStartdate().format(formatter));
        dto.setEndDate(med.getMedicationEnddate().format(formatter));
        dto.setDescription(med.getDescription());
        dto.setMedicationInfo(med.getMedicationInfo());
        dto.setMedicationTimes(med.getMedicationTime());
        dto.setCreatedAt(med.getCreatedAt());
        dto.setUpdatedAt(med.getUpdatedAt());


        // AI 한테 보내기
        DrugSummaryRequest drugInfoList = new DrugSummaryRequest();
        drugInfoList.setPk(med.getId());
        drugInfoList.setDrug_summary(requestDto.getDrug_summary());
        rabbitMQService.sendDrugSummaryRequest(drugInfoList);


        return dto;
    }

    public MedicationSchedulesResponseDto updateBySeniorId(Integer id, UpdateMedicatonSchedulesRequestDto requestDto) {
        MedicationSchedules med = medicationSchedulesRepository.findById(id).orElseThrow(
                () -> new NotFoundException("해당 일정을 찾을 수 없습니다."));

        Seniors senior = seniorsRepository.findByIdAndIsDeletedFalse(med.getSenior().getId()).orElseThrow(
                () -> new NotFoundException("해당 환자를 찾을 수 없습니다.")
        );

        if (requestDto.getMedicationName() != null) {
            med.setMedicationName(requestDto.getMedicationName());
        }
        if (requestDto.getDescription() != null) {
            med.setDescription(requestDto.getDescription());
        }
        if (requestDto.getMedicationInfo() != null) {
            med.setMedicationInfo(requestDto.getMedicationInfo());
        }

        medicationSchedulesRepository.save(med);

        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd");

        MedicationSchedulesResponseDto dto = new MedicationSchedulesResponseDto();
        dto.setId(med.getId());
        dto.setSeniorId(senior.getId());
        dto.setSeniorName(senior.getName());
        dto.setMedicationName(med.getMedicationName());
        dto.setStartDate(med.getMedicationStartdate().format(formatter));
        dto.setEndDate(med.getMedicationEnddate().format(formatter));
        dto.setDescription(med.getDescription());
        dto.setMedicationInfo(med.getMedicationInfo());
        dto.setMedicationTimes(med.getMedicationTime());
        dto.setCreatedAt(med.getCreatedAt());
        dto.setUpdatedAt(med.getUpdatedAt());

        return dto;
    }


    public MedicationSchedulesResponseDto findById(Integer id) {
        MedicationSchedules med = medicationSchedulesRepository.findById(id).orElseThrow(
                () -> new NotFoundException("해당 일정을 찾을 수 없습니다."));

        Seniors senior = seniorsRepository.findById(med.getSenior().getId()).orElseThrow(
                () -> new NotFoundException("해당 환자를 찾을 수 없습니다.")
        );

        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd");

        MedicationSchedulesResponseDto dto = new MedicationSchedulesResponseDto();
        dto.setId(med.getId());
        dto.setSeniorId(senior.getId());
        dto.setSeniorName(senior.getName());
        dto.setMedicationName(med.getMedicationName());
        dto.setStartDate(med.getMedicationStartdate().format(formatter));
        dto.setEndDate(med.getMedicationEnddate().format(formatter));
        dto.setDescription(med.getDescription());
        dto.setMedicationInfo(med.getMedicationInfo());
        dto.setMedicationTimes(med.getMedicationTime());

        return dto;


    }

    // startDate - endDate 조회
    public PageResponseDto<MedicationSchedulesResponseDto> getListByDate(Integer seniorId, String startDate, String endDate, Pageable pageable) {
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyyMMdd");

        LocalDate start = LocalDate.parse(startDate, formatter);
        LocalDate end = LocalDate.parse(endDate, formatter);

        Page<MedicationSchedules> page = medicationSchedulesRepository.findBySeniorIdAndMedicationEnddateGreaterThanEqualAndMedicationStartdateLessThanEqualAndIsDeletedFalse(seniorId, start, end, pageable);

        List<MedicationSchedulesResponseDto> convertList = page.getContent().stream().map(schedule -> {
            MedicationSchedulesResponseDto dto = new MedicationSchedulesResponseDto();
            dto.setId(schedule.getId());
            dto.setSeniorId(schedule.getSenior().getId());
            dto.setSeniorName(schedule.getSenior().getName());
            dto.setMedicationName(schedule.getMedicationName());
            dto.setStartDate(schedule.getMedicationStartdate().format(formatter));
            dto.setEndDate(schedule.getMedicationEnddate().format(formatter));
            dto.setDescription(schedule.getDescription());
            dto.setMedicationInfo(schedule.getMedicationInfo());
            dto.setMedicationTimes(schedule.getMedicationTime()); // 배열 그대로 반환
            dto.setCreatedAt(schedule.getCreatedAt());
            dto.setUpdatedAt(schedule.getUpdatedAt());
            return dto;
        }).toList();

        return PageResponseDto.from("투약일정 조회 완료", page, convertList);


    }
}
