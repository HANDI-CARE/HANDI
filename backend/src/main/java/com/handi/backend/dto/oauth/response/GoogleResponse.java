package com.handi.backend.dto.oauth.response;

import com.handi.backend.enums.SocialProvider;
import lombok.RequiredArgsConstructor;

import java.util.Map;

@RequiredArgsConstructor
public class GoogleResponse implements OAuth2Response {

    private final Map<String, Object> attribute;

    @Override
    public SocialProvider getSocialProvider() {
        return SocialProvider.GOOGLE;
    }

    @Override
    public String getId() {
        return attribute.get("sub").toString();
    }

    @Override
    public String getEmail() {
        return attribute.get("email").toString();
    }

    @Override
    public String getName() {
        // 한국 서비스여서 성+이름 으로 함
        // attribute.get("name").toString() // 이건 닉네임처럼 뭘 붙일 수 있음..
        return attribute.get("family_name").toString().concat(attribute.get("given_name").toString());
    }

    @Override
    public String getPhoneNumber() {
        return null;
    }

    @Override
    public String getProfileImageUrl() {
        return attribute.get("picture").toString();
    }
}
