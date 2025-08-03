package com.handi.backend.repository;

import com.handi.backend.entity.OAuthUsers;
import org.springframework.data.jpa.repository.JpaRepository;

public interface OAuthUsersRepository extends JpaRepository<OAuthUsers, Integer> {
    public OAuthUsers findByEmail(String email);
}
