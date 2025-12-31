package com.skt.tacs.controller;

import java.util.Map;

import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import com.skt.tacs.exception.ParamValidator;
import com.skt.tacs.model.dto.response.ApiResponse;
import com.skt.tacs.model.dto.response.RestUtilResponse;
import com.skt.tacs.service.SystemCheckService;

/**
 * @class : SystemCheckController
 * @package : com.skt.tacs.controller
 * @author : dongyoungkim
 * @see : 연동시스템점검 관련 컨트롤러
 */
@Slf4j
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/systemCheck")
public class SystemCheckController {
    private final SystemCheckService systemCheckService;

    @PostMapping("/getDetailInfo")
    public ApiResponse<?> getDetailInfo(@RequestBody Map<String, Object> param) {
        var validator = ParamValidator.of(param);
        validator.rule("cdId", String.class);
        validator.validate();
        try {
            return ApiResponse.ok(systemCheckService.getDetailInfo(param));
        } catch (Exception e) {
            return ApiResponse.fail();
        }
    }

    @PostMapping("/requestApi")
    public RestUtilResponse requestApi(@RequestBody Map<String, Object> param) {
        var validator = ParamValidator.of(param);
        validator.rule("url", String.class);
        validator.rule("body", Object.class);
        validator.validate();
        return systemCheckService.requestApi(param);
    }
}
