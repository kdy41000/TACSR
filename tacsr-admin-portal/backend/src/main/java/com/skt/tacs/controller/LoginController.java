package com.skt.tacs.controller;

import java.util.Map;

import org.springframework.web.bind.annotation.CookieValue;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import com.skt.tacs.exception.ParamValidator;
import com.skt.tacs.model.dto.response.ApiResponse;
import com.skt.tacs.service.LoginService;

/**
 * @class : LoginController
 * @package : com.skt.tacs.controller
 * @author : dongyoungkim
 * @see : 로그인 관련 컨트롤러
 */
@Slf4j
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/login")
public class LoginController {
    private final LoginService loginService;

    @PostMapping("/loginCheck")
    public ApiResponse<?> loginCheck(@RequestBody Map<String, Object> param) {
        var validator = ParamValidator.of(param);
        validator.rule("userId", String.class);
        validator.validate();
        try {
            return loginService.loginCheck(param);
        } catch (Exception e) {
            return ApiResponse.fail();
        }
    }

    @PostMapping("/loginProc")
    public ApiResponse<?> loginProc(@RequestBody Map<String, Object> param, HttpServletResponse response) {
        var validator = ParamValidator.of(param);
        validator.rule("userId", String.class);
        validator.rule("userPw", String.class);
        validator.rule("loginType", String.class);
        validator.validate();
        try {
            return loginService.loginProc(param, response);
        } catch (Exception e) {
            return ApiResponse.fail();
        }
    }

    @PostMapping("/validateToken")
    public ApiResponse<?> validateToken(HttpServletRequest request, HttpServletResponse response) {
        try {
            return loginService.validateToken(request, response);
        } catch (Exception e) {
            return ApiResponse.fail();
        }
    }

    @PostMapping("/logout")
    public ApiResponse<?> logout(@CookieValue("accessToken") String token, HttpServletResponse response) {
        try {
            return loginService.logout(token, response);
        } catch (Exception e) {
            return ApiResponse.fail();
        }
    }
}
