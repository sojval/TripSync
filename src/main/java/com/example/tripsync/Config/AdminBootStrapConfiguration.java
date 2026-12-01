package com.example.tripsync.Config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
@Configuration
public class AdminBootStrapConfiguration {
    @Bean
    @ConditionalOnProperty(prefix = "app.admin-bootstrap",name = "enabled",havingValue = "true")
    CommandLineRunner createInitialAdmin(
            AdminBootStrapService adminBootStrapService,
            @Value("${app.admin-bootstrap.email:}") String email,
            @Value("${app.admin-bootstrap.password:}") String password,
            @Value("${app.admin-bootstrap.full-name:TripSync Admin}") String fullName
            ){
        return args -> adminBootStrapService.createInitialAdmin(email,password,fullName);
    }

}
