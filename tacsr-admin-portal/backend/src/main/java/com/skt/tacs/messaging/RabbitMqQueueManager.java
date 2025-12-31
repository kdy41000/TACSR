package com.skt.tacs.messaging;

import java.util.Map;

import org.springframework.stereotype.Component;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.skt.tacs.config.RabbitConfig;

@Slf4j
@Component
@RequiredArgsConstructor
public class RabbitMqQueueManager {
    private final RabbitConfig rabbitConfig;

    public void createMessageQueueContainer(Map<String, Object> param) throws Exception {
        try (var conn = rabbitConfig.createConnectionFactory().newConnection();
                var channel = conn.createChannel()) {
            var workMqName = param.get("workMqName") == null ? "unknown" : (String) param.get("workMqName");
            var realMqName = param.get("realMqName") == null ? "unknown" : (String) param.get("realMqName");

            channel.queueDeclare(workMqName, true, false, false, null);
            log.info("[RabbitMQ] Job deployment key ({}) generated successfully.", workMqName);
            channel.queueDeclare(realMqName, true, false, false, null);
            log.info("[RabbitMQ] Realtime Approved deployment key ({}) generated successfully.", realMqName);
        } catch (Exception e) {
            log.error("[RabbitMQ|ERROR]: {}", e.getMessage(), e);
            throw e;
        }
    }

    public void deleteMessageQueueContainer(Map<String, Object> param) throws Exception {
        try (var conn = rabbitConfig.createConnectionFactory().newConnection();
                var channel = conn.createChannel()) {
            var workMqName = param.get("workMqName") == null ? "unknown" : (String) param.get("workMqName");
            var reqlMqName = param.get("realMqName") == null ? "unknown" : (String) param.get("realMqName");

            channel.queueDelete(workMqName);
            log.info("[RabbitMQ] Job deployment key ({}) deleted successfully", workMqName);
            channel.queueDelete(reqlMqName);
            log.info("[RabbitMQ] Realtime Approved deployment key ({}) deleted successfully.", reqlMqName);
        } catch (Exception e) {
            log.error("[RabbitMQ|ERROR]: {}", e.getMessage(), e);
            throw e;
        }
    }

    public void sendMessageQueueContainer(String queueNm, Map<String, Object> param)
            throws Exception {
        try (var conn = rabbitConfig.createConnectionFactory().newConnection();
                var channel = conn.createChannel()) {
            var objectMapper = new ObjectMapper();
            var message = objectMapper.writeValueAsString(param);
            channel.basicPublish("", queueNm, null, message.getBytes());
            log.info("[RabbitMQ] ({}) send successfully.", queueNm);
        } catch (Exception e) {
            log.error("[RabbitMQ|ERROR]: {}", e.getMessage(), e);
            throw e;
        }
    }
}
