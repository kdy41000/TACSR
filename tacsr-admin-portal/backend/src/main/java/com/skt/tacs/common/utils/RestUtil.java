package com.skt.tacs.common.utils;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpRequest.BodyPublishers;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.Map;

import javax.net.ssl.SSLContext;
import javax.net.ssl.TrustManager;
import javax.net.ssl.X509TrustManager;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.skt.tacs.model.dto.response.RestUtilResponse;

public class RestUtil {
    private static final Logger logger = LoggerFactory.getLogger(RestUtil.class);
    private static final ObjectMapper mapper = new ObjectMapper();
    private static final HttpClient httpClient;

    static {
        SSLContext sslContext = null;
        try {
            sslContext = SSLContext.getInstance("TLS");
            sslContext.init(null, new TrustManager[] { new X509TrustManager() {
                public java.security.cert.X509Certificate[] getAcceptedIssuers() {
                    return new java.security.cert.X509Certificate[0];
                }

                public void checkClientTrusted(java.security.cert.X509Certificate[] certs, String authType) {
                }

                public void checkServerTrusted(java.security.cert.X509Certificate[] certs, String authType) {
                }
            } }, null);
        } catch (Exception e) {
            logger.warn("SSL context init failed", e);
        }

        HttpClient.Builder builder =  HttpClient.newBuilder();
        builder.connectTimeout(Duration.ofSeconds(60));
        builder.sslContext(sslContext);
        httpClient = builder.build();
    }

    public static RestUtilResponse requestGet(String url) throws Exception {
        HttpRequest.Builder builder = HttpRequest.newBuilder();
        builder.uri(new URI(url));
        builder.timeout(Duration.ofSeconds(60));
        builder.GET();
        HttpRequest request = builder.build();
        HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
        return parseResponse(response);
    }

    public static RestUtilResponse requestGet(String url, String token) throws Exception {
        HttpRequest.Builder builder = HttpRequest.newBuilder();
        builder.uri(new URI(url));
        builder.timeout(Duration.ofSeconds(60));
        builder.header("x-auth-token", token);
        builder.header("Content-Type", "application/json; charset=utf=8");
        builder.GET();
        HttpRequest request = builder.build();
        HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
        return parseResponse(response);
    }

    public static RestUtilResponse requestPost(String url, Map<String, Object> paramMap) throws Exception {
        String body = mapper.writeValueAsString(paramMap);
        HttpRequest.Builder builder = HttpRequest.newBuilder();
        builder.uri(new URI(url));
        builder.timeout(Duration.ofSeconds(60));
        builder.header("Content-Type", "application/json");
        builder.POST(BodyPublishers.ofString(body));
        HttpRequest request = builder.build();
        HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
        return parseResponse(response);
    }

    public static RestUtilResponse requestPost(String url, String authKey, Map<String, Object> paramMap)
            throws Exception {
        String body = mapper.writeValueAsString(paramMap);
        HttpRequest.Builder builder = HttpRequest.newBuilder();
        builder.uri(new URI(url));
        builder.timeout(Duration.ofSeconds(300));
        builder.header("Content-Type", "application/json");
        builder.header("Authorization", authKey);
        builder.POST(BodyPublishers.ofString(body));
        HttpRequest request = builder.build();
        HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
        return parseResponse(response);
    }

    public static RestUtilResponse requestPut(String url, Map<String, Object> paramMap) throws Exception {
        String body = mapper.writeValueAsString(paramMap);
        HttpRequest.Builder builder = HttpRequest.newBuilder();
        builder.uri(new URI(url));
        builder.timeout(Duration.ofSeconds(60));
        builder.header("Content-Type", "application/json");
        builder.PUT(BodyPublishers.ofString(body));
        HttpRequest request = builder.build();
        HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
        return parseResponse(response);
    }

    public static RestUtilResponse requestDelete(String url) throws Exception {
        HttpRequest.Builder builder = HttpRequest.newBuilder();
        builder.uri(new URI(url));
        builder.timeout(Duration.ofSeconds(60));
        builder.DELETE();
        HttpRequest request = builder.build();
        HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
        return parseResponse(response);
    }

    private static RestUtilResponse parseResponse(HttpResponse<String> response) throws Exception {
        RestUtilResponse restUtilResponse = new RestUtilResponse();
        restUtilResponse.setResultStatusCode(response.statusCode());
        String body = response.body();

        if (body != null && !body.isBlank() && !"OK".equalsIgnoreCase(body)) {
            Map<String, Object> map = mapper.readValue(body, Map.class);
            restUtilResponse.setMap(map);
        }
        return restUtilResponse;
    }
}
