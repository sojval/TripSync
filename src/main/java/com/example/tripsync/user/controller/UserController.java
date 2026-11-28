package com.example.tripsync.user.controller;

import com.example.tripsync.user.dtos.ChangePasswordRequest;
import com.example.tripsync.user.dtos.RegisterRequest;
import com.example.tripsync.user.dtos.UpdateUserStatusRequest;
import com.example.tripsync.user.dtos.UserResponse;
import com.example.tripsync.user.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

@RestController
@RequiredArgsConstructor
@RequestMapping("/auth")
public class UserController {
    private final UserService userService;
    @PostMapping("/register")
    public ResponseEntity<UserResponse> register(@Valid @RequestBody RegisterRequest registerRequest){
        UserResponse response = userService.register(registerRequest);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(response);
    }
    @PatchMapping("/changePassword")
    public ResponseEntity<Void>  changePassword(@AuthenticationPrincipal UserDetails userDetails,
        @Valid @RequestBody ChangePasswordRequest request){
        userService.ChangePassword(
                userDetails.getUsername(),request
        );
        return ResponseEntity.noContent().build();
    }
    @PatchMapping("/{id}/status")
    public ResponseEntity<UserResponse> updateUserStatus(@PathVariable Long id, @Valid @RequestBody UpdateUserStatusRequest request){
        return ResponseEntity.ok(userService.updateUserStatus(id,request.status()));
    }



}
