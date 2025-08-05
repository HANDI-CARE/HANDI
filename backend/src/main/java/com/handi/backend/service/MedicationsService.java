package com.handi.backend.service;

import com.handi.backend.dto.medication.MedicationUploadRequestDto;
import com.handi.backend.dto.medicationSchedules.CreateMedicatonSchedulesRequestDto;
import com.handi.backend.entity.MedicationSchedules;
import com.handi.backend.entity.Medications;
import com.handi.backend.entity.Seniors;
import com.handi.backend.enums.MedicationTime;
import com.handi.backend.exception.NotFoundException;
import com.handi.backend.repository.MedicationSchedulesRepository;
import com.handi.backend.repository.MedicationsRepository;
import com.handi.backend.repository.SeniorsRepository;
import com.handi.backend.util.MinioUtil;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class MedicationsService {

    private final MedicationsRepository medicationsRepository;
    private final MedicationSchedulesRepository medicationSchedulesRepository;
    private final MinioUtil minioUtil;
    private final SeniorsRepository seniorsRepository;


    public List<Medications> findBySchedulesId(Integer schedulesId) {
        MedicationSchedules medicationSchedules = medicationSchedulesRepository.findById(schedulesId).orElseThrow(
                () -> new NotFoundException("해당 투약 스케줄이 없습니다."));

        List<Medications> result = medicationsRepository.findByMedicationSchedules(medicationSchedules);

        if(result.isEmpty()) throw new NotFoundException("해당 스케줄의 투약 내역이 없습니다.");

        return result;
    }

    // 투약 스케줄 생성 시 그 아래 투약 내역 미리 모두 생성
    public void createBySchedulesId(Integer id, CreateMedicatonSchedulesRequestDto requestDto) {

        MedicationSchedules medicationSchedules = medicationSchedulesRepository.findById(id).orElseThrow(
                () -> new NotFoundException("해당 투약 스케줄이 없습니다.")
        );

        LocalDate startDate = requestDto.getStartDate();
        LocalDate endDate = requestDto.getEndDate().plusDays(1);


        // 날짜 늘려가면서 생성
        while (startDate.isBefore(endDate)) {
            // 각 시간별로 체크
            for (String timeStr : requestDto.getMedicationTime()) {
                Medications medications = new Medications();
                medications.setMedicationSchedules(medicationSchedules);
                medications.setMedicationPhotoPath(null);
                medications.setMedicatedAt(null);
                medications.setMedicationDate(startDate);

                // Enum으로 변환
                try {
                    MedicationTime medicationTime = MedicationTime.valueOf(timeStr);
                    medications.setMedicationSchedule(medicationTime);
                } catch (IllegalArgumentException e) {
                    throw new IllegalArgumentException("잘못된 MedicationTime 값입니다: " + timeStr);
                }

                medicationsRepository.save(medications); // 저장
            }

            startDate = startDate.plusDays(1); // 다음 날짜로 이동
        }

    }

    public Medications uploadFileById(Integer id, MedicationUploadRequestDto requestDto) throws Exception{
        Medications medications = medicationsRepository.findById(id).orElseThrow(
                () -> new NotFoundException("해당 투약 스케줄이 없습니다."));

        Seniors seniors = seniorsRepository.findById(requestDto.getSeniorId()).orElseThrow(
                () -> new NotFoundException("해당 환자를 찾을 수 없습니다."));

        if(requestDto.getMultipartFile().isEmpty() || requestDto.getMultipartFile() == null){
            throw new NotFoundException("파일이 존재하지 않거나 잘못된 형식의 파일입니다");
        }

        String url = minioUtil.generateFileUrl(minioUtil.uploadMedicationFile(requestDto.getSeniorId(), id, requestDto.getMultipartFile()));

        medications.setMedicationPhotoPath(url);
        medications.setMedicatedAt(LocalDateTime.now());
        medicationsRepository.save(medications);

        return medications;

    }

    public Medications findById(Integer id) {
        Medications medications = medicationsRepository.findById(id).orElseThrow(
                () -> new NotFoundException("해당 투역 내역이 없습니다.")
        );
        return medications;
    }
}
