package com.handi.backend.repository;

import com.handi.backend.entity.OAuthUsers;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface OAuthUsersRepository extends JpaRepository<OAuthUsers, Integer> {
    /**
     * 이메일로 OAuth 계정 조회
     *
     * @param email unique 이메일
     * @return Optional<OAuthUsers>
     */
    Optional<OAuthUsers> findByEmail(String email);
}
