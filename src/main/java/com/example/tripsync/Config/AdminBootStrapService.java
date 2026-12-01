package com.example.tripsync.Config;

import com.example.tripsync.user.entity.AccountStatus;
import com.example.tripsync.user.entity.Role;
import com.example.tripsync.user.entity.User;
import com.example.tripsync.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.webmvc.autoconfigure.WebMvcProperties;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Locale;
@Service
@RequiredArgsConstructor
public class AdminBootStrapService {
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    @Transactional
    public void createInitialAdmin(String email,String password,String fullName){
        if(email == null || email.isBlank()){
            throw new IllegalStateException("Admin email is required");
        }
        if(fullName == null || fullName.isBlank()){
            throw new IllegalStateException("fullName is required");
        }
        if(password == null || password.isBlank()){
            throw new IllegalStateException("password is required");
        }
        String normalizedEmail = email.trim().toLowerCase();
        var existingUser = userRepository.findByEmail(normalizedEmail);
        if(existingUser.isPresent()){
            if(existingUser.get().getRole() != Role.ADMIN){
                throw new IllegalStateException("Email already belongs to a non admin account"+
                        "no role changes were made");
            }
            return;
        }
        User admin = new User();
        admin.setFullName(fullName);
        admin.setEmail(normalizedEmail);
        admin.setPasswordHash(passwordEncoder.encode(password));
        admin.setRole(Role.ADMIN);
        admin.setAccountStatus(AccountStatus.ACTIVE);
        userRepository.save(admin);
    }

}
