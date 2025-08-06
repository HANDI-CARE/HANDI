package com.handi.backend.service;

import com.handi.backend.dto.common.PageResponseDto;
import com.handi.backend.dto.observation.log.*;
import com.handi.backend.entity.*;
import com.handi.backend.enums.Role;
import com.handi.backend.exception.NotFoundException;
import com.handi.backend.repository.MeetingMatchesRepository;
import com.handi.backend.repository.ObservationLogsRepository;
import com.handi.backend.repository.SeniorUserRelationsRepository;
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
public class ObservationLogService {
    private final ObservationLogsRepository observationLogsRepository;
    private final SeniorsRepository seniorsRepository;
    private final SeniorUserRelationsRepository seniorUserRelationsRepository;
    private final MeetingMatchesRepository meetingMatchesRepository;

    public ObservationLogResponseDto createOne(Integer seniorId, ObservationLogCreateRequestDto observationLogCreateRequestDto) {
        // 환자 정보를 찾을 수 없는 경우
        Seniors senior = seniorsRepository.findById(seniorId).orElseThrow(() ->
                new NotFoundException("환자를 찾을 수 없습니다."));

        //환자 정보가 있는 경우 추가
        ObservationLogs observationLogs = new ObservationLogs();
        observationLogs.setSenior(senior);
        observationLogs.setContent(observationLogCreateRequestDto.getContent());
        int levelCode = switch (observationLogCreateRequestDto.getLevel()) {
            case "HIGH" -> 1;
            case "MEDIUM" -> 2;
            case "LOW" -> 3;
            default ->
                    throw new IllegalArgumentException("유효하지 않은 level 값입니다: " + observationLogCreateRequestDto.getLevel());
        };
        observationLogs.setLevel(levelCode);
        observationLogs.setIsDeleted(false);

        ObservationLogs observationLog = observationLogsRepository.save(observationLogs);


        Senior nowSenior = new Senior();
        nowSenior.setId(seniorId);
        nowSenior.setName(senior.getName());
        nowSenior.setGender(senior.getGender());
        nowSenior.setNote(senior.getNote());
        nowSenior.setAge(LocalDate.now().getYear() - senior.getBirthDate().getYear() + 1);


        ObservationLogResponseDto dto = new ObservationLogResponseDto();
        dto.setId(observationLog.getId());
        dto.setSenior(nowSenior);
        dto.setContent(observationLog.getContent());
        dto.setLevel(convertLevelToString(observationLog.getLevel()));
        dto.setCreatedAt(observationLog.getCreatedAt().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss")));


        Users nurse = findRelatedUser(observationLog.getSenior(), Role.EMPLOYEE);
        Nurse nowNurse = new Nurse();
        nowNurse.setId(nurse.getId());
        nowNurse.setName(nurse.getName());
        nowNurse.setEmail(nurse.getEmail());
        nowNurse.setPhoneNumber(nurse.getPhoneNumber());
        dto.setNurse(nowNurse);

        Users guardian = findRelatedUser(observationLog.getSenior(), Role.GUARDIAN);
        Guardian nowGuardian = new Guardian();
        nowGuardian.setId(guardian.getId());
        nowGuardian.setName(guardian.getName());
        nowGuardian.setEmail(guardian.getEmail());
        nowGuardian.setPhoneNumber(guardian.getPhoneNumber());
        dto.setGuardian(nowGuardian);

        return dto;
    }


    public ObservationLogUpdateResponseDto updateOne(Integer id, ObservationLogUpdateRequestDto observationLogUpdateRequestDto) {
        ObservationLogs observationLogs = observationLogsRepository.findById(id).orElseThrow(() ->
                new NotFoundException("해당 특이 사항을 찾을 수 없습니다."));

        // 삭제되었는지 확인
        if (observationLogs.getIsDeleted()) {
            throw new NotFoundException("삭제된 특이사항 입니다.");
        }

        // 바뀔 내용이 있으면 수정 ( 없다면 그대로 유지 )
        int levelCode = switch (observationLogUpdateRequestDto.getLevel()) {
            case "HIGH" -> 1;
            case "MEDIUM" -> 2;
            case "LOW" -> 3;
            default ->
                    throw new IllegalArgumentException("유효하지 않은 level 값입니다: " + observationLogUpdateRequestDto.getLevel());
        };
        observationLogs.setLevel(levelCode);

        if (observationLogUpdateRequestDto.getContent() != null)
            observationLogs.setContent(observationLogUpdateRequestDto.getContent());

        ObservationLogs now = observationLogsRepository.save(observationLogs);


        ObservationLogUpdateResponseDto result = new ObservationLogUpdateResponseDto();
        result.setId(now.getId());

        String level = switch (now.getLevel()) {
            case 1 -> "HIGH";
            case 2 -> "MEDIUM";
            case 3 -> "LOW";
            default -> throw new IllegalArgumentException("유효하지 않은 level 값입니다");
        };
        result.setLevel(level);
        result.setContent(now.getContent());

        return result;

    }

    public void deleteOne(Integer id) {
        ObservationLogs observationLogs = observationLogsRepository.findById(id).orElseThrow(() ->
                new NotFoundException("해당 특이 사항을 찾을 수 없습니다."));

        observationLogs.setIsDeleted(true);
        observationLogsRepository.save(observationLogs);
    }


    public ObservationLogResponseDto getOne(Integer id) {
        ObservationLogs observation = observationLogsRepository.findById(id).orElseThrow(() ->
                new NotFoundException("해당 특이사항을 찾을 수 없습니다."));

        Seniors seniors = seniorsRepository.findById(observation.getSenior().getId()).orElseThrow(
                () ->new NotFoundException("해당 환자가 존재하지 않습니다."));

        Senior nowSenior = new Senior();
        nowSenior.setId(seniors.getId());
        nowSenior.setName(seniors.getName());
        nowSenior.setGender(seniors.getGender());
        nowSenior.setNote(seniors.getNote());
        nowSenior.setAge(LocalDate.now().getYear() - seniors.getBirthDate().getYear() + 1);

        ObservationLogResponseDto dto = new ObservationLogResponseDto();
        dto.setId(observation.getId());
        dto.setSenior(nowSenior);
        dto.setContent(observation.getContent());
        dto.setLevel(convertLevelToString(observation.getLevel()));
        dto.setCreatedAt(observation.getCreatedAt().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss")));


        Users nurse = findRelatedUser(observation.getSenior(), Role.EMPLOYEE);
        Nurse nowNurse = new Nurse();
        nowNurse.setId(nurse.getId());
        nowNurse.setName(nurse.getName());
        nowNurse.setEmail(nurse.getEmail());
        nowNurse.setPhoneNumber(nurse.getPhoneNumber());
        dto.setNurse(nowNurse);

        Users guardian = findRelatedUser(observation.getSenior(), Role.GUARDIAN);
        Guardian nowGuardian = new Guardian();
        nowGuardian.setId(guardian.getId());
        nowGuardian.setName(guardian.getName());
        nowGuardian.setEmail(guardian.getEmail());
        nowGuardian.setPhoneNumber(guardian.getPhoneNumber());
        dto.setGuardian(nowGuardian);

        return dto;
    }


    public PageResponseDto<ObservationLogResponseDto> getList(Integer seniorId, Pageable pageable) {
        Page<ObservationLogs> page = observationLogsRepository.findBySeniorIdAndIsDeletedFalse(seniorId, pageable);

        Seniors seniors = seniorsRepository.findById(seniorId).orElseThrow(() -> new NotFoundException("해당 환자가 존재하지 않습니다."));

        Senior nowSenior = new Senior();
        nowSenior.setId(seniorId);
        nowSenior.setName(seniors.getName());
        nowSenior.setGender(seniors.getGender());
        nowSenior.setNote(seniors.getNote());
        nowSenior.setAge(LocalDate.now().getYear() - seniors.getBirthDate().getYear() + 1);


        List<ObservationLogResponseDto> convertList = page.getContent().stream().map(observationLog -> {
            ObservationLogResponseDto dto = new ObservationLogResponseDto();
            dto.setId(observationLog.getId());
            dto.setSenior(nowSenior);
            dto.setContent(observationLog.getContent());
            dto.setLevel(convertLevelToString(observationLog.getLevel()));
            dto.setCreatedAt(observationLog.getCreatedAt().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss")));


            Users nurse = findRelatedUser(observationLog.getSenior(), Role.EMPLOYEE);
            Nurse nowNurse = new Nurse();
            nowNurse.setId(nurse.getId());
            nowNurse.setName(nurse.getName());
            nowNurse.setEmail(nurse.getEmail());
            nowNurse.setPhoneNumber(nurse.getPhoneNumber());
            dto.setNurse(nowNurse);

            Users guardian = findRelatedUser(observationLog.getSenior(), Role.GUARDIAN);
            Guardian nowGuardian = new Guardian();
            nowGuardian.setId(guardian.getId());
            nowGuardian.setName(guardian.getName());
            nowGuardian.setEmail(guardian.getEmail());
            nowGuardian.setPhoneNumber(guardian.getPhoneNumber());
            dto.setGuardian(nowGuardian);

            return dto;
        }).toList();

        return PageResponseDto.from("특이사항 목록 조회 완료", page, convertList);

    }

    private String convertLevelToString(Integer level) {
        return switch (level) {
            case 1 -> "HIGH";
            case 2 -> "MEDIUM";
            case 3 -> "LOW";
            default -> "알 수 없음";
        };
    }

    private Users findRelatedUser(Seniors senior, Role role) {
        return senior.getSeniorUserRelations().stream()
                .filter(rel -> rel.getRole() == role)
                .map(SeniorUserRelations::getUser)
                .findFirst()
                .orElse(null);
    }


    // 7일 조회
    public List<RecentObservationLogResponseDto> getRecentList(Integer userId) {
        List<Integer> seniorIds = seniorUserRelationsRepository.findSeniorIdsByUserId(userId);

        if (seniorIds.isEmpty()) {
            log.info("사용자와 연결된 환자가 없습니다. : userId={}", userId);
            return new ArrayList<>();
        }

        log.info("연결된 환자 수 : {}", seniorIds.size());

        // 7일전 ~ 현재
        LocalDateTime endDate = LocalDateTime.now();
        LocalDateTime startDate = endDate.minusDays(7);

        log.info("조회 기간 : {} ~ {}", startDate, endDate);

        List<ObservationLogs> observationLogs = observationLogsRepository.findBySeniorIdInAndCreatedAtBetweenAndIsDeletedFalseOrderByLevelAscCreatedAtDesc(seniorIds, startDate, endDate);

        log.info("조회된 특이사항 수 : {}", observationLogs.size());

        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");

        List<RecentObservationLogResponseDto> result = new ArrayList<>();

        for (ObservationLogs ss : observationLogs) {
            Seniors senior = ss.getSenior();

            Senior nowSenior = new Senior();
            nowSenior.setId(ss.getId());
            nowSenior.setName(senior.getName());
            nowSenior.setGender(senior.getGender());
            nowSenior.setNote(senior.getNote());
            nowSenior.setNote(senior.getNote());
            nowSenior.setAge(LocalDate.now().getYear() - senior.getBirthDate().getYear() + 1);

            MeetingMatches recentMatch = meetingMatchesRepository.findTopBySeniorAndMeetingTypeOrderByMeetingTimeDesc(senior, "withDoctor");

            RecentObservationLogResponseDto dto = new RecentObservationLogResponseDto();
            dto.setId(ss.getId());
            dto.setSenior(nowSenior);
            dto.setContent(ss.getContent());
            dto.setLevel(convertLevelToString(ss.getLevel()));
            dto.setCreatedAt(ss.getCreatedAt().format(formatter));

            // 최근 의사 진료 시간
            if (recentMatch != null) dto.setLastHospitalVisit(recentMatch.getMeetingTime().format(formatter));
            else dto.setLastHospitalVisit(null);

            Users nurse = findRelatedUser(ss.getSenior(), Role.EMPLOYEE);
            Nurse nowNurse = new Nurse();
            nowNurse.setId(nurse.getId());
            nowNurse.setName(nurse.getName());
            nowNurse.setEmail(nurse.getEmail());
            nowNurse.setPhoneNumber(nurse.getPhoneNumber());
            dto.setNurse(nowNurse);

            Users guardian = findRelatedUser(ss.getSenior(), Role.GUARDIAN);
            Guardian nowGuardian = new Guardian();
            nowGuardian.setId(guardian.getId());
            nowGuardian.setName(guardian.getName());
            nowGuardian.setEmail(guardian.getEmail());
            nowGuardian.setPhoneNumber(guardian.getPhoneNumber());
            dto.setGuardian(nowGuardian);


            result.add(dto);
        }

        return result;
    }

    // startDate - endDate 조회
    public PageResponseDto<ObservationLogResponseDto> getListByDate(Integer seniorId, String startDate, String endDate, Pageable pageable) {

        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyyMMdd");

        LocalDate start = LocalDate.parse(startDate, formatter);
        LocalDate end = LocalDate.parse(endDate, formatter);

        LocalDateTime startDateTime = start.atStartOfDay();
        LocalDateTime endDateTime = end.atTime(23, 59, 59);

        Page<ObservationLogs> page = observationLogsRepository.findBySeniorIdAndCreatedAtBetweenAndIsDeletedFalse(seniorId, startDateTime, endDateTime, pageable);

        Seniors seniors = seniorsRepository.findById(seniorId).orElseThrow(
                () -> new NotFoundException("해당 환자가 존재하지 않습니다."));

        Senior nowSenior = new Senior();
        nowSenior.setId(seniorId);
        nowSenior.setName(seniors.getName());
        nowSenior.setGender(seniors.getGender());
        nowSenior.setNote(seniors.getNote());
        nowSenior.setAge(LocalDate.now().getYear() - seniors.getBirthDate().getYear() + 1);

        List<ObservationLogResponseDto> result = page.getContent().stream().map(observation -> {
            ObservationLogResponseDto dto = new ObservationLogResponseDto();
            dto.setId(observation.getId());
            dto.setSenior(nowSenior);
            dto.setContent(observation.getContent());
            dto.setLevel(convertLevelToString(observation.getLevel()));
            dto.setCreatedAt(observation.getCreatedAt().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss")));

            Users nurse = findRelatedUser(observation.getSenior(), Role.EMPLOYEE);
            Nurse nowNurse = new Nurse();
            nowNurse.setId(nurse.getId());
            nowNurse.setName(nurse.getName());
            nowNurse.setEmail(nurse.getEmail());
            nowNurse.setPhoneNumber(nurse.getPhoneNumber());
            dto.setNurse(nowNurse);

            Users guardian = findRelatedUser(observation.getSenior(), Role.GUARDIAN);
            Guardian nowGuardian = new Guardian();
            nowGuardian.setId(guardian.getId());
            nowGuardian.setName(guardian.getName());
            nowGuardian.setEmail(guardian.getEmail());
            nowGuardian.setPhoneNumber(guardian.getPhoneNumber());
            dto.setGuardian(nowGuardian);

            return dto;
        }).toList();

        return PageResponseDto.from("특이사항 목록 조회 완료", page, result);
    }
}
