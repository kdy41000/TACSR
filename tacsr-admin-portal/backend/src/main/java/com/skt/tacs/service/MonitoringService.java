package com.skt.tacs.service;

import java.util.ArrayList;
import java.util.Calendar;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import jakarta.servlet.http.HttpServletRequest;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import com.skt.tacs.common.utils.DateUtils;
import com.skt.tacs.common.utils.StringUtils;
import com.skt.tacs.mapper.CommandHistoryMapper;
import com.skt.tacs.model.entity.CamelCaseMap;
import com.skt.tacs.security.authentication.JwtUtil;

@Slf4j
@Service
@RequiredArgsConstructor
public class MonitoringService {
    private final CommandHistoryMapper commandHistoryMapper;
    private final JwtUtil jwtUtil;

    // 실시간 갱신 관련 상수
    private static final int REAL_TIME_MINUTE = 10;
    private static final long REAL_TIME_USER_COUNT = 10;
    // AUDIT-LOG 기준으로 장비 없을 경우 
    private static final int EQUIP_SEARCH_LIMIT_COUNT = 500;

    /**
     * 모니터링 데이터 조회 (Legacy /cims/monitoring/get과 동일한 기능)
     * 
     * @param param   조회 조건
     * @param request HttpServletRequest
     * @return 모니터링 데이터 (SecureG/W + EMS)
     */
    @Transactional
    public Map<String, Object> getCommandMonitoringList(Map<String, Object> param, HttpServletRequest request) {
        // 10초 갱신인 경우 인원 수 제한
        int interval = StringUtils.nvlInt(param.get("interval"));
        boolean isMonitoring = Boolean.TRUE.equals(param.get("isMonitoring")); // 모니터링 상태 확인

        if (interval == 10 && isMonitoring) {
            deleteRealTimeUsers(false, request);
            if (existUser(request)) {
                updateRealTimeUser(request);
            } else {
                if (canRealTimeRefresh()) {
                    insertRealTimeUser(request);
                } else {
                    return null;
                }
            }
        }

        Map<String, Object> resultMap = new HashMap<>();

        String endDate = DateUtils.getDate("yyyyMMddHHmmss");
        String startDate = DateUtils.addTime(endDate, "yyyyMMddHHmmss", Calendar.DATE, -1);
        String searchType = StringUtils.nvl(param.get("searchType"));
        int rowPerPage = 0;

        if ("time".equals(searchType)) {
            int searchTime = StringUtils.nvlInt(param.get("searchTime")) * -1;
            startDate = DateUtils.addTime(endDate, "yyyyMMddHHmmss", Calendar.MINUTE, searchTime);
        } else {
            rowPerPage = StringUtils.nvlInt(param.get("rowPerPage"));
        }

        param.put("startPos", 0);
        param.put("rowPerPage", rowPerPage);
        param.put("startDate", startDate);
        param.put("endDate", endDate);

        // 명령어 목록
        param.put("commandNameList", StringUtils.splitAsList(param.get("commandNames")));

        // 장비ID 목록 - Legacy의 getDeivceList 메서드가 없으므로 기본 처리
        // String deviceIds = StringUtils.nvl(param.get("deviceIds"));
        // List<?> deviceList = StringUtils.splitAsList(deviceIds);
        // param.put("deivceList", deviceList);

        // 국사 목록
        // param.put("roomValueList", StringUtils.splitAsList(param.get("roomValues")));

        // 명령어 등급 목록
        // param.put("commandGradeList", StringUtils.splitAsList(param.get("commandGrades")));

        // Secure G/W 조회
        List<CamelCaseMap> secureGwCommandList = commandHistoryMapper.selectCommandMonitoringScgwList(param);

        if (secureGwCommandList.isEmpty()) {
            resultMap.put("secureGwCommandList", new ArrayList<>());
        } else {
            resultMap.put("secureGwCommandList", secureGwCommandList);
        }

        // EMS 명령어 이력 목록 조회
        List<CamelCaseMap> emsCommandList = commandHistoryMapper.selectCommandMonitoringEmsList(param);

        if (emsCommandList.isEmpty()) {
            resultMap.put("emsCommandList", new ArrayList<>());
        } else {
            resultMap.put("emsCommandList", emsCommandList);
        }

        return resultMap;
    }

