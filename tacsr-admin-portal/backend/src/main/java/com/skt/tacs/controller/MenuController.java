package com.skt.tacs.controller;

import java.util.Map;

import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import jakarta.servlet.http.HttpServletRequest;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import com.skt.tacs.exception.ParamValidator;
import com.skt.tacs.model.dto.response.ApiResponse;
import com.skt.tacs.service.MenuService;

/**
 * @class : MenuController
 * @package : com.skt.tacs.controller
 * @author : dongyoungkim
 * @see : 메뉴관련
 */
@Slf4j
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/menu")
public class MenuController {
    private final MenuService menuService;

    @PostMapping("/access")
    public ApiResponse<?> access(@RequestBody Map<String, Object> param, HttpServletRequest request) {
        var validator = ParamValidator.of(param);
        validator.rule("path", String.class);
        validator.rule("menuName", String.class);
        validator.rule("actionType", String.class, false);
        validator.rule("searchValue", String.class, false);
        validator.validate();
        try {
            return menuService.access(param, request);
        } catch (Exception e) {
            return ApiResponse.fail();
        }
    }

    @PostMapping("/menus")
    public ApiResponse<?> menus(HttpServletRequest request) {
        try {
            return ApiResponse.ok(menuService.menus(request));
        } catch (Exception e) {
            return ApiResponse.fail();
        }
    }
}
