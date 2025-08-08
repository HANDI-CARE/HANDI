package com.handi.backend.service;

import com.handi.backend.util.JwtTokenProvider;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.TimeUnit;

// Redis 코드 중앙화
// JWT, 사용자 관련 코드만 우선 이관함
@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class RedisService {

    private final RedisTemplate<String, Object> redisTemplate;
    private final JwtTokenProvider jwtTokenProvider;

    // 키 네이밍 상수
    private static final String REFRESH_TOKEN_PREFIX = "refresh_token:";
    private static final String VERIFICATION_CODE_PREFIX = "verification:";

    private static final String ORG_CODE_PREFIX = "org:";
    private static final String HEALTH_CHECK_KEY = "health:check";

    // TTL 상수
    private static final long REFRESH_TOKEN_EXPIRE_TIME = 7; // 7일
    private static final long VERIFICATION_CODE_EXPIRE_TIME = 5; // 5분
    private static final long ORG_CODE_EXPIRE_TIME = 30; // 30분

    // ==================== JWT/Auth 관련 ====================

    /**
     * Refresh Token을 Redis에 저장
     */
    public void storeRefreshToken(String refreshToken, Integer oauthUserId) {
        String refreshId = jwtTokenProvider.getRefreshIdFromToken(refreshToken);
        String tokenKey = buildRefreshTokenKey(oauthUserId, refreshId);

        redisTemplate.opsForValue().set(tokenKey, "valid", REFRESH_TOKEN_EXPIRE_TIME, TimeUnit.DAYS);
        log.debug("Redis에 Refresh Token 저장: oauthUserId={}, key={}", oauthUserId, tokenKey);
    }

    /**
     * Redis에서 Refresh Token 유효성 확인
     */
    public boolean validateRefreshTokenInRedis(String refreshToken, Integer oauthUserId) {
        String refreshId = jwtTokenProvider.getRefreshIdFromToken(refreshToken);
        String tokenKey = buildRefreshTokenKey(oauthUserId, refreshId);

        Boolean tokenExists = redisTemplate.hasKey(tokenKey);
        log.debug("Redis Refresh Token 검증: oauthUserId={}, exists={}", oauthUserId, tokenExists);

        return Boolean.TRUE.equals(tokenExists);
    }

    /**
     * Redis에서 Refresh Token 삭제 (oauthUserId + refreshToken으로)
     */
    public void deleteRefreshTokenFromRedis(Integer oauthUserId, String refreshToken) {
        String refreshId = jwtTokenProvider.getRefreshIdFromToken(refreshToken);
        String tokenKey = buildRefreshTokenKey(oauthUserId, refreshId);

        redisTemplate.delete(tokenKey);
        log.debug("Redis에서 Refresh Token 삭제: oauthUserId={}, key={}", oauthUserId, tokenKey);
    }

    /**
     * SMS 인증 코드를 Redis에 저장
     */
    public void storeVerificationCode(Integer organizationId, String phoneNumber, String code) {
        String key = buildVerificationKey(organizationId, phoneNumber);

        try {
            // 기존에 코드가 남아있으면 삭제
            String storedCode = (String) redisTemplate.opsForValue().get(key);
            if (storedCode != null) {
                redisTemplate.delete(key);
            }

            // 후 저장
            redisTemplate.opsForValue().set(key, code, VERIFICATION_CODE_EXPIRE_TIME, TimeUnit.MINUTES);
            log.debug("Redis에 인증 코드 저장: key={}", key);
        } catch (Exception e) {
            log.error("Redis 저장 실패: key={}, error={}", key, e.getMessage());
            throw new RuntimeException("시스템 오류가 발생했습니다. 잠시 후 다시 시도해주세요.");
        }
    }

    /**
     * SMS 기관 코드를 Redis에 저장
     */
    public void storeOrgCode(String code, String phoneNumber, Integer organizationId) {
        String key = buildOrgKey(code, phoneNumber);

        try {
            // 덮어쓰기 방식으로 바로 저장 (존재 여부 확인/삭제 불필요)
            redisTemplate.opsForValue().set(key, organizationId, ORG_CODE_EXPIRE_TIME, TimeUnit.MINUTES);
            log.debug("Redis에 기관 코드 저장: code={}, phone={}", code, maskPhoneNumber(phoneNumber));
        } catch (Exception e) {
            log.error("Redis 저장 실패: code={}, phone={}, error={}", code, maskPhoneNumber(phoneNumber), e.getMessage());
            throw new RuntimeException("시스템 오류가 발생했습니다. 잠시 후 다시 시도해주세요.");
        }
    }

    /**
     * SMS 인증 코드 검증
     */
    public Map<String, Object> validateVerificationCode(Integer organizationId, String phoneNumber, String inputCode) {
        Map<String, Object> res = new HashMap<>();
        res.put("result", false);

        String key = buildVerificationKey(organizationId, phoneNumber);

        try {
            String storedCode = (String) redisTemplate.opsForValue().get(key);

            if (storedCode == null) {
                log.warn("인증 코드 없음 또는 만료: key={}", key);
                res.put("result", false);
                res.put("reason", "인증 코드가 없거나 만료되었습니다");
                return res;
            }


            boolean isValid = storedCode.trim().equals(inputCode.trim());
            res.put("result", isValid);

            log.debug("인증 코드 검증: key={}, valid={}", key, isValid);
            if (!isValid) {
                res.put("reason", "인증 코드가 일치하지 않습니다");
            }

            // 검증 성공시 코드 삭제
            if (isValid) {
                res.put("reason", "인증 코드가 일치합니다");
                redisTemplate.delete(key);
                log.debug("검증 성공으로 인증 코드 삭제: key={}", key);
            }

            return res;
        } catch (Exception e) {
            log.error("인증 코드 검증 실패: key={}, error={}", key, e.getMessage());
            res.put("reason", "인증 코드 검증에 실패하였습니다");
            return res;
        }
    }

    /**
     * SMS 인증 코드 삭제 (SMS 전송 실패시 등)
     */
    public void deleteVerificationCode(Integer organizationId, String phoneNumber) {
        String key = buildVerificationKey(organizationId, phoneNumber);
        redisTemplate.delete(key);
        log.debug("인증 코드 삭제: key={}", key);
    }

    // ==================== Health Check 관련 ====================

    /**
     * Redis 헬스체크 수행
     */
    public boolean performHealthCheck() {
        try {
            String testKey = HEALTH_CHECK_KEY;
            String testValue = "test-" + System.currentTimeMillis();

            redisTemplate.opsForValue().set(testKey, testValue);
            String retrievedValue = (String) redisTemplate.opsForValue().get(testKey);
            redisTemplate.delete(testKey);

            boolean isHealthy = testValue.equals(retrievedValue);
            log.debug("Redis 헬스체크 결과: {}", isHealthy);

            return isHealthy;
        } catch (Exception e) {
            log.error("Redis 헬스체크 실패: {}", e.getMessage());
            return false;
        }
    }

    /**
     * Redis 연결 상태 확인 (간단한 헬스체크)
     */
    public boolean isRedisHealthy() {
        try {
            redisTemplate.opsForValue().set(HEALTH_CHECK_KEY, "ping");
            String result = (String) redisTemplate.opsForValue().get(HEALTH_CHECK_KEY);
            redisTemplate.delete(HEALTH_CHECK_KEY);

            return "ping".equals(result);
        } catch (Exception e) {
            log.error("Redis 헬스체크 실패: {}", e.getMessage());
            return false;
        }
    }

    // ==================== 공통 유틸리티 메서드 ====================

    /**
     * 기본 Redis set 연산
     */
    public void set(String key, Object value) {
        redisTemplate.opsForValue().set(key, value);
    }

    /**
     * TTL과 함께 Redis set 연산
     */
    public void set(String key, Object value, long timeout, TimeUnit unit) {
        redisTemplate.opsForValue().set(key, value, timeout, unit);
    }

    /**
     * Redis get 연산
     */
    public Object get(String key) {
        return redisTemplate.opsForValue().get(key);
    }

    /**
     * Redis delete 연산
     */
    public void delete(String key) {
        redisTemplate.delete(key);
    }

    /**
     * Redis hasKey 연산
     */
    public boolean hasKey(String key) {
        return Boolean.TRUE.equals(redisTemplate.hasKey(key));
    }

    // ==================== 키 생성 헬퍼 메서드 ====================

    private String buildRefreshTokenKey(Integer oauthUserId, String refreshId) {
        return REFRESH_TOKEN_PREFIX + oauthUserId + ":" + refreshId;
    }

    private String buildVerificationKey(Integer organizationId, String phoneNumber) {
        // 기존 AuthService와 동일한 방식으로 통일
        String cleanPhoneNumber = phoneNumber.replace("+", "").replace("-", "");
        return VERIFICATION_CODE_PREFIX + organizationId + ":" + cleanPhoneNumber;
    }

    private String buildOrgKey(String code, String phoneNumber) {
        String cleanPhoneNumber = phoneNumber.replace("+", "").replace("-", "");
        return ORG_CODE_PREFIX + code + ":" + cleanPhoneNumber;
    }

    private String maskPhoneNumber(String phoneNumber) {
        String digits = phoneNumber == null ? "" : phoneNumber.replaceAll("[^0-9]", "");
        if (digits.length() <= 4) {
            return "****";
        }
        int length = digits.length();
        String prefix = digits.substring(0, Math.min(3, length));
        String suffix = digits.substring(length - Math.min(2, length));
        return prefix + "****" + suffix;
    }
}
