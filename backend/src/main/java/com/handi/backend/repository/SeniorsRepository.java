package com.handi.backend.repository;

import com.handi.backend.entity.Seniors;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SeniorsRepository extends JpaRepository<Seniors, Integer> {

    /**
     * 특정 기관의 환자 목록 조회
     *
     * @param organizationId 소속 기관 ID
     * @param pageable       page 정보
     * @return 환자 목록
     */
    Page<Seniors> findByOrganizationId(Integer organizationId, Pageable pageable);

    /**
     * 특정 기관의 키워드를 포함하는 환자 목록 조회
     *
     * @param organizationId 소속 기관 ID
     * @param keyword        키워드 문자열
     * @param pageable       page 정보
     * @return 환자 목록
     */
    Page<Seniors> findByOrganizationIdAndNameContaining(Integer organizationId, String keyword, Pageable pageable);

}
