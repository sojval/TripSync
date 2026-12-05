package com.example.tripsync.document.Dtos;

import org.springframework.core.io.Resource;

public record DocumentDownload(
        Resource resource,
        String originalFileName,
        String contentType
) {
}
