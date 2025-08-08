package com.handi.backend.converter;

import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;

@Component
public class DateTimeConverter {

    private static final String DATE_TIME_PATTERN = "yyyyMMddHHmmss";
    private static final String DATE_PATTERN = "yyyyMMdd";
    private static final String TIME_PATTERN = "HHmmss";

    private static final DateTimeFormatter DATE_TIME_FORMATTER = DateTimeFormatter.ofPattern(DATE_TIME_PATTERN);
    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern(DATE_PATTERN);
    private static final DateTimeFormatter TIME_FORMATTER = DateTimeFormatter.ofPattern(TIME_PATTERN);

    // --- 기존 LocalDateTime 기능 ---

    public LocalDateTime stringToLocalDateTime(String dateTimeString) {
        if (dateTimeString == null || dateTimeString.trim().isEmpty()) {
            throw new IllegalArgumentException("날짜시간 문자열이 null이거나 비어있습니다.");
        }

        if (dateTimeString.length() != 14) {
            throw new IllegalArgumentException("날짜시간 문자열은 14자리여야 합니다. (yyyyMMddHHmmss)");
        }

        try {
            return LocalDateTime.parse(dateTimeString, DATE_TIME_FORMATTER);
        } catch (DateTimeParseException e) {
            throw new IllegalArgumentException("잘못된 날짜시간 형식입니다: " + dateTimeString, e);
        }
    }

    public String localDateTimeToString(LocalDateTime dateTime) {
        if (dateTime == null) {
            throw new IllegalArgumentException("LocalDateTime이 null입니다.");
        }

        return dateTime.format(DATE_TIME_FORMATTER);
    }

    public String getCurrentDateTimeString() {
        return LocalDateTime.now().format(DATE_TIME_FORMATTER);
    }

    public boolean isValidDateTimeString(String dateTimeString) {
        if (dateTimeString == null || dateTimeString.length() != 14) {
            return false;
        }

        try {
            LocalDateTime.parse(dateTimeString, DATE_TIME_FORMATTER);
            return true;
        } catch (DateTimeParseException e) {
            return false;
        }
    }

    // --- LocalDate 기능 ---

    public LocalDate stringToLocalDate(String dateString) {
        if (dateString == null || dateString.trim().isEmpty()) {
            throw new IllegalArgumentException("날짜 문자열이 null이거나 비어있습니다.");
        }

        if (dateString.length() != 8) {
            throw new IllegalArgumentException("날짜 문자열은 8자리여야 합니다. (yyyyMMdd)");
        }

        try {
            return LocalDate.parse(dateString, DATE_FORMATTER);
        } catch (DateTimeParseException e) {
            throw new IllegalArgumentException("잘못된 날짜 형식입니다: " + dateString, e);
        }
    }

    public String localDateToString(LocalDate date) {
        if (date == null) {
            throw new IllegalArgumentException("LocalDate가 null입니다.");
        }

        return date.format(DATE_FORMATTER);
    }

    public String getCurrentDateString() {
        return LocalDate.now().format(DATE_FORMATTER);
    }

    public boolean isValidDateString(String dateString) {
        if (dateString == null || dateString.length() != 8) {
            return false;
        }

        try {
            LocalDate.parse(dateString, DATE_FORMATTER);
            return true;
        } catch (DateTimeParseException e) {
            return false;
        }
    }

    // --- LocalTime 기능 추가 ---

    /**
     * 문자열(HHmmss)을 LocalTime으로 변환
     */
    public LocalTime stringToLocalTime(String timeString) {
        if (timeString == null || timeString.trim().isEmpty()) {
            throw new IllegalArgumentException("시간 문자열이 null이거나 비어있습니다.");
        }

        if (timeString.length() != 6) {
            throw new IllegalArgumentException("시간 문자열은 6자리여야 합니다. (HHmmss)");
        }

        try {
            return LocalTime.parse(timeString, TIME_FORMATTER);
        } catch (DateTimeParseException e) {
            throw new IllegalArgumentException("잘못된 시간 형식입니다: " + timeString, e);
        }
    }

    /**
     * LocalTime을 문자열(HHmmss)로 변환
     */
    public String localTimeToString(LocalTime time) {
        if (time == null) {
            throw new IllegalArgumentException("LocalTime이 null입니다.");
        }

        return time.format(TIME_FORMATTER);
    }

    /**
     * 현재 시간을 문자열(HHmmss)로 반환
     */
    public String getCurrentTimeString() {
        return LocalTime.now().format(TIME_FORMATTER);
    }

    /**
     * 문자열이 올바른 HHmmss 시간 형식인지 검증
     */
    public boolean isValidTimeString(String timeString) {
        if (timeString == null || timeString.length() != 6) {
            return false;
        }

        try {
            LocalTime.parse(timeString, TIME_FORMATTER);
            return true;
        } catch (DateTimeParseException e) {
            return false;
        }
    }
}
