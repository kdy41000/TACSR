package com.skt.tacs.service;

import java.util.Arrays;
import java.util.Collections;
import java.util.Date;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;

import jakarta.servlet.http.HttpServletResponse;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import com.skt.tacs.common.resolver.ExcelDownload;
import com.skt.tacs.mapper.AuditLogMapper;
import com.skt.tacs.model.dto.internal.ExcelFileDto;
import com.skt.tacs.model.dto.internal.ExcelSheetDto;
import com.skt.tacs.model.dto.response.TableResponse;
import com.skt.tacs.model.entity.CamelCaseMap;

@Slf4j
@Service
@RequiredArgsConstructor
public class AuditLogService {
    private final AuditLogMapper auditLogMapper;

    public TableResponse<?> auditLogList(Map<String, Object> param) {
        param.put("isExcelDownload", true);
        var totalCount = auditLogMapper.selectAuditLogListTotalCount(param);
        param.put("isExcelDownload", false);
        var items = auditLogMapper.selectAuditLogList(param);
        var tableResponse = new TableResponse<>();
        tableResponse.setTotalCount((Integer) totalCount);
        tableResponse.setItems(items);
        tableResponse.setTimestamp(new Date());
        return tableResponse;
    }

    public void downloadExcelAuditLog(Map<String, Object> param, HttpServletResponse response) throws Exception {
        param.put("isExcelDownload", true);
        var lists = auditLogMapper.selectAuditLogList(param);
        var sheetDto = new ExcelSheetDto();
        sheetDto.setSheetName("감사이력조회");
        sheetDto.setTitle("감사이력조회");
        sheetDto.setHeaders(Arrays.asList("TACS 수신시간", "원천 이벤트시간", "감사구분",
            "도메인", "작업번호", "EMS구분", "EMS 명", "EMS IP", "장비명", "장비IP", "작업자ID", "명령어내용", "RM식별ID"));
        sheetDto.setKeys(Arrays.asList("evntDtm", "rtAprvWorkStaDtm", "evntTypValue",
            "lnkgDmnDivValue", "workId", "lnkgTypValue", "lnkgEqpNm", "lnkgEqpIp", "eqpNm", "eqpIp",
            "workUserId", "cmdCtt", "rmUnqId"));
        sheetDto.setDataList(lists);
        var fileDto = new ExcelFileDto();
        fileDto.setFileName("감사이력조회");
        fileDto.setSheets(Collections.singletonList(sheetDto));

        var excelDownload = new ExcelDownload();
        excelDownload.exportXlsx(fileDto, response);
    }

    public Map<String, List<CamelCaseMap>> codeListForAuditLog(Map<String, Object> param) {
        Map<String, List<CamelCaseMap>> resultMap = new HashMap<>();
        
        param.put("cdGrpType", "eventType");
        resultMap.put("eventTypes", auditLogMapper.selectCodeListForAuditLog(param));
        
        param.put("cdGrpType", "domainType");
        resultMap.put("domainTypes", auditLogMapper.selectCodeListForAuditLog(param));
        
        param.put("cdGrpType", "emsType");
        resultMap.put("emsTypes", auditLogMapper.selectCodeListForAuditLog(param));
        
        return resultMap;
    }
}
