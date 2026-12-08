package com.smartfarm.smartfarm.controller;

import com.smartfarm.smartfarm.DTO.TipRequest;
import com.smartfarm.smartfarm.DTO.TipResponse;
import com.smartfarm.smartfarm.service.FarmingTipService;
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

@RestController
@RequestMapping("/api/tips")
@RequiredArgsConstructor
@Tag(name = "Farming Tips", description = "Farming Tips shared by farmers")
public class FarmingTipController {

    private final FarmingTipService farmingTipService;

    @PreAuthorize("hasRole('FARMER')")
    @PostMapping
    @Operation(summary = "Farmer can give tips according to their experience")
    public ResponseEntity<TipResponse> addTip(@Valid @RequestBody TipRequest request) {
        return ResponseEntity.ok(farmingTipService.addTip(request));
    }

    @GetMapping
    @Operation(summary = "Get all tips")
    public ResponseEntity<Page<TipResponse>> getAllTips(
            @PageableDefault(sort = "date", direction = Sort.Direction.DESC) Pageable pageable) {
        return ResponseEntity.ok(farmingTipService.getAllTips(pageable));
    }

    @GetMapping("/region")
    @Operation(summary = "Get tips by region")
    public ResponseEntity<Page<TipResponse>> getByRegion(
            @RequestParam String region,
            @PageableDefault(sort = "date", direction = Sort.Direction.DESC) Pageable pageable) {
        return ResponseEntity.ok(farmingTipService.getTipsByRegion(region, pageable));
    }

    @GetMapping("/crop")
    @Operation(summary = "Get tips by crop type")
    public ResponseEntity<Page<TipResponse>> getByCrop(
            @RequestParam String cropType,
            @PageableDefault(sort = "date", direction = Sort.Direction.DESC) Pageable pageable) {
        return ResponseEntity.ok(farmingTipService.getTipsByCrop(cropType, pageable));
    }
}