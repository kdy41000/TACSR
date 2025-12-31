package com.skt.tacs.controller;

import java.util.Map;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import jakarta.servlet.http.HttpServletResponse;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import com.skt.tacs.exception.ParamValidator;
import com.skt.tacs.model.dto.response.ApiResponse;
import com.skt.tacs.service.AuditLogService;

/**
 * @class : AuditLogController
 * @package : com.skt.tacs.controller
 * @author : dongyoungkim
 * @see : 감사이력조회 관련 컨트롤러
 */
@Slf4j
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/auditLog")
public class AuditLogController {
    private final AuditLogService auditLogService;

    @PostMapping("/auditLogList")
    public ApiResponse<?> auditLogList(@RequestBody Map<String, Object> param) {
        var validator = ParamValidator.of(param);
        validator.rule("searchDateType", String.class, true);
        validator.rule("startDate", String.class, true);
        validator.rule("endDate", String.class, true);
        validator.rule("eventType", String.class, false);
        validator.rule("domainType", String.class, false);
        validator.rule("emsType", String.class, false);
        validator.rule("emsOrEquipIp", String.class, false);
        validator.rule("workUserId", String.class, false);
        validator.rule("workId", String.class, false);
        validator.rule("sortModel", Object.class, false);
        validator.rule("pageSize", Integer.class, false);
        validator.rule("startIndex", Integer.class, false);
        validator.rule("endIndex", Integer.class, false);
        validator.validate();
        try {
            return ApiResponse.ok(auditLogService.auditLogList(param));
        } catch (Exception e) {
            return ApiResponse.fail();
        }
    }

    @GetMapping("/downloadExcelAuditLog")
    public void downloadExcelAuditLog(@RequestParam Map<String, Object> param, HttpServletResponse response)
        throws Exception {
        var validator = ParamValidator.of(param);
        validator.rule("searchDateType", String.class, true);
        validator.rule("startDate", String.class, true);
        validator.rule("endDate", String.class, true);
        validator.rule("eventType", String.class, false);
        validator.rule("domainType", String.class, false);
        validator.rule("emsType", String.class, false);
        validator.rule("emsOrEquipIp", String.class, false);
        validator.rule("workUserId", String.class, false);
        validator.rule("workId", String.class, false);
        validator.validate();
        auditLogService.downloadExcelAuditLog(param, response);
    }

    @PostMapping("/codeListForAuditLog")
    public ApiResponse<?> codeListForAuditLog(@RequestBody Map<String, Object> param) {
        ParamValidator.of(param).validate();
        try {
            return ApiResponse.ok(auditLogService.codeListForAuditLog(param));
        } catch (Exception e) {
            return ApiResponse.fail();
        }
    }
}
