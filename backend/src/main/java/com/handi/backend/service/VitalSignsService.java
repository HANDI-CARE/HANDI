package com.handi.backend.service;

import com.handi.backend.dto.vitalSigns.VitalSignsResponse;
import com.handi.backend.dto.vitalSigns.VitalSignsUpdateRequest;
import com.handi.backend.entity.Seniors;
import com.handi.backend.entity.VitalSigns;
import com.handi.backend.repository.SeniorsRepository;
import com.handi.backend.repository.VitalSignsRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
@Slf4j
public class VitalSignsService {

    private final VitalSignsRepository vitalSignsRepository;
    private final SeniorsRepository seniorsRepository;


    public VitalSignsResponse getVitalSignsBySenoirId(Integer seniorId) {
        try {
            // 1. 시니어 존재 확인
            Seniors senior = seniorsRepository.findById(seniorId)
                    .orElseThrow(() -> new RuntimeException("환자를 찾을 수 없습니다 : " + seniorId));

            LocalDate today = LocalDate.now();

            // 2. 오늘 날짜의 활력징후 데이터 조회
            VitalSigns existingVitalSigns = vitalSignsRepository.findBySeniorIdAndMeasuredDate(seniorId, today);

            VitalSigns vitalSigns = null;

            if (existingVitalSigns != null) {
                // 기존 데이터가 있는 경우
                vitalSigns = existingVitalSigns;
                log.info("기존 활력징후 데이터 조회: seniorId={}, date={}", seniorId, today);
            } else {
                // 데이터가 없는 경우 새로 생성 (모든 값 null)
                vitalSigns = createEmptyVitalSigns(senior, today);
                vitalSigns = vitalSignsRepository.save(vitalSigns);
                log.info("새로운 활력징후 데이터 생성: seniorId={}, date={}", seniorId, today);
            }

            // 3. DTO로 변환하여 반환
            return convertToDto(vitalSigns);

        } catch (Exception e) {
            log.error("활력징후 조회/생성 중 오류 발생: seniorId={}, {}", seniorId, e.getMessage());
            throw new RuntimeException(e.getMessage());
        }
    }


    // 활력징후 데이터 생성
    private VitalSigns createEmptyVitalSigns(Seniors senior, LocalDate measuredDate) {
        VitalSigns vitalSigns = new VitalSigns();
        vitalSigns.setSenior(senior);
        vitalSigns.setMeasuredDate(measuredDate);
        vitalSigns.setCreatedAt(LocalDateTime.now());

        // 모든 측정값은 null로 설정 (기본값)
        vitalSigns.setSystolic(null);
        vitalSigns.setDiastolic(null);
        vitalSigns.setBloodGlucose(null);
        vitalSigns.setTemperature(null);
        vitalSigns.setHeight(null);
        vitalSigns.setWeight(null);

        return vitalSigns;
    }

    // Entity to Dto
    private VitalSignsResponse convertToDto(VitalSigns vitalSigns) {
        VitalSignsResponse response = new VitalSignsResponse();
        response.setId(vitalSigns.getId());
        response.setSeniorId(vitalSigns.getSenior().getId());
        response.setSystolic(vitalSigns.getSystolic());
        response.setDiastolic(vitalSigns.getDiastolic());
        response.setBloodGlucose(vitalSigns.getBloodGlucose());
        response.setTemperature(vitalSigns.getTemperature());
        response.setHeight(vitalSigns.getHeight());
        response.setWeight(vitalSigns.getWeight());
        response.setMeasuredDate(vitalSigns.getMeasuredDate());

        return response;
    }


    public VitalSignsResponse getVitalSignsByDate(Integer seniorId, LocalDate parsedDate){
        try {
            // 1. 시니어 존재 확인
            Seniors senior = seniorsRepository.findById(seniorId)
                    .orElseThrow(() -> new RuntimeException("환자를 찾을 수 없습니다 : " + seniorId));


            // 2. 특정 날짜의 활력징후 데이터 조회
            VitalSigns existingVitalSigns = vitalSignsRepository
                    .findBySeniorIdAndMeasuredDate(seniorId, parsedDate);

            if (existingVitalSigns != null) {
                // 기존 데이터가 있는 경우
                log.info("기존 활력징후 데이터 조회: seniorId={}, date={}", seniorId, parsedDate);
            } else {
                throw new RuntimeException("해당 날짜 데이터가 없습니다.");
            }

            // 3. DTO로 변환하여 반환
            return convertToDto(existingVitalSigns);

        } catch (Exception e) {
            log.error("활력징후 조회 중 오류 발생: seniorId={}, {}", seniorId, e.getMessage());
            throw new RuntimeException(e.getMessage());
        }
    }

    public VitalSignsResponse updateVitalSigns(Integer seniorId, VitalSignsUpdateRequest vitalSignsUpdateRequest) {
        VitalSigns vitalSigns = vitalSignsRepository.findBySeniorIdAndMeasuredDate(seniorId, LocalDate.now());

        if(vitalSignsUpdateRequest.getSystolic() != null) vitalSigns.setSystolic(vitalSignsUpdateRequest.getSystolic());
        if(vitalSignsUpdateRequest.getDiastolic() != null) vitalSigns.setDiastolic(vitalSignsUpdateRequest.getDiastolic());
        if(vitalSignsUpdateRequest.getBloodGlucose() != null) vitalSigns.setBloodGlucose(vitalSignsUpdateRequest.getBloodGlucose());
        if(vitalSignsUpdateRequest.getTemperature() != null) vitalSigns.setTemperature(vitalSignsUpdateRequest.getTemperature());
        if(vitalSignsUpdateRequest.getHeight() != null) vitalSigns.setHeight(vitalSignsUpdateRequest.getHeight());
        if(vitalSignsUpdateRequest.getWeight() != null) vitalSigns.setWeight(vitalSignsUpdateRequest.getWeight());
        vitalSigns.setMeasuredDate(LocalDate.now());

        VitalSigns existingVitalSigns = vitalSignsRepository.save(vitalSigns);

        log.info("활력 징후 수정 완료 : seniorId={}" ,  seniorId);

        return convertToDto(existingVitalSigns);
    }
}