package com.handi.backend.service;

import com.handi.backend.dto.meeting.MeetingCreateRequestDto;
import com.handi.backend.dto.meeting.MeetingUpdateRequestDto;
import com.handi.backend.dto.meeting.UpdateClassificationRequestDto;
import com.handi.backend.entity.MeetingMatches;
import com.handi.backend.entity.Seniors;
import com.handi.backend.entity.Users;
import com.handi.backend.exception.NotFoundException;
import com.handi.backend.repository.MeetingMatchesRepository;
import com.handi.backend.repository.SeniorsRepository;
import com.handi.backend.repository.UsersRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
@Slf4j
public class MeetingMatchesService {

    private final MeetingMatchesRepository meetingMatchesRepository;
    private final UsersRepository usersRepository;
    private final SeniorsRepository seniorsRepository;

    public MeetingMatches findById(Integer id) {
        MeetingMatches meetingMatches = meetingMatchesRepository.findById(id).orElseThrow(
                () -> new NotFoundException("해당 상담 정보가 없습니다."));

        return meetingMatches;
    }

    public MeetingMatches updateById(Integer id, MeetingUpdateRequestDto meetingUpdateRequestDto) {
        MeetingMatches meetingMatches = meetingMatchesRepository.findById(id).orElseThrow(
                () -> new NotFoundException("해당 상담 정보가 없습니다."));

        meetingMatches.setTitle(meetingUpdateRequestDto.getTitle());
        meetingMatches.setContent(meetingUpdateRequestDto.getContent());
        meetingMatches.setUpdatedAt(LocalDateTime.now());
        MeetingMatches result = meetingMatchesRepository.save(meetingMatches);

        return result;
    }

    public MeetingMatches updateStatusById(Integer id, String statusCode) {
        MeetingMatches meetingMatches = meetingMatchesRepository.findById(id).orElseThrow(
                ()-> new NotFoundException("해당 상담 정보가 없습니다."));

        // 올바른 상태 코드가 아니면 에러
        if(statusCode == null || !statusCode.equals("SCHEDULED") || !statusCode.equals("COMPLETED") || !statusCode.equals("CANCELLED")){
            throw new IllegalArgumentException("잘못된 상태 입니다.");
        }

        meetingMatches.setStatus(statusCode);
        meetingMatches.setUpdatedAt(LocalDateTime.now());
        MeetingMatches result = meetingMatchesRepository.save(meetingMatches);

        return result;
    }

    public MeetingMatches createMeetingMatches(MeetingCreateRequestDto meetingCreateRequestDto) {
        Users employee = usersRepository.findById(meetingCreateRequestDto.getEmployeeId()).orElseThrow(
                () -> new NotFoundException("해당 간호사가 존재하지 않습니다."));

        Users guardian = usersRepository.findById(meetingCreateRequestDto.getGuardianId()).orElseThrow(
                () -> new NotFoundException("해당 보호자가 존재하지 않습니다."));

        Seniors senior = seniorsRepository.findByIdAndIsDeletedFalse(meetingCreateRequestDto.getSeniorId()).orElseThrow(
                () -> new NotFoundException("해당 환자가 존재하지 않습니다."));

        MeetingMatches meetingMatches = new MeetingMatches();
        meetingMatches.setEmployee(employee);
        meetingMatches.setGuardian(guardian);
        meetingMatches.setSenior(senior);
        meetingMatches.setMeetingTime(meetingCreateRequestDto.getMeetingTime());
        meetingMatches.setMatchedAt(LocalDateTime.now());
        meetingMatches.setStatus("SCHEDULED");
        meetingMatches.setAlgorithmInfo(null);
        meetingMatches.setTitle(meetingCreateRequestDto.getTitle());
        meetingMatches.setMeetingType("withDoctor");
        meetingMatches.setContent(null);
        meetingMatches.setUpdatedAt(LocalDateTime.now());
        meetingMatches.setCode(null);
        meetingMatchesRepository.save(meetingMatches);

        return meetingMatches;
    }

    public void updateClassificationById(Integer id, UpdateClassificationRequestDto updateClassificationRequestDto) {
        MeetingMatches meetingMatches = meetingMatchesRepository.findById(id).orElseThrow(
                ()->new NotFoundException("해당 상담이 존재하지 않습니다."));

        meetingMatches.setClassification(updateClassificationRequestDto.getClassification());
        meetingMatches.setUpdatedAt(LocalDateTime.now());
        meetingMatchesRepository.save(meetingMatches);

    }
}
