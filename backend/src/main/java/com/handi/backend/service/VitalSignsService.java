package com.handi.backend.service;

import com.handi.backend.dto.vital.signs.VitalSignsResponse;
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

@Service
@RequiredArgsConstructor
@Slf4j
public class VitalSignsService {

    private final VitalSignsRepository vitalSignsRepository;
    private final SeniorsRepository seniorsRepository;


    public VitalSignsResponse getVitalSignsBySeniorId(Integer seniorId) {

        // 1. 시니어 존재 확인
        Seniors senior = seniorsRepository.findById(seniorId).orElseThrow(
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

        VitalSignsResponse result = new VitalSignsResponse();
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


    public VitalSignsResponse getVitalSignsByDate(Integer seniorId, LocalDate parsedDate){

        // 1. 시니어 존재 확인
        Seniors senior = seniorsRepository.findById(seniorId)
                .orElseThrow(() -> new NotFoundException("환자를 찾을 수 없습니다"));

        // 2. 특정 날짜의 활력징후 데이터 조회
        VitalSigns existingVitalSigns = vitalSignsRepository
                .findBySeniorIdAndMeasuredDate(seniorId, parsedDate);

        if (existingVitalSigns != null) {
            // 기존 데이터가 있는 경우
            log.info("기존 활력징후 데이터 조회: seniorId={}, date={}", seniorId, parsedDate);
        } else {
            throw new NotFoundException("해당 날짜 데이터가 없습니다.");
        }


        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");

        VitalSignsResponse result = new VitalSignsResponse();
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


        return result;
    }

    public VitalSignsResponse updateVitalSigns(Integer seniorId, VitalSignsUpdateRequest vitalSignsUpdateRequest) {

        Seniors senior = seniorsRepository.findById(seniorId)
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

        VitalSignsResponse result = new VitalSignsResponse();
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


        return result;
    }
}