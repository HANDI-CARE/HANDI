package com.handi.backend.enums;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonValue;
import lombok.AllArgsConstructor;
import lombok.Getter;


@Getter
@AllArgsConstructor
public enum Level {
    HIGH("HIGH", 1),
    MEDIUM("MEDIUM", 2),
    LOW("LOW", 3);


    private final String value;
    private final Integer code;


    // 역직렬화: JSON → enum
    @JsonCreator
    public static Level fromLevel(int code) {
        for (Level level : values()) {
            if (level.code == code) {
                return level;
            }
        }
        throw new IllegalArgumentException("Unknown level: " + code);
    }

    // 직렬화: enum -> JSON
    @JsonValue
    public String getValue() {
        return value;
    }
}
