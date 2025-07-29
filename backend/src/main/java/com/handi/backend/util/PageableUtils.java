package com.handi.backend.util;

import com.handi.backend.enums.SortDirection;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;

/**
 * 페이징 관련 유틸리티 클래스
 */
public class PageableUtils {

    /**
     * 페이징 및 정렬 정보로 Pageable 객체 생성
     *
     * @param page          페이지 번호 (0부터 시작)
     * @param size          페이지 크기  
     * @param sortBy        정렬 필드명
     * @param sortDirection 정렬 방향
     * @return Pageable 객체
     */
    public static Pageable createPageable(int page, int size, String sortBy, SortDirection sortDirection) {
        Sort sort = Sort.by(
                sortDirection == SortDirection.DESC ? Sort.Direction.DESC : Sort.Direction.ASC, 
                sortBy
        );
        return PageRequest.of(page, size, sort);
    }

    /**
     * 기본 정렬(ASC)로 Pageable 객체 생성
     *
     * @param page   페이지 번호
     * @param size   페이지 크기
     * @param sortBy 정렬 필드명
     * @return Pageable 객체
     */
    public static Pageable createPageable(int page, int size, String sortBy) {
        return createPageable(page, size, sortBy, SortDirection.ASC);
    }

    /**
     * 정렬 없이 Pageable 객체 생성
     *
     * @param page 페이지 번호
     * @param size 페이지 크기
     * @return Pageable 객체
     */
    public static Pageable createPageable(int page, int size) {
        return PageRequest.of(page, size);
    }
}