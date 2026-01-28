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
import com.skt.tacs.service.ApiKeyService;

/**
 * @class : ApiKeyController
 * @package : com.skt.tacs.controller
 * @author : dongyoungkim
 * @see : API키관리 관련 컨트롤러
 */
@Slf4j
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/apiKey")
public class ApiKeyController {
    private final ApiKeyService apiKeyService;

    @PostMapping("/apiKeyList")
    public ApiResponse<?> apiKeyList(@RequestBody Map<String, Object> param) {
        var validator = ParamValidator.of(param);
        validator.rule("sortModel", List.class, false);
        validator.rule("pageSize", Integer.class);
        validator.rule("startIndex", Integer.class);
        validator.rule("endIndex", Integer.class);
        validator.rule("startDate", String.class);
        validator.rule("endDate", String.class);
        validator.rule("searchDateAll", Boolean.class);
        validator.rule("searchEqpEmsNm", String.class, false);
        validator.rule("searchEmsIp", String.class, false);
        validator.rule("searchActiveYn", String.class, false);
        validator.rule("searchDelYn", String.class, false);
        validator.validate();
        try {
            return ApiResponse.ok(apiKeyService.apiKeyList(param));
        } catch (Exception e) {
            return ApiResponse.fail();
        }
    }

    @GetMapping("/downloadExcelApiKeyList")
    public void downloadExcelApiKeyList(@RequestParam Map<String, Object> param, HttpServletResponse response)
        throws Exception {
        var validator = ParamValidator.of(param);
        validator.rule("startDate", String.class);
        validator.rule("endDate", String.class);
        validator.rule("searchDateAll", String.class);
        validator.rule("searchEqpEmsNm", String.class, false);
        validator.rule("searchEmsIp", String.class, false);
        validator.rule("searchActiveYn", String.class, false);
        validator.rule("searchDelYn", String.class, false);
        validator.validate();
        apiKeyService.downloadExcelApiKeyList(param, response);
    }

    @PostMapping("/getEqpEmsNm")
    public ApiResponse<?> getEqpEmsNm(@RequestBody Map<String, Object> param) {
        var validator = ParamValidator.of(param);
        validator.rule("emsIp", String.class);
        validator.validate();
        try {
            return ApiResponse.ok(apiKeyService.getEqpEmsNm(param));
        } catch (Exception e) {
            return ApiResponse.fail();
        }
    }

    @PostMapping("/apiKeyCreate")
    public ApiResponse<?> apiKeyCreate(@RequestBody Map<String, Object> param, HttpServletRequest request) {
        var validator = ParamValidator.of(param);
        validator.rule("eqpId", String.class);
        validator.rule("activeYn", String.class);
        validator.rule("ttlExpDtm", String.class);
        validator.validate();
        try {
            return ApiResponse.ok(apiKeyService.apiKeyCreate(param, request));
        } catch (Exception e) {
            return ApiResponse.fail();
        }
    }

    @PostMapping("/activeYnUpdate")
    public ApiResponse<?> activeYnUpdate(@RequestBody Map<String, Object> param, HttpServletRequest request) {
        var validator = ParamValidator.of(param);
        validator.rule("mgrId", String.class);
        validator.rule("activeYn", String.class);
        validator.validate();
        try {
            return ApiResponse.ok(apiKeyService.activeYnUpdate(param, request));
        } catch (Exception e) {
            return ApiResponse.fail();
        }
    }

    @PostMapping("/ttlExpDtmUpdate")
    public ApiResponse<?> ttlExpDtmUpdate(@RequestBody Map<String, Object> param, HttpServletRequest request) {
        var validator = ParamValidator.of(param);
        validator.rule("mgrId", String.class);
        validator.rule("ttlExpDtm", String.class);
        validator.validate();
        try {
            return ApiResponse.ok(apiKeyService.ttlExpDtmUpdate(param, request));
        } catch (Exception e) {
            return ApiResponse.fail();
        }
    }

    @PostMapping("/apiKeyDelete")
    public ApiResponse<?> apiKeyDelete(@RequestBody Map<String, Object> param, HttpServletRequest request) {
        var validator = ParamValidator.of(param);
        validator.rule("mgrId", String.class);
        validator.validate();
        try {
            return ApiResponse.ok(apiKeyService.apiKeyDelete(param, request));
        } catch (Exception e) {
            return ApiResponse.fail();
        }
    }

    @PostMapping("/apiKeyRestore")
    public ApiResponse<?> apiKeyRestore(@RequestBody Map<String, Object> param, HttpServletRequest request) {
        var validator = ParamValidator.of(param);
        validator.rule("mgrId", String.class);
        validator.validate();
        try {
            return ApiResponse.ok(apiKeyService.apiKeyRestore(param, request));
        } catch (Exception e) {
            return ApiResponse.fail();
        }
    }
}
