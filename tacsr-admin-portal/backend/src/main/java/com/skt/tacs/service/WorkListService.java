package com.skt.tacs.service;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.Comparator;
import java.util.Date;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import jakarta.servlet.http.HttpServletResponse;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import com.skt.tacs.common.resolver.ExcelDownload;
import com.skt.tacs.common.utils.RestUtil;
import com.skt.tacs.common.utils.StringUtils;
import com.skt.tacs.mapper.CommonFunctionMapper;
import com.skt.tacs.mapper.WorkListMapper;
import com.skt.tacs.messaging.RabbitMqQueueManager;
import com.skt.tacs.model.dto.internal.ExcelFileDto;
import com.skt.tacs.model.dto.internal.ExcelSheetDto;
import com.skt.tacs.model.dto.response.CardResponse;
import com.skt.tacs.model.dto.response.TableResponse;
import com.skt.tacs.model.entity.CamelCaseMap;

@Slf4j
@Service
@RequiredArgsConstructor
public class WorkListService {
    private final WorkListMapper workListMapper;
    private final CommonFunctionMapper commonFunctionMapper;
    private final RabbitMqQueueManager rabbitMqQueueManager;

    @Value("${tango.wm.url}")
    private String wmUrl;

    @Value("${tango.wm.systemNm}")
    private String wmSystemNm;

    @Value("${tango.wm.token}")
    private String wmToken;

    private String tangoWmUrlWorkInfo = "/tango-operation-owm-biz/"
        + "workManagement/lnkgWorkInfo/workCmdScptInfo/searchWorkInfo";

    public CardResponse<?> tangoStatisticList(Map<String, Object> param) throws Exception {
        var cardResponse = new CardResponse<>();
        var startDate = (String) param.get("startDate");
        var endDate = (String) param.get("endDate");
        var requestUrl = String.format("%s%s/%s/%s/%s", wmUrl, tangoWmUrlWorkInfo, wmSystemNm, startDate,
                        endDate);
        log.info("wm url: {}", requestUrl);
        var responseWm = RestUtil.requestGet(requestUrl, wmToken);
        if (!"200".equals(String.valueOf(responseWm.getResultStatusCode()))) {
            log.error("fail to request api");
            throw new Exception("fail to request api");
        }
        var tangoWmResponseBody = responseWm.getMap();
        if (!tangoWmResponseBody.containsKey("workInfo")) {
            log.error("does not exist workInfo");
            throw new Exception("does not exist workInfo");
        }
        var workInfo = (List<Map<String, Object>>) tangoWmResponseBody.get("workInfo");
        if (workInfo.isEmpty()) {
            return cardResponse.empty(param);
        }

        List<String> workIds = new ArrayList<>();
        for (Map<String, Object> item : workInfo) {
            String workId = (String) item.get("workId");
            if (workId != null) {
                workIds.add(workId);
            }
        }

        var dbList = workListMapper.selectWorkInfoByWorkIds(workIds);
        Map<String, CamelCaseMap> workDbMap = new HashMap<>();
        for (CamelCaseMap item : dbList) {
            String workId = (String) item.get("workId");
            if (workId != null) {
                workDbMap.put(workId, item);
            }
        }

        workInfo.forEach(item -> mergeWorkInfo(item, workDbMap, param));

        long successCount = 0;
        long failCount = 0;

        for (Map<String, Object> item : workInfo) {
            String status = (String) item.get("emsExpStatCd");
            if ("13".equals(status)) {
                successCount++;
            } else if ("11".equals(status) || "12".equals(status) || "21".equals(status) || "22".equals(status)
                || "23".equals(status)
                || "24".equals(status) || "25".equals(status)) {
                failCount++;
            }
        }

        long totalCount = workInfo.size();

        var items = new ArrayList<>();
        items.add(Map.of("statCd", "Y", "total", successCount));
        items.add(Map.of("statCd", "N", "total", failCount));
        items.add(Map.of("statCd", "TOTAL", "total", totalCount));

        cardResponse.setSearchParam(param);
        cardResponse.setItems(items);
        cardResponse.setTimestamp(new Date());
        return cardResponse;
    }

