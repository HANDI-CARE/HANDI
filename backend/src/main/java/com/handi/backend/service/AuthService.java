package com.handi.backend.service;

import com.handi.backend.dto.auth.OrganizationVerificationCodeResponseDto;
import com.handi.backend.entity.Organizations;
import com.handi.backend.entity.Users;
import com.handi.backend.exception.NotFoundException;
import com.handi.backend.repository.OrganizationsRepository;
import com.handi.backend.repository.UsersRepository;
import com.handi.backend.util.CookieUtil;
import com.handi.backend.util.JwtTokenProvider;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.apache.commons.codec.digest.DigestUtils;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.concurrent.ThreadLocalRandom;
import java.util.concurrent.TimeUnit;

@Service
@Slf4j
@RequiredArgsConstructor
public class AuthService {

    private final JwtTokenProvider jwtTokenProvider;
    private final UsersRepository usersRepository;
    private final OrganizationsRepository organizationsRepository;
    private final RedisTemplate<String, Object> redisTemplate;
    private final CookieUtil cookieUtil;
    private final SmsService smsService;

    private static final String REFRESH_TOKEN_PREFIX = "refresh_token:";
    private static final long REFRESH_TOKEN_EXPIRE_TIME = 7; // 7일


    // Access Token 이 없을 때, 쿠키에서 Refresh Token 가져와서 Access Token 발급하기
    public boolean refreshAccessToken(HttpServletRequest request, HttpServletResponse response) {
        try {

            String refreshToken = cookieUtil.getCookieValue(request, "refreshToken")
                    .orElseThrow(() -> new IllegalArgumentException("refreshToken 쿠키에 없음"));

            // 2. Refresh Token 유효성 검증
            if (!jwtTokenProvider.validateToken(refreshToken)) {
                throw new IllegalArgumentException("유효하지 않은 토큰");
            }

            // 3. Refresh Token 에서 사용자 ID 추출
            String refreshId = jwtTokenProvider.getRefreshIdFromToken(refreshToken);
            Integer userId = jwtTokenProvider.getUserIdFromToken(refreshToken);
            if (userId == null) {
                throw new IllegalArgumentException("Refresh Token에서 사용자 ID 없음");
            }

            // 4. Redis에서 해당 사용자의 Refresh Token 유효성 확인
            String storedTokenKey = REFRESH_TOKEN_PREFIX + userId + ":" + refreshId;

            log.info(storedTokenKey);
            Boolean tokenExists = redisTemplate.hasKey(storedTokenKey);

            if (!tokenExists) {
                throw new IllegalArgumentException("만료된 refresh token");
            }

            // 5. 사용자 정보 조회
            Users user = usersRepository.findById(userId)
                    .orElseThrow(() -> new IllegalArgumentException("사용자 없음"));

            // 6. 새로운 Access Token 생성
            String newAccessToken = jwtTokenProvider.generateAccessToken(
                    user.getEmail(),
                    user.getName(),
                    user.getId()
            );

            // 7. 새로운 Access Token 쿠키에 저장
            cookieUtil.createAccessTokenCookie(response, newAccessToken);

            log.info("Access Token 재발급 성공: userId={}", userId);
            return true;
        } catch (Exception e) {
            log.error("Access Token 재발급 실패: {}", e.getMessage());
            return false;
        }
    }

    // logout ( 쿠키 + Redis 삭제 )
    public void logout(Integer userId, HttpServletRequest request, HttpServletResponse response) {
        try {
            String refreshToken = cookieUtil.getCookieValue(request, "refreshToken").orElse(null);

            // Redis에서 refresh 삭제
            if (refreshToken != null) {
                String refreshId = jwtTokenProvider.getRefreshIdFromToken(refreshToken);
                String tokenKey = REFRESH_TOKEN_PREFIX + userId + ":" + refreshId;
                redisTemplate.delete(tokenKey);
            }

            // 쿠키 삭제
            cookieUtil.deleteAccessTokenCookie(response);
            cookieUtil.deleteRefreshTokenCookie(response);

            log.info("로그아웃 완료 : userId={}", userId);

        } catch (Exception e) {
            log.info("로그아웃 에러 : userId={}", userId);
            throw new RuntimeException(e.getMessage());
        }
    }

    // JWT 토큰 생성 및 쿠키에 저장 ( 로그인 )
    public void createTokensForUser(Users user, HttpServletResponse response) {
        String accessToken = jwtTokenProvider.generateAccessToken(
                user.getEmail(),
                user.getName(),
                user.getId(),
                user.getOAuthUser().getId()
        );

        String refreshToken = jwtTokenProvider.generateRefreshToken(user.getOAuthUser().getId());

        storeRefreshToken(refreshToken, user.getOAuthUser().getId());

        cookieUtil.createAccessTokenCookie(response, accessToken);
        cookieUtil.createRefreshTokenCookie(response, refreshToken);

        log.info("토큰 생성 및 Redis + 쿠키에 저장 완료 : oAuthUserId={}", user.getOAuthUser().getId());
    }


