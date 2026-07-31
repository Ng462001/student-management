package com.ng.myapp.service;

import com.ng.myapp.model.User;
import com.ng.myapp.repo.UserRepo;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class AdminServiceImp implements AdminService {

    private final UserRepo userRepo;
    private final PasswordEncoder passwordEncoder;

    public AdminServiceImp(UserRepo userRepo, PasswordEncoder passwordEncoder) {
        this.userRepo = userRepo;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public User createAdmin(User user) {
        if (userRepo.existsByEmail(user.getEmail())) {
            throw new IllegalArgumentException("Email already exists");
        }
        user.setStatus("ACTIVE");
        user.setProfileImage(user.getProfileImage());
        user.setName(user.getName());
        user.setEmail(user.getEmail());
        user.setRole("ADMIN");
        user.setPassword(passwordEncoder.encode(user.getPassword()));
        return userRepo.save(user);
    }

    @Override
    public List<User> getAllUsers() {
        return userRepo.findAll();
    }

    @Override
    public User getUserById(Long id) {
        return userRepo.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
    }

    @Override
    public User updateUser(Long id, User user) {
        User existingUser = getUserById(id);
        if (userRepo.existsByEmailAndIdNot(user.getEmail(), id)) {
            throw new IllegalArgumentException("Email already exists");
        }
        existingUser.setName(user.getName());
        existingUser.setEmail(user.getEmail());
        existingUser.setProfileImage(user.getProfileImage());
        existingUser.setStatus(user.getStatus());
        if (user.getRole() != null && !user.getRole().isBlank()) {
            existingUser.setRole(user.getRole().replace("ROLE_", "").trim().toUpperCase());
        }
        if (user.getPassword() != null && !user.getPassword().isBlank()) {
            existingUser.setPassword(passwordEncoder.encode(user.getPassword()));
        }
        return userRepo.save(existingUser);
    }

    @Override
    public String deleteUser(Long id) {
        userRepo.deleteById(id);
        return "User deleted successfully";
    }
}
