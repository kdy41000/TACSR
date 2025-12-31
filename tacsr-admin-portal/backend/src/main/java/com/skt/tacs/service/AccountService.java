package com.skt.tacs.service;

import java.util.Arrays;
import java.util.Collections;
import java.util.Date;
import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import jakarta.servlet.http.HttpServletResponse;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import com.skt.tacs.common.resolver.ExcelDownload;
import com.skt.tacs.mapper.AccountMapper;
import com.skt.tacs.model.dto.internal.ExcelFileDto;
import com.skt.tacs.model.dto.internal.ExcelSheetDto;
import com.skt.tacs.model.dto.response.TableResponse;

@Slf4j
@Service
@RequiredArgsConstructor
public class AccountService {
    private final AccountMapper accountMapper;

    public TableResponse<?> logMgmtList(Map<String, Object> param) {
        var totalCount = accountMapper.selectLogMgmtListTotalCount(param);
        var items = accountMapper.selectLogMgmtList(param);
        var tableResponse = new TableResponse<>();
        tableResponse.setTotalCount((Integer) totalCount);
        tableResponse.setItems(items);
        tableResponse.setTimestamp(new Date());
        return tableResponse;
    }

    public TableResponse<?> statisticsList(Map<String, Object> param) {
        var totalCount = accountMapper.selectStatisticsListTotalCount(param);
        var items = accountMapper.selectStatisticsList(param);
        var tableResponse = new TableResponse<>();
        tableResponse.setTotalCount((Integer) totalCount);
        tableResponse.setItems(items);
        tableResponse.setTimestamp(new Date());
        return tableResponse;
    }

    public TableResponse<?> accountMgmtList(Map<String, Object> param) {
        param.put("isExcelDownload", false);
        var totalCount = accountMapper.selectAccountMgmtListTotalCount(param);
        var items = accountMapper.selectAccountMgmtList(param);
        var tableResponse = new TableResponse<>();
        tableResponse.setTotalCount((Integer) totalCount);
        tableResponse.setItems(items);
        tableResponse.setTimestamp(new Date());
        return tableResponse;
    }

    @Transactional
    public Boolean initLoginFailCnt(Map<String, Object> param) {
        var result = accountMapper.initLoginFailCnt(param);
        return result > 0 ? true : false;
    }

    @Transactional
    public Boolean accountMgmtDelete(Map<String, Object> param) {
        var result = accountMapper.deleteAccount(param);
        return result > 0 ? true : false;
    }

    @Transactional
    public Boolean accountMgmtModify(Map<String, Object> param) {
        var result = accountMapper.updateAccount(param);
        return result > 0 ? true : false;
    }

    public void downloadExcelAccountMgmt(
            Map<String, Object> param, HttpServletResponse response) throws Exception {
        param.put("isExcelDownload", true);
        var lists = accountMapper.selectAccountMgmtList(param);
        var sheetDto = new ExcelSheetDto();
        sheetDto.setSheetName("사용자정보리스트");
        sheetDto.setTitle("사용자정보리스트");
        sheetDto.setHeaders(
                Arrays.asList("권한", "팀명", "사용자ID", "사용자명", "최초접속일", "마지막접속일", "로그인경과", "활성화 여부", "로그인 실패 횟수"));
        sheetDto.setKeys(Arrays.asList("authNm", "orgName", "userId", "userName", "frstLoginDtm",
                "lastLogginTime", "passDayUi", "passYn", "loginFailCnt"));
        sheetDto.setDataList(lists);

        var fileDto = new ExcelFileDto();
        fileDto.setFileName("사용자정보리스트");
        fileDto.setSheets(Collections.singletonList(sheetDto));

        var excelDownload = new ExcelDownload();
        excelDownload.exportXlsx(fileDto, response);
    }

    public TableResponse<?> authMgmtList(Map<String, Object> param) {
        var items = accountMapper.selectAuthMgmtList(param);
        var totalCount = items.size();
        var tableResponse = new TableResponse<>();
        tableResponse.setTotalCount((Integer) totalCount);
        tableResponse.setItems(items);
        tableResponse.setTimestamp(new Date());
        return tableResponse;
    }

    @SuppressWarnings("unchecked")
    @Transactional
    public Boolean authMgmtModify(Map<String, Object> param) {
        var lists = (List<Map<String, Object>>) param.get("lists");

        if (lists == null || lists.isEmpty()) {
            return false;
        }
        var updatedCount = 0;

        for (Map<String, Object> item : lists) {
            if (item != null) {
                updatedCount += accountMapper.updateMenuAuth(item);
            }
        }
        return updatedCount == lists.size();
    }
}
