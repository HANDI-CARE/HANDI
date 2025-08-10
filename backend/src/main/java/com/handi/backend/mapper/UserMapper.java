package com.handi.backend.mapper;

import com.handi.backend.converter.DateTimeConverter;
import com.handi.backend.dto.user.UserRequestDto;
import com.handi.backend.dto.user.UserResponseDto;
import com.handi.backend.entity.Users;
import org.springframework.stereotype.Component;

@Component
public class UserMapper {

    private DateTimeConverter dateTimeConverter;
    public UserResponseDto toResponseDto(Users user) {
        return new UserResponseDto(
                user.getId(),
                user.getOauthUser().getId(),
                user.getOrganizationId(),
                user.getIsApproved(),
                user.getRole(),
                user.getName(),
                user.getEmail(),
                user.getPhoneNumber(),
                user.getProfileImageUrl(),
                user.getAddress(),
                user.getFcmToken(),
                dateTimeConverter.localDateTimeToString(user.getCreatedAt()),
                dateTimeConverter.localDateTimeToString(user.getUpdatedAt()),
                false
        );
    }

    public Users toEntity(UserRequestDto requestDto) {
        Users user = new Users();

        user.setOrganizationId(requestDto.getOrganizationId());
        user.setRole(requestDto.getRole());

        user.setName(requestDto.getName());
        user.setPhoneNumber(requestDto.getPhoneNumber());
        user.setProfileImageUrl(requestDto.getProfileImageUrl());
//        user.setAddress(requestDto.getAddress());
//        user.setFcmToken(requestDto.getFcmToken());

        return user;
    }

    public void updateEntity(Users user, UserRequestDto requestDto) {
        user.setOrganizationId(requestDto.getOrganizationId());
        user.setRole(requestDto.getRole());

        user.setName(requestDto.getName());
        user.setPhoneNumber(requestDto.getPhoneNumber());
        user.setProfileImageUrl(requestDto.getProfileImageUrl());
//        user.setAddress(requestDto.getAddress());
//        user.setFcmToken(requestDto.getFcmToken());
    }
}