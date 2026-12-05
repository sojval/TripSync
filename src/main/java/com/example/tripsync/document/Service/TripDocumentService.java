package com.example.tripsync.document.Service;

import com.example.tripsync.document.Dtos.DocumentDownload;
import com.example.tripsync.document.Dtos.DocumentResponse;
import com.example.tripsync.document.Entity.TripDocument;
import com.example.tripsync.document.Repository.TripDocumentRepository;
import com.example.tripsync.trip.entity.Trip;
import com.example.tripsync.trip.repository.TripMemberRepository;
import com.example.tripsync.trip.repository.TripRepository;
import com.example.tripsync.user.entity.User;
import com.example.tripsync.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class TripDocumentService {
    private static final Set<String> ALLOWED_TYPES = Set.of(
            "appliaction/pdf",
            "image/jpeg",
            "image/png",
            "image/webp",
            "text/plain",
            "appliaction/msword",
            "appliaction/vnd.openxmlformats-officedocument.wordprocessingml.document"
    );
    private final TripDocumentRepository tripDocumentRepository;
    private final TripMemberRepository tripMemberRepository;
    private final UserRepository userRepository;
    private final DocumentStorageService documentStorageService;
    private final TripRepository tripRepository;
    @Value("${app.document.max-size-bytes:10485768}")
    private long maxFilesSize;
    @Transactional
    public DocumentResponse upload(Long tripId, MultipartFile file,String email){
        User user = getUser(email);
        Trip trip = getTrip(tripId);
        ensureTripAccess(trip,user);
        if(file == null || file.isEmpty()){
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"A non empty file is required");
        }
        if(file.getSize()>maxFilesSize){
            throw new ResponseStatusException(HttpStatus.CONTENT_TOO_LARGE,"file exceeds the allowed size");

        }
        String contentType = file.getContentType();
        if(contentType == null || !ALLOWED_TYPES.contains(contentType)){
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Unsupported file type");
        }
        String originalFileName = file.getOriginalFilename();
        if(originalFileName == null || originalFileName.isBlank()){
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"original file name is required");

        }
        String storageKey = documentStorageService.store(file);
        try{
            TripDocument document = new TripDocument();
            document.setTrip(trip);
            document.setUploadedBy(user);
            document.setOriginalFilename(originalFileName.substring(Math.max(0,originalFileName.lastIndexOf('/')+1)));
            document.setStorageKey(storageKey);
            document.setContentType(contentType);
            document.setFileSize(file.getSize());
            return toResponse(tripDocumentRepository.save(document));
        }
        catch(RuntimeException exception){
            documentStorageService.delete(storageKey);
            throw exception;
        }
    }
    @Transactional(readOnly = true)
    public List<DocumentResponse> list(Long tripId,String email){
        User user = getUser(email);
        Trip trip = getTrip(tripId);
        ensureTripAccess(trip,user);
        return tripDocumentRepository.findAllByTripIdOrderByCreatedAtDesc(tripId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public DocumentDownload documentDownload(Long tripId, Long documentId, String email){
        User user = getUser(email);
        Trip trip = getTrip(tripId);
        ensureTripAccess(trip,user);
        TripDocument document = tripDocumentRepository.findByIdAndTrip_id(documentId,tripId)
                .orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Document not found"));
        return new DocumentDownload(
               documentStorageService.load(
                       document.getStorageKey()),
                       document.getOriginalFilename(),
                       document.getContentType()
               );
    }
    public void delete(Long tripId,Long documentId,String email){
        User user = getUser(email);
        Trip trip = getTrip(tripId);
        ensureTripAccess(trip,user);
        TripDocument document = tripDocumentRepository.findByIdAndTrip_id(documentId,tripId)
                .orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Document not found"));
        boolean isOwner = trip.getOwner().getId().equals(user.getId());
        boolean uploadByCurrentUser = document.getUploadedBy().getId().equals(user.getId());
        if(!isOwner&&uploadByCurrentUser){
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,"Only the trip owner or uploaded can delete this document");
        }
        documentStorageService.delete((document.getStorageKey()));
        tripDocumentRepository.delete(document);

    }

    private void ensureTripAccess(Trip trip, User user) {
        boolean isOwner = trip.getOwner()
                .getId()
                .equals(user.getId());
        boolean isMember = tripMemberRepository.existsByTripIdAndUserId(trip.getId(),user.getId());
        if(!isMember && !isOwner){
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,"You do not have access to this trip");
        }
    }

    private Trip getTrip(Long tripId) {
        return tripRepository.findById(tripId)
                .orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"trip not found"));
    }

    private User getUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"User not found"));
    }


    private DocumentResponse  toResponse(TripDocument document) {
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
