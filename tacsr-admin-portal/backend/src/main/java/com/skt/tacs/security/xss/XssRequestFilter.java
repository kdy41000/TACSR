package com.skt.tacs.security.xss;

import java.io.BufferedReader;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.util.Map;

import org.springframework.stereotype.Component;
import org.springframework.util.StreamUtils;
import org.springframework.web.filter.OncePerRequestFilter;
import org.springframework.web.util.HtmlUtils;

import org.apache.commons.lang3.StringUtils;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ReadListener;
import jakarta.servlet.ServletException;
import jakarta.servlet.ServletInputStream;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletRequestWrapper;
import jakarta.servlet.http.HttpServletResponse;

import com.fasterxml.jackson.databind.ObjectMapper;

@Component
public class XssRequestFilter extends OncePerRequestFilter {
    @Override
    protected void doFilterInternal(HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain)
            throws ServletException, IOException {
        HttpServletRequest wrappedRequest = request;

        if ("POST".equalsIgnoreCase(request.getMethod())
                && request.getContentType() != null
                && request.getContentType().contains("application/json")
                && !StringUtils.equals("/api/menu/access", request.getRequestURI())) {
            String rawBody = StreamUtils.copyToString(request.getInputStream(), StandardCharsets.UTF_8);

            ObjectMapper mapper = new ObjectMapper();
            Map<String, Object> map = mapper.readValue(rawBody, Map.class);

            map.replaceAll((k, v) -> v instanceof String ? HtmlUtils.htmlEscape((String) v) : v);

            String escapedJson = mapper.writeValueAsString(map);

            wrappedRequest = new HttpServletRequestWrapper(request) {
                @Override
                public ServletInputStream getInputStream() throws IOException {
                    byte[] bytes = escapedJson.getBytes(StandardCharsets.UTF_8);
                    ByteArrayInputStream byteArrayInputStream = new ByteArrayInputStream(bytes);
                    return new ServletInputStream() {
                        @Override
                        public int read() throws IOException {
                            return byteArrayInputStream.read();
                        }

                        @Override
                        public boolean isFinished() {
                            return byteArrayInputStream.available() == 0;
                        }

                        @Override
                        public boolean isReady() {
                            return true;
                        }

                        @Override
                        public void setReadListener(ReadListener readListener) {
                            // do nothing
                        }
                    };
                }

                @Override
                public BufferedReader getReader() throws IOException {
                    return new BufferedReader(new InputStreamReader(getInputStream(), StandardCharsets.UTF_8));
                }
            };
        }

        wrappedRequest = new XssRequestWrapper(wrappedRequest);

        filterChain.doFilter(wrappedRequest, response);
    }
}
