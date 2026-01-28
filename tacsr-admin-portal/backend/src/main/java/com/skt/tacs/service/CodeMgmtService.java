package com.skt.tacs.service;

import java.util.ArrayList;
import java.util.Date;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import jakarta.servlet.http.HttpServletRequest;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import com.skt.tacs.common.constants.CommonConstants.TransResultCode;
import com.skt.tacs.mapper.CodeMgmtMapper;
import com.skt.tacs.model.dto.response.TableResponse;
import com.skt.tacs.model.entity.CamelCaseMap;
import com.skt.tacs.security.authentication.JwtUtil;

@Slf4j
@Service
@RequiredArgsConstructor
public class CodeMgmtService {
    private final CodeMgmtMapper codeMgmtMapper;
    private final JwtUtil jwtUtil;

    public List<CamelCaseMap> codeGroupList() {
        return codeMgmtMapper.selectCodeGroupList();
    }

    public TableResponse<?> codeGroupMgmtList(Map<String, Object> param) {
        TableResponse<?> tableResponse = new TableResponse<>();
        tableResponse.setTotalCount(codeMgmtMapper.selectCodeGroupMgmtTotalCount(param));
        tableResponse.setItems((List<CamelCaseMap>) codeMgmtMapper.selectCodeGroupMgmtList(param));
        tableResponse.setTimestamp(new Date());
        return tableResponse;
    }

    public Boolean checkCodeGroupNm(Map<String, Object> param) {
        var result = codeMgmtMapper.selectCodeGroupMgmtTotalCount(param);
        return result > 0 ? false : true;
    }

    @Transactional
    public Integer codeGroupMgmtCreate(Map<String, Object> param, HttpServletRequest request) {
        var dupCount = codeMgmtMapper.selectCodeGroupMgmtTotalCount(param);
        if (dupCount > 0) {
            return TransResultCode.DUPLICATE.getValue();
        }

        var token = (String) request.getAttribute("accessToken");
        var userId = jwtUtil.getUserId(token, JwtUtil.ACCESS_TOKEN);
        param.put("userId", userId);
        var result = codeMgmtMapper.insertCodeGroup(param);
        return result > 0 ? TransResultCode.SUCCESS.getValue() : TransResultCode.FAIL.getValue();
    }

    @Transactional
    public Boolean codeGroupMgmtModify(Map<String, Object> param, HttpServletRequest request) {
        var token = (String) request.getAttribute("accessToken");
        var userId = jwtUtil.getUserId(token, JwtUtil.ACCESS_TOKEN);
        param.put("userId", userId);
        var result = codeMgmtMapper.updateCodeGroup(param);
        return result > 0 ? true : false;
    }

    @Transactional
    public Boolean codeGroupMgmtDelete(Map<String, Object> param, HttpServletRequest request) {
        var token = (String) request.getAttribute("accessToken");
        var userId = jwtUtil.getUserId(token, JwtUtil.ACCESS_TOKEN);
        param.put("userId", userId);
        try {
            codeMgmtMapper.updateCodeGroupUseYn(param);
            codeMgmtMapper.updateCodeUseYn(param);
            return true;
        } catch (Exception e) {
            return false;
        }
    }

    @Transactional
    public Boolean codeGroupMgmtRestore(Map<String, Object> param, HttpServletRequest request) {
        var token = (String) request.getAttribute("accessToken");
        var userId = jwtUtil.getUserId(token, JwtUtil.ACCESS_TOKEN);
        param.put("userId", userId);
        try {
            codeMgmtMapper.restoreCodeGroup(param);
            return true;
        } catch (Exception e) {
            return false;
        }
    }

    public Integer codeGroupWithCodeCount(Map<String, Object> param) {
        return codeMgmtMapper.codeGroupWithCodeCount(param);
    }

    public TableResponse<?> codeMgmtList(Map<String, Object> param) {
        TableResponse<?> tableResponse = new TableResponse<>();
        tableResponse.setTotalCount(codeMgmtMapper.selectCodeMgmtTotalCount(param));
        tableResponse.setItems((List<CamelCaseMap>) codeMgmtMapper.selectCodeMgmtList(param));
        tableResponse.setTimestamp(new Date());
        return tableResponse;
    }

    @Transactional
    public Integer codeMgmtCreate(Map<String, Object> param, HttpServletRequest request) {
        var dupCnt = codeMgmtMapper.selectCodeMgmtTotalCount(param);
        if (dupCnt > 0) {
            return TransResultCode.DUPLICATE.getValue();
        }
        var token = (String) request.getAttribute("accessToken");
        var userId = jwtUtil.getUserId(token, JwtUtil.ACCESS_TOKEN);
        param.put("userId", userId);
        var result = codeMgmtMapper.insertCode(param);
        return result > 0 ? TransResultCode.SUCCESS.getValue() : TransResultCode.FAIL.getValue();
    }

