package com.handi.backend.service;

import com.handi.backend.converter.DateTimeConverter;
import com.handi.backend.dto.common.PageResponseDto;
import com.handi.backend.dto.meeting.*;
import com.handi.backend.dto.senior.significant.Guardian;
import com.handi.backend.dto.senior.significant.Nurse;
import com.handi.backend.dto.senior.significant.Senior;
import com.handi.backend.entity.MeetingMatches;
import com.handi.backend.entity.Seniors;
import com.handi.backend.entity.Users;
import com.handi.backend.enums.ConsultationStatus;
import com.handi.backend.exception.NotFoundException;
import com.handi.backend.repository.MeetingMatchesRepository;
import com.handi.backend.repository.SeniorsRepository;
import com.handi.backend.repository.UsersRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class MeetingMatchesService {
    private final DateTimeConverter dateTimeConverter;
    private final MeetingMatchesRepository meetingMatchesRepository;
    private final UsersRepository usersRepository;
    private final SeniorsRepository seniorsRepository;

    public MeetingMatchesResponseDto findById(Integer id) {
        MeetingMatches meetingMatches = meetingMatchesRepository.findById(id).orElseThrow(
                () -> new NotFoundException("해당 상담 정보가 없습니다."));

        Seniors nowSeniors = seniorsRepository.findById(meetingMatches.getSenior().getId()).orElseThrow(
                () -> new NotFoundException("해당 환자가 없습니다."));
        Users nowGuardian = usersRepository.findById(meetingMatches.getGuardian().getId()).orElseThrow(
                () -> new NotFoundException("해당 보호자가 없습니다."));
        Users nowNurse = usersRepository.findById(meetingMatches.getEmployee().getId()).orElseThrow(
                () -> new NotFoundException("해당 보호자가 없습니다."));

        Senior senior = new Senior();
        senior.setId(nowSeniors.getId());
        senior.setName(nowSeniors.getName());
        senior.setGender(nowSeniors.getGender());
        senior.setNote(nowSeniors.getNote());
        senior.setAge(LocalDateTime.now().getYear() - nowSeniors.getBirthDate().getYear() + 1);

        Nurse nurse = new Nurse();
        nurse.setId(nowNurse.getId());
        nurse.setName(nowNurse.getName());
        nurse.setEmail(nowNurse.getEmail());
        nurse.setPhoneNumber(nowNurse.getPhoneNumber());

        Guardian guardian = new Guardian();
        guardian.setId(nowGuardian.getId());
        guardian.setName(nowGuardian.getName());
        guardian.setEmail(nowGuardian.getEmail());
        guardian.setPhoneNumber(nowGuardian.getPhoneNumber());

        MeetingMatchesResponseDto dto = new MeetingMatchesResponseDto();
        dto.setId(meetingMatches.getId());
        dto.setNurse(nurse);
        dto.setGuardian(guardian);
        dto.setSenior(senior);
        dto.setMeetingTime(dateTimeConverter.localDateTimeToString(meetingMatches.getMeetingTime()));
        dto.setStatus(meetingMatches.getStatus().toString());
        dto.setTitle(meetingMatches.getTitle());
        dto.setMeetingType(meetingMatches.getMeetingType());
        dto.setContent(meetingMatches.getContent());
        dto.setClassification(meetingMatches.getClassification());
        dto.setHosipitalName(meetingMatches.getHosipitalName());
        dto.setDoctorName(meetingMatches.getDoctorName());

        return dto;
    }

    public void updateById(Integer id, MeetingUpdateRequestDto requestDto) {
        MeetingMatches meetingMatches = meetingMatchesRepository.findById(id).orElseThrow(
                () -> new NotFoundException("해당 상담 정보가 없습니다."));

        if(requestDto.getTitle() != null ) meetingMatches.setTitle(requestDto.getTitle());
        if(requestDto.getContent() != null ) meetingMatches.setContent(requestDto.getContent());
        if(requestDto.getClassification() != null ) meetingMatches.setClassification(requestDto.getClassification());
        if(requestDto.getHosipitalName() != null ) meetingMatches.setHosipitalName(requestDto.getHosipitalName());
        if(requestDto.getDoctorName() != null ) meetingMatches.setDoctorName(requestDto.getDoctorName());

        meetingMatches.setUpdatedAt(LocalDateTime.now());
        meetingMatchesRepository.save(meetingMatches);

    }

    public void updateStatusById(Integer id, MeetingMatchesStatusDto requestDto) {
        MeetingMatches meetingMatches = meetingMatchesRepository.findById(id).orElseThrow(
                ()-> new NotFoundException("해당 상담 정보가 없습니다."));

        meetingMatches.setStatus(requestDto.getStatus());
        meetingMatches.setUpdatedAt(LocalDateTime.now());
        meetingMatchesRepository.save(meetingMatches);
    }

    public MeetingMatchesResponseDto createMeetingMatches(MeetingMatchesCreateRequestDto requestDto) {
        Users nowNurse = usersRepository.findById(requestDto.getEmployeeId()).orElseThrow(
                () -> new NotFoundException("해당 간호사가 존재하지 않습니다."));

        Users nowGuardian = usersRepository.findById(requestDto.getGuardianId()).orElseThrow(
                () -> new NotFoundException("해당 보호자가 존재하지 않습니다."));

        Seniors nowSeniors = seniorsRepository.findById(requestDto.getSeniorId()).orElseThrow(
                () -> new NotFoundException("해당 환자가 존재하지 않습니다."));

        LocalDateTime meetingTime = dateTimeConverter.stringToLocalDateTime(requestDto.getMeetingTime());

        // 이미 상담이 있는지 확인
        MeetingMatches existMeeting = meetingMatchesRepository.findByEmployeeAndMeetingTime(nowNurse, meetingTime);
        if(existMeeting != null) {
            throw new IllegalArgumentException("해당 간호사는 해당 날짜에 이미 상담이 있습니다");
        }

        MeetingMatches NewmeetingMatches = new MeetingMatches();
        NewmeetingMatches.setEmployee(nowNurse);
        NewmeetingMatches.setGuardian(nowGuardian);
        NewmeetingMatches.setSenior(nowSeniors);
        NewmeetingMatches.setMeetingTime(meetingTime);
        NewmeetingMatches.setTitle(requestDto.getTitle());
        NewmeetingMatches.setMeetingType(requestDto.getMeetingType());
        NewmeetingMatches.setCreatedAt(LocalDateTime.now());
        NewmeetingMatches.setStatus(ConsultationStatus.CONDUCTED);
        NewmeetingMatches.setUpdatedAt(LocalDateTime.now());
        NewmeetingMatches.setStartedAt(meetingTime.minusMinutes(20));
        NewmeetingMatches.setEndedAt(meetingTime.plusMinutes(40));

        MeetingMatches meetingMatches = meetingMatchesRepository.save(NewmeetingMatches);


        Senior senior = new Senior();
        senior.setId(nowSeniors.getId());
        senior.setName(nowSeniors.getName());
        senior.setGender(nowSeniors.getGender());
        senior.setNote(nowSeniors.getNote());
        senior.setAge(LocalDateTime.now().getYear() - nowSeniors.getBirthDate().getYear() + 1);

        Nurse nurse = new Nurse();
        nurse.setId(nowNurse.getId());
        nurse.setName(nowNurse.getName());
        nurse.setEmail(nowNurse.getEmail());
        nurse.setPhoneNumber(nowNurse.getPhoneNumber());

        Guardian guardian = new Guardian();
        guardian.setId(nowGuardian.getId());
        guardian.setName(nowGuardian.getName());
        guardian.setEmail(nowGuardian.getEmail());
        guardian.setPhoneNumber(nowGuardian.getPhoneNumber());

        MeetingMatchesResponseDto dto = new MeetingMatchesResponseDto();
        dto.setId(meetingMatches.getId());
        dto.setNurse(nurse);
        dto.setGuardian(guardian);
        dto.setSenior(senior);
        dto.setMeetingTime(dateTimeConverter.localDateTimeToString(meetingMatches.getMeetingTime()));
        dto.setStatus(meetingMatches.getStatus().toString());
        dto.setTitle(meetingMatches.getTitle());
        dto.setMeetingType(meetingMatches.getMeetingType());
        dto.setContent(meetingMatches.getContent());
        dto.setClassification(meetingMatches.getClassification());
        dto.setHosipitalName(meetingMatches.getHosipitalName());
        dto.setDoctorName(meetingMatches.getDoctorName());

        return dto;
    }

    public void updateClassificationById(Integer id, UpdateMeetingMatchesDoctorRequestDto requestDto) {
        MeetingMatches meetingMatches = meetingMatchesRepository.findById(id).orElseThrow(
                ()->new NotFoundException("해당 상담이 존재하지 않습니다."));
        meetingMatches.setClassification(requestDto.getClassification());
        meetingMatches.setHosipitalName(requestDto.getHosipitalName());
        meetingMatches.setDoctorName(requestDto.getDoctorName());
        meetingMatchesRepository.save(meetingMatches);
    }

    public PageResponseDto<MeetingMatchesResponseDto> findByMeetingType(Users user, String meetingType, Pageable pageable) {
        LocalDateTime now = LocalDateTime.now();
        Page<MeetingMatches> page = meetingMatchesRepository.findByEmployeeAndMeetingTypeAndMeetingTimeAfter(user, meetingType, now, pageable);

        List<MeetingMatchesResponseDto> dtoList = page.getContent().stream().map(meetingMatches -> {
            Users nowNurse = meetingMatches.getEmployee();
            Users nowGuardian = meetingMatches.getGuardian();
            Seniors nowSeniors = meetingMatches.getSenior();

            Senior senior = new Senior();
            senior.setId(nowSeniors.getId());
            senior.setName(nowSeniors.getName());
            senior.setGender(nowSeniors.getGender());
            senior.setNote(nowSeniors.getNote());
            senior.setAge(LocalDateTime.now().getYear() - nowSeniors.getBirthDate().getYear() + 1);

            Nurse nurse = new Nurse();
            nurse.setId(nowNurse.getId());
            nurse.setName(nowNurse.getName());
            nurse.setEmail(nowNurse.getEmail());
            nurse.setPhoneNumber(nowNurse.getPhoneNumber());

            Guardian guardian = new Guardian();
            guardian.setId(nowGuardian.getId());
            guardian.setName(nowGuardian.getName());
            guardian.setEmail(nowGuardian.getEmail());
            guardian.setPhoneNumber(nowGuardian.getPhoneNumber());

            MeetingMatchesResponseDto dto = new MeetingMatchesResponseDto();
            dto.setId(meetingMatches.getId());
            dto.setNurse(nurse);
            dto.setGuardian(guardian);
            dto.setSenior(senior);
            dto.setMeetingTime(dateTimeConverter.localDateTimeToString(meetingMatches.getMeetingTime()));
            dto.setStatus(meetingMatches.getStatus().toString());
            dto.setTitle(meetingMatches.getTitle());
            dto.setMeetingType(meetingMatches.getMeetingType());
            dto.setContent(meetingMatches.getContent());
            dto.setClassification(meetingMatches.getClassification());
            dto.setHosipitalName(meetingMatches.getHosipitalName());
            dto.setDoctorName(meetingMatches.getDoctorName());

            return dto;
        }).toList();

        return PageResponseDto.from("상담 목록을 성공적으로 조회했습니다.", page, dtoList);
    }


}
