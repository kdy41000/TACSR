package com.skt.tacs.config;

import java.security.cert.CertificateException;
import java.security.cert.X509Certificate;

import javax.net.ssl.SSLContext;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import org.apache.http.ssl.SSLContextBuilder;
import org.apache.http.ssl.TrustStrategy;

import lombok.extern.slf4j.Slf4j;

import com.rabbitmq.client.ConnectionFactory;

@Slf4j
@Component
public class RabbitConfig {
    @Value("${spring.rabbitmq.vhost}")
    private String mqVhost;

    @Value("${spring.rabbitmq.port}")
    private int mqPort;

    @Value("${spring.rabbitmq.internal}")
    private String mqInternal;

    @Value("${spring.rabbitmq.username}")
    private String mqUser;

    @Value("${spring.rabbitmq.password}")
    private String mqPass;

    @Value("${spring.rabbitmq.ssl.enabled:false}")
    private Boolean mqSsl;

    public static final Integer MQ_CONNECTION_TIMEOUT = 5_000;

    public ConnectionFactory createConnectionFactory() throws Exception {
        ConnectionFactory factory = new ConnectionFactory();
        try {
            factory = new ConnectionFactory();
            factory.setUsername(mqUser);
            factory.setPassword(mqPass);
            factory.setHost(mqInternal);
            factory.setPort(mqPort);
            factory.setVirtualHost(mqVhost);
            factory.setAutomaticRecoveryEnabled(true);
            factory.setConnectionTimeout(MQ_CONNECTION_TIMEOUT);

            SSLContext sslContext = null;
            try {
                sslContext = new SSLContextBuilder().loadTrustMaterial(null, new TrustStrategy() {
                    public boolean isTrusted(X509Certificate[] arg0, String arg1) throws CertificateException {
                        return true;
                    }
                }).build();
            } catch (Exception ex) {
                log.error(ex.getMessage(), ex);
                throw new Exception("Error in TLS (SSL) setup (" + ex.getMessage() + ")");
            }

            if (mqSsl) {
                factory.useSslProtocol(sslContext);
            }
        } catch (Exception ex) {
            log.error(ex.getMessage(), ex);
            throw ex;
        }
        return factory;
    }
}
