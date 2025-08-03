package com.handi.backend.service;

import com.handi.backend.dto.user.UserRequestDto;
import com.handi.backend.dto.user.UserResponseDto;
import com.handi.backend.entity.Users;
import com.handi.backend.enums.Role;
import com.handi.backend.exception.NotFoundException;
import com.handi.backend.mapper.UserMapper;
import com.handi.backend.repository.UsersRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class EmployeeService {

    private final UsersRepository usersRepository;
    private final UserMapper userMapper;

    /**
     * 직원 등록 신청
     *
     * @param requestDto 직원 등록 요청 DTO
     * @return 생성된 직원 정보
     */
    public UserResponseDto applyAsEmployee(UserRequestDto requestDto) {
        log.info("직원 등록 신청 서비스 시작: 이메일={}", requestDto.getEmail());

        // 이메일 중복 검증
        if (usersRepository.existsByEmail(requestDto.getEmail())) {
            throw new IllegalArgumentException("이미 존재하는 이메일입니다: " + requestDto.getEmail());
        }

        // 휴대폰 번호 중복 검증
        if (requestDto.getPhoneNumber() != null && usersRepository.existsByPhoneNumber(requestDto.getPhoneNumber())) {
            throw new IllegalArgumentException("이미 존재하는 휴대폰 번호입니다: " + requestDto.getPhoneNumber());
        }

        // DTO -> Entity 변환
        Users user = userMapper.toEntity(requestDto);
        
        // 직원으로 역할 설정
        user.setRole(Role.EMPLOYEE);
        
        // 기본적으로 승인 대기 상태
        user.setIsApproved(false);

        // 데이터베이스에 저장
        Users savedUser = usersRepository.save(user);

        log.info("직원 등록 신청 완료: ID={}, 이메일={}", savedUser.getId(), savedUser.getEmail());

        return userMapper.toResponseDto(savedUser);
    }

    /**
     * 직원 본인 정보 조회
     *
     * @param email 이메일
     * @return 사용자 정보
     */
    public UserResponseDto getMyInfo(String email) {
        log.info("직원 본인 정보 조회 서비스 시작: email={}", email);
        
        Users user = usersRepository.findByEmail(email)
                .orElseThrow(() -> new NotFoundException("사용자를 찾을 수 없습니다: " + email));

        // 직원 권한 확인
        if (!Role.EMPLOYEE.equals(user.getRole())) {
            throw new IllegalArgumentException("직원 권한이 없습니다");
        }

        log.info("직원 본인 정보 조회 완료: ID={}, 이메일={}", user.getId(), email);
        return userMapper.toResponseDto(user);
    }

    /**
     * 직원 본인 정보 수정
     *
     * @param email      이메일
     * @param requestDto 수정 요청 DTO
     * @return 수정된 사용자 정보
     */
    public UserResponseDto updateMyInfo(String email, UserRequestDto requestDto) {
        log.info("직원 본인 정보 수정 서비스 시작: email={}", email);

        Users user = usersRepository.findByEmail(email)
                .orElseThrow(() -> new NotFoundException("사용자를 찾을 수 없습니다: " + email));

        // 직원 권한 확인
        if (!Role.EMPLOYEE.equals(user.getRole())) {
            throw new IllegalArgumentException("직원 권한이 없습니다");
        }

        // 이메일 중복 검증 (다른 사용자와 중복되는 경우만)
        if (!user.getEmail().equals(requestDto.getEmail()) && usersRepository.existsByEmail(requestDto.getEmail())) {
            throw new IllegalArgumentException("이미 존재하는 이메일입니다: " + requestDto.getEmail());
        }

        // 휴대폰 번호 중복 검증
        if (requestDto.getPhoneNumber() != null && !user.getPhoneNumber().equals(requestDto.getPhoneNumber()) && usersRepository.existsByPhoneNumber(requestDto.getPhoneNumber())) {
            throw new IllegalArgumentException("이미 존재하는 휴대폰 번호입니다: " + requestDto.getPhoneNumber());
        }

        // 엔티티 업데이트 (역할은 변경하지 않음)
        Role originalRole = user.getRole();
        Integer originalOrganizationId = user.getOrganizationId();
        Boolean originalIsApproved = user.getIsApproved();
        
        userMapper.updateEntity(user, requestDto);
        
        // 중요한 필드는 변경되지 않도록 보장
        user.setRole(originalRole);
        user.setOrganizationId(originalOrganizationId);
        user.setIsApproved(originalIsApproved);

        Users savedUser = usersRepository.save(user);

        log.info("직원 본인 정보 수정 완료: ID={}, 이메일={}", savedUser.getId(), savedUser.getEmail());

        return userMapper.toResponseDto(savedUser);
    }

    /**
     * 동료 직원 목록 조회
     *
     * @param email    요청자 이메일
     * @param keyword  검색 키워드
     * @param pageable 페이지 정보
     * @return 동료 직원 목록
     */
    public Page<UserResponseDto> getColleagues(String email, String keyword, Pageable pageable) {
        log.info("동료 직원 목록 조회 서비스 시작: requestEmail={}", email);

        Users requestUser = usersRepository.findByEmail(email)
                .orElseThrow(() -> new NotFoundException("사용자를 찾을 수 없습니다: " + email));

        // 직원 권한 및 승인 상태 확인
        if (!Role.EMPLOYEE.equals(requestUser.getRole()) || !Boolean.TRUE.equals(requestUser.getIsApproved())) {
            throw new IllegalArgumentException("승인된 직원만 동료 목록을 조회할 수 있습니다");
        }

        Integer organizationId = requestUser.getOrganizationId();
        if (organizationId == null) {
            throw new IllegalArgumentException("소속 기관이 설정되지 않았습니다");
        }

        Page<Users> colleagues;
        if (keyword == null || keyword.trim().isEmpty()) {
            colleagues = usersRepository.findByOrganizationIdAndRoleAndIsDeletedFalseAndIsApprovedTrue(organizationId, Role.EMPLOYEE, pageable);
        } else {
            colleagues = usersRepository.findByOrganizationIdAndRoleAndNameContainingAndIsDeletedFalseAndIsApprovedTrue(organizationId, Role.EMPLOYEE, keyword, pageable);
        }

        return colleagues.map(userMapper::toResponseDto);
    }

    /**
     * 동료 직원 상세 조회
     *
     * @param email 요청자 이메일
     * @param id    조회할 직원 ID
     * @return 동료 직원 정보
     */
    public UserResponseDto getColleague(String email, Integer id) {
        log.info("동료 직원 상세 조회 서비스 시작: requestEmail={}, targetId={}", email, id);

        Users requestUser = usersRepository.findByEmail(email)
                .orElseThrow(() -> new NotFoundException("사용자를 찾을 수 없습니다: " + email));

        // 직원 권한 및 승인 상태 확인
        if (!Role.EMPLOYEE.equals(requestUser.getRole()) || !Boolean.TRUE.equals(requestUser.getIsApproved())) {
            throw new IllegalArgumentException("승인된 직원만 동료 정보를 조회할 수 있습니다");
        }

        Users targetUser = usersRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("사용자를 찾을 수 없습니다: " + id));

        // 같은 기관 직원인지 확인
        if (!requestUser.getOrganizationId().equals(targetUser.getOrganizationId()) ||
            !Role.EMPLOYEE.equals(targetUser.getRole())) {
            throw new IllegalArgumentException("같은 기관의 직원만 조회할 수 있습니다");
        }

        return userMapper.toResponseDto(targetUser);
    }

    /**
     * 담당 환자 목록 조회 (임시 구현)
     *
     * @param email    직원 이메일
     * @param keyword  검색 키워드
     * @param pageable 페이지 정보
     * @return 담당 환자 목록
     */
    public Page<Object> getAssignedSeniors(String email, String keyword, Pageable pageable) {
        log.info("담당 환자 목록 조회 서비스 시작: email={}", email);

        Users user = usersRepository.findByEmail(email)
                .orElseThrow(() -> new NotFoundException("사용자를 찾을 수 없습니다: " + email));

        // 직원 권한 및 승인 상태 확인
        if (!Role.EMPLOYEE.equals(user.getRole()) || !Boolean.TRUE.equals(user.getIsApproved())) {
            throw new IllegalArgumentException("승인된 직원만 환자 목록을 조회할 수 있습니다");
        }

        // TODO: Seniors 엔티티와 연관관계 설정 후 실제 구현
        // 현재는 빈 페이지 반환
        return Page.empty(pageable);
    }

    /**
     * 소속 기관 정보 조회 (임시 구현)
     *
     * @param email 직원 이메일
     * @return 기관 정보
     */
    public Object getOrganizationInfo(String email) {
        log.info("소속 기관 정보 조회 서비스 시작: email={}", email);

        Users user = usersRepository.findByEmail(email)
                .orElseThrow(() -> new NotFoundException("사용자를 찾을 수 없습니다: " + email));

        // 직원 권한 확인
        if (!Role.EMPLOYEE.equals(user.getRole())) {
            throw new IllegalArgumentException("직원 권한이 없습니다");
        }

        // TODO: Organizations 엔티티와 연관관계 설정 후 실제 구현
        return "기관 정보 조회 기능은 추후 구현 예정입니다";
    }

    /**
     * 직원 일정 조회 (임시 구현)
     *
     * @param email     직원 이메일
     * @param startDate 시작일
     * @param endDate   종료일
     * @param pageable  페이지 정보
     * @return 일정 목록
     */
    public Page<Object> getMySchedule(String email, String startDate, String endDate, Pageable pageable) {
        log.info("직원 일정 조회 서비스 시작: email={}, startDate={}, endDate={}", email, startDate, endDate);

        Users user = usersRepository.findByEmail(email)
                .orElseThrow(() -> new NotFoundException("사용자를 찾을 수 없습니다: " + email));

        // 직원 권한 확인
        if (!Role.EMPLOYEE.equals(user.getRole())) {
            throw new IllegalArgumentException("직원 권한이 없습니다");
        }

        // TODO: Schedule 엔티티 생성 후 실제 구현
        // 현재는 빈 페이지 반환
        return Page.empty(pageable);
    }

}