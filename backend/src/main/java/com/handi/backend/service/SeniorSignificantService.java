package com.handi.backend.service;

import com.handi.backend.dto.SeniorSignificant.SeniorSignificantDto;
import com.handi.backend.entity.SeniorSignificant;
import com.handi.backend.exception.NotFoundException;
import com.handi.backend.repository.SeniorSignificantRepository;
import com.handi.backend.repository.SeniorsRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
@Service
@RequiredArgsConstructor
@Slf4j
public class SeniorSignificantService {
    private final SeniorSignificantRepository significantRepository;
    private final SeniorsRepository seniorsRepository;
    private final SeniorSignificantRepository seniorSignificantRepository;


    public SeniorSignificant createSeniorSignificant(SeniorSignificantDto seniorSignificantdto) {
        // 환자 정보를 찾을 수 없는 경우
        seniorsRepository.findById(seniorSignificantdto.getSeniorId()).orElseThrow(() ->
                new NotFoundException("환자를 찾을 수 없습니다."));

        //환자 정보가 있는 경우 추가
        SeniorSignificant seniorSignificant = new SeniorSignificant();
        seniorSignificant.setId(seniorSignificantdto.getSeniorId());
        seniorSignificant.setContent(seniorSignificantdto.getContent());
        seniorSignificant.setLevel(seniorSignificantdto.getLevel());
        seniorSignificant.setIsDeleted(false);
        seniorSignificant.setCreatedAt(LocalDateTime.now());

        significantRepository.save(seniorSignificant);

        return seniorSignificant;
    }


    public SeniorSignificant updateSeniorSignificant(Integer id, SeniorSignificantDto seniorSignificantDto) {
        SeniorSignificant seniorSignificant = significantRepository.findById(id).orElseThrow(() ->
                new NotFoundException("해당 특이 사항을 찾을 수 없습니다."));

        // 삭제되었는지 확인
        if(!seniorSignificant.getIsDeleted()) {
            throw new NotFoundException("삭제된 특이사항 입니다.");
        }

        // 바뀔 내용이 있으면 수정 ( 없다면 그대로 유지 )
        if(seniorSignificantDto.getLevel() != null) seniorSignificant.setLevel(seniorSignificantDto.getLevel());
        if(seniorSignificantDto.getContent() != null)  seniorSignificant.setContent(seniorSignificantDto.getContent());

        significantRepository.save(seniorSignificant);

        return seniorSignificant;

    }

    public void deleteSeniorSignificant(Integer id) {
        SeniorSignificant seniorSignificant = significantRepository.findById(id).orElseThrow(() ->
                new NotFoundException("해당 특이 사항을 찾을 수 없습니다."));

        seniorSignificant.setIsDeleted(true);
        significantRepository.save(seniorSignificant);
    }


    public Page<SeniorSignificant> getList(Integer seniorId, Pageable pageable) {
        return seniorSignificantRepository.findBySeniorId(seniorId, pageable);
    }
}
