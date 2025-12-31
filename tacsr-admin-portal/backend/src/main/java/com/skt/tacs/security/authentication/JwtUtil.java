package com.skt.tacs.security.authentication;

import java.security.Key;
import java.util.Arrays;
import java.util.Date;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import lombok.extern.slf4j.Slf4j;

import com.skt.tacs.model.entity.UserInfo;
import com.skt.tacs.security.cookie.CookieOverwriteRequest;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.ExpiredJwtException;
import io.jsonwebtoken.JwtBuilder;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.MalformedJwtException;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.UnsupportedJwtException;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;

@Slf4j
@Component
public class JwtUtil {
    private final Key accessKey;
    private final long accessTokenExpTime;
    private final Key refreshKey;
    private final long refreshTokenExpTime;
    private final boolean sslEnabled;

    public static final String ACCESS_TOKEN = "ACCESS_TOKEN";
    public static final String REFRESH_TOKEN = "REFRESH_TOKEN";

    public JwtUtil(
            @Value("${jwt.access_secret}") String accessSecretKey,
            @Value("${jwt.access_expiration_time}") long accessTokenExpTime,
            @Value("${jwt.refresh_secret}") String refreshSecretKey,
            @Value("${jwt.refresh_expiration_time}") long refreshTokenExpTime,
            @Value("${server.ssl.enabled}") boolean sslEnabled) {
        var accessKeyBytes = Decoders.BASE64.decode(accessSecretKey);
        this.accessKey = Keys.hmacShaKeyFor(accessKeyBytes);
        this.accessTokenExpTime = accessTokenExpTime;

        var refreshKeyBytes = Decoders.BASE64.decode(refreshSecretKey);
        this.refreshKey = Keys.hmacShaKeyFor(refreshKeyBytes);
        this.refreshTokenExpTime = refreshTokenExpTime;
        this.sslEnabled = sslEnabled;
    }

    public String createAccessToken(UserInfo userInfo) {
        return createToken(userInfo, accessKey, accessTokenExpTime, ACCESS_TOKEN);
    }

    public String createRefreshToken(UserInfo userInfo) {
        return createToken(userInfo, refreshKey, refreshTokenExpTime, REFRESH_TOKEN);
    }

    private String createToken(UserInfo userInfo, Key key, long expireTime, String flag) {
        var claims = Jwts.claims();
        claims.put("userId", userInfo.getUserId());
        claims.put("auth", userInfo.getAuth());
        var now = System.currentTimeMillis();
        JwtBuilder builder = Jwts.builder();
        builder.setClaims(claims);
        builder.setId(UUID.randomUUID().toString());
        builder.setIssuedAt(new Date(now));
        builder.setExpiration(new Date(now + expireTime));
        builder.signWith(key, SignatureAlgorithm.HS256);
        return builder.compact();
    }

    public String getUserId(String token, String flag) {
        return parseClaims(token, flag).get("userId", String.class);
    }

    public String getAuth(String token, String flag) {
        return parseClaims(token, flag).get("auth", String.class);
    }

    public Date getExpirationDate(String token, String flag) {
        var claims = parseClaims(token, flag);
        return claims.getExpiration();
    }

    public boolean validateToken(String token, String flag) {
        try {
            var key = ACCESS_TOKEN.equals(flag) ? accessKey : refreshKey;
            Jwts.parserBuilder().setSigningKey(key).build().parseClaimsJws(token);
            return true;
        } catch (io.jsonwebtoken.security.SecurityException | MalformedJwtException e) {
            log.info("Invalid JWT Token", e);
            return false;
        } catch (ExpiredJwtException e) {
            log.info("Expired JWT Token", e);
            return false;
        } catch (UnsupportedJwtException e) {
            log.info("Unsupported JWT Token", e);
            return false;
        } catch (IllegalArgumentException e) {
            log.info("JWT claims string is empty.", e);
            return false;
        }
    }

    public Claims parseClaims(String accessToken, String flag) {
        try {
            var key = ACCESS_TOKEN.equals(flag) ? accessKey : refreshKey;
            return Jwts.parserBuilder().setSigningKey(key).build().parseClaimsJws(accessToken).getBody();
        } catch (ExpiredJwtException e) {
            return e.getClaims();
        }
    }

    public HttpServletRequest overwriteAccessTokenCookie(HttpServletRequest request, HttpServletResponse response,
            String token) {
        Cookie cookie = new Cookie("accessToken", token);
        cookie.setHttpOnly(true);
        cookie.setSecure(sslEnabled);
        cookie.setPath("/");
        cookie.setMaxAge((int) (refreshTokenExpTime / 1000));
        response.addCookie(cookie);

        var originalCookies = request.getCookies() != null ? request.getCookies() : new Cookie[0];
        var updatedCookies = Arrays.copyOf(originalCookies, originalCookies.length + 1);
        updatedCookies[originalCookies.length] = cookie;

        return new CookieOverwriteRequest(request, updatedCookies);
    }

    public void createAccessTokenCookie(HttpServletResponse response, String token) {
        Cookie cookie = new Cookie("accessToken", token);
        cookie.setHttpOnly(true);
        cookie.setSecure(sslEnabled);
        cookie.setPath("/");
        cookie.setMaxAge((int) (refreshTokenExpTime / 1000));
        response.addCookie(cookie);
    }

    public void clearAccessTokenCookie(HttpServletResponse response) {
        Cookie cookie = new Cookie("accessToken", null);
        cookie.setHttpOnly(true);
        cookie.setSecure(sslEnabled);
        cookie.setPath("/");
        cookie.setMaxAge(0);
        response.addCookie(cookie);
    }
}
