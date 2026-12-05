package com.example.tripsync.document.Repository;

import com.example.tripsync.document.Entity.TripDocument;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface TripDocumentRepository extends JpaRepository<TripDocument,Long> {
    List<TripDocument> findAllByTripIdOrderByCreatedAtDesc(Long tripId);
    Optional<TripDocument> findByIdAndTrip_id(Long id, Long tripId);
    
}
