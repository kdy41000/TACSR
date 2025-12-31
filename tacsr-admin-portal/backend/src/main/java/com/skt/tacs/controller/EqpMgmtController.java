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
import com.skt.tacs.service.EqpMgmtService;

/**
 * @class : EqpMgmtController
 * @package : com.skt.tacs.controller
 * @author : dongyoungkim
 * @see : 연동장비관리 관련 컨트롤러
 */
@Slf4j
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/eqpMgmt")
public class EqpMgmtController {
    private final EqpMgmtService eqpMgmtService;

    @PostMapping("/eqpList")
    public ApiResponse<?> eqpList(@RequestBody Map<String, Object> param) {
        var validator = ParamValidator.of(param);
        validator.rule("sortModel", List.class, false);
        validator.rule("pageSize", Integer.class);
        validator.rule("startIndex", Integer.class);
        validator.rule("endIndex", Integer.class);
        validator.rule("searchMtsoId", String.class, false);
        validator.rule("searchEqpClId", String.class, false);
        validator.rule("searchEqpNm", String.class, false);
        validator.rule("searchRepIpAddr", String.class, false);
        validator.rule("searchEqpTypCd", String.class, false);
        validator.validate();
        try {
            return ApiResponse.ok(eqpMgmtService.eqpList(param));
        } catch (Exception e) {
            return ApiResponse.fail();
        }
    }

    @GetMapping("/downloadExcelEqpList")
    public void downloadExcelEqpList(@RequestParam Map<String, Object> param, HttpServletResponse response)
            throws Exception {
        var validator = ParamValidator.of(param);
        validator.rule("searchMtsoId", String.class, false);
        validator.rule("searchEqpClId", String.class, false);
        validator.rule("searchEqpNm", String.class, false);
        validator.rule("searchRepIpAddr", String.class, false);
        validator.rule("searchEqpTypCd", String.class, false);
        validator.validate();
        eqpMgmtService.downloadExcelEqpList(param, response);
    }

    @PostMapping("/checkIp")
    public ApiResponse<?> checkIp(@RequestBody Map<String, Object> param) {
        var validator = ParamValidator.of(param);
        validator.rule("eqpId", String.class, false);
        validator.rule("repIpAddr", String.class);
        validator.rule("repIpAddr1", String.class, false);
        validator.rule("repIpAddr2", String.class, false);
        validator.rule("repIpAddr3", String.class, false);
        validator.rule("repIpAddr4", String.class, false);
        validator.rule("repIpAddr5", String.class, false);
        validator.validate();
        try {
            return ApiResponse.ok(eqpMgmtService.checkIp(param));
        } catch (Exception e) {
            return ApiResponse.fail();
        }
    }

    @PostMapping("/eqpMgmtCreate")
    public ApiResponse<?> eqpMgmtCreate(@RequestBody Map<String, Object> param, HttpServletRequest request) {
        var validator = ParamValidator.of(param);
        validator.rule("status", String.class);
        validator.rule("eqpTypCd", String.class);
        validator.rule("eqpNm", String.class);
        validator.rule("eqpEmsNm", String.class);
        validator.rule("eqpSclId", String.class);
        validator.rule("srvcNetCd", String.class);
        validator.rule("mnftBpId", String.class);
        validator.rule("splyBpId", String.class);
        validator.rule("repIpAddr", String.class);
        validator.rule("repIpAddr1", String.class, false);
        validator.rule("repIpAddr2", String.class, false);
        validator.rule("repIpAddr3", String.class, false);
        validator.rule("repIpAddr4", String.class, false);
        validator.rule("repIpAddr5", String.class, false);
        validator.rule("emsEqpId", String.class, false);
        validator.rule("eqpClId", String.class);
        validator.rule("eqpClNm", String.class);
        validator.rule("mtsoId", String.class);
        validator.rule("mtsoNm", String.class);
        validator.rule("level", String.class, false);
        validator.validate();
        try {
            return ApiResponse.ok(eqpMgmtService.eqpMgmtCreate(param, request));
        } catch (Exception e) {
            return ApiResponse.fail();
        }
    }

    @PostMapping("/eqpMgmtModify")
    public ApiResponse<?> eqpMgmtModify(@RequestBody Map<String, Object> param, HttpServletRequest request) {
        var validator = ParamValidator.of(param);
        validator.rule("status", String.class);
        validator.rule("eqpId", String.class);
        validator.rule("eqpTypCd", String.class);
        validator.rule("eqpNm", String.class);
        validator.rule("eqpEmsNm", String.class);
        validator.rule("eqpSclId", String.class);
        validator.rule("srvcNetCd", String.class);
        validator.rule("mnftBpId", String.class);
        validator.rule("splyBpId", String.class);
        validator.rule("repIpAddr", String.class);
        validator.rule("repIpAddr1", String.class, false);
        validator.rule("repIpAddr2", String.class, false);
        validator.rule("repIpAddr3", String.class, false);
        validator.rule("repIpAddr4", String.class, false);
        validator.rule("repIpAddr5", String.class, false);
        validator.rule("emsEqpId", String.class, false);
        validator.rule("eqpClId", String.class);
        validator.rule("eqpClNm", String.class);
        validator.rule("mtsoId", String.class);
        validator.rule("mtsoNm", String.class);
        validator.rule("level", String.class, false);
        validator.validate();
        try {
            return ApiResponse.ok(eqpMgmtService.eqpMgmtModify(param, request));
        } catch (Exception e) {
            return ApiResponse.fail();
        }
    }

    @PostMapping("/eqpMgmtDelete")
    public ApiResponse<?> eqpMgmtDelete(@RequestBody Map<String, Object> param, HttpServletRequest request) {
        var validator = ParamValidator.of(param);
        validator.rule("eqpId", String.class, false);
        validator.validate();
        try {
            return ApiResponse.ok(eqpMgmtService.eqpMgmtDelete(param, request));
        } catch (Exception e) {
            return ApiResponse.fail();
        }
    }
}
