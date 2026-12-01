package com.example.tripsync.settlement.Controller;

import com.example.tripsync.settlement.Dtos.CreateSettlementRequest;
import com.example.tripsync.settlement.Services.SettlementService;
import com.example.tripsync.user.entity.User;
import com.example.tripsync.user.repository.UserRepository;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.apache.tomcat.util.net.openssl.ciphers.Authentication;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/settlement")
@RequiredArgsConstructor
public class SettlementController {
    private final SettlementService settlementService;
    private final UserRepository userRepository;

    @PostMapping("/{tripId}")
    public ResponseEntity<Void> createSettlement(
            @PathVariable Long tripId,
            @Valid @RequestBody CreateSettlementRequest request,
            Authentication authentication
    ){
        User currentUser = getCurrentUser(authentication);
        settlementService.createSettlement(tripId,currentUser.getId(),request);
        return ResponseEntity.status(HttpStatus.CREATED).build();
    }
    private User getCurrentUser(Authentication authentication) {
        return userRepository.findByEmail(authentication.getDeclaringClass().getName())
                .orElseThrow(()-> new IllegalArgumentException("Authenticated User not found"));
    }
}
