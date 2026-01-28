package com.skt.tacs.service;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.Date;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.skt.tacs.common.resolver.ExcelDownload;
import com.skt.tacs.common.utils.DateUtils;
import com.skt.tacs.common.utils.RestUtil;
import com.skt.tacs.mapper.ApiKeyMapper;
import com.skt.tacs.mapper.LoginMapper;
import com.skt.tacs.mapper.RmApprovalMapper;
import com.skt.tacs.model.dto.internal.ExcelFileDto;
import com.skt.tacs.model.dto.internal.ExcelSheetDto;
import com.skt.tacs.model.dto.response.CardResponse;
import com.skt.tacs.model.dto.response.RestUtilResponse;
import com.skt.tacs.model.dto.response.TableResponse;
import com.skt.tacs.model.entity.CamelCaseMap;
import com.skt.tacs.security.authentication.JwtUtil;

@Slf4j
@Service
@RequiredArgsConstructor
public class RmApprovalService {
    private final RmApprovalMapper rmApprovalMapper;
    private final ApiKeyMapper apiKeyMapper;
    private final LoginService loginService;
    private final LoginMapper loginMapper;
    private final JwtUtil jwtUtil;
    private final ObjectMapper objectMapper;

    @Value("${tacs.api.ip}")
    private String tacsApiIp;

    @Value("${tacs.api.head.key}")
    private String authKey;

    public List<CamelCaseMap> eqpClList() {
        return rmApprovalMapper.eqpClList();
    }

    public CardResponse<?> rmStatisticList(Map<String, Object> param) {
        param.put("evntCd", "301");
        var cardResponse = new CardResponse<>();
        var items = rmApprovalMapper.selectRmStatisticList(param);
        if (items.size() == 0) {
            return cardResponse.empty(param);
        }
        cardResponse.setSearchParam(param);
        cardResponse.setItems(items);
        cardResponse.setTimestamp(new Date());
        return cardResponse;
    }

    public TableResponse<?> rmApprovalList(Map<String, Object> param) {
        param.put("isExcelDownload", false);
        var totalCount = rmApprovalMapper.selectEmsListTotalCount(param);
        var items = rmApprovalMapper.selectEmsList(param);
        var tableResponse = new TableResponse<>();
        tableResponse.setTotalCount((Integer) totalCount);
        tableResponse.setItems(items);
        tableResponse.setTimestamp(new Date());
        return tableResponse;
    }

    public RestUtilResponse send(Map<String, Object> param, HttpServletRequest request) {
        var response = new RestUtilResponse();
        var map = new HashMap<String, Object>();
        var token = (String) request.getAttribute("accessToken");
        if (token == null) {
            map.put("message", "오류가 발생하였습니다.");
            response.setResultStatusCode(500);
            response.setMap(map);
            return response;
        }
        var userId = jwtUtil.getUserId(token, JwtUtil.ACCESS_TOKEN);
        var userInfo = loginMapper.selectUserInfoById(userId);

        var userPwd = userInfo.getPasswd();
        var paramPw = loginService.encryptSha512(String.format("%s%s", param.get("passwd"), userInfo.getUserId()));

        if (userPwd.equals(paramPw)) {
            param.put("rmAprvDate", DateUtils.getDate("yyyyMMddHHmm"));
            param.put("rmAprvId", userId);
            param.put("trigger", "TACS");
            param.remove("passwd");
            var validateParam = new HashMap<String, Object>();
            validateParam.put("authKey", authKey);
            var validateKey = apiKeyMapper.validateApiKey(validateParam);
            if (validateKey == 0) {
                map.put("message", "유효한 API KEY가 없습니다.");
                response.setResultStatusCode(500);
                response.setMap(map);
                return response;
            }
            try {
                var reqUrl = String.format("http://%s/gateway/rm-approval/result", tacsApiIp);
                log.info("authKey :: {}", authKey);
                log.info("reqUrl :: {}", reqUrl);
                log.info("param :: {}", param.toString());
                var restResponse = RestUtil.requestPost(reqUrl, authKey, param);
                var resMap = restResponse.getMap();

                try {
                    String resJson = objectMapper.writeValueAsString(resMap);
                    log.info("[RM-APPROVAL-RESPONSE] statusCode={}, body={}",
                            restResponse.getResultStatusCode(), resJson);
                } catch (Exception e) {
                    log.warn("[RM-APPROVAL-RESPONSE] statusCode={}, body(toString)={}",
                            restResponse.getResultStatusCode(), String.valueOf(resMap));
                }
                if (restResponse.getResultStatusCode() != 200) {
                    map.put("message", "RM 승인 배포 실패");
                    response.setResultStatusCode(500);
                    response.setMap(map);
                    return response;
                }
                response.setResultStatusCode(200);
                return response;
            } catch (Exception e) {
                map.put("message", "오류가 발생하였습니다.");
                response.setResultStatusCode(500);
                response.setMap(map);
                return response;
            }
        } else {
            map.put("message", "패스워드가 틀립니다.");
            response.setResultStatusCode(500);
            response.setMap(map);
            return response;
        }
    }

