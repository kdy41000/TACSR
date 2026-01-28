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
import com.skt.tacs.service.RmApprovalService;

/**
 * @class : RmApprovalController
 * @package : com.skt.tacs.controller
 * @author : dongyoungkim
 * @see : RM승인정보전송관리 관련 컨트롤러
 */
@Slf4j
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/rmApproval")
public class RmApprovalController {
    private final RmApprovalService rmApprovalService;

    @PostMapping("/eqpClList")
    public ApiResponse<?> eqpClList() {
        try {
            return ApiResponse.ok(rmApprovalService.eqpClList());
        } catch (Exception e) {
            return ApiResponse.fail();
        }
    }

    @PostMapping("/rmStatisticList")
    public ApiResponse<?> rmStatisticList(@RequestBody Map<String, Object> param) {
        var validator = ParamValidator.of(param);
        validator.rule("startDate", String.class);
        validator.rule("endDate", String.class);
        validator.validate();
        try {
            return ApiResponse.ok(rmApprovalService.rmStatisticList(param));
        } catch (Exception e) {
            return ApiResponse.fail();
        }
    }

    @PostMapping("/rmApprovalList")
    public ApiResponse<?> rmApprovalList(@RequestBody Map<String, Object> param) {
        var validator = ParamValidator.of(param);
        validator.rule("sortModel", List.class, false);
        validator.rule("pageSize", Integer.class);
        validator.rule("startIndex", Integer.class);
        validator.rule("endIndex", Integer.class);
        validator.rule("searchVendorId", String.class, false);
        validator.rule("searchEqpCl", String.class, false);
        validator.rule("searchValue", String.class, false);
        validator.rule("oprrId", String.class, false);
        validator.rule("rmTypeCd", String.class, false);
        validator.rule("startDate", String.class, false);
        validator.rule("endDate", String.class, false);
        validator.validate();
        try {
            return ApiResponse.ok(rmApprovalService.rmApprovalList(param));
        } catch (Exception e) {
            return ApiResponse.fail();
        }
    }

    @PostMapping("/send")
    public ApiResponse<?> send(@RequestBody Map<String, Object> param, HttpServletRequest request) {
        var validator = ParamValidator.of(param);
        validator.rule("rmUnqId", String.class, false);
        validator.rule("rmTypCd", String.class);
        validator.rule("rmAprvList", Object.class, false);
        validator.rule("rmOprrId", String.class, false);
        validator.rule("rmAprvWorkStaDate", String.class, false);
        validator.rule("rmAprvWorkEndDate", String.class, false);
        validator.rule("passwd", String.class);
        validator.validate();
        try {
            return ApiResponse.ok(rmApprovalService.send(param, request));
        } catch (Exception e) {
            return ApiResponse.fail();
        }
    }

    @PostMapping("/rmHistoryList")
    public ApiResponse<?> rmHistoryList(@RequestBody Map<String, Object> param) {
        var validator = ParamValidator.of(param);
        validator.rule("sortModel", List.class, false);
        validator.rule("pageSize", Integer.class);
        validator.rule("startIndex", Integer.class);
        validator.rule("endIndex", Integer.class);
        validator.rule("rmTypeCd", String.class, false);
        validator.rule("rmStatus", String.class, false);
        validator.rule("searchRmUnqId", String.class, false);
        validator.rule("searchText", String.class, false);
        validator.rule("startDate", String.class);
        validator.rule("endDate", String.class);
        validator.validate();
        try {
            return ApiResponse.ok(rmApprovalService.rmHistoryList(param));
        } catch (Exception e) {
            return ApiResponse.fail();
        }
    }

    @GetMapping("/downloadExcelRmHistory")
    public void downloadExcelRmHistory(@RequestParam Map<String, Object> param, HttpServletResponse response)
            throws Exception {
        var validator = ParamValidator.of(param);
        validator.rule("rmTypeCd", String.class, false);
        validator.rule("rmStatus", String.class, false);
        validator.rule("searchRmUnqId", String.class, false);
        validator.rule("searchText", String.class, false);
        validator.rule("startDate", String.class);
        validator.rule("endDate", String.class);
        validator.validate();
        rmApprovalService.downloadExcelRmHistory(param, response);
    }
}
