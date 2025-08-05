package com.handi.backend.controller;

import com.handi.backend.entity.OauthUsers;
import com.handi.backend.entity.Users;
import com.handi.backend.enums.SocialProvider;
import com.handi.backend.repository.OauthUsersRepository;
import com.handi.backend.repository.UsersRepository;
import com.handi.backend.service.AuthService;
import com.handi.backend.util.CookieUtil;
import com.handi.backend.util.JwtTokenProvider;
import io.jsonwebtoken.Jwts;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.util.UriComponentsBuilder;

import java.util.Date;

@RestController
@RequestMapping("/mock-oauth")
@RequiredArgsConstructor
@Slf4j
public class MockAuthController {

    private final OauthUsersRepository oauthUsersRepository;
    private final UsersRepository usersRepository;
    private final AuthService authService;
    private final JwtTokenProvider jwtTokenProvider;
    private final CookieUtil cookieUtil;

    /**
     * Mock OAuth 로그인 - 이메일만으로 간단 인증
     * /mock-oauth?email=test@example.com&redirect_uri=http://localhost:3000
     */
    @GetMapping
    public void mockOAuthLogin(
            @RequestParam String email,
            @RequestParam(defaultValue = "http://localhost:8080/swagger-ui/index.html") String redirect_uri,
            HttpServletResponse response) {
        
        try {
            // 1. 기존 사용자 조회 또는 생성
            Object userOrOAuthUser = findOrCreateMockUser(email);

            log.info("email={}", email);
            
            // 2. 토큰 생성 및 쿠키 설정
            setMockAuthCookies(response, userOrOAuthUser);
            
            // 3. 프론트엔드로 리다이렉트
            String targetUrl = UriComponentsBuilder
                    .fromUriString(redirect_uri)
                    .build().toUriString();
                    
            response.sendRedirect(targetUrl);
            
            log.info("Mock OAuth 로그인 성공: email={}", email);
            
        } catch (Exception e) {
            log.error("Mock OAuth 로그인 실패: email={}, error={}", email, e.getMessage());
            try {
                response.sendError(HttpServletResponse.SC_INTERNAL_SERVER_ERROR, "로그인 실패");
            } catch (Exception ex) {
                log.error("에러 응답 전송 실패", ex);
            }
        }
    }
    
    /**
     * 기존 사용자 조회 또는 Mock 사용자 생성
     */
    private Object findOrCreateMockUser(String email) {
        // 1. OAuthUser 테이블에서 이메일로 조회
        OauthUsers existingOAuthUser = oauthUsersRepository.findByEmail(email).orElse(null);
        
        // 2. 신규 사용자 생성
        if (existingOAuthUser == null) {
            log.info("Mock 사용자 생성: email={}", email);
            OauthUsers oauthUser = new OauthUsers();
            oauthUser.setSocialProvider(SocialProvider.MOCK);
            oauthUser.setProviderUserId("mock_" + email.hashCode());
            oauthUser.setEmail(email);
            oauthUser.setName("Mock User " + email.split("@")[0]);
            oauthUser.setPhoneNumber("01012341234");
            oauthUser.setProfileImageUrl("https://plus.unsplash.com/premium_photo-1671656349322-41de944d259b?q=80&w=687&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D");
            oauthUsersRepository.save(oauthUser);
            return oauthUser;
        }
        
        // 3. Users 테이블에서 완전한 사용자 조회
        Users existingUser = usersRepository.findByOauthUser(existingOAuthUser).orElse(null);
        
        if (existingUser == null) {
            log.info("임시 사용자 로그인: email={}", email);
            return existingOAuthUser;
        }
        
        log.info("완전한 사용자 로그인: email={}", email);
        return existingUser;
    }
    
    /**
     * Mock 인증 쿠키 설정 (기존 CustomSuccessHandler 로직 재사용)
     */
    private void setMockAuthCookies(HttpServletResponse response, Object userOrOAuthUser) {
        try {
            Integer oauthUserId;
            Integer userId;
            String email;
            String name;
            String phoneNumber;
            String profileImageUrl;
            Boolean needsAdditionalInfo;
            
            if (userOrOAuthUser instanceof OauthUsers) {
                // 임시 사용자
                OauthUsers oauthUser = (OauthUsers) userOrOAuthUser;
                oauthUserId = oauthUser.getId();
                userId = null;
                email = oauthUser.getEmail();
                name = oauthUser.getName();
                phoneNumber = oauthUser.getPhoneNumber();
                profileImageUrl = oauthUser.getProfileImageUrl();
                needsAdditionalInfo = true;
            } else {
                // 완전한 사용자
                Users user = (Users) userOrOAuthUser;
                oauthUserId = user.getOauthUser().getId();
                userId = user.getId();
                email = user.getEmail();
                name = user.getName();
                phoneNumber = user.getPhoneNumber();
                profileImageUrl = user.getProfileImageUrl();
                needsAdditionalInfo = user.getRole() == null;
            }
            
            // 토큰 생성 (CustomSuccessHandler와 동일한 로직)
            Date now = new Date();
            Date expiration = new Date(now.getTime() + jwtTokenProvider.getAccessTokenExpiration());
            
            String accessToken = Jwts.builder()
                    .subject(email)
                    .claim("type", "access")
                    .claim("oauthUserId", oauthUserId)
                    .claim("userId", userId)
                    .claim("name", name)
                    .claim("phoneNumber", phoneNumber)
                    .claim("profileImageUrl", profileImageUrl)
                    .claim("needsAdditionalInfo", needsAdditionalInfo)
                    .issuedAt(now)
                    .expiration(expiration)
                    .signWith(jwtTokenProvider.getSecretKey())
                    .compact();
                    
            String refreshToken = jwtTokenProvider.generateRefreshToken(oauthUserId);
            
            // Redis에 저장
            authService.storeRefreshToken(refreshToken, oauthUserId);
            
            // 쿠키 설정
            cookieUtil.createAccessTokenCookie(response, accessToken);
            cookieUtil.createRefreshTokenCookie(response, refreshToken);
            
            log.info("Mock 토큰 생성 및 쿠키 설정 완료: oauthUserId={}", oauthUserId);
            
        } catch (Exception e) {
            log.error("Mock 쿠키 설정 중 오류: {}", e.getMessage());
            throw new RuntimeException("토큰 생성 실패: " + e.getMessage());
        }
    }
    
    /**
     * Mock 사용자 목록 조회 (테스트용)
     */
    @GetMapping("/users")
    public String getMockUsers() {
        return """  
                <h2>Mock OAuth 테스트</h2>
                <p>아래 링크를 클릭하여 테스트하세요:</p>
                <ul>
                    <li><a href="/mock-oauth?email=test1@example.com">test1@example.com 로그인</a></li>
                    <li><a href="/mock-oauth?email=test2@example.com">test2@example.com 로그인</a></li>
                    <li><a href="/mock-oauth?email=admin@example.com">admin@example.com 로그인</a></li>
                </ul>
                <p>커스텀 이메일: <code>/mock-oauth?email=your@email.com</code></p>
                """;
    }
}