package com.handi.backend.service;

import com.handi.backend.dto.common.PageResponseDto;
import com.handi.backend.dto.observation.logs.*;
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

    public ObservationLogResponseFullDto createOne(Integer seniorId, ObservationLogRequestDto requestDto) {
        // 환자 정보를 찾을 수 없는 경우
        Seniors senior = seniorsRepository.findByIdAndIsDeletedFalse(seniorId).orElseThrow(() ->
                new NotFoundException("환자를 찾을 수 없습니다."));

        //환자 정보가 있는 경우 추가
        ObservationLogs observationLogs = new ObservationLogs();
        observationLogs.setSenior(senior);
        observationLogs.setContent(requestDto.getContent());
        observationLogs.setLevel(requestDto.getLevel());
        observationLogs.setIsDeleted(false);

        ObservationLogs observationLog = observationLogsRepository.save(observationLogs);


        Senior nowSenior = new Senior();
        nowSenior.setId(seniorId);
        nowSenior.setName(senior.getName());
        nowSenior.setGender(senior.getGender());
        nowSenior.setNote(senior.getNote());
        nowSenior.setAge(LocalDate.now().getYear() - senior.getBirthDate().getYear() + 1);


        ObservationLogResponseFullDto dto = new ObservationLogResponseFullDto();
        dto.setId(observationLog.getId());
        dto.setSenior(nowSenior);
        dto.setContent(observationLog.getContent());
        dto.setLevel(observationLog.getLevel());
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


    public ObservationLogResponseSimpleDto updateOne(Integer id, ObservationLogRequestDto requestDto) {
        ObservationLogs observationLogs = observationLogsRepository.findById(id).orElseThrow(() ->
                new NotFoundException("해당 관찰일지을 찾을 수 없습니다."));

        // 삭제되었는지 확인
        if (observationLogs.getIsDeleted()) {
            throw new NotFoundException("삭제된 관찰일지 입니다.");
        }

        observationLogs.setLevel(requestDto.getLevel());

        if (requestDto.getContent() != null)
            observationLogs.setContent(requestDto.getContent());

        ObservationLogs now = observationLogsRepository.save(observationLogs);


        ObservationLogResponseSimpleDto result = new ObservationLogResponseSimpleDto();
        result.setId(now.getId());
        result.setLevel(now.getLevel());
        result.setContent(now.getContent());

        return result;

    }

    public void deleteOne(Integer id) {
        ObservationLogs observationLogs = observationLogsRepository.findById(id).orElseThrow(() ->
                new NotFoundException("해당 관찰일지을 찾을 수 없습니다."));

        observationLogs.setIsDeleted(true);
        observationLogsRepository.save(observationLogs);
    }


    public ObservationLogResponseFullDto getOne(Integer id) {
        ObservationLogs observation = observationLogsRepository.findById(id).orElseThrow(() ->
                new NotFoundException("해당 관찰일지을 찾을 수 없습니다."));

        Seniors seniors = seniorsRepository.findByIdAndIsDeletedFalse(observation.getSenior().getId()).orElseThrow(
                () -> new NotFoundException("해당 환자가 존재하지 않습니다."));

        Senior nowSenior = new Senior();
        nowSenior.setId(seniors.getId());
        nowSenior.setName(seniors.getName());
        nowSenior.setGender(seniors.getGender());
        nowSenior.setNote(seniors.getNote());
        nowSenior.setAge(LocalDate.now().getYear() - seniors.getBirthDate().getYear() + 1);

        ObservationLogResponseFullDto dto = new ObservationLogResponseFullDto();
        dto.setId(observation.getId());
        dto.setSenior(nowSenior);
        dto.setContent(observation.getContent());
        dto.setLevel(observation.getLevel());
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


    public PageResponseDto<ObservationLogResponseFullDto> getList(Integer seniorId, Pageable pageable) {
        Page<ObservationLogs> page = observationLogsRepository.findBySeniorIdAndIsDeletedFalse(seniorId, pageable);

        Seniors seniors = seniorsRepository.findByIdAndIsDeletedFalse(seniorId).orElseThrow(() -> new NotFoundException("해당 환자가 존재하지 않습니다."));

        Senior nowSenior = new Senior();
        nowSenior.setId(seniorId);
        nowSenior.setName(seniors.getName());
        nowSenior.setGender(seniors.getGender());
        nowSenior.setNote(seniors.getNote());
        nowSenior.setAge(LocalDate.now().getYear() - seniors.getBirthDate().getYear() + 1);


        List<ObservationLogResponseFullDto> convertList = page.getContent().stream().map(observationLog -> {
            ObservationLogResponseFullDto dto = new ObservationLogResponseFullDto();
            dto.setId(observationLog.getId());
            dto.setSenior(nowSenior);
            dto.setContent(observationLog.getContent());
            dto.setLevel(observationLog.getLevel());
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

        return PageResponseDto.from("관찰일지 목록 조회 완료", page, convertList);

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

        log.info("조회된 관찰일지 수 : {}", observationLogs.size());

        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");

        List<RecentObservationLogResponseDto> result = new ArrayList<>();

        for (ObservationLogs ol : observationLogs) {
            Seniors senior = ol.getSenior();

            Senior nowSenior = new Senior();
            nowSenior.setId(ol.getId());
            nowSenior.setName(senior.getName());
            nowSenior.setGender(senior.getGender());
            nowSenior.setNote(senior.getNote());
            nowSenior.setNote(senior.getNote());
            nowSenior.setAge(LocalDate.now().getYear() - senior.getBirthDate().getYear() + 1);

            MeetingMatches recentMatch = meetingMatchesRepository.findTopBySeniorAndMeetingTypeOrderByMeetingTimeDesc(senior, "withDoctor");

            RecentObservationLogResponseDto dto = new RecentObservationLogResponseDto();
            dto.setId(ol.getId());
            dto.setSenior(nowSenior);
            dto.setContent(ol.getContent());
            dto.setLevel(ol.getLevel());
            dto.setCreatedAt(ol.getCreatedAt().format(formatter));

            // 최근 의사 진료 시간
            if (recentMatch != null) dto.setLastHospitalVisit(recentMatch.getMeetingTime().format(formatter));
            else dto.setLastHospitalVisit(null);

            Users nurse = findRelatedUser(ol.getSenior(), Role.EMPLOYEE);
            Nurse nowNurse = new Nurse();
            nowNurse.setId(nurse.getId());
            nowNurse.setName(nurse.getName());
            nowNurse.setEmail(nurse.getEmail());
            nowNurse.setPhoneNumber(nurse.getPhoneNumber());
            dto.setNurse(nowNurse);

            Users guardian = findRelatedUser(ol.getSenior(), Role.GUARDIAN);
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
    public PageResponseDto<ObservationLogResponseFullDto> getListByDate(Integer seniorId, String startDate, String endDate, Pageable pageable) {

        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyyMMdd");

        LocalDate start = LocalDate.parse(startDate, formatter);
        LocalDate end = LocalDate.parse(endDate, formatter);

        LocalDateTime startDateTime = start.atStartOfDay();
        LocalDateTime endDateTime = end.atTime(23, 59, 59);

        Page<ObservationLogs> page = observationLogsRepository.findBySeniorIdAndCreatedAtBetweenAndIsDeletedFalse(seniorId, startDateTime, endDateTime, pageable);

        Seniors seniors = seniorsRepository.findByIdAndIsDeletedFalse(seniorId).orElseThrow(
                () -> new NotFoundException("해당 환자가 존재하지 않습니다."));

        Senior nowSenior = new Senior();
        nowSenior.setId(seniorId);
        nowSenior.setName(seniors.getName());
        nowSenior.setGender(seniors.getGender());
        nowSenior.setNote(seniors.getNote());
        nowSenior.setAge(LocalDate.now().getYear() - seniors.getBirthDate().getYear() + 1);

        List<ObservationLogResponseFullDto> result = page.getContent().stream().map(observation -> {
            ObservationLogResponseFullDto dto = new ObservationLogResponseFullDto();
            dto.setId(observation.getId());
            dto.setSenior(nowSenior);
            dto.setContent(observation.getContent());
            dto.setLevel(observation.getLevel());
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

        return PageResponseDto.from("관찰일지 목록 조회 완료", page, result);
    }
}
