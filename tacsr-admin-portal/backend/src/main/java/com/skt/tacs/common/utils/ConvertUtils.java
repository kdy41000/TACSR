package com.skt.tacs.common.utils;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;

public class ConvertUtils {
    public static Map<String, Object> jsonToMap(String jsonString) {
        ObjectMapper mapper = new ObjectMapper();
        try {
            return mapper.readValue(jsonString, new TypeReference<Map<String, Object>>() {
            });
        } catch (JsonProcessingException e) {
            throw new RuntimeException(e);
        }
    }

    public String getObjectParamToString(Map<String, Object> param, String key) {
        Object obj = param.get(key);
        return (obj instanceof String) ? (String) obj : null;
    }

    public List<Map<String, Object>> filterByKey(List<Map<String, Object>> list, String key, String value) {
        if (value == null || value.isEmpty()) {
            return list;
        }
        return list.stream().filter(x -> value.equals(x.get(key))).collect(Collectors.toList());
    }
}
