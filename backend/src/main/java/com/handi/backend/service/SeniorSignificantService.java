package com.handi.backend.service;

import com.handi.backend.dto.SeniorSignificant.CreateSeniorSignificantRequest;
import com.handi.backend.dto.SeniorSignificant.SeniorSignificantDto;
import com.handi.backend.dto.SeniorSignificant.SeniorSignificantRecentDto;
import com.handi.backend.entity.SeniorSignificant;
import com.handi.backend.entity.Seniors;
import com.handi.backend.exception.NotFoundException;
import com.handi.backend.repository.SeniorSignificantRepository;
import com.handi.backend.repository.SeniorUserRelationsRepository;
import com.handi.backend.repository.SeniorsRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class SeniorSignificantService {
    private final SeniorSignificantRepository seniorSignificantRepository;
    private final SeniorsRepository seniorsRepository;
    private final SeniorUserRelationsRepository seniorUserRelationsRepository;

    public SeniorSignificant createSeniorSignificant(Integer seniorId, CreateSeniorSignificantRequest createSeniorSignificantRequest) {
        // 환자 정보를 찾을 수 없는 경우
        Seniors senior = seniorsRepository.findById(seniorId).orElseThrow(() ->
                new NotFoundException("환자를 찾을 수 없습니다."));

        //환자 정보가 있는 경우 추가
        SeniorSignificant seniorSignificant = new SeniorSignificant();
        seniorSignificant.setSenior(senior);
        seniorSignificant.setContent(createSeniorSignificantRequest.getContent());
        seniorSignificant.setLevel(createSeniorSignificantRequest.getLevel());
        seniorSignificant.setIsDeleted(false);

        seniorSignificantRepository.save(seniorSignificant);

        return seniorSignificant;
    }


    public SeniorSignificant updateSeniorSignificant(Integer id, SeniorSignificantDto seniorSignificantDto) {
        SeniorSignificant seniorSignificant = seniorSignificantRepository.findById(id).orElseThrow(() ->
                new NotFoundException("해당 특이 사항을 찾을 수 없습니다."));

        // 삭제되었는지 확인
        if(seniorSignificant.getIsDeleted()) {
            throw new NotFoundException("삭제된 특이사항 입니다.");
        }

        // 바뀔 내용이 있으면 수정 ( 없다면 그대로 유지 )
        if(seniorSignificantDto.getLevel() != null) seniorSignificant.setLevel(seniorSignificantDto.getLevel());
        if(seniorSignificantDto.getContent() != null)  seniorSignificant.setContent(seniorSignificantDto.getContent());

        seniorSignificantRepository.save(seniorSignificant);

        return seniorSignificant;

    }

    public void deleteSeniorSignificant(Integer id) {
        SeniorSignificant seniorSignificant = seniorSignificantRepository.findById(id).orElseThrow(() ->
                new NotFoundException("해당 특이 사항을 찾을 수 없습니다."));

        seniorSignificant.setIsDeleted(true);
        seniorSignificantRepository.save(seniorSignificant);
    }


    public Page<SeniorSignificant> getList(Integer seniorId, Pageable pageable) {
        return seniorSignificantRepository.findBySeniorIdAndIsDeletedFalse(seniorId, pageable);
    }

    public List<SeniorSignificantRecentDto> getRecentSignificant(Integer userId) {
        List<Integer> seniorIds = seniorUserRelationsRepository.findSeniorIdsByUserId(userId);

        if(seniorIds.isEmpty()){
            log.info("사용자와 연결된 환자가 없습니다. : userId={}", userId);
            return new ArrayList<>();
        }

        log.info("연결된 환자 수 : {}", seniorIds.size());

        // 7일전 ~ 현재
        LocalDateTime endDate = LocalDateTime.now();
        LocalDateTime startDate = endDate.minusDays(7);

        log.info("조회 기간 : {} ~ {}", startDate, endDate);

        List<SeniorSignificant> recentSignificants = seniorSignificantRepository.findBySeniorIdInAndCreatedAtBetweenAndIsDeletedFalseOrderByLevelAscCreatedAtDesc(seniorIds, startDate, endDate);

        log.info("조회된 특이사항 수 : {}", recentSignificants.size());


        // 환자 이름까지 넣기 위해서 새로운 List 생성
        List<SeniorSignificantRecentDto> result = new ArrayList<>();

        for (SeniorSignificant seniorSignificant : recentSignificants) {
            SeniorSignificantRecentDto now = new SeniorSignificantRecentDto();
            now.setSeniorId(seniorSignificant.getSenior().getId());
            now.setSeniorName(seniorSignificant.getSenior().getName());
            now.setLevel(seniorSignificant.getLevel());
            now.setCreatedAt(seniorSignificant.getCreatedAt());
            now.setContent(seniorSignificant.getContent());
            now.setSignificantId(seniorSignificant.getId());

            result.add(now);
        }

        return result;
    }
}