    public TableResponse<?> tangoHistoryList(Map<String, Object> param) throws Exception {
        var tableResponse = new TableResponse<>();
        var searchDomainCd = param.containsKey("searchDomainCd")
                        ? (String) param.get("searchDomainCd")
                        : null;
        var searchEmsExpStatCds = new ArrayList<String>();

        var raw = param.get("searchEmsExpStatCds");
        if (raw != null && raw instanceof String s && !s.isBlank()) {
            searchEmsExpStatCds.add(s);
        } else if (raw != null && raw instanceof List<?> list) {
            for (var o : list) {
                if (o != null && !String.valueOf(o).isBlank()) {
                    searchEmsExpStatCds.add(String.valueOf(o));
                }
            }
        }
        var startDate = (String) param.get("startDate");
        var endDate = (String) param.get("endDate");
        var requestUrl = String.format("%s%s/%s/%s/%s", wmUrl, tangoWmUrlWorkInfo, wmSystemNm, startDate,
                        endDate);
        log.info("wm url: {}", requestUrl);
        var responseWm = RestUtil.requestGet(requestUrl, wmToken);
        if (!"200".equals(String.valueOf(responseWm.getResultStatusCode()))) {
            log.error("fail to request api");
            throw new Exception("fail to request api");
        }
        var tangoWmResponseBody = responseWm.getMap();
        if (!tangoWmResponseBody.containsKey("workInfo")) {
            log.error("does not exist workInfo");
            throw new Exception("does not exist workInfo");
        }
        var workInfo = (List<Map<String, Object>>) tangoWmResponseBody.get("workInfo");
        if (workInfo.isEmpty()) {
            return tableResponse.empty();
        }

        if (searchDomainCd != null && !searchDomainCd.isEmpty()) {
            List<Map<String, Object>> filtered = new ArrayList<>();

            for (Map<String, Object> item : workInfo) {
                Object domain = item.get("dmnDivCd");
                if (searchDomainCd.equals(domain)) {
                    filtered.add(item);
                }
            }

            workInfo = filtered;

            if (workInfo.isEmpty()) {
                return tableResponse.empty();
            }
        }

        List<String> workIds = new ArrayList<>();

        for (Map<String, Object> item : workInfo) {
            String workId = (String) item.get("workId");
            if (workId != null) {
                workIds.add(workId);
            }
        }

        var dbList = workListMapper.selectWorkInfoByWorkIds(workIds);
        Map<String, CamelCaseMap> workDbMap = new HashMap<>();

        for (CamelCaseMap item : dbList) {
            String workId = (String) item.get("workId");
            workDbMap.put(workId, item);
        }

        workInfo.forEach(item -> mergeWorkInfo(item, workDbMap, param));

        if (searchEmsExpStatCds != null && !searchEmsExpStatCds.isEmpty()) {
            List<Map<String, Object>> filtered = new ArrayList<>();
            for (Map<String, Object> item : workInfo) {
                Object code = item.get("emsExpStatCd");
                if (searchEmsExpStatCds.contains(code)) {
                    filtered.add(item);
                }
            }
            workInfo = filtered;
        }

        var sortModelObj = param.get("sortModel");
        if (sortModelObj instanceof List<?> list && !list.isEmpty()) {
            List<Map<String, Object>> sortModel = new ArrayList<>();
            for (Object obj : list) {
                if (obj instanceof Map) {
                    @SuppressWarnings("unchecked")
                    Map<String, Object> mapObj = (Map<String, Object>) obj;
                    sortModel.add(mapObj);
                }
            }
            workInfo = applySort(workInfo, sortModel);
        }
        tableResponse.setTimestamp(new Date());
        tableResponse.setTotalCount(workInfo.size());
        tableResponse.setItems(workInfo);
        return tableResponse;
    }

    public void downloadExcelTangoHistory(
                Map<String, Object> param, HttpServletResponse response) throws Exception {
        var tableResponse = tangoHistoryList(param);
        var lists = (List<Map<String, Object>>) tableResponse.getItems();
        var sheetDto = new ExcelSheetDto();
        sheetDto.setSheetName("TANGO_EMS전송이력");
        sheetDto.setTitle("TANGO_EMS전송이력");
        sheetDto.setHeaders(Arrays.asList("EMS전송상태", "도메인", "작업번호", "작업명", "최초작업등록자", "TANGO 최종작업수정시간", "TACS수집시간",
                        "작업시작시간", "작업종료시간"));
        sheetDto.setKeys(Arrays.asList("emsExpStatNm", "dmnDivNm", "workId", "workNm", "workRegrtId",
                        "tangoLastChgDate", "workEvntDtm", "workStaDate", "workEndDate"));
        sheetDto.setDataList(lists);

        var fileDto = new ExcelFileDto();
        fileDto.setFileName("TANGO_EMS전송이력");
        fileDto.setSheets(Collections.singletonList(sheetDto));

        var excelDownload = new ExcelDownload();
        excelDownload.exportXlsx(fileDto, response);
    }

