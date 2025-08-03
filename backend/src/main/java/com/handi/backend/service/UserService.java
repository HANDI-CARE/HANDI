package com.handi.backend.service;

import com.handi.backend.dto.user.UserRequestDto;
import com.handi.backend.dto.user.UserResponseDto;
import com.handi.backend.entity.Users;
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
public class UserService {

    private final UsersRepository usersRepository;
    private final UserMapper userMapper;

    /**
     * 사용자 생성
     *
     * @param requestDto 사용자 생성 요청 DTO
     * @return 생성된 사용자
     */
    public UserResponseDto createOne(UserRequestDto requestDto) {
        log.info("사용자 생성 서비스 시작: 이메일={}", requestDto.getEmail());

        // 이메일 중복 검증
        validateUniqueEmail(requestDto.getEmail());

        // 휴대폰 번호 중복 검증
        if (requestDto.getPhoneNumber() != null) {
            validateUniquePhoneNumber(requestDto.getPhoneNumber());
        }

        // DTO -> Entity 변환
        Users user = userMapper.toEntity(requestDto);

        // 데이터베이스에 저장
        Users savedUser = usersRepository.save(user);

        log.info("사용자 생성 완료: ID={}, 이메일={}", savedUser.getId(), savedUser.getEmail());

        return userMapper.toResponseDto(savedUser);
    }

