package com.ng.myapp.config;

import org.springframework.boot.jdbc.DataSourceBuilder;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.env.Environment;

import javax.sql.DataSource;

@Configuration
public class DatabaseConfig {

    private final Environment env;

    public DatabaseConfig(Environment env) {
        this.env = env;
    }

    @Bean
    public DataSource dataSource() {
        String dbUrl = env.getProperty("DB_URL");
        if (dbUrl == null || dbUrl.isBlank()) {
            dbUrl = env.getProperty("spring.datasource.url", "jdbc:mysql://localhost:3306/user_database?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC");
        }

        // Fix cloud environment URLs: prepend jdbc: if missing
        if (dbUrl.startsWith("mysql://")) {
            dbUrl = "jdbc:" + dbUrl;
        }

        String username = env.getProperty("DB_USERNAME");
        if (username == null || username.isBlank()) {
            username = env.getProperty("spring.datasource.username", "root");
        }

        String password = env.getProperty("DB_PASSWORD");
        if (password == null) {
            password = env.getProperty("spring.datasource.password", "");
        }

        return DataSourceBuilder.create()
                .driverClassName("com.mysql.cj.jdbc.Driver")
                .url(dbUrl)
                .username(username)
                .password(password)
                .build();
    }
}
