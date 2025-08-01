package com.handi.backend.enums;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonValue;
import org.springframework.core.convert.converter.Converter;
import org.springframework.stereotype.Component;

/**
 * 정렬 순서 enum
 * ASC, asc, DESC, desc 대소문자를 가리지 않음
 */
public enum SortDirection {
    ASC("asc"),
    DESC("desc");

    private final String value;

    SortDirection(String value) {
        this.value = value;
    }

    /**
     * JJSON 직렬화시 문자열 값 반환
     * @return
     */
    @JsonValue
    public String getValue() {
        return value;
    }
}
