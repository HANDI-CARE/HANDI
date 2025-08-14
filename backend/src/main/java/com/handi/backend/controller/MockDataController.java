package com.handi.backend.controller;

import com.handi.backend.entity.*;
import com.handi.backend.enums.*;
import com.handi.backend.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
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
    private final DocumentLibraryRepository documentLibraryRepository;
    private final MeetingMatchesRepository meetingMatchesRepository;
    private final SeniorUserRelationsRepository seniorUserRelationsRepository;
    private final SeniorsRepository seniorsRepository;
    private final UsersRepository usersRepository;
    private final OrganizationsRepository organizationsRepository;
    private final OauthUsersRepository oauthUsersRepository;

    @DeleteMapping("/reset")
    @Transactional
    public void resetAll() {
        observationRecordsRepository.deleteAll();
        vitalSignsRepository.deleteAll();
        medicationSchedulesRepository.deleteAll();
        medicationsRepository.deleteAll();
        documentLibraryRepository.deleteAll();
        meetingMatchesRepository.deleteAll();
        seniorUserRelationsRepository.deleteAll();
        seniorsRepository.deleteAll();
        usersRepository.deleteAll();
        organizationsRepository.deleteAll();
        oauthUsersRepository.deleteAll();

        resetSequence("observation_records_id_seq");
        resetSequence("vital_signs_id_seq");
        resetSequence("medication_schedules_id_seq");
        resetSequence("medications_id_seq");
        resetSequence("document_library_id_seq");
        resetSequence("meeting_matches_id_seq");
        resetSequence("seniors_id_seq");
        resetSequence("users_id_seq");
        resetSequence("organizations_id_seq");
        resetSequence("oauth_users_id_seq");

        log.info("전체 데이터 삭제 완료");
    }

    @Autowired
    private JdbcTemplate jdbcTemplate;

    private void resetSequence(String sequenceName) {
        jdbcTemplate.execute("ALTER SEQUENCE " + sequenceName + " RESTART WITH 1");
    }

    @PostMapping("/oauth")
    @Transactional
    public void oauth(
            @RequestParam String email,
            @RequestParam String socialProvider,
            @RequestParam String providerUserId){
        OauthUsers oauthUser = new OauthUsers();
        oauthUser.setEmail(email);
        oauthUser.setSocialProvider(SocialProvider.valueOf(socialProvider));
        oauthUser.setProviderUserId(providerUserId);
        oauthUsersRepository.save(oauthUser);
    }

    @PostMapping("/generate")
    @Transactional
    public void generate(){
        LocalDateTime now = LocalDateTime.now();
        LocalDate today = LocalDate.now();

        // 1. Organization 생성
        Organizations organization = new Organizations();
        organization.setName("조직1이름");
        organization.setBreakfastTime(LocalTime.of(8, 0));
        organization.setLunchTime(LocalTime.of(12, 0));
        organization.setDinnerTime(LocalTime.of(18, 0));
        organization.setSleepTime(LocalTime.of(22, 0));
        organization = organizationsRepository.save(organization);

        // 2. User 1번 (간호사) - OAuth 1번과 연결
        OauthUsers oauthUser = oauthUsersRepository.findById(1).orElseThrow();

        Users nurse = new Users();
        nurse.setOauthUser(oauthUser);
        nurse.setOrganizationId(organization.getId());
        nurse.setRole(Role.EMPLOYEE);
        nurse.setEmail("유저1이메일");
        nurse.setName("유저1이름");
        nurse.setPhoneNumber("유저1전화번호");
        nurse.setProfileImageUrl("유저1프로필이미지");
        nurse.setAddress("유저1주소");
        nurse = usersRepository.save(nurse);

        // 다음 정각 시간 계산 (API 호출 시간 기준)
        LocalDateTime nextHour = now.withMinute(0).withSecond(0).withNano(0);
        if (now.getMinute() > 0 || now.getSecond() > 0) {
            nextHour = nextHour.plusHours(1);
        }

        // 3. Senior 5명 + Guardian 5명 생성
        for (int i = 1; i <= 5; i++) {
            // Guardian User 생성
            Users guardian = new Users();
            guardian.setOrganizationId(organization.getId());
            guardian.setRole(Role.GUARDIAN);
            guardian.setEmail("보호자" + i + "이메일");
            guardian.setName("보호자" + i + "이름");
            guardian.setPhoneNumber("보호자" + i + "전화번호");
            guardian.setProfileImageUrl("보호자" + i + "프로필이미지");
            guardian.setAddress("보호자" + i + "주소");
            guardian = usersRepository.save(guardian);

            // Senior 생성
            Seniors senior = new Seniors();
            senior.setOrganization(organization);
            senior.setName("시니어" + i + "이름");
            senior.setBirthDate(LocalDate.of(1940 + i, i, 10 + i));
            senior.setGender(i % 2 == 0 ? Gender.FEMALE : Gender.MALE);
            senior.setAdmissionDate(today.minusDays(30 + i));
            senior.setNote("시니어" + i + "메모");
            senior.setIsActive(true);
            senior = seniorsRepository.save(senior);

            // SeniorUserRelations 생성 (간호사-환자, 보호자-환자)
            SeniorUserRelations nurseRelation = new SeniorUserRelations(nurse, senior, Role.EMPLOYEE);
            seniorUserRelationsRepository.save(nurseRelation);

            SeniorUserRelations guardianRelation = new SeniorUserRelations(guardian, senior, Role.GUARDIAN);
            seniorUserRelationsRepository.save(guardianRelation);

            // 4. VitalSigns 8일치 생성 (오늘~7일전)
            for (int day = 0; day < 8; day++) {
                LocalDate vitalDate = today.minusDays(day);

                VitalSigns vitalSigns = new VitalSigns();
                vitalSigns.setSenior(senior);
                vitalSigns.setSystolic(120 + (i * 5) + day);
                vitalSigns.setDiastolic(80 + (i * 3) + day);
                vitalSigns.setBloodGlucose(100 + (i * 2) + day);
                vitalSigns.setTemperature(BigDecimal.valueOf(36.5 + (i * 0.1) + (day * 0.05)));
                vitalSigns.setHeight(BigDecimal.valueOf(160 + i));
                vitalSigns.setWeight(BigDecimal.valueOf(60 + i + day));
                vitalSigns.setMeasuredDate(vitalDate);
                vitalSignsRepository.save(vitalSigns);
            }

            // 5. ObservationRecords 2개 (위험1개, 주의1개)
            ObservationRecords highRecord = new ObservationRecords();
            highRecord.setSenior(senior);
            highRecord.setContent("관찰기록" + i + "위험내용");
            highRecord.setLevel(Level.HIGH);
            observationRecordsRepository.save(highRecord);

            ObservationRecords mediumRecord = new ObservationRecords();
            mediumRecord.setSenior(senior);
            mediumRecord.setContent("관찰기록" + i + "주의내용");
            mediumRecord.setLevel(Level.MEDIUM);
            observationRecordsRepository.save(mediumRecord);

            // 6. MedicationSchedules 1개 생성
            MedicationSchedules schedule = new MedicationSchedules();
            schedule.setSenior(senior);
            schedule.setMedicationName("투약스케줄" + i + "약물이름");
            schedule.setMedicationStartdate(today.minusDays(10));
            schedule.setMedicationEnddate(today.plusDays(10));
            schedule.setDescription(Map.of("note", "투약스케줄" + i + "설명"));
            schedule.setMedicationTime(new String[]{"AFTER_BREAKFAST", "AFTER_DINNER"});
            schedule = medicationSchedulesRepository.save(schedule);

            // Medications 생성 (시작날짜부터 끝날짜까지)
            LocalDate startDate = schedule.getMedicationStartdate();
            LocalDate endDate = schedule.getMedicationEnddate();

            for (LocalDate date = startDate; !date.isAfter(endDate); date = date.plusDays(1)) {
                for (String timeStr : schedule.getMedicationTime()) {
                    Medications medication = new Medications();
                    medication.setMedicationSchedules(schedule);
                    medication.setMedicationDate(date);
                    medication.setMedicationSchedule(MedicationTime.valueOf(timeStr));

                    // 현재 시간 이전이면 투약시간과 사진 설정
                    if (date.isBefore(today) || (date.equals(today) && isTimeBeforeNow(timeStr, now))) {
                        medication.setMedicatedAt(getMedicationDateTime(date, timeStr));
                        medication.setMedicationPhotoPath("투약기록" + i + "사진경로" + date + timeStr);
                    }
                    // 현재 시간 이후면 null

                    medicationsRepository.save(medication);
                }
            }

            // 7. Meeting 5개 생성
            for (int meetingIndex = 0; meetingIndex < 5; meetingIndex++) {
                LocalDateTime meetingTime = nextHour.plusHours(meetingIndex);

                MeetingMatches meeting = new MeetingMatches();
                meeting.setEmployee(nurse);
                meeting.setGuardian(guardian);
                meeting.setSenior(senior);
                meeting.setMeetingTime(meetingTime);
                meeting.setMatchedAt(now);
                meeting.setCreatedAt(now);
                meeting.setStatus(ConsultationStatus.PENDING);
                meeting.setAlgorithmInfo("미팅매칭" + i + meetingIndex + "알고리즘정보");
                meeting.setTitle("미팅매칭" + i + meetingIndex + "제목");

                // 절반은 withDoctor, 나머지는 withEmployee
                if (meetingIndex < 3) {
                    meeting.setMeetingType("withDoctor");
                    meeting.setClassification("미팅매칭" + i + meetingIndex + "분류");
                    meeting.setDoctorName("미팅매칭" + i + meetingIndex + "의사이름");
                    meeting.setHospitalName("미팅매칭" + i + meetingIndex + "병원");
                } else {
                    meeting.setMeetingType("withEmployee");
                    meeting.setClassification(null);
                    meeting.setDoctorName(null);
                    meeting.setHospitalName(null);
                }

                meetingMatchesRepository.save(meeting);
            }
        }

        log.info("샘플 데이터 생성 완료");
    }

    private boolean isTimeBeforeNow(String medicationTime, LocalDateTime now) {
        LocalTime mealTime;
        switch (medicationTime) {
            case "AFTER_BREAKFAST":
                mealTime = LocalTime.of(9, 0); // 아침식사 후
                break;
            case "AFTER_LUNCH":
                mealTime = LocalTime.of(13, 0); // 점심식사 후
                break;
            case "AFTER_DINNER":
                mealTime = LocalTime.of(19, 0); // 저녁식사 후
                break;
            default:
                mealTime = LocalTime.of(12, 0); // 기본값
        }
        return now.toLocalTime().isAfter(mealTime);
    }

    private LocalDateTime getMedicationDateTime(LocalDate date, String medicationTime) {
        LocalTime mealTime;
        switch (medicationTime) {
            case "AFTER_BREAKFAST":
                mealTime = LocalTime.of(9, 0);
                break;
            case "AFTER_LUNCH":
                mealTime = LocalTime.of(13, 0);
                break;
            case "AFTER_DINNER":
                mealTime = LocalTime.of(19, 0);
                break;
            default:
                mealTime = LocalTime.of(12, 0);
        }
        return LocalDateTime.of(date, mealTime);
    }


}
