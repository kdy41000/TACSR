package com.skt.tacs.controller;

import java.util.List;
import java.util.Map;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import com.skt.tacs.exception.ParamValidator;
import com.skt.tacs.model.dto.response.ApiResponse;
import com.skt.tacs.service.SystemService;

/**
 * @class : SystemController
 * @package : com.skt.tacs.controller
 * @author : dongyoungkim
 * @see : 연동EMS관리 관련 컨트롤러
 */
@Slf4j
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/system")
public class SystemController {
    private final SystemService systemService;

    @PostMapping("/systemList")
    public ApiResponse<?> systemList(@RequestBody Map<String, Object> param) {
        var validator = ParamValidator.of(param);
        validator.rule("sortModel", List.class, false);
        validator.rule("pageSize", Integer.class);
        validator.rule("startIndex", Integer.class);
        validator.rule("endIndex", Integer.class);
        validator.rule("searchMtsoId", String.class, false);
        validator.rule("searchEqpClId", String.class, false);
        validator.rule("searchEqpInfo", String.class, false);
        validator.rule("searchConnYn", String.class, false);
        validator.rule("searchExpFuncUseYn", String.class, false);
        validator.validate();
        try {
            return ApiResponse.ok(systemService.systemList(param));
        } catch (Exception e) {
            return ApiResponse.fail();
        }
    }

    @GetMapping("/downloadExcelSystemList")
    public void downloadExcelSystemList(@RequestParam Map<String, Object> param, HttpServletResponse response)
            throws Exception {
        var validator = ParamValidator.of(param);
        validator.rule("searchMtsoId", String.class, false);
        validator.rule("searchEqpClId", String.class, false);
        validator.rule("searchEqpInfo", String.class, false);
        validator.rule("searchConnYn", String.class, false);
        validator.rule("searchExpFuncUseYn", String.class, false);
        validator.validate();
        systemService.downloadExcelSystemList(param, response);
    }

    @PostMapping("/updateExpFuncUseYn")
    public ApiResponse<?> updateExpFuncUseYn(@RequestBody Map<String, Object> param, HttpServletRequest request) {
        var validator = ParamValidator.of(param);
        validator.rule("expFuncUseYn", String.class, false);
        validator.rule("eqpId", String.class, false);
        validator.validate();
        try {
            return ApiResponse.ok(systemService.updateExpFuncUseYn(param, request));
        } catch (Exception e) {
            return ApiResponse.fail();
        }
    }

    @PostMapping("/makeKey")
    public ApiResponse<?> makeKey(@RequestBody Map<String, Object> param, HttpServletRequest request) {
        var validator = ParamValidator.of(param);
        validator.rule("eqpId", String.class, false);
        validator.rule("repIpAddr", String.class, false);
        validator.validate();
        try {
            return ApiResponse.ok(systemService.makeKey(param, request));
        } catch (Exception e) {
            return ApiResponse.fail();
        }
    }

    @PostMapping("/deleteKey")
    public ApiResponse<?> deleteKey(@RequestBody Map<String, Object> param, HttpServletRequest request) {
        var validator = ParamValidator.of(param);
        validator.rule("eqpId", String.class, false);
        validator.rule("workMqNm", String.class, false);
        validator.rule("realMqNm", String.class, false);
        validator.validate();
        try {
            return ApiResponse.ok(systemService.deleteKey(param, request));
        } catch (Exception e) {
            return ApiResponse.fail();
        }
    }

    @PostMapping("/systemHistoryList")
    public ApiResponse<?> systemHistoryList(@RequestBody Map<String, Object> param) {
        var validator = ParamValidator.of(param);
        validator.rule("sortModel", List.class, false);
        validator.rule("pageSize", Integer.class);
        validator.rule("startIndex", Integer.class);
        validator.rule("endIndex", Integer.class);
        validator.rule("lnkgEqpIp", String.class, false);
        validator.rule("startDate", String.class, false);
        validator.rule("endDate", String.class, false);
        validator.validate();
        try {
            return ApiResponse.ok(systemService.systemHistoryList(param));
        } catch (Exception e) {
            return ApiResponse.fail();
        }
    }
}
