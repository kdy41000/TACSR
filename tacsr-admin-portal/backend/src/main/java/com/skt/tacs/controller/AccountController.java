package com.skt.tacs.controller;

import java.util.List;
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
import com.skt.tacs.service.AccountService;

/**
 * @class : AccountController
 * @package : com.skt.tacs.controller
 * @author : dongyoungkim
 * @see : 사용자관리 관련 컨트롤러
 */
@Slf4j
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/account")
public class AccountController {
    private final AccountService accountService;

    @PostMapping("/logMgmtList")
    public ApiResponse<?> logMgmtList(@RequestBody Map<String, Object> param) {
        var validator = ParamValidator.of(param);
        validator.rule("sortModel", List.class, false);
        validator.rule("pageSize", Integer.class);
        validator.rule("startIndex", Integer.class);
        validator.rule("endIndex", Integer.class);
        validator.rule("searchType", String.class, false);
        validator.rule("searchValue", String.class, false);
        validator.rule("startDate", String.class, false);
        validator.rule("endDate", String.class, false);
        validator.validate();
        try {
            return ApiResponse.ok(accountService.logMgmtList(param));
        } catch (Exception e) {
            return ApiResponse.fail();
        }
    }

    @PostMapping("/statisticsList")
    public ApiResponse<?> statisticsList(@RequestBody Map<String, Object> param) {
        var validator = ParamValidator.of(param);
        validator.rule("sortModel", List.class, false);
        validator.rule("pageSize", Integer.class);
        validator.rule("startIndex", Integer.class);
        validator.rule("endIndex", Integer.class);
        validator.rule("searchType", String.class, false);
        validator.rule("searchValue", String.class, false);
        validator.rule("dateType", String.class, false);
        validator.rule("startDate", String.class, false);
        validator.rule("endDate", String.class, false);
        validator.rule("chkUser", Boolean.class, false);
        validator.rule("chkMenu", Boolean.class, false);
        validator.rule("chkIp", Boolean.class, false);
        validator.validate();
        try {
            return ApiResponse.ok(accountService.statisticsList(param));
        } catch (Exception e) {
            return ApiResponse.fail();
        }
    }

    @PostMapping("/accountMgmtList")
    public ApiResponse<?> accountMgmtList(@RequestBody Map<String, Object> param) {
        var validator = ParamValidator.of(param);
        validator.rule("sortModel", List.class, false);
        validator.rule("pageSize", Integer.class);
        validator.rule("startIndex", Integer.class);
        validator.rule("endIndex", Integer.class);
        validator.rule("userLevel", String.class, false);
        validator.rule("searchOrgNm", String.class, false);
        validator.rule("searchType", String.class, false);
        validator.rule("searchValue", String.class, false);
        validator.rule("passYn", String.class, false);
        validator.validate();
        try {
            return ApiResponse.ok(accountService.accountMgmtList(param));
        } catch (Exception e) {
            return ApiResponse.fail();
        }
    }

    @PostMapping("/initLoginFailCnt")
    public ApiResponse<?> initLoginFailCnt(@RequestBody Map<String, Object> param) {
        var validator = ParamValidator.of(param);
        validator.rule("userId", String.class);
        validator.rule("loginFailCnt", Integer.class);
        validator.validate();
        try {
            return ApiResponse.ok(accountService.initLoginFailCnt(param));
        } catch (Exception e) {
            return ApiResponse.fail();
        }
    }

    @PostMapping("/accountMgmtDelete")
    public ApiResponse<?> accountMgmtDelete(@RequestBody Map<String, Object> param) {
        var validator = ParamValidator.of(param);
        validator.rule("userId", String.class);
        validator.validate();
        try {
            return ApiResponse.ok(accountService.accountMgmtDelete(param));
        } catch (Exception e) {
            return ApiResponse.fail();
        }
    }

    @PostMapping("/accountMgmtModify")
    public ApiResponse<?> accountMgmtModify(@RequestBody Map<String, Object> param) {
        var validator = ParamValidator.of(param);
        validator.rule("tacsAuth", String.class);
        validator.rule("userId", String.class);
        validator.validate();
        try {
            return ApiResponse.ok(accountService.accountMgmtModify(param));
        } catch (Exception e) {
            return ApiResponse.fail();
        }
    }

    @GetMapping("/downloadExcelAccountMgmt")
    public void downloadExcelAccountMgmt(@RequestParam Map<String, Object> param, HttpServletResponse response)
            throws Exception {
        var validator = ParamValidator.of(param);
        validator.rule("userLevel", String.class, false);
        validator.rule("searchOrgNm", String.class, false);
        validator.rule("searchType", String.class, false);
        validator.rule("searchValue", String.class, false);
        validator.rule("passYn", String.class, false);
        validator.validate();
        accountService.downloadExcelAccountMgmt(param, response);
    }

    @PostMapping("/authMgmtList")
    public ApiResponse<?> authMgmtList(@RequestBody Map<String, Object> param) {
        var validator = ParamValidator.of(param);
        validator.rule("authLevel", String.class, false);
        validator.rule("menuName", String.class, false);
        validator.validate();
        try {
            return ApiResponse.ok(accountService.authMgmtList(param));
        } catch (Exception e) {
            return ApiResponse.fail();
        }
    }

    @PostMapping("/authMgmtModify")
    public ApiResponse<?> authMgmtModify(@RequestBody Map<String, Object> param) {
        var validator = ParamValidator.of(param);
        validator.rule("lists", List.class, true);
        validator.validate();
        try {
            return ApiResponse.ok(accountService.authMgmtModify(param));
        } catch (Exception e) {
            return ApiResponse.fail();
        }
    }
}