    public CardResponse<?> tacsStatisticList(Map<String, Object> param) {
        var cardResponse = new CardResponse<>();
        var items = workListMapper.selectTacsStatisticList(param);
        if (items.size() == 0) {
            return cardResponse.empty(param);
        }
        cardResponse.setSearchParam(param);
        cardResponse.setItems(items);
        cardResponse.setTimestamp(new Date());
        return cardResponse;
    }

    public TableResponse<?> tacsHistoryList(Map<String, Object> param) {
        param.put("isExcelDownload", false);
        var tableResponse = new TableResponse<>();
        tableResponse.setTotalCount(workListMapper.selectTacsHistoryListTotalCount(param));
        tableResponse.setItems((List<CamelCaseMap>) workListMapper.selectTacsHistoryList(param));
        tableResponse.setTimestamp(new Date());
        return tableResponse;
    }

    public void downloadExcelTacsHistory(
        Map<String, Object> param, HttpServletResponse response) throws Exception {
        param.put("isExcelDownload", true);
        var dataList = workListMapper.selectTacsHistoryExcelList(param);
        var sheetDto = new ExcelSheetDto();
        sheetDto.setSheetName("TACS_EMS전송이력");
        sheetDto.setTitle("TACS_EMS전송이력");
        sheetDto.setHeaders(Arrays.asList("EMS전송상태", "도메인", "작업번호", "작업유형", "작업명", "작업상태", "삭제여부",
                        "TANGO 최종작업수정시간", "TACS수집시간", "작업시작시간", "작업종료시간", "EMS 명", "EMS IP",
                        "EQP ID", "장비명", "장비 IP", "ENB ID", "벤더명", "명령어 작업 유형", "명령어 유형", "전송 가능 여부",
                        "전송 EMS명", "전송 결과", "EMS전송시간"));
        sheetDto.setKeys(Arrays.asList("emsExpStatNm", "dmnDivNm", "workId", "workTypNm", "workNm",
                        "workProgStatNm", "deleteYn",
                        "tangoLastChgDateUi", "workEvntDtmUi", "workStaDateUi", "workEndDateUi", "emsNm", "emsIp",
                        "eqpId", "eqpNm", "svrIp", "enbId", "vendorNm",
                        "cmdWorkTypNm", "cmdTypNm", "expValidYn", "expEmsNm", "expSuccYn", "expDtm"));
        sheetDto.setDataList(dataList);

        var fileDto = new ExcelFileDto();
        fileDto.setFileName("TACS_EMS전송이력");
        fileDto.setSheets(Collections.singletonList(sheetDto));

        var excelDownload = new ExcelDownload();
        excelDownload.exportXlsx(fileDto, response);
    }

    public TableResponse<?> tacsHistoryEqpList(Map<String, Object> param) {
        param.put("isExcelDownload", false);

        var items = workListMapper.selectTacsHistoryEqpList(param);

        TableResponse<?> tableResponse = new TableResponse<>();
        tableResponse.setTotalCount(items.size());
        tableResponse.setItems(items);
        tableResponse.setTimestamp(new Date());
        return tableResponse;
    }

    public Map<String, Object> tacsHistoryReExport(Map<String, Object> param) {
        var resultMap = new HashMap<String, Object>();
        var mqInfo = workListMapper.selectMqLog(param);
        var resultMessage = "재전송 실패 (대상없음)";
        if (mqInfo != null) {
            var queueNm = (String) mqInfo.get("queueNm");
            var workStaDate = (String) mqInfo.get("workStaDate");
            workStaDate = workStaDate.replaceAll("[:\\-\\s]", "");
            var workId = (String) mqInfo.get("workId");
            var workTypCd = "EXPORT";
            var message = new LinkedHashMap<String, Object>();
            message.put("workStaDate", workStaDate);
            message.put("workId", workId);
            message.put("workTypCd", workTypCd);

            try {
                rabbitMqQueueManager.sendMessageQueueContainer(queueNm, message);
                resultMessage = "재전송 성공";
            } catch (Exception e) {
                log.error("[재전송 실패] queueNm: {}, message: {}", queueNm, message, e);
                resultMessage = "재전송 실패 (로그확인)";
            }
        }

        resultMap.put("message", resultMessage);

        return resultMap;
    }

