package com.handi.backend.converter;

import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;

@Component
public class DateTimeConverter {

    private static final String DATE_TIME_PATTERN = "yyyyMMddHHmmss";
    private static final DateTimeFormatter FORMATTER = DateTimeFormatter.ofPattern(DATE_TIME_PATTERN);

    /**
     * 문자열(yyyyMMddHHmmss)을 LocalDateTime으로 변환
     *
     * @param dateTimeString 변환할 날짜시간 문자열 (예: "20221212121212")
     * @return LocalDateTime 객체
     * @throws IllegalArgumentException 잘못된 형식의 문자열인 경우
     */
    public LocalDateTime stringToLocalDateTime(String dateTimeString) {
        if (dateTimeString == null || dateTimeString.trim().isEmpty()) {
            throw new IllegalArgumentException("날짜시간 문자열이 null이거나 비어있습니다.");
        }

        if (dateTimeString.length() != 14) {
            throw new IllegalArgumentException("날짜시간 문자열은 14자리여야 합니다. (yyyyMMddHHmmss)");
        }

        try {
            return LocalDateTime.parse(dateTimeString, FORMATTER);
        } catch (DateTimeParseException e) {
            throw new IllegalArgumentException("잘못된 날짜시간 형식입니다: " + dateTimeString, e);
        }
    }

    /**
     * LocalDateTime을 문자열(yyyyMMddHHmmss)로 변환
     *
     * @param dateTime 변환할 LocalDateTime 객체
     * @return 날짜시간 문자열 (예: "20221212121212")
     * @throws IllegalArgumentException dateTime이 null인 경우
     */
    public String localDateTimeToString(LocalDateTime dateTime) {
        if (dateTime == null) {
            throw new IllegalArgumentException("LocalDateTime이 null입니다.");
        }

        return dateTime.format(FORMATTER);
    }

    /**
     * 현재 시간을 문자열(yyyyMMddHHmmss)로 반환
     *
     * @return 현재 날짜시간 문자열
     */
    public String getCurrentDateTimeString() {
        return LocalDateTime.now().format(FORMATTER);
    }

    /**
     * 문자열이 올바른 날짜시간 형식인지 검증
     *
     * @param dateTimeString 검증할 문자열
     * @return 올바른 형식이면 true, 아니면 false
     */
    public boolean isValidDateTimeString(String dateTimeString) {
        if (dateTimeString == null || dateTimeString.length() != 14) {
            return false;
        }

        try {
            LocalDateTime.parse(dateTimeString, FORMATTER);
            return true;
        } catch (DateTimeParseException e) {
            return false;
        }
    }
}