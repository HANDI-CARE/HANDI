package com.handi.backend.service;

import com.handi.backend.dto.oauth.response.GoogleResponse;
import com.handi.backend.dto.oauth.response.KakaoResponse;
import com.handi.backend.dto.oauth.response.NaverResponse;
import com.handi.backend.dto.oauth.response.OAuth2Response;
import com.handi.backend.entity.Users;
import com.handi.backend.repository.UsersRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.core.GrantedAuthority;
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
    private final UsersRepository usersRepository;

    public OAuth2User loadUser(OAuth2UserRequest userRequest) throws OAuth2AuthenticationException {
        // 1. OAuth2 정보 가져오기
        OAuth2User oAuth2User = super.loadUser(userRequest);

        // 2. 프랫폼 구분
        String registrationId = userRequest.getClientRegistration().getRegistrationId();

        // 3. 플랫폼별 파싱
        OAuth2Response oAuth2Response = getOAuth2Response(registrationId, oAuth2User.getAttributes());

        if(oAuth2Response == null){
            log.error("지원하지 않는 OAuth2 플랫폼: {}", registrationId);
            throw new OAuth2AuthenticationException("지원하지 않는 OAuth2 플랫폼입니다.");
        }

        // 4. 필수 정보 검증
        if(oAuth2Response.getEmail() == null || oAuth2Response.getEmail().isEmpty()){
            log.error("OAuth2 응답에서 이메일을 찾을 수 없습니다: platform={}", registrationId);
            throw new OAuth2AuthenticationException("이메일 정보가 필요합니다.");
        }

        // 5. 사용자 처리 : OAuthUsers 생성 or OAuthUsers 조회  or Users 조회
        Object userOrOAuthUser = processUserLogin(oAuth2Response);

        // 6. OAuth2User 객체 생성
        if (userOrOAuthUser instanceof OauthUsers) {
            // 임시 사용자 - OAuthUsers 기반
            return createOAuth2UserFromOAuthUsers((OauthUsers) userOrOAuthUser, oAuth2User.getAttributes());
        } else {
            // 완전한 사용자 - Users 기반
            return createOAuth2UserFromUsers((Users) userOrOAuthUser, oAuth2User.getAttributes());
        }
    }

    // Provider별 응답 형식 변환
    private OAuth2Response getProviderResponse(String registrationId, Map<String, Object> attributes) {
        return switch (registrationId.toLowerCase()) {
            case "google" -> new GoogleResponse(attributes);
            case "naver" -> {
                Map<String, Object> response = (Map<String, Object>) attributes.get("response");
                yield new NaverResponse(response);
            }
            case "kakao" -> new KakaoResponse(attributes);
            default -> null;
        };
    }

    // Users 기반 로그인 처리 - email로 먼저 조회
    private Object processUserLogin(OAuth2Response oAuth2Response) {
        String email = oAuth2Response.getEmail();

        // 1. OAuthUser 테이블에서 email로 먼저 조회
        OauthUsers existingOAuthUser = oauthUsersRepository.findByEmail(email).orElse(null);

        // 2. 신규 유저 회원가입 처리
        if (existingOAuthUser == null) {
            log.info("회원가입 요청: email={}", email);
            OauthUsers oauthUser = new OauthUsers();
            oauthUser.setSocialProvider(oAuth2Response.getSocialProvider());
            oauthUser.setProviderUserId(oAuth2Response.getId());
            oauthUser.setEmail(oAuth2Response.getEmail());
            oauthUser.setName(oAuth2Response.getName());
            oauthUser.setPhoneNumber(oAuth2Response.getPhoneNumber());
            oauthUser.setProfileImageUrl(oAuth2Response.getProfileImageUrl());
            oauthUsersRepository.save(oauthUser);
            return oauthUser;
        }

        // 3. Users 테이블에서 OAuthUsers fk로 조회
        Users existingUser = usersRepository.findByOauthUser(existingOAuthUser).orElse(null);

        // 4. 로그인: 임시 사용자의 경우
        if (existingUser == null) {
            log.info("임시 사용자의 로그인 요청: email={}", email);
            return existingOAuthUser;
        }

        // 5. 완전한 사용자 - 바로 로그인
        log.info("완전한 사용자의 로그인 요청: email={}", email);
        return existingUser;
    }

    // 임시 사용자용 : OAuthUsers 기반 `OAuth2User` 객체 생성
    private OAuth2User createOAuth2UserFromOAuthUsers(OauthUsers oauthUser, Map<String, Object> originalAttributes) {
        Map<String, Object> attributes = new HashMap<>(originalAttributes);

        // request attribute로 쓸 수 있게 함
        attributes.put("userId", null);
        attributes.put("oauthUserId", oauthUser.getId());
        attributes.put("email", oauthUser.getEmail());
        attributes.put("name", oauthUser.getName());
        attributes.put("phoneNumber", oauthUser.getPhoneNumber());
        attributes.put("profileImageUrl", oauthUser.getProfileImageUrl());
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
                return oauthUser.getName();
            }
        };
    }

    // 완전한 사용자용 : Users 기반 `OAuth2User` 객체 생성
    private OAuth2User createOAuth2UserFromUsers(Users user, Map<String, Object> originalAttributes) {
        Map<String, Object> attributes = new HashMap<>(originalAttributes);

        // request attribute로 쓸 수 있게 함
        attributes.put("userId", user.getId());
        attributes.put("userEmail", user.getEmail());
        attributes.put("userName", user.getName());

        return new OAuth2User() {
            @Override
            public Map<String, Object> getAttributes() {
                return attributes;
            }

            @Override
            public Collection<? extends GrantedAuthority> getAuthorities() {
//                return Collections.singletonList(
//                        new SimpleGrantedAuthority("ROLE_" + user.getRole().name())
//                );
                return null;
            }

            @Override
            public String getName() {
                return user.getName();
            }
        };

    }

    private Users processUser(OAuth2Response oAuth2Response) {
        String email = oAuth2Response.getEmail();

        Users finduser = usersRepository.findByEmailAndSocialProvider(email, oAuth2Response.getSocialProvider());
        if(finduser == null){
            log.info("신규 사용자 : email={}", email);
            return createNewUser(oAuth2Response);
        }else {
            log.info("기존 사용자 : email={}", email);
            return finduser;
        }
    }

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


    // 새로운 사용자 생성
    private Users createNewUser(OAuth2Response oAuth2Response) {
        Users user = new Users();
        user.setEmail(oAuth2Response.getEmail());
        user.setName(oAuth2Response.getName());
        user.setSocialProvider(oAuth2Response.getSocialProvider());

        usersRepository.save(user);
        return user;
    }

}

