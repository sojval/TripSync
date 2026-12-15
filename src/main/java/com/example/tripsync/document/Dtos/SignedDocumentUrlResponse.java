package com.example.tripsync.document.Dtos;

public record SignedDocumentUrlResponse(
        String url,
        String originalFileName,
        String contentType,
        long expiresInSeconds
) {
}