    /**
     * 매일 AM 4시에 모든 데이터 삭제
     */
    @Scheduled(cron = "0 0 4 * * ?")
    public void deleteAllRealTimeUsers() {
        deleteRealTimeUsers(true, null);
    }

    private boolean existUser(HttpServletRequest request) {
        String userId = getUserId(request);
        Map<String, Object> param = new HashMap<>();
        param.put("userId", userId);

        return commandHistoryMapper.selectRefreshCount(param) > 0;
    }

    private void insertRealTimeUser(HttpServletRequest request) {
        String userId = getUserId(request);
        String nowTime = DateUtils.getDate("yyyyMMddHHmmss");

        Map<String, Object> param = new HashMap<>();
        param.put("userId", userId);
        param.put("updateTime", nowTime);
        commandHistoryMapper.insertRefreshConf(param);
    }

    private void updateRealTimeUser(HttpServletRequest request) {
        String userId = getUserId(request);
        String nowTime = DateUtils.getDate("yyyyMMddHHmmss");

        Map<String, Object> param = new HashMap<>();
        param.put("userId", userId);
        param.put("updateTime", nowTime);
        commandHistoryMapper.updateRefreshConf(param);
    }

    private void deleteRealTimeUsers(boolean isScheduled, HttpServletRequest request) {
        Map<String, Object> param = new HashMap<>();
        if (!isScheduled) {
            String nowTime = DateUtils.getDate("yyyyMMddHHmmss");
            String pastTime = DateUtils.addTime(nowTime, "yyyyMMddHHmmss", Calendar.MINUTE, -1 * REAL_TIME_MINUTE);
            param.put("pastTime", pastTime);
        }

        commandHistoryMapper.deleteRefreshConf(param);
    }

    private boolean canRealTimeRefresh() {
        long insertedUserCount = commandHistoryMapper.selectRefreshCount(new HashMap<>());
        return insertedUserCount < REAL_TIME_USER_COUNT;
    }

    /**
     * 링크 장비 트리 구조 조회
     * 1LV: 링크타입(LNKG_TYP_CD), 2LV: 국사(MTSO_ID, MTSO_NM), 3LV: 장비(EQP_NM)
     * 
     * @return 트리 구조 데이터
     */
    public Map<String, Object> getLinkEqpTreeList() {
        // 현재 기준 이틀전 00시 00분
        // 기본 데이터 조회
        Map<String, Object> param = new HashMap<>();
        // param.put("searchType", "time");
        
        // 현재 시간에서 이틀 전 00시 00분 계산
        /*String currentDate = DateUtils.getDate("yyyyMMdd");
        String twoDaysAgo = DateUtils.addTime(currentDate + "000000", "yyyyMMddHHmmss", Calendar.DATE, -2);
        String stdTime = twoDaysAgo.substring(0, 8) + "000000"; // YYYYMMDD000000 형식
        
        param.put("stdTime", stdTime);
        
        int equipCount = commandHistoryMapper.selectLinkEqpTreeListCount(param);
        if (equipCount <= 0) {
            param.put("searchType", "count");
            param.put("equipSearchLimitCount", EQUIP_SEARCH_LIMIT_COUNT);
        }*/
        param.put("equipSearchLimitCount", EQUIP_SEARCH_LIMIT_COUNT);
        List<CamelCaseMap> rawData = commandHistoryMapper.selectLinkEqpTreeList(param);

        // 트리 구조 만들기
        List<Map<String, Object>> treeData = buildTreeStructure(rawData);

        Map<String, Object> result = new HashMap<>();
        result.put("treeData", treeData);
        result.put("totalCount", treeData.size());

        return result;
    }