    public void storeRefreshToken(String refreshToken, Integer oAuthUserId) {
        String refreshId = jwtTokenProvider.getRefreshIdFromToken(refreshToken);
        String tokenKey = REFRESH_TOKEN_PREFIX + oAuthUserId + ":" + refreshId;
        redisTemplate.opsForValue().set(
                tokenKey,
                "valid",
                REFRESH_TOKEN_EXPIRE_TIME,
                TimeUnit.DAYS
        );
        log.debug("Redis에 Refresh Token 저장: oAuthUserId={}", oAuthUserId);
    }

    // Access, Refresh 쿠키 삭제
    public void clearAuthCookies(HttpServletResponse response) {
        try {
            cookieUtil.deleteAllAuthCookies(response);
            log.info("인증 쿠키 정리 완료");
        } catch (Exception e) {
            log.error("쿠키 정리 실패: {}", e.getMessage());
            throw new RuntimeException("쿠키 정리 중 오류가 발생했습니다.");
        }
    }


    /**
     * Redis를 사용하여 기관의 코드를 생성함
     *
     * @param organizationId 소속기관 ID
     * @return CodeIssueResponseDto
     */
    public OrganizationVerificationCodeResponseDto requestOrganizationVerificationCode(int organizationId, String koreanPhoneNumber) {
        // 국제 휴대폰 양식으로 변환 후 사용
        String phoneNumber = normalizeKoreanPhoneNumber(koreanPhoneNumber);

        log.info("기관 코드 발행: organizationId={}, phoneNumber={}", organizationId, phoneNumber);

        // 기관 유무 확인
        Organizations org = organizationsRepository.findById(organizationId).orElseThrow(() -> new NotFoundException("기관을 찾을 수 없습니다: " + organizationId));

        // redis key, code 생성
        String key = getVerificationKey(organizationId, phoneNumber);
        String code = generateCode();

        // 5분 유효기간, 6분 넉넉히 TTL 설정
        Duration ttl = Duration.ofMinutes(6);
        LocalDateTime expiresAt = LocalDateTime.now().plus(ttl);

        try {
            // redis에 저장
            redisTemplate.opsForValue().set(key, code, ttl);
        } catch (Exception e) {
            log.error("Redis 저장 실패: key={}, error={}", key, e.getMessage());

            throw new RuntimeException("시스템 오류가 발생했습니다. 잠시 후 다시 시도해주세요.");
        }

        try {
            String message = String.format("[한디] 기관 가입 코드: %s\n5분 내에 입력해주세요.", code);

            smsService.sendSms(phoneNumber, message);

            log.info("기관 코드 발행 완료: organizationId={}, code={}", organizationId, code);

            return new OrganizationVerificationCodeResponseDto(organizationId, expiresAt);
        } catch (Exception e) {
            // Redis에서 코드 삭제 (SMS 실패시)
            redisTemplate.delete(key);

            log.error("SMS 발송 실패: phone={}, error={}", phoneNumber, e.getMessage());

            throw new RuntimeException("SMS 발송에 실패했습니다. 다시 시도해주세요.");
        }
    }

    /**
     * 문자로 받은 인증 코드가 일치하는지 확인
     *
     * @param organizationId 소속기관 ID
     * @param phoneNumber    휴대폰번호
     * @param userInputCode  유저 입력 코드
     * @return 일치 여부
     */
    public boolean verifyOrganizationVerificationCode(int organizationId, String phoneNumber, String userInputCode) {
        try {
            String key = getVerificationKey(organizationId, phoneNumber);
            String storedCode = (String) redisTemplate.opsForValue().get(key);

            if (storedCode == null) {
                log.warn("만료되거나 존재하지 않는 코드: orgId={}, phone={}", organizationId, phoneNumber);
                return false;
            }

            return userInputCode.equals(storedCode);
        } catch (Exception e) {
            log.error("코드 검증 실패: orgId={}, error={}", organizationId, e.getMessage());
            return false;
        }
    }

    private String getVerificationKey(int organizationId, String phoneNumber) {
        String cleanPhoneNumber = phoneNumber.replace("+", "").replace("-", "");
        String phoneNumberHash = DigestUtils.md5Hex(cleanPhoneNumber);
        return String.format("org:code:phoneNumber:%d:%s", organizationId, phoneNumberHash);
    }

    /**
     * 6자리의 숫자 코드를 생성함
     *
     * @return 코드 생성 ex) 789012
     */
    private String generateCode() {
        int code = ThreadLocalRandom.current().nextInt(100000, 1000000);
        return String.valueOf(code);
    }

    /**
     * 한국 전화번호를 국제 형식(+82)으로 변환
     *
     * @param phoneNumber 입력 전화번호
     * @return +82 형식의 전화번호
     */
    private String normalizeKoreanPhoneNumber(String phoneNumber) {
        // 모든 특수문자 제거
        String cleaned = phoneNumber.replaceAll("[^0-9]", "");

        // 이미 82로 시작하는 경우
        if (cleaned.startsWith("82")) {
            return "+" + cleaned;
        }

        // 010으로 시작하는 경우 (가장 일반적)
        if (cleaned.startsWith("010")) {
            return "+82" + cleaned.substring(1); // 0 제거하고 +82 추가
        }

        // 10자리 숫자인 경우 (010-1234-5678에서 하이픈만 제거)
        if (cleaned.length() == 11 && cleaned.startsWith("0")) {
            return "+82" + cleaned.substring(1);
        }

        // 그 외의 경우 그대로 반환
        return "+" + cleaned;
    }

}
