package com.example.tripsync.document.Dtos;

import java.time.LocalDateTime;

public record DocumentResponse(
        Long id,
        Long tripId,
        Long uploadedBy,
        String originalFileName,
        String contentType,
        Long fileSize,
        LocalDateTime createdAt
) {
}
