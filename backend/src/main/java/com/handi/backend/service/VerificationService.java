package com.handi.backend.service;

import com.handi.backend.dto.admin.CodeSendRequestDto;
import com.handi.backend.dto.admin.CodeSendResponseDto;
import com.handi.backend.dto.user.CodeRequestResponseDto;
import com.handi.backend.dto.user.CodeVerifyResponseDto;
import com.handi.backend.enums.Role;
import com.handi.backend.exception.NotFoundException;
import com.handi.backend.repository.OrganizationsRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.Map;
import java.util.concurrent.ThreadLocalRandom;

@Service
@Slf4j
@RequiredArgsConstructor
public class VerificationService {

    private final OrganizationsRepository organizationsRepository;
    private final RedisService redisService;
    private final SmsService smsService;

    /**
     * Redis를 사용하여 기관의 코드를 생성함
     *
     * @param organizationId 소속기관 ID
     * @return CodeIssueResponseDto
     */
    public CodeRequestResponseDto requestVerificationCode(int organizationId, String koreanPhoneNumber) {
        // 국제 휴대폰 양식으로 변환 후 사용
        String phoneNumber = normalizeKoreanPhoneNumber(koreanPhoneNumber);

        log.info("인증 코드 발행 서비스 시작: organizationId={}, phoneNumber={}", organizationId, phoneNumber);

        // 기관 유무 확인
        organizationsRepository.findById(organizationId).orElseThrow(() -> new NotFoundException("기관을 찾을 수 없습니다: " + organizationId));

        // redis key, code 생성
        String code = generateCode();

        // 5분 유효기간, 6분 넉넉히 TTL 설정
        Duration ttl = Duration.ofMinutes(6);
        LocalDateTime expiresAt = LocalDateTime.now().plus(ttl);

        // redis에 저장
        redisService.storeVerificationCode(organizationId, phoneNumber, code);

        try {
            String message = String.format("한디 기관 가입 코드: [%s]\n타인에게 절대 알리지 마세요.", code);

            smsService.sendSms(phoneNumber, message);

            log.info("인증 코드 발행 완료: organizationId={}, code={}", organizationId, code);

            return new CodeRequestResponseDto(organizationId, 300, expiresAt, "5분 내로 인증 코드를 인증해주세요");
        } catch (Exception e) {
            // Redis에서 코드 삭제 (SMS 실패시)
            redisService.deleteVerificationCode(organizationId, phoneNumber);

            log.error("SMS 발송 실패: phone={}, error={}", phoneNumber, e.getMessage());

            throw new RuntimeException("SMS 발송에 실패했습니다. 다시 시도해주세요.");
        }
    }


    /**
     * Redis를 사용하여 기관의 코드를 비교 대조함
     *
     * @param organizationId    소속기관 ID
     * @param koreanPhoneNumber 휴대폰 번호
     * @param inputCode         유저 입력 코드
     * @return 일치 여부
     */
    public CodeVerifyResponseDto verifyCode(Integer organizationId, String koreanPhoneNumber, String inputCode) {
        // 국제 휴대폰 양식으로 변환 후 사용
        String phoneNumber = normalizeKoreanPhoneNumber(koreanPhoneNumber);

        log.info("인증 코드 확인 서비스 시작: organizationId={}, phoneNumber={}, code={}", organizationId, phoneNumber, inputCode);
        Map<String, Object> res = redisService.validateVerificationCode(organizationId, phoneNumber, inputCode);
        return new CodeVerifyResponseDto((Boolean) res.getOrDefault("result", false), (String) res.getOrDefault("reason", ""));
    }


    /**
     * Redis를 사용하여 기관의 코드를 생성함
     *
     * @param organizationId 소속기관 ID
     * @return CodeRequestResponseDto
     */
    public CodeSendResponseDto sendOrgCode(int organizationId, String koreanPhoneNumber, Role role) {
        // 국제 휴대폰 양식으로 변환 후 사용
        String phoneNumber = normalizeKoreanPhoneNumber(koreanPhoneNumber);

        log.info("기관 코드 발행 서비스 시작: organizationId={}, phoneNumber={}", organizationId, phoneNumber);

        // 기관 유무 확인
        organizationsRepository.findById(organizationId).orElseThrow(() -> new NotFoundException("기관을 찾을 수 없습니다: " + organizationId));

        // redis key, code 생성
        String code = generateCode(); // key값으로 사용할 것

        // 30분 넉넉히 TTL 설정
        Duration ttl = Duration.ofMinutes(30);
        LocalDateTime expiresAt = LocalDateTime.now().plus(ttl);

        // redis에 저장
        redisService.storeOrgCode(code, phoneNumber, organizationId);

        try {
            String message = String.format("한디 기관 가입 코드: [%s]\n타인에게 절대 알리지 마세요.", code);

            smsService.sendSms(phoneNumber, message);

            log.info("인증 코드 발행 완료: organizationId={}, code={}", organizationId, code);

            return new CodeSendResponseDto(organizationId, 300, expiresAt, "30분 내로 기관 코드를 사용하여 가입 절차를 진행해주세요");
        } catch (Exception e) {
            // Redis에서 코드 삭제 (SMS 실패시)
            redisService.deleteVerificationCode(organizationId, phoneNumber);

            log.error("SMS 발송 실패: phone={}, error={}", phoneNumber, e.getMessage());

            throw new RuntimeException("SMS 발송에 실패했습니다. 다시 시도해주세요.");
        }
    }


    /**
     * 6자리의 랜덤 숫자 코드를 생성함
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
