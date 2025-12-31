package com.skt.tacs.controller;

import java.util.List;
import java.util.Map;

import org.springframework.util.MultiValueMap;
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
import com.skt.tacs.service.WorkListService;

/**
 * @class : WorkListController
 * @package : com.skt.tacs.controller
 * @author : dongyoungkim
 * @see : 작업정보전송관리 관련 컨트롤러
 */
@Slf4j
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/workList")
public class WorkListController {
    private final WorkListService workListService;

    @PostMapping("/tangoStatisticList")
    public ApiResponse<?> tangoStatisticList(@RequestBody Map<String, Object> param) {
        var validator = ParamValidator.of(param);
        validator.rule("startDate", String.class);
        validator.rule("endDate", String.class);
        validator.validate();
        try {
            return ApiResponse.ok(workListService.tangoStatisticList(param));
        } catch (Exception e) {
            return ApiResponse.fail();
        }
    }

    @PostMapping("/tangoHistoryList")
    public ApiResponse<?> tangoHistoryList(@RequestBody Map<String, Object> param) {
        var validator = ParamValidator.of(param);
        validator.rule("sortModel", List.class, false);
        validator.rule("searchEmsExpStatCds", List.class, false);
        validator.rule("searchDomainCd", String.class, false);
        validator.rule("startDate", String.class, false);
        validator.rule("endDate", String.class, false);
        validator.validate();
        try {
            return ApiResponse.ok(workListService.tangoHistoryList(param));
        } catch (Exception e) {
            return ApiResponse.fail();
        }
    }

    @GetMapping("/downloadExcelTangoHistory")
    public void downloadExcelTangoHistory(@RequestParam MultiValueMap<String, String> multiParam,
            HttpServletResponse response)
            throws Exception {
        var validator = ParamValidator.of(multiParam);
        validator.rule("searchEmsExpStatCds", List.class, false);
        validator.rule("searchDomainCd", String.class, false);
        validator.rule("startDate", String.class, false);
        validator.rule("endDate", String.class, false);
        var param = validator.validateAndReturn();
        workListService.downloadExcelTangoHistory(param, response);
    }

    @PostMapping("/tacsStatisticList")
    public ApiResponse<?> tacsStatisticList(@RequestBody Map<String, Object> param) {
        var validator = ParamValidator.of(param);
        validator.rule("searchDateType", String.class);
        validator.rule("startDate", String.class);
        validator.rule("endDate", String.class);
        validator.validate();
        try {
            return ApiResponse.ok(workListService.tacsStatisticList(param));
        } catch (Exception e) {
            return ApiResponse.fail();
        }
    }

    @PostMapping("/tacsHistoryList")
    public ApiResponse<?> tacsHistoryList(@RequestBody Map<String, Object> param) {
        var validator = ParamValidator.of(param);
        validator.rule("sortModel", List.class, false);
        validator.rule("pageSize", Integer.class);
        validator.rule("startIndex", Integer.class);
        validator.rule("endIndex", Integer.class);
        validator.rule("searchDateType", String.class, false);
        validator.rule("searchEmsExpStatCds", List.class, false);
        validator.rule("searchDomainCd", String.class, false);
        validator.rule("searchWorkId", String.class, false);
        validator.rule("searchWorkNm", String.class, false);
        validator.rule("startDate", String.class, false);
        validator.rule("endDate", String.class, false);
        validator.validate();
        try {
            return ApiResponse.ok(workListService.tacsHistoryList(param));
        } catch (Exception e) {
            return ApiResponse.fail();
        }
    }

    @GetMapping("/downloadExcelTacsHistory")
    public void downloadExcelTacsHistory(@RequestParam MultiValueMap<String, String> multiParam,
            HttpServletResponse response)
            throws Exception {
        var validator = ParamValidator.of(multiParam);
        validator.rule("searchDateType", String.class, false);
        validator.rule("searchEmsExpStatCds", List.class, false);
        validator.rule("searchDomainCd", String.class, false);
        validator.rule("searchWorkId", String.class, false);
        validator.rule("searchWorkNm", String.class, false);
        validator.rule("startDate", String.class, false);
        validator.rule("endDate", String.class, false);
        var param = validator.validateAndReturn();
        workListService.downloadExcelTacsHistory(param, response);
    }

    @PostMapping("/tacsHistoryEqpList")
    public ApiResponse<?> tacsHistoryEqpList(@RequestBody Map<String, Object> param) {
        var validator = ParamValidator.of(param);
        validator.rule("sortModel", List.class, false);
        validator.rule("workId", String.class);
        validator.rule("workStaDate", String.class);
        validator.rule("workEndDate", String.class);
        validator.rule("idx", Integer.class);
        validator.validate();
        try {
            return ApiResponse.ok(workListService.tacsHistoryEqpList(param));
        } catch (Exception e) {
            return ApiResponse.fail();
        }
    }

    @PostMapping("/tacsHistoryReExport")
    public ApiResponse<?> tacsHistoryReExport(@RequestBody Map<String, Object> param) {
        try {
            return ApiResponse.ok(workListService.tacsHistoryReExport(param));
        } catch (Exception e) {
            return ApiResponse.fail();
        }
    }
}
