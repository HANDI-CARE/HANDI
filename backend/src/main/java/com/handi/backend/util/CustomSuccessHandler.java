package com.handi.backend.util;

import com.handi.backend.entity.Users;
import com.handi.backend.repository.UsersRepository;
import com.handi.backend.service.AuthService;
import io.jsonwebtoken.Jwts;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.Cookie;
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
import java.util.Date;
import java.util.concurrent.TimeUnit;


// 인증 성공 후 프론트엔드로 리다이렉트
@Component
@Slf4j
@RequiredArgsConstructor
public class CustomSuccessHandler extends SimpleUrlAuthenticationSuccessHandler {

    private final AuthService authService;
    private final JwtTokenProvider jwtTokenProvider;
    private final CookieUtil cookieUtil;

    public void onAuthenticationSuccess(HttpServletRequest request,
                                        HttpServletResponse response,
                                        Authentication authentication) throws ServletException, IOException {
        // 프론트엔드 URL
        String frontendUrl = "http://localhost:3000";
        frontendUrl = "http://localhost:8080/swagger-ui/indext.html";
        String targetUrl = UriComponentsBuilder
                .fromUriString(frontendUrl)
                .build().toUriString();

        // 응답 이미 커밋 = 리다이렉트 불가
        if (response.isCommitted()) {
            return;
        }

        clearAuthenticationAttributes(request);

        // 쿠키 설정 (리다이렉트 전에)
        setCookies(response, authentication);

        getRedirectStrategy().sendRedirect(request, response, targetUrl);
    }

    /**
     * 쿠키 설정하기
     */
    private void setCookies(HttpServletResponse response, Authentication authentication) {
        try {
            OAuth2User oAuth2User = (OAuth2User) authentication.getPrincipal();

            Integer oAuthUserId = (Integer) oAuth2User.getAttributes().get("oAuthUserId");
            Integer userId = (Integer) oAuth2User.getAttributes().get("userId");
            String email = (String) oAuth2User.getAttributes().get("email");
            String name = (String) oAuth2User.getAttributes().get("name");
            String phoneNumber = (String) oAuth2User.getAttributes().get("phoneNumber");
            String profileImageUrl = (String) oAuth2User.getAttributes().get("profileImageUrl");
            Boolean needsAdditionalInfo = (Boolean) oAuth2User.getAttributes().get("needsAdditionalInfo");

            // 만료기한
            Date now = new Date();
            Date expiration = new Date(now.getTime() + jwtTokenProvider.getAccessTokenExpiration());

            // accessToken
            String accessToken = Jwts.builder()
                                     .subject(email)                   // subject : JWT 토큰이 누구것인지 확인
                                     .claim("type", "access")
                                     .claim("oAuthUserId", oAuthUserId)
                                     .claim("userId", userId)
                                     .claim("name", name)
                                     .claim("phoneNumber", phoneNumber)
                                     .claim("profileImageUrl", profileImageUrl)
                                     .claim("needsAdditionalInfo", needsAdditionalInfo)
                                     .issuedAt(now)
                                     .expiration(expiration)
                                     .signWith(jwtTokenProvider.getSecretKey())
                                     .compact();
            String refreshToken = jwtTokenProvider.generateRefreshToken(oAuthUserId);

            // redis에 저장
            authService.storeRefreshToken(refreshToken, oAuthUserId);

            // 쿠키 설정
            cookieUtil.createAccessTokenCookie(response, accessToken);
            cookieUtil.createRefreshTokenCookie(response, refreshToken);

            log.info("토큰 생성 및 Redis + 쿠키에 저장 완료 : oAuthUserId={}", oAuthUserId);
        } catch (Exception e) {
            log.error("쿠키 설정 중 오류 발생: {}", e.getMessage());
        }
    }

    private Cookie setCookie(String key, String value) {
        Cookie cookie = new Cookie(key, value);
        cookie.setPath("/");
        cookie.setMaxAge(300); // 5분
        cookie.setHttpOnly(false); // JavaScript에서 읽을 수 있도록
        return cookie;
    }
}