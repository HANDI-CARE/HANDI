package com.handi.backend.service;

import com.handi.backend.dto.organization.OrganizationRequestDto;
import com.handi.backend.entity.Organizations;
import com.handi.backend.entity.Seniors;
import com.handi.backend.entity.Users;
import com.handi.backend.exception.NotFoundException;
import com.handi.backend.repository.OrganizationsRepository;
import com.handi.backend.repository.SeniorsRepository;
import com.handi.backend.repository.UsersRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalTime;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class OrganizationService {

    private final OrganizationsRepository organizationsRepository;
    private final UsersRepository usersRepository;
    private final SeniorsRepository seniorsRepository;

    /**
     * 기관 생성
     *
     * @param requestDto 기관 생성 요청 DTO
     * @return 생성된 기관
     */
    public Organizations createOne(OrganizationRequestDto requestDto) {
        log.info("기관 생성 서비스 시작: 기관명={}", requestDto.getName());

        // 중복 기관명 검증
        validateUniqueName(requestDto.getName());

        // DTO → Entity 변환
        Organizations org = new Organizations();
        org.setName(requestDto.getName());
        if (requestDto.getBreakfastTime() != null) {
            validateMealTimeRange(requestDto.getBreakfastTime());
            org.setBreakfastTime(requestDto.getBreakfastTime());
        }
        if (requestDto.getLunchTime() != null) {
            validateMealTimeRange(requestDto.getLunchTime());
            org.setLunchTime(requestDto.getLunchTime());
        }
        if (requestDto.getDinnerTime() != null) {
            validateMealTimeRange(requestDto.getDinnerTime());
            org.setDinnerTime(requestDto.getDinnerTime());
        }
        if (requestDto.getSleepTime() != null) {
            org.setSleepTime(requestDto.getSleepTime());
        }

        // 데이터베이스에 저장
        Organizations savedOrganization = organizationsRepository.save(org);

        log.info("기관 생성 완료: ID={}, 기관명={}", savedOrganization.getId(), savedOrganization.getName());

        return savedOrganization;
    }

    /**
     * 기관 조회
     *
     * @param id 기관 ID
     * @return 조회된 기관
     */
    public Organizations getOne(Integer id) {
        log.info("기관 조회 서비스 시작: ID={}", id);
        return organizationsRepository.findById(id)
                                      .orElseThrow(() -> new NotFoundException("기관을 찾을 수 없습니다: " + id));
    }

    /**
     * 기관 수정
     *
     * @param id         기관 ID
     * @param requestDto 기관 수정 요청 DTO
     * @return 생성된 기관
     */
    public Organizations updateOne(Integer id, OrganizationRequestDto requestDto) {
        log.info("기관 수정 서비스 시작: ID={}, 기관명={}", id, requestDto.getName());

        // 1. 기관 조회
        Organizations org = getOne(id);

        // 2. 중복 기관명 검증 + 기관명 업데이트
        if (!org.getName().equals(requestDto.getName())) {
            validateUniqueName(requestDto.getName());
            org.setName(requestDto.getName());
        }

        // 3. 필드 업데이트

        // 아래 시간은 null값이 가능하므로 update 시 체크가 필요함
        if (requestDto.getBreakfastTime() != null) {
            validateMealTimeRange(requestDto.getBreakfastTime());
            org.setBreakfastTime(requestDto.getBreakfastTime());
        }
        if (requestDto.getLunchTime() != null) {
            validateMealTimeRange(requestDto.getLunchTime());
            org.setLunchTime(requestDto.getLunchTime());
        }
        if (requestDto.getDinnerTime() != null) {
            validateMealTimeRange(requestDto.getDinnerTime());
            org.setDinnerTime(requestDto.getDinnerTime());
        }
        if (requestDto.getSleepTime() != null) {
            org.setSleepTime(requestDto.getSleepTime());
        }

        // 4. 데이터베이스에 수정
        Organizations savedOrganization = organizationsRepository.save(org);

        log.info("기관 수정 완료: ID={}, 기관명={}", savedOrganization.getId(), savedOrganization.getName());

        return savedOrganization;
    }

    /**
     * 기관 삭제
     *
     * @param id 기관 ID
     */
    public void deleteOne(Integer id) {
        log.info("기관 삭제 서비스 시작: id={}", id);

        // 삭제 전 존재 여부 확인
        Organizations org = getOne(id);

        organizationsRepository.deleteById(id);
        log.info("기관 삭제 완료: ID={}, 기관명={}", org.getId(), org.getName());
    }


    /**
     * 키워드를 포함하는 기관 목록 조회
     *
     * @param keyword  문자열
     * @param pageable page 정보
     * @return 기관 목록
     */
    public Page<Organizations> getList(String keyword, Pageable pageable) {
        log.info("기관 목록 조회 서비스 시작");
        if (keyword == null || keyword.trim().isEmpty()) {
            return organizationsRepository.findAll(pageable);
        }
        return organizationsRepository.findByNameContaining(keyword, pageable);
    }

    /**
     * 기관 사용자 목록 조회
     *
     * @param id       기관 ID
     * @param keyword  문자열
     * @param pageable page 정보
     * @return 사용자 목록
     */
    public Page<Users> getUserList(Integer id, String keyword, Pageable pageable) {
        log.info("기관 사용자 목록 조회 서비스 시작");
        if (keyword == null || keyword.trim().isEmpty()) {
            return usersRepository.findByOrganizationId(id, pageable);
        }
        return usersRepository.findByOrganizationIdAndNameContaining(id, keyword, pageable);
    }

    /**
     * 기관 환자 목록 조회
     *
     * @param id       기관 ID
     * @param keyword  문자열
     * @param pageable page 정보
     * @return Page<Seniors>
     */
    public Page<Seniors> getSeniorList(Integer id, String keyword, Pageable pageable) {
        log.info("기관 환자 목록 조회 서비스 시작");
        if (keyword == null || keyword.trim().isEmpty()) {
            return seniorsRepository.findByOrganizationId(id, pageable);
        }
        return seniorsRepository.findByOrganizationIdAndNameContaining(id, keyword, pageable);
    }

    /**
     * 기관명 중복 검증
     *
     * @param name 기관명
     * @return 중복 여부
     */
    private void validateUniqueName(String name) {
        Organizations existing = organizationsRepository.findByName(name);
        if (existing != null) {
            throw new IllegalArgumentException("이미 존재하는 기관명입니다: " + name);
        }
    }

    /**
     * 식사시간 유효성 체크
     *
     * @param mealTime 식사시간
     */
    private void validateMealTimeRange(LocalTime mealTime) {
        // 식사시간 범위 체크 (예: 06:00 ~ 22:00)
        if (mealTime.isBefore(LocalTime.of(5, 0)) || mealTime.isAfter(LocalTime.of(22, 0))) {
            throw new IllegalArgumentException("식사시간은 05:00~22:00 사이여야 합니다: " + mealTime);
        }
    }
}