    private void mergeWorkInfo(Map<String, Object> item, Map<String, CamelCaseMap> workDbMap,
         Map<String, Object> param) {
        var codeMap = new HashMap<String, Object>();
        codeMap.put("codeGroup", "DMN_DIV_CD");
        var domainDivLists = commonFunctionMapper.selectCodeList(codeMap);
        codeMap.put("codeGroup", "EMS_EXP_STAT_CD");
        var emsExpStatLists = commonFunctionMapper.selectCodeList(codeMap);
        Map<String, String> domainDivMap = domainDivLists.stream().collect(Collectors.toMap(
                    m -> (String) m.get("cdId"),
                    m -> (String) m.get("cdValue")
            ));

        Map<String, String> emsExpStatMap = emsExpStatLists.stream().collect(Collectors.toMap(
                    m -> (String) m.get("cdId"),
                    m -> (String) m.get("cdValue")
            ));

        var workId = (String) item.get("workId");
        var inputStartDate = (String) param.get("startDate");
        var inputFormat = DateTimeFormatter.ofPattern("yyyyMMddHHmm");
        var outputFormat = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");

        var startDateTime = LocalDateTime.parse(inputStartDate, inputFormat);
        var workAprvDtm = startDateTime.format(outputFormat);

        var domainDivCd = (String) item.get("dmnDivCd");
        var inputTangoLastChgDate = cleanDate(item.get("lastChgDate")).replaceAll("[- :]", "");
        var tangoLastChgDateTime = LocalDateTime.parse(inputTangoLastChgDate, inputFormat);
        var tangoLastChgDate = tangoLastChgDateTime.format(outputFormat);

        item.put("dmnDivNm", domainDivMap.getOrDefault(domainDivCd, "-"));
        item.put("workStaDate", cleanDate(item.get("workStaDate")));
        item.put("workEndDate", cleanDate(item.get("workEndDate")));
        item.put("tangoLastChgDate", tangoLastChgDate);

        var dbItem = workDbMap.get(workId);
        if (dbItem != null) {
            item.put("workAprvDtm", workAprvDtm);
            item.put("workRegrtId", dbItem.get("workRegrtId"));
            item.put("workEvntDtm", dbItem.get("workEvntDtm"));
            var emsExpStatCd = (String) dbItem.get("emsExpStatCd");
            var emsExpStatNm = emsExpStatMap.getOrDefault(emsExpStatCd, "-");

            item.put("emsExpStatCd", emsExpStatCd);
            item.put("emsExpStatNm", emsExpStatNm);
        } else {
            item.put("workAprvDtm", workAprvDtm);
            item.put("workRegrtId", null);
            item.put("workEvntDtm", null);
            item.put("emsExpStatCd", null);
            item.put("emsExpStatNm", null);
        }
    }

    private String cleanDate(Object dateObj) {
        if (dateObj == null) {
            return null;
        }
        return dateObj.toString().replaceAll("\\.0$", "");
    }

    @SuppressWarnings("unchecked")
    private List<Map<String, Object>> applySort(List<Map<String, Object>> data,
                    List<Map<String, Object>> sortModel) {
        if (sortModel == null || sortModel.isEmpty()) {
            return data;
        }
        Comparator<Map<String, Object>> comparator = null;

        for (var sortItem : sortModel) {
            var colId = sortItem.get("colId");
            var sortDir = sortItem.get("sort") != null ? sortItem.get("sort").toString() : "";

            var key = colId != null ? StringUtils.toCamelCase(colId.toString()) : "";

            Comparator<Map<String, Object>> colComparator = Comparator.comparing(
                            map -> (Comparable<Object>) map.get(key),
                            Comparator.nullsLast(Comparator.naturalOrder()));

            if ("desc".equalsIgnoreCase(sortDir)) {
                colComparator = colComparator.reversed();
            }

            comparator = (comparator == null) ? colComparator : comparator.thenComparing(colComparator);
        }

        if (comparator != null) {
            data.sort(comparator);
        }

        return data;
    }
}