    public TableResponse<?> rmHistoryList(Map<String, Object> param) {
        param.put("evntCd", "301");

        param.put("isExcelDownload", false);
        var totalCount = rmApprovalMapper.selectRmHistoryListTotalCount(param);
        var items = rmApprovalMapper.selectRmHistoryList(param);
        var tableResponse = new TableResponse<>();
        tableResponse.setTotalCount((Integer) totalCount);
        tableResponse.setItems(items);
        tableResponse.setTimestamp(new Date());
        return tableResponse;
    }

    public void downloadExcelRmHistory(Map<String, Object> param, HttpServletResponse response) throws Exception {
        param.put("evntCd", "301");
        param.put("isExcelDownload", true);
        var lists = rmApprovalMapper.selectRmHistoryList(param);
        var excelDataList = new ArrayList<CamelCaseMap>();
        var objectMapper = new ObjectMapper();

        for (var oneData : lists) {
            var jsonStr = (String) oneData.get("rmAprvList");

            List<Map<String, Object>> list = null;
            if (jsonStr != null && !jsonStr.isBlank()) {
                try {
                    list = objectMapper.readValue(jsonStr, new TypeReference<List<Map<String, Object>>>() {
                    });
                } catch (Exception e) {
                    log.warn("rmAprvList invalid json: {}", jsonStr);
                    list = null;
                }
            }

            if (list != null && !list.isEmpty()) {
                for (var oneInfo : list) {
                    var emsIp = oneInfo.get("emsIp").toString();
                    var eqpInfo = (List<Map<String, Object>>) oneInfo.get("eqpInfo");

                    for (var oneEqpInfo : eqpInfo) {
                        var cloneData = oneData;
                        cloneData.put("emsIp", emsIp);
                        cloneData.put("eqpId", oneEqpInfo.get("eqpId"));
                        cloneData.put("eqpNm", oneEqpInfo.get("eqpNm"));
                        cloneData.put("eqpIp", oneEqpInfo.get("eqpIp"));
                        excelDataList.add(cloneData);
                    }
                }
            } else {
                oneData.put("emsIp", "");
                oneData.put("eqpId", "");
                oneData.put("eqpNm", "");
                oneData.put("eqpIp", "");
                excelDataList.add(oneData);
            }
        }
        var sheetDto = new ExcelSheetDto();
        sheetDto.setSheetName("RM승인이력");
        sheetDto.setTitle("RM승인이력");
        sheetDto.setHeaders(
                Arrays.asList("RM 승인 시간", "RM ID", "RM 유형", "RM 상태", "RM 승인 ID", "RM 기간",
                    "RM 작업자 ID"));
        sheetDto.setKeys(Arrays.asList("rmAprvDateUi", "rmUnqId", "rmTypNm", "rmStatNm", "rmAprvId", "rmDateUi",
            "rmOprrId"));
        sheetDto.setDataList(excelDataList);

        var fileDto = new ExcelFileDto();
        fileDto.setFileName("RM승인이력");
        fileDto.setSheets(Collections.singletonList(sheetDto));

        var excelDownload = new ExcelDownload();
        excelDownload.exportXlsx(fileDto, response);
    }
}