    /**
     * 사용자 조회 (ID로)
     *
     * @param id 사용자 ID
     * @return 조회된 사용자
     */
    public UserResponseDto getOne(Integer id) {
        log.info("사용자 조회 서비스 시작: ID={}", id);
        Users user = usersRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("사용자를 찾을 수 없습니다: " + id));
        log.info("사용자 조회 완료: ID={}, 이메일={}", id, user.getEmail());
        return userMapper.toResponseDto(user);
    }

    /**
     * 사용자 조회 (이메일로)
     *
     * @param email 사용자 이메일
     * @return 조회된 사용자
     */
    public UserResponseDto getByEmail(String email) {
        log.info("사용자 조회 (이메일) 서비스 시작: email={}", email);
        Users user = usersRepository.findByEmail(email)
                .orElseThrow(() -> new NotFoundException("사용자를 찾을 수 없습니다: " + email));
        log.info("사용자 조회 완료: ID={}, 이메일={}", user.getId(), email);
        return userMapper.toResponseDto(user);
    }

    /**
     * 사용자 수정
     *
     * @param id         사용자 ID
     * @param requestDto 사용자 수정 요청 DTO
     * @return 수정된 사용자
     */
    public UserResponseDto updateOne(Integer id, UserRequestDto requestDto) {
        log.info("사용자 수정 서비스 시작: ID={}, 이메일={}", id, requestDto.getEmail());

        // 사용자 조회
        Users user = usersRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("사용자를 찾을 수 없습니다: " + id));

        // 이메일 중복 검증 (다른 사용자와 중복되는 경우만)
        if (!user.getEmail().equals(requestDto.getEmail())) {
            validateUniqueEmail(requestDto.getEmail());
        }

        // 휴대폰 번호 중복 검증
        if (requestDto.getPhoneNumber() != null && !user.getPhoneNumber().equals(requestDto.getPhoneNumber())) {
            validateUniquePhoneNumber(requestDto.getPhoneNumber());
        }

        // 엔티티 업데이트
        userMapper.updateEntity(user, requestDto);

        // 데이터베이스에 수정
        Users savedUser = usersRepository.save(user);

        log.info("사용자 수정 완료: ID={}, 이메일={}", savedUser.getId(), savedUser.getEmail());

        return userMapper.toResponseDto(savedUser);
    }

    /**
     * 사용자 수정 (이메일로)
     *
     * @param email      사용자 이메일
     * @param requestDto 사용자 수정 요청 DTO
     * @return 수정된 사용자
     */
    public UserResponseDto updateByEmail(String email, UserRequestDto requestDto) {
        log.info("사용자 수정 (이메일) 서비스 시작: email={}", email);

        // 사용자 조회
        Users user = usersRepository.findByEmail(email)
                .orElseThrow(() -> new NotFoundException("사용자를 찾을 수 없습니다: " + email));

        // 이메일 중복 검증 (다른 사용자와 중복되는 경우만)
        if (!user.getEmail().equals(requestDto.getEmail())) {
            validateUniqueEmail(requestDto.getEmail());
        }

        // 휴대폰 번호 중복 검증
        if (requestDto.getPhoneNumber() != null && !user.getPhoneNumber().equals(requestDto.getPhoneNumber())) {
            validateUniquePhoneNumber(requestDto.getPhoneNumber());
        }

        // 엔티티 업데이트
        userMapper.updateEntity(user, requestDto);

        // 데이터베이스에 수정
        Users savedUser = usersRepository.save(user);

        log.info("사용자 수정 완료: ID={}, 이메일={}", savedUser.getId(), savedUser.getEmail());

        return userMapper.toResponseDto(savedUser);
    }

    /**
     * 사용자 삭제
     *
     * @param id 사용자 ID
     */
    public void deleteOne(Integer id) {
        log.info("사용자 삭제 서비스 시작: id={}", id);

        // 삭제 전 존재 여부 확인
        Users user = usersRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("사용자를 찾을 수 없습니다: " + id));

        // 논리 삭제 (실제로는 isDeleted 플래그를 true로 설정)
        user.setIsDeleted(true);
        usersRepository.save(user);

        log.info("사용자 삭제 완료: ID={}, 이메일={}", user.getId(), user.getEmail());
    }

    /**
     * 키워드를 포함하는 사용자 목록 조회
     *
     * @param keyword  검색 키워드
     * @param pageable 페이지 정보
     * @return 사용자 목록
     */
    public Page<UserResponseDto> getList(String keyword, Pageable pageable) {
        log.info("사용자 목록 조회 서비스 시작");

        if (keyword == null || keyword.trim().isEmpty()) {
            return usersRepository.findByIsDeletedFalse(pageable).map(userMapper::toResponseDto);
        }
        return usersRepository.findByNameContainingOrEmailContainingAndIsDeletedFalse(keyword, keyword, pageable).map(userMapper::toResponseDto);
    }

    /**
     * 사용자 승인
     *
     * @param id 사용자 ID
     * @return 승인된 사용자
     */
    public UserResponseDto approveUser(Integer id) {
        log.info("사용자 승인 서비스 시작: ID={}", id);

        Users user = usersRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("사용자를 찾을 수 없습니다: " + id));

        user.setIsApproved(true);
        Users savedUser = usersRepository.save(user);

        log.info("사용자 승인 완료: ID={}, 이메일={}", savedUser.getId(), savedUser.getEmail());

        return userMapper.toResponseDto(savedUser);
    }

    /**
     * 사용자 승인 거부
     *
     * @param id 사용자 ID
     * @return 거부된 사용자
     */
    public UserResponseDto rejectUser(Integer id) {
        log.info("사용자 승인 거부 서비스 시작: ID={}", id);

        Users user = usersRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("사용자를 찾을 수 없습니다: " + id));

        user.setIsApproved(false);
        Users savedUser = usersRepository.save(user);

        log.info("사용자 승인 거부 완료: ID={}, 이메일={}", savedUser.getId(), savedUser.getEmail());

        return userMapper.toResponseDto(savedUser);
    }

    // Entity 조회 메서드 (다른 서비스에서 사용)
    public Users findById(Integer userId) {
        log.info("사용자 Entity 조회 서비스 시작: userId={}", userId);
        return usersRepository.findById(userId)
                .orElseThrow(() -> new NotFoundException("사용자를 찾을 수 없습니다: " + userId));
    }

    /**
     * 이메일 중복 검증
     *
     * @param email 이메일
     */
    private void validateUniqueEmail(String email) {
        if (usersRepository.existsByEmail(email)) {
            throw new IllegalArgumentException("이미 존재하는 이메일입니다: " + email);
        }
    }

    /**
     * 휴대폰 번호 중복 검증
     *
     * @param phoneNumber 휴대폰 번호
     */
    private void validateUniquePhoneNumber(String phoneNumber) {
        if (usersRepository.existsByPhoneNumber(phoneNumber)) {
            throw new IllegalArgumentException("이미 존재하는 휴대폰 번호입니다: " + phoneNumber);
        }
    }
}
