package com.skt.tacs.security.xss;

import java.io.IOException;

import org.springframework.web.util.HtmlUtils;

import com.fasterxml.jackson.core.JsonParser;
import com.fasterxml.jackson.databind.DeserializationContext;
import com.fasterxml.jackson.databind.JsonDeserializer;

public class XssStringDeserializer extends JsonDeserializer<String> {
    @Override
    public String deserialize(JsonParser ps, DeserializationContext ctxt) throws IOException {
        var value = ps.getValueAsString();
        return value != null ? HtmlUtils.htmlEscape(value) : null;
    }
}
