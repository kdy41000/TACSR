package com.skt.tacs.model.dto.response;

import org.springframework.http.HttpStatus;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ApiResponse<T> {
    private Boolean success;
    private String message;
    private T result;
    private Integer status;
    private String errorCode;

    public static <T> ApiResponse<T> ok() {
        return new ApiResponse<>(true, "OK", null, HttpStatus.OK.value(), null);
    }

    public static <T> ApiResponse<T> ok(T result) {
        return new ApiResponse<>(true, "OK", result, HttpStatus.OK.value(), null);
    }

    public static <T> ApiResponse<T> ok(T result, String message) {
        return new ApiResponse<>(true, message, result, HttpStatus.OK.value(), null);
    }

    public static <T> ApiResponse<T> fail() {
        return new ApiResponse<>(false, "BAD_REQUEST", null, HttpStatus.BAD_REQUEST.value(), null);
    }

    public static <T> ApiResponse<T> fail(String message) {
        return new ApiResponse<>(false, message, null, HttpStatus.BAD_REQUEST.value(), null);
    }

    public static <T> ApiResponse<T> fail(String message, HttpStatus status) {
        return new ApiResponse<>(false, message, null, status.value(), null);
    }

    public static <T> ApiResponse<T> fail(String message, HttpStatus status, String errorCode) {
        return new ApiResponse<>(false, message, null, status.value(), errorCode);
    }
}
