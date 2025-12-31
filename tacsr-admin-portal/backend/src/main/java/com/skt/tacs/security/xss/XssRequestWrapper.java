package com.skt.tacs.security.xss;

import java.util.Map;

import org.springframework.web.util.HtmlUtils;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletRequestWrapper;

public class XssRequestWrapper extends HttpServletRequestWrapper {
    public XssRequestWrapper(HttpServletRequest request) {
        super(request);
    }

    @Override
    public String getParameter(String name) {
        var value = super.getParameter(name);
        return value != null ? HtmlUtils.htmlEscape(value) : null;
    }

    @Override
    public String[] getParameterValues(String name) {
        var values = super.getParameterValues(name);
        if (values == null) {
            return null;
        }
        for (var i = 0; i < values.length; i++) {
            values[i] = HtmlUtils.htmlEscape(values[i]);
        }
        return values;
    }

    @Override
    public Map<String, String[]> getParameterMap() {
        var map = super.getParameterMap();
        map.forEach((k, v) -> {
            for (var i = 0; i < v.length; i++) {
                v[i] = HtmlUtils.htmlEscape(v[i]);
            }
        });
        return map;
    }
}
