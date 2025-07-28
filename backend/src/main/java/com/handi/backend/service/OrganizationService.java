package com.handi.backend.service;

import com.handi.backend.dto.organization.OrganizationRequestDto;
import com.handi.backend.entity.Organizations;
import com.handi.backend.repository.OrganizationsRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class OrganizationService {
    
    private final OrganizationsRepository organizationsRepository;
    
    /**
     * 기관 생성
     * @param requestDto 기관 생성 요청 DTO
     * @return 생성된 기관 Entity
     */
    public Organizations createOrganization(OrganizationRequestDto requestDto) {
        log.info("기관 생성 서비스 시작: 기관명={}", requestDto.getName());
        
        // 중복 기관명 검증
        if (isOrganizationNameExists(requestDto.getName())) {
            throw new IllegalArgumentException("이미 존재하는 기관명입니다: " + requestDto.getName());
        }
        
        // DTO → Entity 변환
        Organizations organization = new Organizations();
        organization.setName(requestDto.getName());
        organization.setBreakfastTime(requestDto.getBreakfastTime());
        organization.setLunchTime(requestDto.getLunchTime());
        organization.setDinnerTime(requestDto.getDinnerTime());
        organization.setSleepTime(requestDto.getSleepTime());
        
        // 데이터베이스에 저장
        Organizations savedOrganization = organizationsRepository.save(organization);
        
        log.info("기관 생성 완료: ID={}, 기관명={}", savedOrganization.getId(), savedOrganization.getName());
        
        return savedOrganization;
    }
    
    /**
     * 기관명 중복 검증
     * @param name 기관명
     * @return 중복 여부
     */
    private boolean isOrganizationNameExists(String name) {
        Organizations existing = organizationsRepository.findByNameContaining(name);
        return existing != null;
    }
}
