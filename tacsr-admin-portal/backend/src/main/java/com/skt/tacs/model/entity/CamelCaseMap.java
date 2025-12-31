package com.skt.tacs.model.entity;

import java.util.LinkedHashMap;

public class CamelCaseMap extends LinkedHashMap<String, Object> {
    @Override
    public Object put(String key, Object value) {
        var camelKey = toCamelCase(key);
        return super.put(camelKey, value);
    }

    private String toCamelCase(String str) {
        if (str == null) {
            return null;
        }
        str = str.toLowerCase();
        var sb = new StringBuilder();
        var nextUpper = false;
        for (var c : str.toCharArray()) {
            if (c == '_') {
                nextUpper = true;
            } else {
                if (nextUpper) {
                    sb.append(Character.toUpperCase(c));
                    nextUpper = false;
                } else {
                    sb.append(c);
                }
            }
        }
        return sb.toString();
    }
}
