package com.example.tripsync.trip.repository;

import com.example.tripsync.trip.entity.Trip;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TripRepository extends JpaRepository<Trip,Long> {
    List<Trip> findByOwnerId(Long ownerId);
}
