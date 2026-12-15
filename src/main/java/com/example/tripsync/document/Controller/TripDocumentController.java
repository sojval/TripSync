package com.example.tripsync.document.Controller;

import com.example.tripsync.document.Dtos.DocumentResponse;
import com.example.tripsync.document.Dtos.SignedDocumentUrlResponse;
import com.example.tripsync.document.Service.TripDocumentService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/trips/{tripId}/documents")
@RequiredArgsConstructor
public class TripDocumentController {

    private final TripDocumentService documentService;

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<DocumentResponse> upload(
            @PathVariable Long tripId,
            @RequestParam("file") MultipartFile file,
            Authentication authentication
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(documentService.upload(tripId, file, getEmail(authentication)));
    }

    @GetMapping
    public List<DocumentResponse> list(@PathVariable Long tripId, Authentication authentication) {
        return documentService.list(tripId, getEmail(authentication));
    }

    @GetMapping("/{documentId}/download")
    public SignedDocumentUrlResponse download(
            @PathVariable Long tripId,
            @PathVariable Long documentId,
            Authentication authentication
    ) {
        return documentService.download(tripId, documentId, getEmail(authentication));
    }

    @GetMapping("/{documentId}/preview")
    public SignedDocumentUrlResponse preview(
            @PathVariable Long tripId,
            @PathVariable Long documentId,
            Authentication authentication
    ) {
        return documentService.preview(tripId, documentId, getEmail(authentication));
    }

    @DeleteMapping("/{documentId}")
    public ResponseEntity<Void> delete(
            @PathVariable Long tripId,
            @PathVariable Long documentId,
            Authentication authentication
    ) {
        documentService.delete(tripId, documentId, getEmail(authentication));
        return ResponseEntity.noContent().build();
    }

    private String getEmail(Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication is required");
        }
        return authentication.getName();
    }
}
