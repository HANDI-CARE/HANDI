package com.handi.backend.repository;

import com.handi.backend.entity.Organizations;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface OrganizationsRepository extends JpaRepository<Organizations, Integer> {
    // save(생성, 갱신), findById, deleteById

    /**
     * 특정 문자열을 가진 기관을 조회
     * @param text 문자열
     * @return Organizations
     */
    Organizations findByNameContaining(String text);
}
