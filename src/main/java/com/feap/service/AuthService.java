package com.feap.service;

import com.feap.dto.request.LoginRequest;
import com.feap.dto.request.RegisterRequest;
import com.feap.dto.response.JwtResponse;
import com.feap.entity.Role;
import com.feap.entity.User;
import com.feap.repository.RoleRepository;
import com.feap.repository.UserRepository;
import com.feap.security.JwtTokenProvider;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Service
@RequiredArgsConstructor
@Slf4j
public class AuthService {
    
    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final JwtTokenProvider tokenProvider;
    
    @Transactional
    public JwtResponse authenticateUser(LoginRequest loginRequest) {
        // Simple authentication without password encoding
        User user = userRepository.findByUsername(loginRequest.getUsername())
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        if (!user.getPassword().equals(loginRequest.getPassword())) {
            throw new RuntimeException("Invalid password");
        }
        
        if (user.getStatus() != User.UserStatus.ACTIVE) {
            String message = "Tài khoản của bạn đang ở trạng thái: " + user.getStatus();
            if (user.getStatus() == User.UserStatus.SUSPENDED) {
                message = "Tài khoản của bạn đã bị tạm khóa. Vui lòng liên hệ quản trị viên.";
            } else if (user.getStatus() == User.UserStatus.BANNED) {
                message = "Tài khoản của bạn đã bị khóa vĩnh viễn.";
            }
            throw new RuntimeException(message);
        }
        
        // Debug logging
        log.info("User found: {}", user.getUsername());
        log.info("User ID: {}", user.getId());
        log.info("User role: {}", user.getRole());
        
        // Generate JWT token
        String jwt = tokenProvider.generateTokenFromUser(user);
        
        return JwtResponse.builder()
                .token(jwt)
                .id(user.getId())
                .username(user.getUsername())
                .email(user.getEmail())
                .fullName(user.getFullName())
                .roles(List.of(user.getRole().name()))
                .build();
    }
    
    @Transactional
    public User registerUser(RegisterRequest signUpRequest) {
        if (userRepository.existsByUsername(signUpRequest.getUsername())) {
            throw new RuntimeException("Error: Username is already taken!");
        }
        
        if (userRepository.existsByEmail(signUpRequest.getEmail())) {
            throw new RuntimeException("Error: Email is already in use!");
        }
        
        // Create new user's account with plain text password
        User user = User.builder()
                .username(signUpRequest.getUsername())
                .email(signUpRequest.getEmail())
                .password(signUpRequest.getPassword()) // Plain text password
                .fullName(signUpRequest.getFullName())
                .phone(signUpRequest.getPhone())
                .address(signUpRequest.getAddress())
                .status(User.UserStatus.ACTIVE)
                .role(User.UserRole.USER) // Default role
                .build();
        
        User savedUser = userRepository.save(user);
        log.info("User registered successfully: {}", savedUser.getUsername());
        
        return savedUser;
    }
    
    public String debugUser(String username) {
        try {
            User user = userRepository.findByUsername(username).orElse(null);
            if (user == null) {
                return "User not found";
            }
            
            StringBuilder debug = new StringBuilder();
            debug.append("User: ").append(user.getUsername()).append("\n");
            debug.append("ID: ").append(user.getId()).append("\n");
            debug.append("Role: ").append(user.getRole()).append("\n");
            debug.append("Status: ").append(user.getStatus()).append("\n");
            
            return debug.toString();
        } catch (Exception e) {
            return "Error: " + e.getMessage();
        }
    }
    
    public User getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication != null && authentication.getPrincipal() instanceof User) {
            return (User) authentication.getPrincipal();
        }
        throw new org.springframework.security.authentication.InsufficientAuthenticationException("User not authenticated");
    }
    
    public Long getCurrentUserId() {
        return getCurrentUser().getId();
    }
    
    @Transactional
    public User updateProfile(Long userId, String fullName, String phone, String address) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        if (fullName != null && !fullName.isEmpty()) {
            user.setFullName(fullName);
        }
        if (phone != null && !phone.isEmpty()) {
            user.setPhone(phone);
        }
        if (address != null && !address.isEmpty()) {
            user.setAddress(address);
        }
        
        return userRepository.save(user);
    }
    
    @Transactional
    public User updateProfileFromRequest(Long userId, com.feap.dto.request.UpdateProfileRequest request) {
        if (request.getAvatar() != null) {
            updateAvatar(userId, request.getAvatar());
        }
        return updateProfile(userId, request.getFullName(), request.getPhone(), request.getAddress());
    }
    
    @Transactional
    public User updateAvatar(Long userId, String avatarUrl) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        user.setAvatar(avatarUrl);
        return userRepository.save(user);
    }
    
    @Transactional
    public void changePassword(Long userId, String oldPassword, String newPassword) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        if (!user.getPassword().equals(oldPassword)) {
            throw new RuntimeException("Old password is incorrect");
        }
        
        user.setPassword(newPassword);
        userRepository.save(user);
    }
}