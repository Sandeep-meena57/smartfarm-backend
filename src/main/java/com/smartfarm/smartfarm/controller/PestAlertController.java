package com.smartfarm.smartfarm.controller;

import com.smartfarm.smartfarm.DTO.PestAlertRequest;
import com.smartfarm.smartfarm.DTO.PestAlertResponse;
import com.smartfarm.smartfarm.service.PestAlertService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@Tag(name = "Pest Alerts", description = "Manage pest outbreak alerts")
@RestController
@RequestMapping("/api/alerts")
@RequiredArgsConstructor
public class PestAlertController {

    private final PestAlertService pestAlertService;

    @Operation(summary = "Add a new pest alert - Admin only")
    @PostMapping("/add")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<PestAlertResponse> addAlert(@Valid @RequestBody PestAlertRequest request) {
        return ResponseEntity.ok(pestAlertService.addAlert(request));
    }

    @Operation(summary = "Get pest alerts by region")
    @GetMapping("/region")
    public ResponseEntity<Page<PestAlertResponse>> getAlertsByRegion(
            @RequestParam String region,
            @PageableDefault(sort = "date", direction = Sort.Direction.DESC) Pageable pageable) {
        return ResponseEntity.ok(pestAlertService.getAlertsByRegion(region, pageable));
    }

    @Operation(summary = "Get all pest alerts")
    @GetMapping
    public ResponseEntity<Page<PestAlertResponse>> getAllAlerts(
            @PageableDefault(sort = "date", direction = Sort.Direction.DESC) Pageable pageable) {
        return ResponseEntity.ok(pestAlertService.getAllAlerts(pageable));
    }
}