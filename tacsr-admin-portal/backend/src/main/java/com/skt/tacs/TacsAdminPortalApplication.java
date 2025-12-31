package com.skt.tacs;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cache.annotation.EnableCaching;
import org.springframework.scheduling.annotation.EnableScheduling;

/**
 * Entry point for the TACS Admin Portal application.
 */
@SpringBootApplication
@EnableCaching
@EnableScheduling
public class TacsAdminPortalApplication {
    /**
     * Application start point.
     *
     * @param args application arguments
     */
    public static void main(String[] args) {
        SpringApplication.run(TacsAdminPortalApplication.class, args);
    }
}
