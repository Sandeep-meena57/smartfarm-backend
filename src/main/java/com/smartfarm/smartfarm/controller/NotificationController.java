package com.smartfarm.smartfarm.controller;

import com.smartfarm.smartfarm.DTO.NotificationResponse;
import com.smartfarm.smartfarm.entity.Notification;
import com.smartfarm.smartfarm.entity.Recommendation;
import com.smartfarm.smartfarm.model.RecommendationType;
import com.smartfarm.smartfarm.model.SeverityLevel;
import com.smartfarm.smartfarm.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationService notificationService;

    @GetMapping
    public ResponseEntity<Page<NotificationResponse>> getAllNotifications(
            @PageableDefault(sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable) {
        return ResponseEntity.ok(notificationService.getNotifications(pageable));
    }

    @PutMapping("/{id}/read")
    public ResponseEntity<NotificationResponse> markAsRead(@PathVariable Long id) {
        return ResponseEntity.ok(notificationService.markAsRead(id));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/test")
    public Notification createTestNotification(
            @RequestParam String cropName,
            @RequestParam String location,
            @RequestParam String message
    ) {
        Recommendation recommendation = new Recommendation(
                RecommendationType.WEATHER_ALERT,
                message,
                SeverityLevel.HIGH
        );
        return notificationService.createNotification(recommendation, cropName, location);
    }
}
