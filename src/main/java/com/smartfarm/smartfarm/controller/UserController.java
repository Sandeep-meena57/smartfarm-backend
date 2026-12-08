package com.smartfarm.smartfarm.controller;

import com.smartfarm.smartfarm.DTO.AdminUpdateUserRequest;
import com.smartfarm.smartfarm.DTO.ChangePasswordRequest;
import com.smartfarm.smartfarm.DTO.UpdateProfileRequest;
import com.smartfarm.smartfarm.DTO.UserResponse;
import com.smartfarm.smartfarm.entity.Role;
import com.smartfarm.smartfarm.entity.User;
import com.smartfarm.smartfarm.exception.ResourceNotFoundException;
import com.smartfarm.smartfarm.service.CurrentUserService;
import com.smartfarm.smartfarm.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
@Tag(name = "User", description = "Operations related to Users")
public class UserController {

    private final UserService userService;
    private final CurrentUserService currentUserService;

    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping
    @Operation(summary = "Get all users - Admin only")
    public ResponseEntity<Page<UserResponse>> getAllUsers(Pageable pageable) {
        return ResponseEntity.ok(userService.getAllUsers(pageable));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get own profile by ID (or any user as Admin)")
    public ResponseEntity<UserResponse> getById(@PathVariable Long id) {
        User loggedInUser = currentUserService.getCurrentUser();
        if (!loggedInUser.getId().equals(id) && loggedInUser.getRole() != Role.ADMIN) {
            throw new AccessDeniedException("You do not have permission to access this resource");
        }
        User targetUser = userService.getUserById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + id));
        return ResponseEntity.ok(UserResponse.from(targetUser));
    }

    @GetMapping("/me")
    @Operation(summary = "Get currently logged-in user")
    public ResponseEntity<UserResponse> getCurrentUser() {
        return ResponseEntity.ok(UserResponse.from(currentUserService.getCurrentUser()));
    }

    @PutMapping("/me/profile")
    @Operation(summary = "Update profile for the currently logged-in user")
    public ResponseEntity<UserResponse> updateMyProfile(@Valid @RequestBody UpdateProfileRequest request) {
        String email = currentUserService.getCurrentUserEmail();
        return ResponseEntity.ok(userService.updateProfile(email, request));
    }

    @PostMapping("/me/password")
    @Operation(summary = "Change password for the currently logged-in user")
    public ResponseEntity<Map<String, String>> changeMyPassword(@Valid @RequestBody ChangePasswordRequest request) {
        String email = currentUserService.getCurrentUserEmail();
        userService.changePassword(email, request);
        return ResponseEntity.ok(Map.of("message", "Password updated successfully"));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/{id}")
    @Operation(summary = "Update user's name - Admin only")
    public ResponseEntity<UserResponse> update(@PathVariable Long id,
                                               @Valid @RequestBody AdminUpdateUserRequest request) {
        return ResponseEntity.ok(userService.updateUserName(id, request.getName()));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/{id}")
    @Operation(summary = "Delete user - Admin only")
    public ResponseEntity<?> deleteUser(@PathVariable Long id) {
        userService.deleteUser(id);
        return new ResponseEntity<>("User deleted successfully", HttpStatus.OK);
    }
}