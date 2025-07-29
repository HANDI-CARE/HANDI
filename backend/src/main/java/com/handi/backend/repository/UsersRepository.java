package com.handi.backend.repository;

import com.handi.backend.entity.Users;
import com.handi.backend.enums.Role;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface UsersRepository extends JpaRepository<Users, Integer> {
    Users findByEmail(String email);

    Users findByEmailAndSocialProvider(String email, String socialProvider);

    /**
     * 특정 역할의 사용자 목록 조회
     */
    List<Users> findByRole(Role role);

    /**
     * 특정 기관의 사용자 목록 조회
     *
     * @param organizationId 소속 기관 ID
     * @param pageable       page 정보
     * @return 사용자 목록
     */
    Page<Users> findByOrganizationId(Integer organizationId, Pageable pageable);

    /**
     * 특정 기관의 키워드를 포함하는 사용자 목록 조회
     *
     * @param organizationId 소속 기관 ID
     * @param keyword        키워드 문자열
     * @param pageable       page 정보
     * @return 사용자 목록
     */
    Page<Users> findByOrganizationIdAndNameContaining(Integer organizationId, String keyword, Pageable pageable);

    /**
     * 특정 조직의 특정 역할 사용자 목록 조회
     */
    List<Users> findByOrganizationIdAndRole(Integer organizationId, Role role);
}
