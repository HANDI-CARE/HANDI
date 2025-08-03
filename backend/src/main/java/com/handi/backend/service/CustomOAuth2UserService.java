package com.handi.backend.service;

import com.handi.backend.dto.oauth.response.GoogleResponse;
import com.handi.backend.dto.oauth.response.KakaoResponse;
import com.handi.backend.dto.oauth.response.NaverResponse;
import com.handi.backend.dto.oauth.response.OAuth2Response;
import com.handi.backend.entity.OAuthUsers;
import com.handi.backend.entity.Users;

import java.util.Optional;

import com.handi.backend.exception.NotFoundException;
import com.handi.backend.repository.OAuthUsersRepository;
import com.handi.backend.repository.UsersRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.oauth2.client.userinfo.DefaultOAuth2UserService;
import org.springframework.security.oauth2.client.userinfo.OAuth2UserRequest;
import org.springframework.security.oauth2.core.OAuth2AuthenticationException;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
@Slf4j
@RequiredArgsConstructor
public class CustomOAuth2UserService extends DefaultOAuth2UserService {
    private final OAuthUsersRepository oAuthUsersRepository;
    private final UsersRepository usersRepository;

    public OAuth2User loadUser(OAuth2UserRequest userRequest) throws OAuth2AuthenticationException {
        // 1. OAuth2 정보 가져오기
        OAuth2User oAuth2User = super.loadUser(userRequest);

        // 2. 플랫폼 구분
        String registrationId = userRequest.getClientRegistration().getRegistrationId();

        // 3. 플랫폼별 파싱
        OAuth2Response oAuth2Response = getOAuth2Response(registrationId, oAuth2User.getAttributes());

        if (oAuth2Response == null) {
            log.error("지원하지 않는 OAuth2 플랫폼: {}", registrationId);
            throw new OAuth2AuthenticationException("지원하지 않는 OAuth2 플랫폼입니다.");
        }

        // 4. 필수 정보 검증
        if (oAuth2Response.getEmail() == null || oAuth2Response.getEmail().isEmpty()) {
            log.error("OAuth2 응답에서 이메일을 찾을 수 없습니다: platform={}", registrationId);
            throw new OAuth2AuthenticationException("이메일 정보가 필요합니다.");
        }

        // 5. 사용자 처리 (Users 또는 OAuthUsers)
        Object userOrOAuthUser = processUserLogin(oAuth2Response);

        // 6. OAuth2User 객체 생성
        if (userOrOAuthUser instanceof Users) {
            // 완전한 사용자 - Users 기반
            return createOAuth2UserFromUsers((Users) userOrOAuthUser, oAuth2User.getAttributes());
        } else {
            // 임시 사용자 - OAuthUsers 기반  
            return createOAuth2UserFromOAuthUsers((OAuthUsers) userOrOAuthUser, oAuth2User.getAttributes());
        }
    }

    // Users 기반 OAuth2User 객체 생성 (Spring Security에서 사용)
    private OAuth2User createOAuth2UserFromUsers(Users user, Map<String, Object> originalAttributes) {
        Map<String, Object> attributes = new HashMap<>(originalAttributes);

        // request attribute로 쓸 수 있게 함
        attributes.put("userId", user.getId());
        attributes.put("userEmail", user.getEmail());
        attributes.put("userName", user.getName());
        attributes.put("needsAdditionalInfo", user.getRole() == null); // 추가 정보 입력 필요 여부

        return new OAuth2User() {
            @Override
            public Map<String, Object> getAttributes() {
                return attributes;
            }

            @Override
            public Collection<? extends GrantedAuthority> getAuthorities() {
                // role이 있으면 실제 권한, 없으면 추가 정보 입력 대기 상태
                if (user.getRole() != null) {
                    return user.getAuthorities(); // Users의 실제 권한 사용
                } else {
                    return List.of(new SimpleGrantedAuthority("ROLE_PENDING_USER")); // 추가 정보 입력 대기
                }
            }

            @Override
            public String getName() {
                return user.getName();
            }
        };
    }

    // OAuthUsers 기반 OAuth2User 객체 생성 (임시 사용자용)
    private OAuth2User createOAuth2UserFromOAuthUsers(OAuthUsers oAuthUser, Map<String, Object> originalAttributes) {
        Map<String, Object> attributes = new HashMap<>(originalAttributes);

        // request attribute로 쓸 수 있게 함
        attributes.put("oauthUserId", oAuthUser.getId());
        attributes.put("userEmail", oAuthUser.getEmail());
        attributes.put("userName", oAuthUser.getName());
        attributes.put("needsAdditionalInfo", true); // 항상 추가 정보 필요

        return new OAuth2User() {
            @Override
            public Map<String, Object> getAttributes() {
                return attributes;
            }

            @Override
            public Collection<? extends GrantedAuthority> getAuthorities() {
                return List.of(new SimpleGrantedAuthority("ROLE_PENDING_USER")); // 추가 정보 입력 대기
            }

            @Override
            public String getName() {
                return oAuthUser.getName();
            }
        };
    }

    // Users 기반 로그인 처리 - email로 먼저 조회
    private Object processUserLogin(OAuth2Response oAuth2Response) {
        String email = oAuth2Response.getEmail();

        // 1. Users 테이블에서 email로 먼저 조회
        Users existingUser = usersRepository.findByEmail(email).orElse(null);

        if (existingUser != null) {
            log.info("기존 Users 로그인: email={}", email);
            return existingUser; // 완전한 사용자 - 바로 로그인
        }

        // 2. 신규 유저 - OAuthUsers만 생성 (임시 사용자)
        log.info("신규 사용자 - OAuthUsers 생성: email={}", email);
        return createNewOAuthUser(oAuth2Response); // 임시 사용자
    }

    // Provider별 응답 형식 변환
    private OAuth2Response getOAuth2Response(String registrationId, Map<String, Object> attributes) {
        switch (registrationId.toLowerCase()) {
            case "google":
                return new GoogleResponse(attributes);

            case "naver":
                Map<String, Object> response = (Map<String, Object>) attributes.get("response");
                return new NaverResponse(response);

            case "kakao":
                return new KakaoResponse(attributes);

            default:
                return null;
        }
    }


    // 새로운 OAuth 계정 생성
    private OAuthUsers createNewOAuthUser(OAuth2Response oAuth2Response) {
        OAuthUsers oAuthUser = new OAuthUsers();
        oAuthUser.setSocialProvider(oAuth2Response.getSocialProvider());
        oAuthUser.setProviderUserId(oAuth2Response.getId());
        oAuthUser.setEmail(oAuth2Response.getEmail());
        oAuthUser.setName(oAuth2Response.getName());
        oAuthUser.setPhoneNumber(oAuth2Response.getPhoneNumber());
        oAuthUser.setProfileImageUrl(oAuth2Response.getProfileImageUrl());
        oAuthUsersRepository.save(oAuthUser);
        return oAuthUser;
    }

}

