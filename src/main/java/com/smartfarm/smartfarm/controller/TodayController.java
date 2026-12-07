package com.smartfarm.smartfarm.controller;

import com.smartfarm.smartfarm.DTO.TodayResponse;
import com.smartfarm.smartfarm.service.TodayService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/today")
@RequiredArgsConstructor
@Tag(name = "Today Briefing", description = "Personalized daily weather and crop advice for farmers")
public class TodayController {

    private final TodayService todayService;

    @PreAuthorize("hasRole('FARMER')")
    @GetMapping
    @Operation(summary = "Get personalized daily weather, crop stages, and advice for the logged-in farmer")
    public ResponseEntity<TodayResponse> getToday() {
        return ResponseEntity.ok(todayService.getTodayForCurrentFarmer());
    }
}
