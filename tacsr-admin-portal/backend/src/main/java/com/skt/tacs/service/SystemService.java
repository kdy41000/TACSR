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

import com.skt.tacs.common.resolver.ExcelDownload;
import com.skt.tacs.common.utils.EncryptUtil;
import com.skt.tacs.mapper.SystemMapper;
import com.skt.tacs.messaging.RabbitMqQueueManager;
import com.skt.tacs.model.dto.internal.ExcelFileDto;
import com.skt.tacs.model.dto.internal.ExcelSheetDto;
import com.skt.tacs.model.dto.response.TableResponse;
import com.skt.tacs.model.entity.CamelCaseMap;
import com.skt.tacs.security.authentication.JwtUtil;

@Slf4j
@Service
@RequiredArgsConstructor
public class SystemService {
    private final SystemMapper systemMapper;
    private final JwtUtil jwtUtil;
    private final RabbitMqQueueManager queueManager;

    public TableResponse<?> systemList(Map<String, Object> param) {
        TableResponse<?> tableResponse = new TableResponse<>();
        tableResponse.setTotalCount(systemMapper.selectSystemTotalCount(param));
        tableResponse.setItems((List<CamelCaseMap>) systemMapper.selectSystemList(param));
        tableResponse.setTimestamp(new Date());
        return tableResponse;
    }

    public void downloadExcelSystemList(Map<String, Object> param, HttpServletResponse response) throws Exception {
        param.put("isExcelDownload", true);
        var lists = systemMapper.selectSystemList(param);
        var sheetDto = new ExcelSheetDto();
        sheetDto.setSheetName("연동EMS관리리스트");
        sheetDto.setTitle("연동EMS관리리스트");
        sheetDto.setHeaders(
                Arrays.asList("국사", "벤더", "장비군", "장비ID", "장비명", "EMS의 장비명", "장비 IP", "최초 연동일", "최종 연동일", "연동상태",
                        "작업전송ON/OFF", "작업전송Queue 이름", "RM승인Queue 이름"));
        sheetDto.setKeys(Arrays.asList("mtsoNm", "splyBpNm", "eqpClNm", "eqpId", "eqpNm", "eqpEmsNm", "repIpAddr",
                "firstConnDtm", "lastConnDtm", "connYn", "expFuncUseYn", "workMqNm", "realMqNm"));
        sheetDto.setDataList(lists);

        var fileDto = new ExcelFileDto();
        fileDto.setFileName("연동EMS관리");
        fileDto.setSheets(Collections.singletonList(sheetDto));

        var excelDownload = new ExcelDownload();
        excelDownload.exportXlsx(fileDto, response);
    }

    @Transactional
    public Boolean updateExpFuncUseYn(Map<String, Object> param, HttpServletRequest request) {
        var token = (String) request.getAttribute("accessToken");
        var userId = jwtUtil.getUserId(token, JwtUtil.ACCESS_TOKEN);
        param.put("userId", userId);
        var result = systemMapper.updateExpFuncUseYn(param);
        return result > 0 ? true : false;
    }

    @Transactional
    public Integer makeKey(Map<String, Object> param, HttpServletRequest request) throws Exception {
        var token = (String) request.getAttribute("accessToken");
        var userId = jwtUtil.getUserId(token, JwtUtil.ACCESS_TOKEN);
        param.put("userId", userId);
        param.put("workMqNm",
                EncryptUtil.getEncryptSha256(String.format("WORK_%s_%s", param.get("eqpId"), param.get("repIpAddr"))));
        param.put("realMqNm",
                EncryptUtil.getEncryptSha256(String.format("REAL_%s_%s", param.get("eqpId"), param.get("repIpAddr"))));
        param.put("managementType", "CREATE");
        param.put("workMqName", param.get("workMqNm"));
        param.put("realMqName", param.get("realMqNm"));
        try {
            queueManager.createMessageQueueContainer(param);
        } catch (Exception e) {
            return -1;
        }
        var result = systemMapper.insertEmsMqConf(param);
        return result > 0 ? 200 : -1;
    }

    @Transactional
    public Integer deleteKey(Map<String, Object> param, HttpServletRequest request) throws Exception {
        var token = (String) request.getAttribute("accessToken");
        var userId = jwtUtil.getUserId(token, JwtUtil.ACCESS_TOKEN);
        param.put("userId", userId);
        param.put("managementType", "DELETE");
        param.put("workMqName", param.get("workMqNm"));
        param.put("realMqName", param.get("realMqNm"));
        try {
            queueManager.deleteMessageQueueContainer(param);
        } catch (Exception e) {
            return -1;
        }
        systemMapper.updateApiKeysByEqpId(param);
        var result = systemMapper.deleteEmsMqConf(param);
        return result > 0 ? 200 : -1;
    }

    public TableResponse<?> systemHistoryList(Map<String, Object> param) {
        TableResponse<?> tableResponse = new TableResponse<>();
        tableResponse.setTotalCount(systemMapper.selectSystemHistoryTotalCount(param));
        tableResponse.setItems((List<CamelCaseMap>) systemMapper.selectSystemHistoryList(param));
        tableResponse.setTimestamp(new Date());
        return tableResponse;
    }
}
