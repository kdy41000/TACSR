package com.skt.tacs.config;


import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import org.jasypt.encryption.StringEncryptor;
import org.jasypt.encryption.pbe.StandardPBEStringEncryptor;
import org.jasypt.salt.RandomSaltGenerator;

@Configuration
public class JasyptConfig {
    @Bean("jasyptStringEncryptor")
    public StringEncryptor jasyptStringEncryptor() {
        String keyFilePath = System.getProperty("jasypt.keyfile");

        if (keyFilePath == null) {
            throw new RuntimeException("Jasypt key file path is not set.");
        }

        String password;
        try {
            password = Files.readString(Path.of(keyFilePath)).trim();
        } catch (IOException e) {
            throw new RuntimeException("Failed to load Jasypt key file", e);
        }

        StandardPBEStringEncryptor encryptor = new StandardPBEStringEncryptor();
        encryptor.setPassword(password);
        encryptor.setAlgorithm("PBEWithMD5AndDES");
        encryptor.setSaltGenerator(new RandomSaltGenerator());
        return encryptor;
    }
}
