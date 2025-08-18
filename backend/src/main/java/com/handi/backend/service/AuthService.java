package com.handi.backend.service;

import com.handi.backend.util.CookieUtil;
import com.handi.backend.util.JwtTokenProvider;
import com.handi.backend.entity.Users;
import com.handi.backend.repository.UsersRepository;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.TimeUnit;

@Service
@Slf4j
@RequiredArgsConstructor
public class AuthService {

    private final JwtTokenProvider jwtTokenProvider;
    private final UsersRepository usersRepository;
    private final RedisTemplate<String, Object> redisTemplate;
    private final CookieUtil cookieUtil;

    private static final String REFRESH_TOKEN_PREFIX = "refresh_token:";
    private static final long REFRESH_TOKEN_EXPIRE_TIME = 7; // 7일


    // Access Token 이 없을 때, 쿠키에서 Refresh Token 가져와서 Access Token 발급하기
    public String refreshAccessToken(HttpServletRequest request, HttpServletResponse response) {
        try {

            String refreshToken = cookieUtil.getCookieValue(request, "refreshToken").orElseThrow(() -> new IllegalArgumentException("[AUTH] refreshToken 쿠키에 없음"));

            // 2. Refresh Token 유효성 검증
            if (!jwtTokenProvider.validateToken(refreshToken)) {
                throw new IllegalArgumentException("[AUTH] 유효하지 않은 토큰");
            }

            // 3. Refresh Token 에서 사용자 ID 추출
            String refreshId = jwtTokenProvider.getRefreshIdFromToken(refreshToken);
            Integer oauthUserId = jwtTokenProvider.getOauthUserIdFromToken(refreshToken);
            if (oauthUserId == null) {
                throw new IllegalArgumentException("[AUTH] Refresh Token에서 oauthUserId 없음");
            }

            // 4. Redis에서 해당 사용자의 Refresh Token 유효성 확인
            if (!redisService.validateRefreshTokenInRedis(refreshToken, oauthUserId)) {
                throw new IllegalArgumentException("[AUTH] 만료된 refresh token");
            }

            // 5. 사용자 정보 조회
            Users user = usersRepository.findByOauthUserId(oauthUserId).orElseThrow(() -> new NotFoundException("[AUTH] 사용자 없음"));

            // 6. 새로운 Access Token 생성
            // oauthUserId
            String newAccessToken = jwtTokenProvider.generateAccessToken(oauthUserId, user.getId(), user.getName(), user.getEmail());

        // 7. 새로운 Access Token 쿠키에 저장
        cookieUtil.createAccessTokenCookie(response, newAccessToken);

            log.info("[AUTH] Access Token 재발급 성공");
            return newAccessToken;
        } catch (Exception e) {
            log.error("[AUTH] Access Token 재발급 실패: {}", e.getMessage());
            return null;
        }
    }

    // logout ( 쿠키 + Redis 삭제 )
    public void logout(Integer userId, HttpServletRequest request, HttpServletResponse response) {
        try{
            String refreshToken = cookieUtil.getCookieValue(request, "refreshToken").orElse(null);

            // Redis에서 refresh 삭제
            if(refreshToken != null) {
                String tokenKey =  REFRESH_TOKEN_PREFIX + userId + ":" +  refreshToken;
                redisTemplate.delete(tokenKey);
            }

            // 쿠키 삭제
            cookieUtil.deleteAccessTokenCookie(response);
            cookieUtil.deleteRefreshTokenCookie(response);
            
            log.info("로그아웃 완료 : userId={}", userId);
            
        } catch(Exception e){
            log.info("로그아웃 에러 : userId={}", userId);
            throw new RuntimeException(e.getMessage());
        }
    }

    // JWT 토큰 생성 및 쿠키에 저장 ( 로그인 )
    public void createTokensForUser(Users user, HttpServletResponse response) {
        String accessToken = jwtTokenProvider.generateAccessToken(
                user.getEmail(),
                user.getName(),
                user.getId()
        );

        String refreshToken = jwtTokenProvider.generateRefreshToken(user.getId());

        storeRefreshToken(refreshToken, user.getId());

        cookieUtil.createAccessTokenCookie(response, accessToken);
        cookieUtil.createRefreshTokenCookie(response, refreshToken);

        log.info("토큰 생성 및 Redis + 쿠키에 저장 완료 : userId={}", user.getId());
    }


    private void storeRefreshToken(String refreshToken, Integer userId) {
        String tokenKey = REFRESH_TOKEN_PREFIX + userId + ":" + refreshToken;
        redisTemplate.opsForValue().set(
                tokenKey,
                "valid",
                REFRESH_TOKEN_EXPIRE_TIME,
                TimeUnit.DAYS
        );
        log.debug("Redis에 Refresh Token 저장: userId={}", userId);
    }
}