    /**
     * 트리 구조 생성
     * 
     * @param rawData 원시 데이터
     * @return 트리 구조
     */
    private List<Map<String, Object>> buildTreeStructure(List<CamelCaseMap> rawData) {
        List<Map<String, Object>> rootNodes = new ArrayList<>();
        Map<String, Map<String, Object>> lnkgTypeNodes = new HashMap<>();
        Map<String, Map<String, Object>> mtsoNodes = new HashMap<>();

        for (CamelCaseMap item : rawData) {
            String lnkgTypCd = StringUtils.nvl(item.get("lnkgTypCd"));
            String lnkgTypNm = StringUtils.nvl(item.get("lnkgTypNm"));
            String mtsoId = StringUtils.nvl(item.get("mtsoId"));
            String mtsoNm = StringUtils.nvl(item.get("mtsoNm"));
            String eqpNm = StringUtils.nvl(item.get("eqpNm"));

            // 1LV: 링크타입 노드 생성 또는 찾기
            String lnkgTypeKey = lnkgTypCd;
            Map<String, Object> lnkgTypeNode = lnkgTypeNodes.get(lnkgTypeKey);
            if (lnkgTypeNode == null) {
                lnkgTypeNode = new HashMap<>();
                lnkgTypeNode.put("key", lnkgTypeKey);
                lnkgTypeNode.put("title", lnkgTypNm);
                lnkgTypeNode.put("value", lnkgTypCd);
                lnkgTypeNode.put("group", "LNKG_TYP");
                lnkgTypeNode.put("children", new ArrayList<Map<String, Object>>());

                lnkgTypeNodes.put(lnkgTypeKey, lnkgTypeNode);
                rootNodes.add(lnkgTypeNode);
            }

            // 2LV: 국사 노드 생성 또는 찾기
            String mtsoKey = lnkgTypeKey + "_" + mtsoId;
            Map<String, Object> mtsoNode = mtsoNodes.get(mtsoKey);
            if (mtsoNode == null) {
                mtsoNode = new HashMap<>();
                mtsoNode.put("key", mtsoKey);
                mtsoNode.put("title", mtsoNm);
                mtsoNode.put("value", mtsoId);
                mtsoNode.put("group", "MTSO");
                mtsoNode.put("children", new ArrayList<Map<String, Object>>());

                // 링크타입 노드에 국사 노드 추가
                @SuppressWarnings("unchecked")
                List<Map<String, Object>> lnkgTypeChildren = (List<Map<String, Object>>) lnkgTypeNode.get("children");
                lnkgTypeChildren.add(mtsoNode);

                mtsoNodes.put(mtsoKey, mtsoNode);
            }

            // 3LV: 장비 노드 생성
            Map<String, Object> eqpNode = new HashMap<>();
            String eqpKey = mtsoKey + "_" + eqpNm;
            eqpNode.put("key", eqpKey);
            eqpNode.put("title", eqpNm);
            eqpNode.put("value", eqpNm);
            eqpNode.put("group", "EQP");

            // 국사 노드에 장비 노드 추가
            @SuppressWarnings("unchecked")
            List<Map<String, Object>> mtsoChildren = (List<Map<String, Object>>) mtsoNode.get("children");
            mtsoChildren.add(eqpNode);
        }

        return rootNodes;
    }

    /**
     * 사용자 ID 조회 - JWT 토큰에서 사용자 ID를 추출
     * 
     * @param request HttpServletRequest
     * @return 사용자 ID
     */
    private String getUserId(HttpServletRequest request) {
        var token = (String) request.getAttribute("accessToken");
        if (token != null) {
            return jwtUtil.getUserId(token, JwtUtil.ACCESS_TOKEN);
        }
        // 토큰이 없는 경우 기본값 반환
        return "";
    }
}
