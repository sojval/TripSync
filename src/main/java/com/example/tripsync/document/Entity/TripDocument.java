package com.example.tripsync.document.Entity;

import com.example.tripsync.common.Entity.BaseEntity;
import com.example.tripsync.trip.entity.Trip;
import com.example.tripsync.user.entity.User;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Entity
public class TripDocument extends BaseEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(fetch = FetchType.LAZY,optional = false)
    @JoinColumn(name="trip_id",nullable = false)
    private Trip trip;
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "uploaded_by_id",nullable = false)
    private User uploadedBy;
    @Column(nullable = false,length = 255)
    private String originalFilename;
    @Column(nullable = false,unique = true,length = 100)
    private String storageKey;
    @Column(nullable = false,length = 100)
    private String contentType;
    @NotNull
    @Positive
    @Column(nullable = false)
    private Long fileSize;
}

