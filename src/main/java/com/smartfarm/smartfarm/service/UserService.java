package com.smartfarm.smartfarm.service;

import com.smartfarm.smartfarm.DTO.ChangePasswordRequest;
import com.smartfarm.smartfarm.DTO.UpdateProfileRequest;
import com.smartfarm.smartfarm.DTO.UserResponse;
import com.smartfarm.smartfarm.entity.User;
import com.smartfarm.smartfarm.exception.BadRequestException;
import com.smartfarm.smartfarm.exception.ResourceNotFoundException;
import com.smartfarm.smartfarm.reference.MadhyaPradeshDistricts;
import com.smartfarm.smartfarm.reference.MadhyaPradeshDistricts.DistrictInfo;
import com.smartfarm.smartfarm.repositories.UserRepo;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepo userRepo;
    private final PasswordEncoder passwordEncoder;
    private final PasswordChangeAttemptLimiter attemptLimiter;

    public User registerUser(User user) {
        return userRepo.save(user);
    }

    public Optional<User> getUserById(Long id) {
        return userRepo.findById(id);
    }

    public Optional<User> getUserByEmail(String email) {
        return userRepo.findByEmail(email);
    }

    public List<User> getAllUser() {
        return userRepo.findAll();
    }

    public Page<UserResponse> getAllUsers(Pageable pageable) {
        return userRepo.findAll(pageable).map(UserResponse::from);
    }

    public UserResponse updateUserName(Long id, String name) {
        User user = userRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + id));
        user.setName(name.trim());
        return UserResponse.from(userRepo.save(user));
    }

    public UserResponse updateProfile(String email, UpdateProfileRequest request) {
        User user = userRepo.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (request.getName() != null) {
            user.setName(request.getName().trim());
        }
        if (request.getSoilType() != null) {
            user.setSoilType(request.getSoilType());
        }
        if (request.getPreferredLanguage() != null) {
            user.setPreferredLanguage(request.getPreferredLanguage());
        }
        if (user.getState() == null) {
            user.setState("Madhya Pradesh");
        }

        if (request.getDistrict() != null) {
            DistrictInfo districtInfo = MadhyaPradeshDistricts.findByName(request.getDistrict())
                    .orElseThrow(() -> new BadRequestException(
                            "Unknown Madhya Pradesh district: " + request.getDistrict()
                    ));
            user.setDistrict(districtInfo.getName());
            if (request.getLatitude() == null && request.getLongitude() == null) {
                user.setLatitude(districtInfo.getLatitude());
                user.setLongitude(districtInfo.getLongitude());
            }
        }

        if (request.getLatitude() != null) {
            user.setLatitude(request.getLatitude());
        }
        if (request.getLongitude() != null) {
            user.setLongitude(request.getLongitude());
        }

        return UserResponse.from(userRepo.save(user));
    }

    /**
     * Verifies the user's current password, enforces rate limiting on failures,
     * and updates the stored BCrypt hash with the new password.
     */
    public void changePassword(String email, ChangePasswordRequest request) {
        attemptLimiter.ensureAllowed(email);

        User user = userRepo.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (!passwordEncoder.matches(request.getCurrentPassword(), user.getPassword())) {
            attemptLimiter.recordFailure(email);
            throw new BadRequestException("Current password is incorrect");
        }

        if (request.getNewPassword().equals(request.getCurrentPassword())
                || passwordEncoder.matches(request.getNewPassword(), user.getPassword())) {
            throw new BadRequestException("New password must be different from current password");
        }

        attemptLimiter.reset(email);
        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        userRepo.save(user);
    }

    public void deleteUser(Long id) {
        if (!userRepo.existsById(id)) {
            throw new ResourceNotFoundException("User not found with id: " + id);
        }
        userRepo.deleteById(id);
    }
}