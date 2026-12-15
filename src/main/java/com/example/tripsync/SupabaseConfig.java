package com.example.tripsync;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.web.client.RestClient;

import java.net.http.HttpClient;
import java.time.Duration;

@Configuration
public class SupabaseConfig {

    public static final String SUPABASE_REST_CLIENT = "supabaseRestClient";

    @Bean(name = SUPABASE_REST_CLIENT)
    public RestClient supabaseRestClient() {
        HttpClient httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(15))
                .build();
        JdkClientHttpRequestFactory requestFactory = new JdkClientHttpRequestFactory(httpClient);
        requestFactory.setReadTimeout(Duration.ofSeconds(60));

        // Absolute request URIs are built in SupabaseStorageService from supabase.url.
        return RestClient.builder()
                .requestFactory(requestFactory)
                .build();
    }
}
