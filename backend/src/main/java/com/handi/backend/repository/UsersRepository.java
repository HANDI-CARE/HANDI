package com.handi.backend.repository;

import com.handi.backend.entity.Users;
import com.handi.backend.enums.Role;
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
     * 특정 조직의 사용자 목록 조회
     */
    List<Users> findByOrganizationId(String organizationId);

    /**
     * 특정 조직의 특정 역할 사용자 목록 조회
     */
    List<Users> findByOrganizationIdAndRole(String organizationId, Role role);
}
