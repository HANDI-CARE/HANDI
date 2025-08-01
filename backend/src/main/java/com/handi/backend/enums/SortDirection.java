package com.handi.backend.enums;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonValue;
import org.springframework.core.convert.converter.Converter;
import org.springframework.stereotype.Component;

/**
 * 정렬 순서 enum
 * 대소문자를 가리지 않고 sort direction이 동일한 경우 같게 처리함
 */
public enum SortDirection {
    ASC("asc"),
    DESC("desc");

    private final String value;

    SortDirection(String value) {
        this.value = value;
    }

    @JsonValue
    public String getValue() {
        return value;
    }

    /**
     * spring이 요청 파라미터를 enum으로 변환할 때 사용
     * @param value 문자열
     * @return SortDirection
     */
    @JsonCreator
    public static SortDirection fromString(String value) {
        if (value == null) {
            return ASC;
        }

        for (SortDirection direction : SortDirection.values()) {
            if (direction.value.equalsIgnoreCase(value) ||
                direction.name().equalsIgnoreCase(value)) {
                return direction;
            }
        }

        throw new IllegalArgumentException("적절하지 않은 정렬 순서입니다: " + value +
                "\n asc, desc, ASC, DESC만 가능합니다");
    }
}
