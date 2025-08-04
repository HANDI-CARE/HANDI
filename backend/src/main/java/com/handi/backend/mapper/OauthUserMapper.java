package com.handi.backend.mapper;

import com.handi.backend.dto.oauthUser.OauthUserResponseDto;
import com.handi.backend.entity.OauthUsers;
import org.springframework.stereotype.Component;

@Component
public class OauthUserMapper {
    public OauthUserResponseDto toResponseDto(OauthUsers oauthUser) {
        return new OauthUserResponseDto(
                oauthUser.getId(),
                oauthUser.getName(),
                oauthUser.getEmail(),
                oauthUser.getPhoneNumber(),
                oauthUser.getProfileImageUrl(),
                oauthUser.getCreatedAt()
        );
    }
}