    @Transactional
    public Integer codeMgmtModify(Map<String, Object> param, HttpServletRequest request) {
        var token = (String) request.getAttribute("accessToken");
        var userId = jwtUtil.getUserId(token, JwtUtil.ACCESS_TOKEN);
        Object obj = param.get("codeList");
        List<Map<String, Object>> codeList = new ArrayList<Map<String, Object>>();
        if (obj instanceof List<?> list) {
            for (Object item : list) {
                if (item instanceof Map<?, ?>) {
                    @SuppressWarnings("unchecked")
                    Map<String, Object> mapItem = (Map<String, Object>) item;
                    codeList.add(mapItem);
                }
            }
        }
        /**
         * 1. 코드그룹별 코드리스트로 map 생성
         * 2. 수정된 각 코드그룹별 코드순번이 중복되지 않은지 check
         * 3. 코드그룹별 수정코드를 제외 한 나머지 값과 중복된 순번이 있는지 check
         * 4. 위 항목이 uniq하면 update
         */
        Map<String, List<Map<String, Object>>> codeGroupMap = new HashMap<String, List<Map<String, Object>>>();
        for (Map<String, Object> code : codeList) {
            codeGroupMap.computeIfAbsent(String.valueOf(code.get("cdGrpId")), k -> new ArrayList<>()).add(code);
        }
        for (Map.Entry<String, List<Map<String, Object>>> outerEntry : codeGroupMap.entrySet()) {
            // 입력 값 중 중복 순번이 있는지 확인
            boolean hasDuplicate = hasDuplicateAField(outerEntry.getValue(), "viewSeq");
            if (hasDuplicate) {
                return TransResultCode.DUPLICATE.getValue();
            }
            // db에 수정코드를 제외 한 나머지 값과 중복된 순번이 있는지 확인
            Map<String, Object> checkParam = new HashMap<String, Object>();
            checkParam.put("cdGrpId", outerEntry.getKey());
            checkParam.put("codeList", outerEntry.getValue());
            var dupSeq = codeMgmtMapper.selectCodeViewSeqCount(checkParam);
            if (dupSeq > 0) {
                return TransResultCode.DUPLICATE.getValue();
            }
        }
        // code값 update
        var rsCnt = 0;
        for (Map<String, Object> code : codeList) {
            code.put("userId", userId);
            rsCnt += codeMgmtMapper.updateCode(code);
        }

        return rsCnt > 0 ? TransResultCode.SUCCESS.getValue() : TransResultCode.FAIL.getValue();
    }

    private boolean hasDuplicateAField(List<Map<String, Object>> list, String key) {
        Set<Object> seen = new HashSet<>();
        for (Map<String, Object> map : list) {
            Object value = map.get(key);
            if (value != null && !seen.add(value)) {
                return true; // 이미 있는 값이면 중복
            }
        }
        return false;
    }

    @Transactional
    public Boolean codeMgmtDelete(Map<String, Object> param, HttpServletRequest request) {
        var token = (String) request.getAttribute("accessToken");
        var userId = jwtUtil.getUserId(token, JwtUtil.ACCESS_TOKEN);
        param.put("userId", userId);
        var result = codeMgmtMapper.updateCodeUseYn(param);
        return result > 0 ? true : false;
    }

    @Transactional
    public Integer codeMgmtRestore(Map<String, Object> param, HttpServletRequest request) {
        var token = (String) request.getAttribute("accessToken");
        var userId = jwtUtil.getUserId(token, JwtUtil.ACCESS_TOKEN);
        param.put("userId", userId);
        var paramGrp = new HashMap<String, Object>();
        paramGrp.put("searchUseYn", "Y");
        paramGrp.put("searchCdGrpId", param.get("cdGrpId"));
        var validate = codeMgmtMapper.selectCodeGroupMgmtTotalCount(paramGrp);
        if (validate == 0) {
            return TransResultCode.DUPLICATE.getValue();
        }
        var result = codeMgmtMapper.restoreCode(param);
        return result > 0 ? TransResultCode.SUCCESS.getValue() : TransResultCode.FAIL.getValue();
    }

    @Transactional
    public Integer codeMgmtCdIdModify(Map<String, Object> param, HttpServletRequest request) {
        var dupCnt = codeMgmtMapper.selectCodeMgmtTotalCount(param);
        if (dupCnt > 0) {
            return TransResultCode.DUPLICATE.getValue();
        }
        var token = (String) request.getAttribute("accessToken");
        var userId = jwtUtil.getUserId(token, JwtUtil.ACCESS_TOKEN);
        param.put("userId", userId);
        var result = codeMgmtMapper.updateCdId(param);
        return result > 0 ? TransResultCode.SUCCESS.getValue() : TransResultCode.FAIL.getValue();
    }
}
