package com.skt.tacs.service;

import java.util.HashMap;
import java.util.Map;

import org.springframework.stereotype.Service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.JsonMappingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.skt.tacs.common.utils.RestUtil;
import com.skt.tacs.mapper.CommonFunctionMapper;
import com.skt.tacs.model.dto.response.RestUtilResponse;

@Slf4j
@Service
@RequiredArgsConstructor
public class SystemCheckService {
    private final CommonFunctionMapper commonFunctionMapper;

    public Map<String, Object> getDetailInfo(Map<String, Object> param)
            throws JsonMappingException, JsonProcessingException {
        param.put("codeGroup", "SSO_LIST");
        var lists = commonFunctionMapper.selectCodeList(param);
        var cdId = (String) param.get("cdId");
        Map<String, Object> target = null;
        for (Map<String, Object> m : lists) {
            if (cdId.equals(m.get("cdId"))) {
                target = m;
                break;
            }
        }

        if (target == null) {
            return null;
        }

        var jsonStr = (String) target.get("cdDesc");

        var mapper = new ObjectMapper();
        var jsonMap = mapper.readValue(jsonStr, new TypeReference<Map<String, Object>>() {
        });

        var result = new HashMap<String, Object>();
        result.putAll(jsonMap);
        result.put("cdId", cdId);

        return result;
    }

    public RestUtilResponse requestApi(Map<String, Object> param) {
        var url = (String) param.get("url");
        var body = (Map<String, Object>) param.get("body");

        try {
            var response = RestUtil.requestPost(url, body);

            if (url != null && (url.startsWith("https://ssostg") || url.startsWith("https://sso"))) {
                maskSsoResponse(response);
            }

            return response;
        } catch (Exception e) {
            return null;
        }
    }

    private void maskMap(Map<String, Object> map) {
        String[] keysToMask = { "emailAddr", "celpTlno" };

        for (String key : keysToMask) {
            Object value = map.get(key);
            if (value instanceof String str && !str.isEmpty()) {
                map.put(key, "*".repeat(str.length()));
            }
        }
    }

    private void maskSsoResponse(RestUtilResponse response) {
        if (response == null || response.getMap() == null) {
            return;
        }

        Object bodyObj = response.getMap();

        if (bodyObj instanceof Map<?, ?> body) {
            maskMap((Map<String, Object>) body);
        }
    }
}
