package com.handi.backend.service;

import com.handi.backend.dto.vital.signs.VitalSignsDto;
import com.handi.backend.dto.vital.signs.VitalSignsRangeResponseDto;
import com.handi.backend.dto.vital.signs.VitalSignsResponseDto;
import com.handi.backend.dto.vital.signs.VitalSignsUpdateRequest;
import com.handi.backend.entity.Seniors;
import com.handi.backend.entity.VitalSigns;
import com.handi.backend.exception.NotFoundException;
import com.handi.backend.repository.SeniorsRepository;
import com.handi.backend.repository.VitalSignsRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class VitalSignsService {

    private final VitalSignsRepository vitalSignsRepository;
    private final SeniorsRepository seniorsRepository;


    public VitalSignsResponseDto getVitalSignsBySeniorId(Integer seniorId) {

        // 1. 시니어 존재 확인
        Seniors senior = seniorsRepository.findByIdAndIsDeletedFalse(seniorId).orElseThrow(
                ()-> new NotFoundException("환자를 찾을 수 없습니다."));

        LocalDate today = LocalDate.now();

        // 2. 오늘 날짜의 활력징후 데이터 조회
        VitalSigns existingVitalSigns = vitalSignsRepository.findBySeniorIdAndMeasuredDate(seniorId, today);

        if (existingVitalSigns == null) {
            VitalSigns newVitalSigns = createEmptyVitalSigns(senior);
            newVitalSigns.setMeasuredDate(today);
            existingVitalSigns = vitalSignsRepository.save(newVitalSigns);
            log.info("새로운 활력징후 데이터 생성: seniorId={}, date={}", seniorId, today);
        }

        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");

        VitalSignsResponseDto result = new VitalSignsResponseDto();
        result.setId(existingVitalSigns.getId());
        result.setSeniorId(senior.getId());
        result.setSeniorName(senior.getName());
        result.setSystolic(existingVitalSigns.getSystolic());
        result.setDiastolic(existingVitalSigns.getDiastolic());
        result.setBloodGlucose(existingVitalSigns.getBloodGlucose());
        result.setTemperature(existingVitalSigns.getTemperature());
        result.setHeight(existingVitalSigns.getHeight());
        result.setWeight(existingVitalSigns.getWeight());
        result.setUpdateAt(LocalDateTime.now().format(formatter));
        result.setCreatedAt(existingVitalSigns.getCreatedAt());
        result.setUpdatedAt(existingVitalSigns.getUpdatedAt());


        return result;

    }


    // 활력징후 데이터 생성
    private VitalSigns createEmptyVitalSigns(Seniors senior) {
        VitalSigns vitalSigns = new VitalSigns();
        vitalSigns.setSenior(senior);

        // 모든 측정값은 null로 설정 (기본값)
        vitalSigns.setSystolic(null);
        vitalSigns.setDiastolic(null);
        vitalSigns.setBloodGlucose(null);
        vitalSigns.setTemperature(null);
        vitalSigns.setHeight(null);
        vitalSigns.setWeight(null);
        vitalSigns.setMeasuredDate(null);

        return vitalSigns;
    }


    public VitalSignsRangeResponseDto getVitalSignsByDate(Integer seniorId, LocalDate startDate, LocalDate endDate) {

        // 1. 시니어 존재 확인
        Seniors senior = seniorsRepository.findByIdAndIsDeletedFalse(seniorId)
                .orElseThrow(() -> new NotFoundException("환자를 찾을 수 없습니다"));

        // 2. startDate-endDate 의 활력징후 데이터 조회
        List<VitalSigns> list = vitalSignsRepository.findBySeniorAndMeasuredDateBetweenOrderByMeasuredDateDesc(senior, startDate, endDate);
        if (list.isEmpty()) {
            throw new NotFoundException("해당 날짜 데이터가 없습니다.");
        }

        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd");

        VitalSignsRangeResponseDto result = new VitalSignsRangeResponseDto();
        result.setSeniorId(senior.getId());
        result.setSeniorName(senior.getName());
        for (VitalSigns vitalSigns : list) {
            VitalSignsDto dto = new VitalSignsDto();
            dto.setId(vitalSigns.getId());
            dto.setSystolic(vitalSigns.getSystolic());
            dto.setDiastolic(vitalSigns.getDiastolic());
            dto.setBloodGlucose(vitalSigns.getBloodGlucose());
            dto.setTemperature(vitalSigns.getTemperature());
            dto.setHeight(vitalSigns.getHeight());
            dto.setWeight(vitalSigns.getWeight());
            dto.setDate(vitalSigns.getMeasuredDate().format(formatter));
            result.getSigns().add(dto);
        }
        return result;
    }

    public VitalSignsResponseDto updateVitalSigns(Integer seniorId, VitalSignsUpdateRequest vitalSignsUpdateRequest) {

        Seniors senior = seniorsRepository.findByIdAndIsDeletedFalse(seniorId)
                .orElseThrow(() -> new NotFoundException("환자를 찾을 수 없습니다"));

        VitalSigns vitalSigns = vitalSignsRepository.findBySeniorIdAndMeasuredDate(seniorId, LocalDate.now());

        if(vitalSignsUpdateRequest.getSystolic() != null) vitalSigns.setSystolic(vitalSignsUpdateRequest.getSystolic());
        if(vitalSignsUpdateRequest.getDiastolic() != null) vitalSigns.setDiastolic(vitalSignsUpdateRequest.getDiastolic());
        if(vitalSignsUpdateRequest.getBloodGlucose() != null) vitalSigns.setBloodGlucose(vitalSignsUpdateRequest.getBloodGlucose());
        if(vitalSignsUpdateRequest.getTemperature() != null) vitalSigns.setTemperature(vitalSignsUpdateRequest.getTemperature());
        if(vitalSignsUpdateRequest.getHeight() != null) vitalSigns.setHeight(vitalSignsUpdateRequest.getHeight());
        if(vitalSignsUpdateRequest.getWeight() != null) vitalSigns.setWeight(vitalSignsUpdateRequest.getWeight());
        vitalSigns.setMeasuredDate(LocalDate.now());

        VitalSigns existingVitalSigns = vitalSignsRepository.save(vitalSigns);



        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");

        VitalSignsResponseDto result = new VitalSignsResponseDto();
        result.setId(existingVitalSigns.getId());
        result.setSeniorId(senior.getId());
        result.setSeniorName(senior.getName());
        result.setSystolic(existingVitalSigns.getSystolic());
        result.setDiastolic(existingVitalSigns.getDiastolic());
        result.setBloodGlucose(existingVitalSigns.getBloodGlucose());
        result.setTemperature(existingVitalSigns.getTemperature());
        result.setHeight(existingVitalSigns.getHeight());
        result.setWeight(existingVitalSigns.getWeight());
        result.setUpdateAt(LocalDateTime.now().format(formatter));
        result.setCreatedAt(existingVitalSigns.getCreatedAt());
        result.setUpdatedAt(existingVitalSigns.getUpdatedAt());


        return result;
    }
}