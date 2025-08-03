package com.handi.backend.util;

import com.handi.backend.entity.Users;
import com.handi.backend.repository.UsersRepository;
import com.handi.backend.service.AuthService;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.authentication.SimpleUrlAuthenticationSuccessHandler;
import org.springframework.stereotype.Component;
import org.springframework.web.util.UriComponentsBuilder;

import java.io.IOException;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;


// 인증 성공 후 사용자를 Redirect 하도록
@Component
@Slf4j
@RequiredArgsConstructor
public class CustomSuccessHandler extends SimpleUrlAuthenticationSuccessHandler {

    private final AuthService authservice;
    private final UsersRepository usersRepository;


    public void onAuthenticationSuccess(HttpServletRequest request,
                                        HttpServletResponse response,
                                        Authentication authentication) throws ServletException, IOException {
        String targetUrl = determineTargetUrl(request, response, authentication);

        // 응답 이미 커밋 = 리다이렉트 불가
        if (response.isCommitted()) {
            return;
        }

        clearAuthenticationAttributes(request);
        getRedirectStrategy().sendRedirect(request, response, targetUrl);

    }


    protected String determineTargetUrl(HttpServletRequest request,
                                        HttpServletResponse response,
                                        Authentication authentication) {

        // redirect_uri 파라미터로 동적 리다이렉트 URL 처리
        String redirectUri = request.getParameter("redirect_uri");
        log.info("redirec_uri={}", redirectUri);
        if (redirectUri == null || redirectUri.trim().isEmpty()) {
            // 기본값: 개발용 Swagger UI
            redirectUri = "http://localhost:8080/api-doc";
        }
        
        log.info("OAuth2 리다이렉트 대상 URL: {}", redirectUri);

        try {
            OAuth2User oAuth2User = (OAuth2User) authentication.getPrincipal();

            Integer userId = (Integer) oAuth2User.getAttributes().get("userId");
            String userEmail = (String) oAuth2User.getAttributes().get("userEmail");
            String userName = (String) oAuth2User.getAttributes().get("userName");

            Users user = null;
            
            // userId가 있는 경우에만 Users 테이블에서 조회
            if (userId != null) {
                user = usersRepository.findById(userId).orElse(null);
            }

            // 완전한 사용자가 아닌 경우 (신규 사용자 또는 OAuthUsers만 있는 경우)
            if (user == null) {
                log.info("OAuth2 로그인 성공 - 신규 사용자 또는 미완성 계정: {}", userEmail);
                // 동적 리다이렉트: 신규 사용자는 회원가입 완료 페이지로
                return UriComponentsBuilder.fromUriString(redirectUri)
                        .queryParam("incomplete_registration", "true")
                        .queryParam("email", URLEncoder.encode(userEmail != null ? userEmail : "", StandardCharsets.UTF_8))
                        .queryParam("name", URLEncoder.encode(userName != null ? userName : "", StandardCharsets.UTF_8))
                        .build().toUriString();
            }

            // JWT 토큰 생성 및 쿠키에 저장 ( 로그인 )
            authservice.createTokensForUser(user, response);

            // 동적 리다이렉트: 로그인 성공 시 지정된 URL로
            String targetUrl = UriComponentsBuilder.fromUriString(redirectUri)
                    .queryParam("success", "true")
                    .queryParam("userId", userId)
                    .queryParam("name", URLEncoder.encode(userName != null ? userName : "", StandardCharsets.UTF_8))
                    .build().toUriString();

            log.info("OAuth2 로그인 성공 - userId: {}, email: {}, 리다이렉트: {}", userId, userEmail, redirectUri);
            return targetUrl;

        } catch (Exception e) {
            log.error("OAuth2 로그인 성공 처리 중 오류 발생: {}", e.getMessage());
            // 동적 리다이렉트: 에러 시에도 지정된 URL로
            return UriComponentsBuilder.fromUriString(redirectUri)
                    .queryParam("error", "authentication_processing_failed")
                    .queryParam("message", URLEncoder.encode(e.getMessage(), StandardCharsets.UTF_8))
                    .build().toUriString();
        }
    }
}