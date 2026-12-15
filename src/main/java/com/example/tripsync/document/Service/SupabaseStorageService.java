package com.example.tripsync.document.Service;

import lombok.Getter;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.util.UriComponentsBuilder;

import java.net.URI;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.Locale;
import java.util.UUID;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service
public class SupabaseStorageService {

    private static final Pattern SIGNED_URL_PATTERN = Pattern.compile(
            "\"signedUR[Ll]\"\\s*:\\s*\"([^\"]+)\""
    );
    private static final Pattern MESSAGE_PATTERN = Pattern.compile(
            "\"(?:message|error)\"\\s*:\\s*\"([^\"]+)\""
    );

    private final RestClient supabaseRestClient;

    public SupabaseStorageService(
            @Qualifier("supabaseRestClient") RestClient supabaseRestClient
    ) {
        this.supabaseRestClient = supabaseRestClient;
    }

    @Value("${supabase.url:}")
    private String supabaseUrl;

    @Value("${supabase.secret-key:}")
    private String secretKey;

    @Value("${supabase.bucket:tripsync-documents}")
    private String bucket;

    @Getter
    @Value("${supabase.signed-url-expiry-seconds:900}")
    private long signedUrlExpirySeconds;

    public String uploadPdf(Long tripId, byte[] content) {
        ensureConfigured();
        String storagePath = "trips/" + tripId + "/" + UUID.randomUUID() + ".pdf";
        try {
            supabaseRestClient.post()
                    .uri(buildObjectUri(storagePath))
                    .header("Authorization", "Bearer " + secretKey)
                    .header("apikey", secretKey)
                    .header("x-upsert", "false")
                    .contentType(MediaType.APPLICATION_PDF)
                    .body(content)
                    .retrieve()
                    .toBodilessEntity();
            return storagePath;
        } catch (RestClientResponseException ex) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "Failed to upload document to storage: " + extractErrorMessage(ex),
                    ex
            );
        } catch (ResponseStatusException ex) {
            throw ex;
        } catch (Exception ex) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "Failed to connect to document storage: " + rootCauseMessage(ex),
                    ex
            );
        }
    }

    public String createSignedUrl(String storagePath, boolean forceDownload, String downloadFileName) {
        ensureConfigured();
        try {
            String requestJson = "{\"expiresIn\":" + signedUrlExpirySeconds + "}";
            String responseBody = supabaseRestClient.post()
                    .uri(buildSignUri(storagePath))
                    .header("Authorization", "Bearer " + secretKey)
                    .header("apikey", secretKey)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(requestJson)
                    .retrieve()
                    .body(String.class);

            String relativeOrAbsolute = parseSignedUrl(responseBody);
            String absolute = toAbsoluteSignedUrl(relativeOrAbsolute);

            if (forceDownload) {
                String fileName = StringUtils.hasText(downloadFileName) ? downloadFileName : "document.pdf";
                String separator = absolute.contains("?") ? "&" : "?";
                absolute = absolute + separator + "download="
                        + URLEncoder.encode(fileName, StandardCharsets.UTF_8);
            }
            return absolute;
        } catch (RestClientResponseException ex) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "Failed to create signed document URL: " + extractErrorMessage(ex),
                    ex
            );
        } catch (ResponseStatusException ex) {
            throw ex;
        } catch (Exception ex) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "Failed to create signed document URL: " + rootCauseMessage(ex),
                    ex
            );
        }
    }

    public void delete(String storagePath) {
        if (!StringUtils.hasText(storagePath)) {
            return;
        }
        ensureConfigured();
        try {
            String requestJson = "{\"prefixes\":[\"" + storagePath.replace("\"", "") + "\"]}";
            supabaseRestClient.method(HttpMethod.DELETE)
                    .uri(buildDeleteUri())
                    .header("Authorization", "Bearer " + secretKey)
                    .header("apikey", secretKey)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(requestJson)
                    .retrieve()
                    .toBodilessEntity();
        } catch (RestClientResponseException ex) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "Failed to delete document from storage: " + extractErrorMessage(ex),
                    ex
            );
        } catch (ResponseStatusException ex) {
            throw ex;
        } catch (Exception ex) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "Failed to delete document from storage: " + rootCauseMessage(ex),
                    ex
            );
        }
    }

    private void ensureConfigured() {
        if (!StringUtils.hasText(supabaseUrl) || !StringUtils.hasText(secretKey) || !StringUtils.hasText(bucket)) {
            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "Document storage is not configured. Set SUPABASE_URL, SUPABASE_SECRET_KEY and SUPABASE_BUCKET."
            );
        }
        String normalized = supabaseUrl.trim();
        if (!normalized.startsWith("https://") && !normalized.startsWith("http://")) {
            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "SUPABASE_URL must be your project URL like https://YOUR_PROJECT_REF.supabase.co (not an API key)."
            );
        }
        if (normalized.contains("sb_publishable_") || normalized.contains("sb_secret_") || normalized.contains("eyJ")) {
            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "SUPABASE_URL looks like an API key. Use https://YOUR_PROJECT_REF.supabase.co instead."
            );
        }
        try {
            URI projectUri = URI.create(baseUrl());
            String path = projectUri.getRawPath();
            if (!StringUtils.hasText(projectUri.getHost())
                    || projectUri.getRawQuery() != null
                    || projectUri.getRawFragment() != null
                    || (StringUtils.hasText(path) && !"/".equals(path))) {
                throw new ResponseStatusException(
                        HttpStatus.SERVICE_UNAVAILABLE,
                        "SUPABASE_URL must be the project root URL, without an API path such as /rest/v1."
                );
            }
        } catch (IllegalArgumentException ex) {
            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "SUPABASE_URL must be a valid project root URL like https://YOUR_PROJECT_REF.supabase.co.",
                    ex
            );
        }
    }

    private String baseUrl() {
        String normalized = supabaseUrl.trim();
        while (normalized.endsWith("/")) {
            normalized = normalized.substring(0, normalized.length() - 1);
        }
        // Supabase's Data API URL is sometimes copied with /rest/v1 appended.
        // Storage routes must be rooted at the project URL instead.
        if (normalized.toLowerCase(Locale.ROOT).endsWith("/rest/v1")) {
            normalized = normalized.substring(0, normalized.length() - "/rest/v1".length());
        }
        return normalized;
    }

    private URI buildObjectUri(String storagePath) {
        return UriComponentsBuilder
                .fromUriString(baseUrl())
                .path("/storage/v1/object")
                .pathSegment(bucket)
                .pathSegment(storagePath.split("/"))
                .build()
                .encode()
                .toUri();
    }

    private URI buildSignUri(String storagePath) {
        return UriComponentsBuilder
                .fromUriString(baseUrl())
                .path("/storage/v1/object/sign")
                .pathSegment(bucket)
                .pathSegment(storagePath.split("/"))
                .build()
                .encode()
                .toUri();
    }

    private URI buildDeleteUri() {
        return UriComponentsBuilder
                .fromUriString(baseUrl())
                .path("/storage/v1/object")
                .pathSegment(bucket)
                .build()
                .encode()
                .toUri();
    }

    private String parseSignedUrl(String responseBody) {
        if (!StringUtils.hasText(responseBody)) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Empty signed URL response from storage");
        }
        Matcher matcher = SIGNED_URL_PATTERN.matcher(responseBody);
        if (matcher.find()) {
            return matcher.group(1).replace("\\u0026", "&").replace("\\/", "/");
        }
        throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Signed URL missing from storage response");
    }

    private String toAbsoluteSignedUrl(String relativeOrAbsolute) {
        if (!StringUtils.hasText(relativeOrAbsolute)) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Empty signed URL from storage");
        }
        if (relativeOrAbsolute.startsWith("http://") || relativeOrAbsolute.startsWith("https://")) {
            return relativeOrAbsolute;
        }
        String base = baseUrl();
        if (relativeOrAbsolute.startsWith("/storage/v1")) {
            return base + relativeOrAbsolute;
        }
        if (relativeOrAbsolute.startsWith("/object/")) {
            return base + "/storage/v1" + relativeOrAbsolute;
        }
        return base + "/storage/v1/" + relativeOrAbsolute.replaceFirst("^/+", "");
    }

    private String extractErrorMessage(RestClientResponseException ex) {
        String body = ex.getResponseBodyAsString();
        if (!StringUtils.hasText(body)) {
            return ex.getStatusCode() + " " + ex.getStatusText();
        }
        Matcher matcher = MESSAGE_PATTERN.matcher(body);
        if (matcher.find()) {
            return matcher.group(1);
        }
        return body.length() > 200 ? body.substring(0, 200) : body;
    }

    private String rootCauseMessage(Throwable ex) {
        Throwable current = ex;
        while (current.getCause() != null && current.getCause() != current) {
            current = current.getCause();
        }
        String message = current.getMessage();
        if (!StringUtils.hasText(message)) {
            message = current.getClass().getSimpleName();
        }
        return message;
    }
}
