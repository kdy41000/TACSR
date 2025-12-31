package com.skt.tacs.security.authentication;

import java.io.IOException;
import java.util.List;

import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import lombok.extern.slf4j.Slf4j;

import com.skt.tacs.service.LoginService;

@Slf4j
@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {
    private final JwtUtil jwtUtil;
    private final LoginService loginService;

    public JwtAuthenticationFilter(JwtUtil jwtUtil, LoginService loginService) {
        this.jwtUtil = jwtUtil;
        this.loginService = loginService;
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain) throws ServletException, IOException {
        String token = null;
        if (request.getCookies() != null) {
            for (var cookie : request.getCookies()) {
                if ("accessToken".equals(cookie.getName())) {
                    token = cookie.getValue();
                    break;
                }
            }
        }

        var path = request.getRequestURI();

        if (path.startsWith("/static/")
            || path.startsWith("/assets/")
            || path.equals("/")
            || path.equals("/index.html")
            || path.startsWith("/favicon")
            || path.startsWith("/manifest")
            || path.startsWith("/logo")
            || path.startsWith("/api/login")
            || (!path.startsWith("/api/") && !path.contains("."))) {
            if (token != null) {
                request.setAttribute("accessToken", token);
            }
            filterChain.doFilter(request, response);
            return;
        }

        if (token != null) {
            var validToken = loginService.validateAndRefreshToken(token, response);
            if (validToken == null) {
                response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
                return;
            }

            request.setAttribute("accessToken", validToken);
            var userId = jwtUtil.getUserId(validToken, JwtUtil.ACCESS_TOKEN);
            var user = loginService.getUserInfoById(userId);

            if (user != null) {
                var auth = new UsernamePasswordAuthenticationToken(user, null,
                        List.of(new SimpleGrantedAuthority(user.getAuth())));
                SecurityContextHolder.getContext().setAuthentication(auth);
            }
        } else {
            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            return;
        }
        filterChain.doFilter(request, response);
    }
}
