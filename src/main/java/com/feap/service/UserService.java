package com.feap.service;

import com.feap.entity.Role;
import com.feap.entity.User;
import com.feap.repository.RoleRepository;
import com.feap.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.Set;

@Service
@RequiredArgsConstructor
@Slf4j
public class UserService {
    
    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    
    @Transactional(readOnly = true)
    public Page<User> getUsersForAdmin(String keyword, User.UserStatus status, Pageable pageable) {
        if (keyword != null && !keyword.trim().isEmpty()) {
            return userRepository.findByKeyword(keyword.trim(), pageable);
        } else if (status != null) {
            return userRepository.findByStatus(status, pageable);
        } else {
            return userRepository.findAll(pageable);
        }
    }
    
    @Transactional
    public void updateUserStatus(Long userId, User.UserStatus newStatus) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        user.setStatus(newStatus);
        userRepository.save(user);
        
        log.info("User status updated: {} -> {}", userId, newStatus);
    }
    
    @Transactional
    public void updateUserRole(Long userId, Long roleId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        Role role = roleRepository.findById(roleId)
                .orElseThrow(() -> new RuntimeException("Role not found"));
        
        // Set single role based on role name
        User.UserRole userRole;
        switch (role.getName()) {
            case ROLE_ADMIN:
                userRole = User.UserRole.ADMIN;
                break;
            case ROLE_MANAGER:
                userRole = User.UserRole.MANAGER;
                break;
            default:
                userRole = User.UserRole.USER;
        }
        user.setRole(userRole);
        
        userRepository.save(user);
        
        log.info("User role updated: {} -> {}", userId, userRole);
    }
    
    @Transactional(readOnly = true)
    public User getUserById(Long userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }
    
    @Transactional(readOnly = true)
    public long getTotalUsersCount() {
        return userRepository.count();
    }
    
    @Transactional(readOnly = true)
    public long getActiveUsersCount() {
        return userRepository.findByStatus(User.UserStatus.ACTIVE, Pageable.unpaged()).getTotalElements();
    }
}