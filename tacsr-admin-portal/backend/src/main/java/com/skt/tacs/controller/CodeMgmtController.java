package com.skt.tacs.controller;

import java.util.List;
import java.util.Map;

import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import jakarta.servlet.http.HttpServletRequest;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import com.skt.tacs.exception.ParamValidator;
import com.skt.tacs.model.dto.response.ApiResponse;
import com.skt.tacs.service.CodeMgmtService;

/**
 * @class : CodeMgmtController
 * @package : com.skt.tacs.controller
 * @author : dongyoungkim
 * @see : 코드관리 관련 컨트롤러
 */
@Slf4j
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/codeMgmt")
public class CodeMgmtController {
    private final CodeMgmtService codeMgmtService;

    @PostMapping("/codeGroupList")
    public ApiResponse<?> codeGroupList(@RequestBody Map<String, Object> param) {
        try {
            return ApiResponse.ok(codeMgmtService.codeGroupList());
        } catch (Exception e) {
            return ApiResponse.fail();
        }
    }

    @PostMapping("/codeGroupMgmtList")
    public ApiResponse<?> codeGroupMgmtList(@RequestBody Map<String, Object> param) {
        var validator = ParamValidator.of(param);
        validator.rule("sortModel", List.class, false);
        validator.rule("pageSize", Integer.class);
        validator.rule("startIndex", Integer.class);
        validator.rule("endIndex", Integer.class);
        validator.rule("searchCdGrpId", Integer.class, false);
        validator.rule("searchUseYn", String.class, false);
        validator.validate();
        try {
            return ApiResponse.ok(codeMgmtService.codeGroupMgmtList(param));
        } catch (Exception e) {
            return ApiResponse.fail();
        }
    }

    @PostMapping("/codeGroupMgmtCreate")
    public ApiResponse<?> codeGroupMgmtCreate(@RequestBody Map<String, Object> param, HttpServletRequest request) {
        var validator = ParamValidator.of(param);
        validator.rule("grpNm", String.class);
        validator.rule("grpDesc", String.class);
        validator.validate();
        try {
            return ApiResponse.ok(codeMgmtService.codeGroupMgmtCreate(param, request));
        } catch (Exception e) {
            return ApiResponse.fail();
        }
    }

    @PostMapping("/codeGroupMgmtDelete")
    public ApiResponse<?> codeGroupMgmtDelete(@RequestBody Map<String, Object> param, HttpServletRequest request) {
        var validator = ParamValidator.of(param);
        validator.rule("cdGrpId", Integer.class);
        validator.validate();
        try {
            return ApiResponse.ok(codeMgmtService.codeGroupMgmtDelete(param, request));
        } catch (Exception e) {
            return ApiResponse.fail();
        }
    }

    @PostMapping("/codeGroupMgmtRestore")
    public ApiResponse<?> codeGroupMgmtRestore(@RequestBody Map<String, Object> param, HttpServletRequest request) {
        var validator = ParamValidator.of(param);
        validator.rule("cdGrpId", Integer.class);
        validator.validate();
        try {
            return ApiResponse.ok(codeMgmtService.codeGroupMgmtRestore(param, request));
        } catch (Exception e) {
            return ApiResponse.fail();
        }
    }

    @PostMapping("/codeGroupWithCodeCount")
    public ApiResponse<?> codeGroupWithCodeCount(@RequestBody Map<String, Object> param) {
        var validator = ParamValidator.of(param);
        validator.rule("cdGrpId", Integer.class);
        validator.validate();
        try {
            return ApiResponse.ok(codeMgmtService.codeGroupWithCodeCount(param));
        } catch (Exception e) {
            return ApiResponse.fail();
        }
    }

    @PostMapping("/codeGroupMgmtModify")
    public ApiResponse<?> codeGroupMgmtModify(@RequestBody Map<String, Object> param, HttpServletRequest request) {
        var validator = ParamValidator.of(param);
        validator.rule("cdGrpId", Integer.class);
        validator.rule("grpNm", String.class);
        validator.rule("grpDesc", String.class);
        validator.validate();
        try {
            return ApiResponse.ok(codeMgmtService.codeGroupMgmtModify(param, request));
        } catch (Exception e) {
            return ApiResponse.fail();
        }
    }

    @PostMapping("/codeMgmtList")
    public ApiResponse<?> codeMgmtList(@RequestBody Map<String, Object> param) {
        var validator = ParamValidator.of(param);
        validator.rule("sortModel", List.class, false);
        validator.rule("pageSize", Integer.class);
        validator.rule("startIndex", Integer.class);
        validator.rule("endIndex", Integer.class);
        validator.rule("searchCdGrpId", Integer.class, false);
        validator.rule("searchCdId", String.class, false);
        validator.rule("searchCdValue", String.class, false);
        validator.rule("searchUseYn", String.class, false);
        validator.validate();
        try {
            return ApiResponse.ok(codeMgmtService.codeMgmtList(param));
        } catch (Exception e) {
            return ApiResponse.fail();
        }
    }

    @PostMapping("/codeMgmtCreate")
    public ApiResponse<?> codeMgmtCreate(@RequestBody Map<String, Object> param, HttpServletRequest request) {
        var validator = ParamValidator.of(param);
        validator.rule("cdGrpId", Integer.class);
        validator.rule("cdId", String.class);
        validator.rule("cdValue", String.class);
        validator.rule("cdDesc", String.class, false);
        validator.validate();
        try {
            return ApiResponse.ok(codeMgmtService.codeMgmtCreate(param, request));
        } catch (Exception e) {
            return ApiResponse.fail();
        }
    }

    @PostMapping("/codeMgmtDelete")
    public ApiResponse<?> codeMgmtDelete(@RequestBody Map<String, Object> param, HttpServletRequest request) {
        var validator = ParamValidator.of(param);
        validator.rule("cdGrpId", Integer.class);
        validator.rule("cdId", String.class);
        validator.validate();
        try {
            return ApiResponse.ok(codeMgmtService.codeMgmtDelete(param, request));
        } catch (Exception e) {
            return ApiResponse.fail();
        }
    }

    @PostMapping("/codeMgmtRestore")
    public ApiResponse<?> codeMgmtRestore(@RequestBody Map<String, Object> param, HttpServletRequest request) {
        var validator = ParamValidator.of(param);
        validator.rule("cdGrpId", Integer.class);
        validator.rule("cdId", String.class);
        validator.validate();
        try {
            return ApiResponse.ok(codeMgmtService.codeMgmtRestore(param, request));
        } catch (Exception e) {
            return ApiResponse.fail();
        }
    }

    @PostMapping("/codeMgmtCdIdModify")
    public ApiResponse<?> codeMgmtCdIdModify(@RequestBody Map<String, Object> param, HttpServletRequest request) {
        var validator = ParamValidator.of(param);
        validator.rule("cdGrpId", Integer.class);
        validator.rule("cdId", String.class);
        validator.rule("orgCdId", String.class);
        validator.validate();
        try {
            return ApiResponse.ok(codeMgmtService.codeMgmtCdIdModify(param, request));
        } catch (Exception e) {
            return ApiResponse.fail();
        }
    }

    @PostMapping("/codeMgmtModify")
    public ApiResponse<?> codeMgmtModify(@RequestBody Map<String, Object> param, HttpServletRequest request) {
        var validator = ParamValidator.of(param);
        validator.rule("codeList", List.class);
        validator.validate();
        try {
            return ApiResponse.ok(codeMgmtService.codeMgmtModify(param, request));
        } catch (Exception e) {
            return ApiResponse.fail();
        }
    }
}
