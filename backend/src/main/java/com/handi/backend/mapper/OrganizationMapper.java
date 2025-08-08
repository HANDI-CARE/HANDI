package com.handi.backend.mapper;

import com.handi.backend.dto.organization.OrganizationRequestDto;
import com.handi.backend.dto.organization.OrganizationResponseDto;
import com.handi.backend.entity.Organizations;
import org.springframework.stereotype.Component;

@Component
public class OrganizationMapper {

    public OrganizationResponseDto toResponseDto(Organizations organization) {
        return new OrganizationResponseDto(
                organization.getId(),
                organization.getName(),
                organization.getBreakfastTime(),
                organization.getLunchTime(),
                organization.getDinnerTime(),
                organization.getSleepTime(),
                organization.getCreatedAt(),
                organization.getUpdatedAt()
        );
    }

    public Organizations toEntity(OrganizationRequestDto requestDto) {
        Organizations organization = new Organizations();
        organization.setName(requestDto.getName());
        organization.setBreakfastTime(requestDto.getBreakfastTime());
        organization.setLunchTime(requestDto.getLunchTime());
        organization.setDinnerTime(requestDto.getDinnerTime());
        organization.setSleepTime(requestDto.getSleepTime());
        return organization;
    }

    public void updateEntity(Organizations organization, OrganizationRequestDto requestDto) {
        organization.setName(requestDto.getName());
        organization.setBreakfastTime(requestDto.getBreakfastTime());
        organization.setLunchTime(requestDto.getLunchTime());
        organization.setDinnerTime(requestDto.getDinnerTime());
        organization.setSleepTime(requestDto.getSleepTime());
    }
}