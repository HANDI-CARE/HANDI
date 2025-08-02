package com.handi.backend.service;

import com.handi.backend.dto.meeting.MeetingUpdateRequestDto;
import com.handi.backend.entity.MeetingMatches;
import com.handi.backend.exception.NotFoundException;
import com.handi.backend.repository.MeetingMatchesRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
@Slf4j
public class MeetingMatchesService {

    private final MeetingMatchesRepository meetingMatchesRepository;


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
}
