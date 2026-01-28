package com.skt.tacs.controller;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Date;
import java.util.List;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CookieValue;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import com.skt.tacs.exception.ParamValidator;
import com.skt.tacs.model.dto.response.ApiResponse;
import com.skt.tacs.service.SampleService;

/**
 * @class : SampleController
 * @package : com.skt.tacs.controller
 * @author : dongyoungkim
 * @see : 샘플 컨트롤러
 */
@Slf4j
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/sample")
public class SampleController {
    private final SampleService sampleService;

    @PostMapping("/grid1")
    public ApiResponse<?> grid1(@RequestBody Map<String, Object> param) {
        var validator = ParamValidator.of(param);
        validator.rule("startIndex", Integer.class);
        validator.rule("endIndex", Integer.class);
        validator.rule("pageSize", Integer.class);
        validator.rule("sortModel", List.class, false);
        validator.validate();
        try {
            return sampleService.grid1(param);
        } catch (Exception e) {
            return ApiResponse.fail();
        }
    }

    @PostMapping("/grid2")
    public ApiResponse<?> grid2(@RequestBody Map<String, Object> param) {
        var validator = ParamValidator.of(param);
        validator.rule("sortModel", List.class, false);
        validator.validate();
        try {
            return sampleService.grid2(param);
        } catch (Exception e) {
            return ApiResponse.fail();
        }
    }

    @GetMapping("/downloadExcel")
    public void downloadExcel(@RequestParam Map<String, Object> param, HttpServletResponse response) throws Exception {
        var validator = ParamValidator.of(param);
        validator.rule("name", String.class);
        validator.validate();
        sampleService.downloadExcel(param, response);
    }

    @GetMapping("/downloadBulkExcel")
    public ResponseEntity<?> downloadBulkExcel() {
        return sampleService.downloadBulkExcel();
    }

    @PostMapping("/uploadBulkExcel")
    public ApiResponse<?> uploadBulkExcel(HttpServletRequest request,
            @CookieValue("accessToken") String token,
            @RequestParam(name = "uploadExcel", required = true) MultipartFile multipartFile) {
        try {
            return sampleService.uploadBulkExcel(token, multipartFile);
        } catch (Exception e) {
            return ApiResponse.fail("오류가 발생하였습니다.");
        }
    }

    @PostMapping("/export")
    public ApiResponse<?> export(@RequestBody Map<String, Object> param) {
        try {
            return sampleService.export(param);
        } catch (Exception e) {
            return ApiResponse.fail();
        }
    }

    @GetMapping("/xssTest")
    public void xssTestGet(@RequestParam Map<String, Object> param, HttpServletRequest request) {
        System.out.println("param(get) => " + param.toString());
    }

    @PostMapping("/xssTest")
    public void xssTestPost(@RequestBody Map<String, Object> param, HttpServletRequest request) {
        System.out.println("param(post) => " + param.toString());
    }

    @PostMapping("/restTest")
    public void restTest(@RequestBody Map<String, Object> param) throws Exception {
        sampleService.restTest(param);
    }

    @PostMapping("/getRestTest")
    public void getRestTest(@RequestBody Map<String, Object> param) {
        System.out.println("getRestTest=> " + param.toString());
    }

    @PostMapping("/paramValidateTest")
    public ApiResponse<?> paramValidateTest(@RequestBody Map<String, Object> param) {
        var validator = ParamValidator.of(param);
        validator.rule("intValue", Integer.class);
        validator.rule("longValue", Long.class);
        validator.rule("doubleValue", Double.class);
        validator.rule("booleanValue", Boolean.class);
        validator.rule("stringValue", String.class);
        validator.rule("listValue", List.class);
        validator.rule("mapValue", Map.class);
        validator.rule("dateValue", LocalDate.class);
        validator.rule("dateTimeValue", LocalDateTime.class);
        validator.rule("utilDate", Date.class);
        validator.rule("test", String.class, false);
        validator.validate();

        if (param.get("test") != null) {
            throw new RuntimeException("오류");
        }
        return ApiResponse.ok();
    }

    @PostMapping("/createMqAuto")
    public ApiResponse<?> createMqAuto() {
        try {
            return ApiResponse.ok(sampleService.createMqAuto());
        } catch (Exception e) {
            return ApiResponse.fail();
        }
    }

    @PostMapping("/recreateQuorumQueues")
    public ApiResponse<?> recreateQuorumQueues() {
        try {
            return ApiResponse.ok(sampleService.recreateQuorumQueues());
        } catch (Exception e) {
            return ApiResponse.fail();
        }
    }
}
