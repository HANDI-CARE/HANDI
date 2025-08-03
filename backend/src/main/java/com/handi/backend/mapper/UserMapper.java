package com.handi.backend.mapper;

import com.handi.backend.dto.user.UserRequestDto;
import com.handi.backend.dto.user.UserResponseDto;
import com.handi.backend.entity.Users;
import org.springframework.stereotype.Component;

@Component
public class UserMapper {
    public UserResponseDto toResponseDto(Users user) {
        return new UserResponseDto(
                user.getId(),
                user.getOrganizationId(),
                user.getIsApproved(),
                user.getRole(),
                user.getEmail(),
                user.getName(),
                user.getPhoneNumber(),
                user.getProfileImageUrl(),
                user.getAddress(),
                user.getFcmToken(),
                user.getCreatedAt(),
                user.getUpdatedAt()
        );
    }

    public Users toEntity(UserRequestDto requestDto) {
        Users user = new Users();

        user.setOrganizationId(requestDto.getOrganizationId());
        user.setIsApproved(requestDto.getIsApproved());
        user.setRole(requestDto.getRole());

        user.setEmail(requestDto.getEmail());
        user.setName(requestDto.getUsername());
        user.setPhoneNumber(requestDto.getPhoneNumber());
        user.setProfileImageUrl(requestDto.getProfileImageUrl());
        user.setAddress(requestDto.getAddress());

        user.setFcmToken(requestDto.getFcmToken());

        return user;
    }

    public void updateEntity(Users user, UserRequestDto requestDto) {
        user.setOrganizationId(requestDto.getOrganizationId());
        user.setIsApproved(requestDto.getIsApproved());
        user.setRole(requestDto.getRole());

        user.setEmail(requestDto.getEmail());
        user.setName(requestDto.getUsername());
        user.setPhoneNumber(requestDto.getPhoneNumber());
        user.setProfileImageUrl(requestDto.getProfileImageUrl());
        user.setAddress(requestDto.getAddress());

        user.setFcmToken(requestDto.getFcmToken());
    }
}