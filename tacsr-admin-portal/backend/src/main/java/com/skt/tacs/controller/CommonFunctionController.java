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
import com.skt.tacs.service.CommonFunctionService;

/**
 * @class : CommonFunctionController
 * @package : com.skt.tacs.controller
 * @author : dongyoungkim
 * @see : 공통 API 관련 컨트롤러
 */
@Slf4j
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/common")
public class CommonFunctionController {
    private final CommonFunctionService commonFunctionService;

    @PostMapping("/getCodeList")
    public ApiResponse<?> getCodeList(@RequestBody Map<String, Object> param) {
        var validator = ParamValidator.of(param);
        validator.rule("codeGroup", String.class);
        validator.validate();
        try {
            return ApiResponse.ok(commonFunctionService.getCodeList(param));
        } catch (Exception e) {
            return ApiResponse.fail();
        }
    }
}
