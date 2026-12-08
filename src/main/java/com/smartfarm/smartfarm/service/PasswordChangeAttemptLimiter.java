package com.smartfarm.smartfarm.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.Locale;
import java.util.concurrent.ConcurrentHashMap;

/**
 * In-memory per-user rate limiter for failed password-change attempts
 * (max 5 failed attempts per 15-minute window).
 */
@Component
public class PasswordChangeAttemptLimiter {

    static final int MAX_FAILED_ATTEMPTS = 5;
    static final Duration WINDOW = Duration.ofMinutes(15);
    private static final int PRUNE_THRESHOLD = 1000;

    private final Clock clock;
    private final ConcurrentHashMap<String, AttemptWindow> attempts = new ConcurrentHashMap<>();

    @Autowired
    public PasswordChangeAttemptLimiter() {
        this(Clock.systemUTC());
    }

    public PasswordChangeAttemptLimiter(Clock clock) {
        this.clock = clock;
    }

    /**
     * Rejects the request if the user has already reached the failed-attempt cap
     * inside the active 15-minute window.
     */
    public void ensureAllowed(String email) {
        String key = normalizeKey(email);
        AttemptWindow window = attempts.get(key);
        if (window == null) {
            return;
        }
        Instant now = clock.instant();
        if (isExpired(window, now)) {
            attempts.remove(key, window);
            return;
        }
        if (window.count() >= MAX_FAILED_ATTEMPTS) {
            throw new ResponseStatusException(
                    HttpStatus.TOO_MANY_REQUESTS,
                    "Too many failed password attempts. Please try again in 15 minutes."
            );
        }
    }

    /**
     * Records a failed current-password verification attempt for the user.
     */
    public void recordFailure(String email) {
        Instant now = clock.instant();
        if (attempts.size() > PRUNE_THRESHOLD) {
            attempts.entrySet().removeIf(entry -> isExpired(entry.getValue(), now));
        }
        String key = normalizeKey(email);
        attempts.compute(key, (k, existing) -> {
            if (existing == null || isExpired(existing, now)) {
                return new AttemptWindow(1, now);
            }
            return new AttemptWindow(existing.count() + 1, existing.windowStart());
        });
    }

    /**
     * Clears tracked failures after a successful password update.
     */
    public void reset(String email) {
        attempts.remove(normalizeKey(email));
    }

    private boolean isExpired(AttemptWindow window, Instant now) {
        return !now.isBefore(window.windowStart().plus(WINDOW));
    }

    private String normalizeKey(String email) {
        return email == null ? "" : email.trim().toLowerCase(Locale.ROOT);
    }

    private record AttemptWindow(int count, Instant windowStart) {
    }
}
