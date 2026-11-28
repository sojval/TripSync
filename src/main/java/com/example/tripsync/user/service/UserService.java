package com.example.tripsync.user.service;

import com.example.tripsync.user.dtos.ChangePasswordRequest;
import com.example.tripsync.user.dtos.RegisterRequest;
import com.example.tripsync.user.dtos.UpdateUSerRequest;
import com.example.tripsync.user.dtos.UserResponse;
import com.example.tripsync.user.entity.AccountStatus;
import com.example.tripsync.user.entity.Role;
import com.example.tripsync.user.entity.User;
import com.example.tripsync.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@RequiredArgsConstructor
public class UserService {
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public UserResponse register(RegisterRequest registerRequest){
        String email = registerRequest.email().trim();
        if(userRepository.findByEmail(email).isPresent()){
            throw new ResponseStatusException(HttpStatus.CONFLICT,"Email id registered");

        }
        User user = new User();
        user.setFullName(registerRequest.fullName().trim());
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(registerRequest.password()));
        user.setRole(Role.USER);
        user.setAccountStatus(AccountStatus.ACTIVE);
        User savedUser = userRepository.save(user);
        return new UserResponse(
                savedUser.getId(),
                savedUser.getFullName(),
                savedUser.getEmail(),
                savedUser.getRole(),
                savedUser.getAccountStatus()
        );
    }
    @Transactional(readOnly = true)
    public List<UserResponse> getAllUsers(){
        return userRepository.findAll()
                .stream()
                .map(user -> new UserResponse
                        (
                                user.getId(),
                                user.getFullName(),
                                user.getEmail(),
                                user.getRole(),
                                user.getAccountStatus()
                        )
                ).toList();
    }
    @Transactional(readOnly = true)
    public UserResponse getUserById(Long id){
        User user = userRepository.findById(id)
                .orElseThrow(()-> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,"User bot found"
                ));
        return new UserResponse(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getRole(),
                user.getAccountStatus()
        );
    }
    @Transactional(readOnly = true)
    public void deleteUser(Long id){
        User user = userRepository.findById(id).orElseThrow(
                ()-> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,"User bot found"
                )
        );
        if(user.getRole() == Role.ADMIN){
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,"Admin accounts cananot be deleted throgh this endpoint");
        }
        userRepository.delete(user);
    }
    @Transactional
    public void ChangePassword(String email, ChangePasswordRequest request){
        User user = userRepository.findByEmail(email)
                .orElseThrow(()->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,"User not found"
                        ));
        if(user.getAccountStatus() != AccountStatus.ACTIVE){
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,"Account is not active");
        }
        if(passwordEncoder.matches(request.currentPassword(),user.getPasswordHash())){
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Current password is incorrect");
        }
        if(passwordEncoder.matches(request.newPassword(),user.getPasswordHash())){
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"New password must be different from current password");
        }
        user.setPasswordHash(passwordEncoder.encode(request.newPassword()));
        userRepository.save(user);
    }
    @Transactional
    public UserResponse updateUser(Long id, UpdateUSerRequest request){
        User user = userRepository.findById(id)
                .orElseThrow(()-> new ResponseStatusException(HttpStatus.NOT_FOUND,"user not found"));
        String email = request.email().trim();
        userRepository.findByEmail(email)
                .filter(existingUser ->existingUser.getId().equals(user.getId()))
                .ifPresent(existingUser->{
                        throw new ResponseStatusException(HttpStatus.CONFLICT,"email is already present");
                });
        user.setFullName(request.fullName().trim());
        user.setEmail(request.email().trim());
        User savedUser = userRepository.save(user);
        return toUserResponse(savedUser);
    }
    public UserResponse updateUserStatus(Long id,AccountStatus status){
        User user = userRepository.findById(id)
                .orElseThrow(()-> new ResponseStatusException(HttpStatus.NOT_FOUND,"user not found"));
        if(user.getRole() == Role.ADMIN){
            throw new ResponseStatusException(HttpStatus.NOT_FOUND,"Admin account is not found");
        }
        user.setAccountStatus(status);
        User savedUser = userRepository.save(user);
        return toUserResponse(savedUser);
    }
    @Transactional
    public void ResetPassword(Long id, String newPassword){
        User user = userRepository.findById(id)
                .orElseThrow(()-> new ResponseStatusException(HttpStatus.NOT_FOUND,"user not found"));
        if(user.getRole() == Role.ADMIN){
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,"Admin password cannot be reset throgh this endpoint");

        }
        if(passwordEncoder.matches(newPassword,user.getPasswordHash())){
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"new password must be different from current password");
        }
        user.setPasswordHash(passwordEncoder.encode(newPassword));
        userRepository.save(user);
    }


    private UserResponse toUserResponse(User savedUser) {
        return new UserResponse(
                savedUser.getId(),
                savedUser.getFullName(),
                savedUser.getEmail(),
                savedUser.getRole(),
                savedUser.getAccountStatus()
        );
    }

}
