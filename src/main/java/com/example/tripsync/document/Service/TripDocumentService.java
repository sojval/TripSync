package com.example.tripsync.document.Service;

import com.example.tripsync.document.Dtos.DocumentResponse;
import com.example.tripsync.document.Dtos.SignedDocumentUrlResponse;
import com.example.tripsync.document.Entity.TripDocument;
import com.example.tripsync.document.Repository.TripDocumentRepository;
import com.example.tripsync.trip.entity.Trip;
import com.example.tripsync.trip.entity.TripMemberRole;
import com.example.tripsync.trip.entity.TripMembers;
import com.example.tripsync.trip.repository.TripMemberRepository;
import com.example.tripsync.trip.repository.TripRepository;
import com.example.tripsync.user.entity.User;
import com.example.tripsync.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.util.List;
import java.util.Locale;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class TripDocumentService {

    private static final String PDF_CONTENT_TYPE = "application/pdf";
    private static final Set<TripMemberRole> UPLOAD_DELETE_ROLES = Set.of(
            TripMemberRole.OWNER,
            TripMemberRole.EDITOR
    );

    private final TripDocumentRepository tripDocumentRepository;
    private final TripMemberRepository tripMemberRepository;
    private final UserRepository userRepository;
    private final TripRepository tripRepository;
    private final SupabaseStorageService supabaseStorageService;

    @Value("${app.document.max-size-bytes:10485760}")
    private long maxFileSize;

    @Transactional
    public DocumentResponse upload(Long tripId, MultipartFile file, String email) {
        User user = getUser(email);
        Trip trip = getTrip(tripId);
        TripMemberRole role = resolveRole(trip, user);
        ensureCanUploadOrDelete(role);

        if (file == null || file.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "A non-empty PDF file is required");
        }
        if (file.getSize() > maxFileSize) {
            throw new ResponseStatusException(HttpStatus.CONTENT_TOO_LARGE, "File exceeds the maximum size of 10 MB");
        }

        String originalFileName = sanitizeFileName(file.getOriginalFilename());
        if (!originalFileName.toLowerCase(Locale.ROOT).endsWith(".pdf")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Only PDF documents are allowed");
        }

        String contentType = file.getContentType();
        if (contentType != null
                && !PDF_CONTENT_TYPE.equalsIgnoreCase(contentType)
                && !"application/octet-stream".equalsIgnoreCase(contentType)
                && !"binary/octet-stream".equalsIgnoreCase(contentType)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Only PDF documents are allowed");
        }

        byte[] content;
        try {
            content = file.getBytes();
        } catch (IOException ex) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unable to read uploaded file", ex);
        }
        validatePdfSignature(content);

        String storagePath = supabaseStorageService.uploadPdf(tripId, content);
        try {
            TripDocument document = new TripDocument();
            document.setTrip(trip);
            document.setUploadedBy(user);
            document.setOriginalFilename(originalFileName);
            document.setStorageKey(storagePath);
            document.setContentType(PDF_CONTENT_TYPE);
            document.setFileSize(file.getSize());
            return toResponse(tripDocumentRepository.save(document));
        } catch (RuntimeException exception) {
            try {
                supabaseStorageService.delete(storagePath);
            } catch (RuntimeException cleanupFailure) {
                exception.addSuppressed(cleanupFailure);
            }
            throw exception;
        }
    }

    @Transactional(readOnly = true)
    public List<DocumentResponse> list(Long tripId, String email) {
        User user = getUser(email);
        Trip trip = getTrip(tripId);
        resolveRole(trip, user);
        return tripDocumentRepository.findAllByTripIdOrderByCreatedAtDesc(tripId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public SignedDocumentUrlResponse download(Long tripId, Long documentId, String email) {
        return createSignedUrl(tripId, documentId, email, true);
    }

    @Transactional(readOnly = true)
    public SignedDocumentUrlResponse preview(Long tripId, Long documentId, String email) {
        return createSignedUrl(tripId, documentId, email, false);
    }

    @Transactional
    public void delete(Long tripId, Long documentId, String email) {
        User user = getUser(email);
        Trip trip = getTrip(tripId);
        TripMemberRole role = resolveRole(trip, user);
        ensureCanUploadOrDelete(role);

        TripDocument document = tripDocumentRepository.findByIdAndTrip_id(documentId, tripId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Document not found"));

        String storagePath = document.getStorageKey();
        supabaseStorageService.delete(storagePath);
        tripDocumentRepository.delete(document);
    }

    private SignedDocumentUrlResponse createSignedUrl(
            Long tripId,
            Long documentId,
            String email,
            boolean forceDownload
    ) {
        User user = getUser(email);
        Trip trip = getTrip(tripId);
        resolveRole(trip, user);

        TripDocument document = tripDocumentRepository.findByIdAndTrip_id(documentId, tripId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Document not found"));

        String url = supabaseStorageService.createSignedUrl(
                document.getStorageKey(),
                forceDownload,
                document.getOriginalFilename()
        );
        return new SignedDocumentUrlResponse(
                url,
                document.getOriginalFilename(),
                document.getContentType(),
                supabaseStorageService.getSignedUrlExpirySeconds()
        );
    }

    private TripMemberRole resolveRole(Trip trip, User user) {
        if (trip.getOwner().getId().equals(user.getId())) {
            return TripMemberRole.OWNER;
        }
        return tripMemberRepository.findByTripIdAndUserId(trip.getId(), user.getId())
                .map(TripMembers::getRole)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.FORBIDDEN,
                        "You do not have access to this trip"
                ));
    }

    private void ensureCanUploadOrDelete(TripMemberRole role) {
        if (!UPLOAD_DELETE_ROLES.contains(role)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only trip owners and editors can upload or delete documents"
            );
        }
    }

    private void validatePdfSignature(byte[] content) {
        if (content == null || content.length < 5) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid PDF file");
        }
        // %PDF-
        if (content[0] != 0x25 || content[1] != 0x50 || content[2] != 0x44 || content[3] != 0x46 || content[4] != 0x2D) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "File content is not a valid PDF");
        }
    }

    private String sanitizeFileName(String originalFileName) {
        if (!StringUtils.hasText(originalFileName)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Original file name is required");
        }
        String name = originalFileName.replace('\\', '/');
        int slash = name.lastIndexOf('/');
        if (slash >= 0) {
            name = name.substring(slash + 1);
        }
        name = name.trim();
        if (!StringUtils.hasText(name)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Original file name is required");
        }
        return name;
    }

    private Trip getTrip(Long tripId) {
        return tripRepository.findById(tripId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Trip not found"));
    }

    private User getUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
    }

    private DocumentResponse toResponse(TripDocument document) {
        return new DocumentResponse(
                document.getId(),
                document.getTrip().getId(),
                document.getUploadedBy().getId(),
                document.getOriginalFilename(),
                document.getContentType(),
                document.getFileSize(),
                document.getCreatedAt()
        );
    }
}
