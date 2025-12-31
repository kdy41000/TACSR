package com.skt.tacs.config;

import org.springframework.beans.BeansException;
import org.springframework.beans.factory.config.BeanFactoryPostProcessor;
import org.springframework.beans.factory.config.ConfigurableListableBeanFactory;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.env.ConfigurableEnvironment;

@Configuration
public class SslConfig implements BeanFactoryPostProcessor {
    @Override
    public void postProcessBeanFactory(ConfigurableListableBeanFactory beanFactory) throws BeansException {
        var env = beanFactory.getBean(ConfigurableEnvironment.class);

        var enabled = env.getProperty("server.ssl.enabled", Boolean.class, false);
        if (enabled) {
            System.setProperty("server.port", "8443");
        }
    }
}
