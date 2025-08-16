package com.handi.backend.controller;

import com.handi.backend.dto.common.CommonResponseDto;
import com.handi.backend.entity.*;
import com.handi.backend.enums.*;
import com.handi.backend.exception.NotFoundException;
import com.handi.backend.repository.*;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/mock")
@RequiredArgsConstructor
@Slf4j
public class MockDataController {
    private final ObservationRecordsRepository observationRecordsRepository;
    private final VitalSignsRepository vitalSignsRepository;
    private final MedicationSchedulesRepository medicationSchedulesRepository;
    private final MedicationsRepository medicationsRepository;
    private final MeetingMatchesRepository meetingMatchesRepository;
    private final SeniorUserRelationsRepository seniorUserRelationsRepository;
    private final SeniorsRepository seniorsRepository;
    private final UsersRepository usersRepository;

    @PostMapping("/create/data")
    @Tag(name = "임시 테스트 데이터 넣기")
    @Transactional
    public ResponseEntity<CommonResponseDto<?>> createData(
         @RequestParam Integer nurseId,
         @RequestParam Integer guardianId
    ){
        Users employee = usersRepository.findById(nurseId).orElse(null);
        Users guardian = usersRepository.findById(guardianId).orElse(null);

        if(employee == null || guardian == null) {
            throw new NotFoundException("간호사 또는 보호자를 찾을 수 없습니다");
        }

        // 환자 5명 만들기
        Seniors[] seniors = new Seniors[5];
        for(int i=0;i<5;i++){
            seniors[i] = new Seniors();
            seniors[i].setName("김할머니" + (i + 1));
            seniors[i].setBirthDate(LocalDate.of(1940, 1 + i, 10 + i));
            seniors[i].setGender(i % 2 == 0 ? Gender.FEMALE : Gender.MALE);
            seniors[i].setAdmissionDate(LocalDate.now().minusDays(30));
            seniors[i].setNote("시니어 " + (i + 1) + "번 메모");
            seniors[i] = seniorsRepository.save(seniors[i]);

            // 시니어-사용자 관계 생성
            SeniorUserRelations employeeRelation = new SeniorUserRelations();
            employeeRelation.setSenior(seniors[i]);
            employeeRelation.setUser(employee);
            employeeRelation.setRole(Role.EMPLOYEE);
            employeeRelation.setId(new SeniorUserRelationsId(employee.getId(), seniors[i].getId()));
            seniorUserRelationsRepository.save(employeeRelation);


            SeniorUserRelations guardianRelation = new SeniorUserRelations();
            guardianRelation.setSenior(seniors[i]);
            guardianRelation.setUser(guardian);
            guardianRelation.setRole(Role.GUARDIAN);
            guardianRelation.setId(new SeniorUserRelationsId(guardian.getId(), seniors[i].getId()));
            seniorUserRelationsRepository.save(guardianRelation);
        }

        // 1명만 추가 데이터 넣기
        Seniors mainSenior = seniors[0];

        // VitalSigns (8일치)
        for (int i = 0; i < 8; i++) {
            VitalSigns vitalSign = new VitalSigns();
            vitalSign.setSenior(mainSenior);
            vitalSign.setSystolic(120 + (i % 3) * 5);
            vitalSign.setDiastolic(80 + (i % 2) * 3);
            vitalSign.setBloodGlucose(100 + (i % 4) * 10);
            vitalSign.setTemperature(new BigDecimal("36.5").add(BigDecimal.valueOf((i % 3) * 0.2)));
            vitalSign.setHeight(new BigDecimal("165.0"));
            vitalSign.setWeight(new BigDecimal("65.0").subtract(new BigDecimal(i * 0.1)));
            vitalSign.setMeasuredDate(LocalDate.now().minusDays(i));
            vitalSign.setCreatedAt(LocalDateTime.now());
            vitalSign.setUpdatedAt(LocalDateTime.now());
            vitalSign.setIsDeleted(false);
            vitalSignsRepository.save(vitalSign);
        }

        // 관찰일지 3개
        String[] levels = {"LOW", "MEDIUM", "HIGH"};
        String[] contents = {"경미한 관찰 사항입니다", "보통 수준의 관찰 사항입니다", "주의가 필요한 관찰 사항입니다"};
        for (int i = 0; i < 3; i++) {
            ObservationRecords observation = new ObservationRecords();
            observation.setSenior(mainSenior);
            observation.setLevel(Level.valueOf(levels[i]));
            observation.setContent(contents[i]);
            observation.setIsDeleted(false);
            observation.setCreatedAt(LocalDateTime.now());
            observation.setUpdatedAt(LocalDateTime.now());
            observation.setIsDeleted(false);
            observationRecordsRepository.save(observation);
        }

        // Medication Schedules 1개
        MedicationSchedules medicationSchedule = new MedicationSchedules();
        medicationSchedule.setSenior(mainSenior);
        medicationSchedule.setMedicationName("감기약");
        medicationSchedule.setMedicationStartdate(LocalDate.now().minusDays(3));
        medicationSchedule.setMedicationEnddate(LocalDate.now().plusDays(3));
        medicationSchedule.setCreatedAt(LocalDateTime.now());
        medicationSchedule.setUpdatedAt(LocalDateTime.now());
        Map<String,Object> description = new HashMap<>();
        description.put("주의사항", "알레르기 주의");
        medicationSchedule.setDescription(description);
        String[] medicationTimes = {"AFTER_BREAKFAST", "AFTER_LUNCH", "AFTER_DINNER"};
        medicationSchedule.setMedicationTime(medicationTimes);
        medicationSchedule.setIsDeleted(false);
        medicationSchedulesRepository.save(medicationSchedule);

        LocalDateTime now = LocalDateTime.now();
        MedicationTime[] timeEnums = {MedicationTime.AFTER_BREAKFAST, MedicationTime.AFTER_LUNCH, MedicationTime.AFTER_DINNER};
        for (int day = -3; day <= 3; day++) {
            LocalDate medicationDate = LocalDate.now().plusDays(day);

            for (int timeIdx = 0; timeIdx < 3; timeIdx++) {
                Medications medication = new Medications();
                medication.setMedicationSchedules(medicationSchedule);
                medication.setMedicationPhotoPath(null);
                medication.setMedicationSchedule(timeEnums[timeIdx]);
                medication.setMedicationDate(medicationDate);
                medication.setMedicationPhotoPath(null);

                // 현재 시간 이전인 경우만 복용 시간 설정
                LocalDateTime medicationDateTime = medicationDate.atTime(8 + timeIdx * 4, 0); // 8시, 12시, 16시
                if (medicationDateTime.isBefore(now)) {
                    medication.setMedicatedAt(medicationDateTime);
                } else {
                    medication.setMedicatedAt(null);
                }

                medication.setCreatedAt(LocalDateTime.now());
                medication.setUpdatedAt(LocalDateTime.now());
                medication.setIsDeleted(false);
                medicationsRepository.save(medication);
            }
        }

        // Meeting 4개
        LocalDateTime nextHour = now.plusHours(1).withMinute(0).withSecond(0).withNano(0);
        for (int i = 0; i < 4; i++) {
            MeetingMatches meeting = new MeetingMatches();
            meeting.setEmployee(employee);
            meeting.setGuardian(guardian);
            meeting.setSenior(mainSenior);
            meeting.setMeetingTime(nextHour.plusHours(i));
            meeting.setMatchedAt(LocalDateTime.now());
            meeting.setCreatedAt(LocalDateTime.now());
            meeting.setStatus(ConsultationStatus.PENDING);
            meeting.setAlgorithmInfo("임시 데이터 생성");
            meeting.setTitle("미팅제목예시" + (i + 1));
            meeting.setStartedAt(meeting.getMeetingTime().minusMinutes(20));
            meeting.setEndedAt(meeting.getMeetingTime().plusMinutes(40));
            meeting.setIsDeleted(false);

            if (i < 2) {
                // withEmployee
                meeting.setMeetingType("withEmployee");
                meeting.setContent("간호사와의 상담 예시 " + (i + 1) + "번입니다.");
                meeting.setClassification(null);
                meeting.setHospitalName(null);
                meeting.setDoctorName(null);
            } else {
                // withDoctor
                meeting.setMeetingType("withDoctor");
                meeting.setContent("의사와의 진료 예시 " + (i - 1) + "번입니다.");
                meeting.setClassification(i == 2 ? "내과" : "정형외과");
                meeting.setHospitalName(i == 2 ? "서울예시병원" : "부산예시병원");
                meeting.setDoctorName(i == 2 ? "김의사" : "이의사");
            }

            meetingMatchesRepository.save(meeting);
        }

        return ResponseEntity.ok(CommonResponseDto.success("Mock 데이터 생성 완료", null));

    }

}
