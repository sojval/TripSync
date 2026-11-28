package com.example.tripsync.user.controller;

import com.example.tripsync.user.dtos.AdminResetPasswordRequest;
import com.example.tripsync.user.dtos.UpdateUSerRequest;
import com.example.tripsync.user.dtos.UpdateUserStatusRequest;
import com.example.tripsync.user.dtos.UserResponse;
import com.example.tripsync.user.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/admin/users")
@PreAuthorize("hasRole('ADMIN')")
public class AdminUserController {
    private final UserService userService;
    @GetMapping
    public ResponseEntity<List<UserResponse>> getAllUsers(){
        return ResponseEntity.ok(userService.getAllUsers());
    }
    @GetMapping("/{id}")
    public ResponseEntity<UserResponse> getUserById(@PathVariable Long id){
        return ResponseEntity.ok(userService.getUserById(id));
    }
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteUser(@PathVariable Long id){
        userService.deleteUser(id);
        return ResponseEntity.noContent().build();
    }
    @PatchMapping("/{id}")
    public ResponseEntity<UserResponse> updateUser(
            @PathVariable Long id,
            @Valid @RequestBody UpdateUSerRequest request){
        return  ResponseEntity.ok(userService.updateUser(id,request));
    }
    @PatchMapping("/{id}/status")
    public ResponseEntity<UserResponse> updateStatus(
            @PathVariable Long id,
            @Valid @RequestBody UpdateUserStatusRequest request
            ){
        return ResponseEntity.ok(userService.updateUserStatus(id,request.status()));
    }
    @PatchMapping("/{id}/resetPassword")
    public ResponseEntity<Void> resetPasswordRequest(
            @PathVariable Long id,
            @Valid @RequestBody AdminResetPasswordRequest request
    ){
        userService.ResetPassword(id,request.newPassword());
        return ResponseEntity.noContent().build();
    }




}
