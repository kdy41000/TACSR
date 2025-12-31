package com.skt.tacs.security.cookie;

import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletRequestWrapper;

public class CookieOverwriteRequest extends HttpServletRequestWrapper {
    private final Cookie[] cookies;

    public CookieOverwriteRequest(HttpServletRequest request, Cookie[] cookies) {
        super(request);
        this.cookies = cookies;
    }

    @Override
    public Cookie[] getCookies() {
        return cookies != null ? cookies.clone() : null;
    }
}
