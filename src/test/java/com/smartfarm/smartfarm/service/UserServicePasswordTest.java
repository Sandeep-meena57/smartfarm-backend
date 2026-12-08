package com.smartfarm.smartfarm.service;

import com.smartfarm.smartfarm.DTO.ChangePasswordRequest;
import com.smartfarm.smartfarm.entity.Role;
import com.smartfarm.smartfarm.entity.User;
import com.smartfarm.smartfarm.exception.BadRequestException;
import com.smartfarm.smartfarm.repositories.UserRepo;
import jakarta.validation.ConstraintViolation;
import jakarta.validation.Validation;
import jakarta.validation.Validator;
import jakarta.validation.ValidatorFactory;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.server.ResponseStatusException;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.Optional;
import java.util.Set;
import java.util.concurrent.atomic.AtomicReference;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class UserServicePasswordTest {

    @Mock
    private UserRepo userRepo;

    private PasswordEncoder passwordEncoder;
    private AtomicReference<Instant> currentInstant;
    private PasswordChangeAttemptLimiter attemptLimiter;
    private UserService userService;
    private Validator validator;

    private User farmer;

    @BeforeEach
    void setUp() {
        passwordEncoder = new BCryptPasswordEncoder();
        currentInstant = new AtomicReference<>(Instant.parse("2026-12-08T08:00:00Z"));
        Clock mutableClock = new Clock() {
            @Override
            public ZoneOffset getZone() {
                return ZoneOffset.UTC;
            }

            @Override
            public Clock withZone(java.time.ZoneId zone) {
                return this;
            }

            @Override
            public Instant instant() {
                return currentInstant.get();
            }
        };
        attemptLimiter = new PasswordChangeAttemptLimiter(mutableClock);
        userService = new UserService(userRepo, passwordEncoder, attemptLimiter);

        try (ValidatorFactory factory = Validation.buildDefaultValidatorFactory()) {
            validator = factory.getValidator();
        }

        farmer = User.builder()
                .id(1L)
                .name("Ramesh Patel")
                .email("ramesh@example.com")
                .password(passwordEncoder.encode("OldSecret#123"))
                .role(Role.FARMER)
                .build();
    }

    @Test
    void changePassword_wrongCurrentPassword_throwsBadRequestAndDoesNotSave() {
        when(userRepo.findByEmail("ramesh@example.com")).thenReturn(Optional.of(farmer));

        ChangePasswordRequest request = new ChangePasswordRequest();
        request.setCurrentPassword("WrongPassword#1");
        request.setNewPassword("NewStrongPass#456");

        BadRequestException ex = assertThrows(
                BadRequestException.class,
                () -> userService.changePassword("ramesh@example.com", request)
        );

        assertEquals("Current password is incorrect", ex.getMessage());
        verify(userRepo, never()).save(any());
        assertTrue(passwordEncoder.matches("OldSecret#123", farmer.getPassword()));
    }

    @Test
    void changePassword_samePassword_throwsBadRequestAndFailsDtoValidation() {
        when(userRepo.findByEmail("ramesh@example.com")).thenReturn(Optional.of(farmer));

        ChangePasswordRequest request = new ChangePasswordRequest();
        request.setCurrentPassword("OldSecret#123");
        request.setNewPassword("OldSecret#123");

        Set<ConstraintViolation<ChangePasswordRequest>> violations = validator.validate(request);
        assertFalse(violations.isEmpty());

        BadRequestException ex = assertThrows(
                BadRequestException.class,
                () -> userService.changePassword("ramesh@example.com", request)
        );

        assertEquals("New password must be different from current password", ex.getMessage());
        verify(userRepo, never()).save(any());
    }

    @Test
    void changePasswordRequest_tooShortOrOverBcryptLimit_failsValidation() {
        ChangePasswordRequest tooShort = new ChangePasswordRequest();
        tooShort.setCurrentPassword("OldSecret#123");
        tooShort.setNewPassword("Short#123"); // 9 chars

        Set<ConstraintViolation<ChangePasswordRequest>> shortViolations = validator.validate(tooShort);
        assertTrue(shortViolations.stream().anyMatch(v -> v.getPropertyPath().toString().equals("newPassword")));

        ChangePasswordRequest tooLong = new ChangePasswordRequest();
        tooLong.setCurrentPassword("OldSecret#123");
        tooLong.setNewPassword("A".repeat(73));

        Set<ConstraintViolation<ChangePasswordRequest>> longViolations = validator.validate(tooLong);
        assertTrue(longViolations.stream().anyMatch(v -> v.getPropertyPath().toString().equals("newPassword")));
    }

    @Test
    void changePassword_rateLimitsAfterFiveFailedAttemptsAndResetsAfterWindow() {
        when(userRepo.findByEmail("ramesh@example.com")).thenReturn(Optional.of(farmer));

        ChangePasswordRequest wrongRequest = new ChangePasswordRequest();
        wrongRequest.setCurrentPassword("WrongPassword#1");
        wrongRequest.setNewPassword("NewStrongPass#456");

        for (int i = 0; i < PasswordChangeAttemptLimiter.MAX_FAILED_ATTEMPTS; i++) {
            assertThrows(BadRequestException.class,
                    () -> userService.changePassword("ramesh@example.com", wrongRequest));
        }

        ResponseStatusException lockedOut = assertThrows(
                ResponseStatusException.class,
                () -> userService.changePassword("ramesh@example.com", wrongRequest)
        );
        assertEquals(HttpStatus.TOO_MANY_REQUESTS, lockedOut.getStatusCode());

        // Advance past the 15-minute window and verify success is allowed again
        currentInstant.set(currentInstant.get().plus(PasswordChangeAttemptLimiter.WINDOW).plusSeconds(1));

        ChangePasswordRequest validRequest = new ChangePasswordRequest();
        validRequest.setCurrentPassword("OldSecret#123");
        validRequest.setNewPassword("NewStrongPass#456");

        when(userRepo.save(any(User.class))).thenAnswer(inv -> inv.getArgument(0));
        userService.changePassword("ramesh@example.com", validRequest);

        assertTrue(passwordEncoder.matches("NewStrongPass#456", farmer.getPassword()));
        verify(userRepo).save(farmer);
    }

    @Test
    void changePassword_validRequest_encodesNewPasswordAndSavesUser() {
        when(userRepo.findByEmail("ramesh@example.com")).thenReturn(Optional.of(farmer));
        when(userRepo.save(any(User.class))).thenAnswer(inv -> inv.getArgument(0));

        ChangePasswordRequest request = new ChangePasswordRequest();
        request.setCurrentPassword("OldSecret#123");
        request.setNewPassword("HarvestSeason#2026");

        Set<ConstraintViolation<ChangePasswordRequest>> violations = validator.validate(request);
        assertTrue(violations.isEmpty());

        userService.changePassword("ramesh@example.com", request);

        assertNotEquals("HarvestSeason#2026", farmer.getPassword());
        assertTrue(passwordEncoder.matches("HarvestSeason#2026", farmer.getPassword()));
        assertFalse(passwordEncoder.matches("OldSecret#123", farmer.getPassword()));
        assertFalse(request.toString().contains("OldSecret#123"));
        assertFalse(request.toString().contains("HarvestSeason#2026"));
        verify(userRepo).save(farmer);
    }
}
