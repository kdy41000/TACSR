package com.skt.tacs.service;

import java.util.Arrays;
import java.util.Collections;
import java.util.Date;
import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import com.skt.tacs.common.constants.CommonConstants.TransResultCode;
import com.skt.tacs.common.resolver.ExcelDownload;
import com.skt.tacs.common.utils.StringUtils;
import com.skt.tacs.mapper.ApiKeyMapper;
import com.skt.tacs.model.dto.internal.ExcelFileDto;
import com.skt.tacs.model.dto.internal.ExcelSheetDto;
import com.skt.tacs.model.dto.response.TableResponse;
import com.skt.tacs.model.entity.CamelCaseMap;
import com.skt.tacs.security.authentication.JwtUtil;

@Slf4j
@Service
@RequiredArgsConstructor
public class ApiKeyService {
    private final ApiKeyMapper apiKeyMapper;
    private final JwtUtil jwtUtil;

    public TableResponse<?> apiKeyList(Map<String, Object> param) {
        param.put("isExcelDownload", false);
        TableResponse<?> tableResponse = new TableResponse<>();
        tableResponse.setTotalCount(apiKeyMapper.selectApiKeyTotalCount(param));
        tableResponse.setItems((List<CamelCaseMap>) apiKeyMapper.selectApiKeyList(param));
        tableResponse.setTimestamp(new Date());
        return tableResponse;
    }

    public void downloadExcelApiKeyList(Map<String, Object> param, HttpServletResponse response) throws Exception {
        param.put("isExcelDownload", true);
        var lists = apiKeyMapper.selectApiKeyList(param);
        var sheetDto = new ExcelSheetDto();
        sheetDto.setSheetName("API키관리");
        sheetDto.setTitle("API키관리");
        sheetDto.setHeaders(
                Arrays.asList("EMS명", "IP", "API키", "TTL 만료일", "최종사용일", "최초등록일시", "활성상태 ON/OFF", "삭제상태"));
        sheetDto.setKeys(Arrays.asList("eqpEmsNm", "emsIp", "apiKey", "ttlExpDtm", "lastUseDtm",
            "frstRegDtm", "activeYn",
                "delYn"));
        sheetDto.setDataList(lists);

        var fileDto = new ExcelFileDto();
        fileDto.setFileName("API키관리");
        fileDto.setSheets(Collections.singletonList(sheetDto));

        var excelDownload = new ExcelDownload();
        excelDownload.exportXlsx(fileDto, response);
    }

    public List<CamelCaseMap> getEqpEmsNm(Map<String, Object> param) {
        return apiKeyMapper.selectEqpEmsNmByEmsIp(param);
    }

    @Transactional
    public Integer apiKeyCreate(Map<String, Object> param, HttpServletRequest request) {
        var token = (String) request.getAttribute("accessToken");
        var userId = jwtUtil.getUserId(token, JwtUtil.ACCESS_TOKEN);
        param.put("userId", userId);
        param.put("apiKey", StringUtils.makeApiKey());
        var result = apiKeyMapper.insertApiKey(param);
        return result > 0 ? TransResultCode.SUCCESS.getValue() : TransResultCode.FAIL.getValue();
    }

    @Transactional
    public Boolean activeYnUpdate(Map<String, Object> param, HttpServletRequest request) {
        var token = (String) request.getAttribute("accessToken");
        var userId = jwtUtil.getUserId(token, JwtUtil.ACCESS_TOKEN);
        param.put("userId", userId);
        var result = apiKeyMapper.updateActiveYn(param);
        return result > 0 ? true : false;
    }

    @Transactional
    public Boolean ttlExpDtmUpdate(Map<String, Object> param, HttpServletRequest request) {
        var token = (String) request.getAttribute("accessToken");
        var userId = jwtUtil.getUserId(token, JwtUtil.ACCESS_TOKEN);
        param.put("userId", userId);
        var result = apiKeyMapper.updateTtlExpDtm(param);
        return result > 0 ? true : false;
    }

    @Transactional
    public Boolean apiKeyDelete(Map<String, Object> param, HttpServletRequest request) {
        var token = (String) request.getAttribute("accessToken");
        var userId = jwtUtil.getUserId(token, JwtUtil.ACCESS_TOKEN);
        param.put("userId", userId);
        var result = apiKeyMapper.updateDelYn(param);
        return result > 0 ? true : false;
    }

    @Transactional
    public Boolean apiKeyRestore(Map<String, Object> param, HttpServletRequest request) {
        var token = (String) request.getAttribute("accessToken");
        var userId = jwtUtil.getUserId(token, JwtUtil.ACCESS_TOKEN);
        param.put("userId", userId);
        var result = apiKeyMapper.restoreApiKey(param);
        return result > 0 ? true : false;
    }
}
