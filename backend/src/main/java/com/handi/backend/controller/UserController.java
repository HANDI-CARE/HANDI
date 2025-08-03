package com.handi.backend.controller;

import com.handi.backend.dto.common.CommonResponseDto;
import com.handi.backend.dto.common.PageResponseDto;
import com.handi.backend.dto.user.UserRequestDto;
import com.handi.backend.dto.user.UserResponseDto;
import com.handi.backend.entity.Users;
import com.handi.backend.enums.SortDirection;
import com.handi.backend.service.UserService;
import com.handi.backend.util.PageableUtils;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/users")
@RequiredArgsConstructor
@Slf4j
@Validated
@Tag(name = "Users", description = "공통 사용자 기능")
public class UserController {

    private final UserService userService;

    @GetMapping("/me")
    @Operation(summary = "내 정보 조회", description = "현재 로그인한 사용자의 정보를 조회합니다.")
    @ApiResponses({@ApiResponse(responseCode = "200", description = "조회 성공")})
    @PreAuthorize("hasRole('ADMIN') or hasRole('EMPLOYEE') or hasRole('GUARDIAN')")
    public ResponseEntity<CommonResponseDto<UserResponseDto>> getUserMe(UserDetails userDetails) {
        log.info("내 정보 조회 요청: {}", userDetails.getUsername());
        UserResponseDto user = userService.getByEmail(userDetails.getUsername());
        return ResponseEntity.ok().body(CommonResponseDto.success(user));
    }

    @PutMapping("/me")
    @Operation(summary = "내 정보 수정", description = "현재 로그인한 사용자의 정보를 수정합니다.")
    @ApiResponses({@ApiResponse(responseCode = "200", description = "수정 성공")})
    @PreAuthorize("hasRole('ADMIN') or hasRole('EMPLOYEE') or hasRole('GUARDIAN')")
    public ResponseEntity<CommonResponseDto<UserResponseDto>> updateUserMe(
            UserDetails userDetails,
            @Valid
            @RequestBody
            UserRequestDto requestDto) {
        log.info("내 정보 수정 요청: email={}, requestDto={}", userDetails.getUsername(), requestDto);
        UserResponseDto user = userService.updateByEmail(userDetails.getUsername(), requestDto);
        return ResponseEntity.ok().body(CommonResponseDto.success("정보가 성공적으로 수정되었습니다", user));
    }



}
