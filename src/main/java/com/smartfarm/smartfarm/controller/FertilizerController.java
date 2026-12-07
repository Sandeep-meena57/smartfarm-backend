package com.smartfarm.smartfarm.controller;

import com.smartfarm.smartfarm.DTO.FertilizerRequest;
import com.smartfarm.smartfarm.DTO.FertilizerResponse;
import com.smartfarm.smartfarm.service.FertilizerService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/fertilizers")
@RequiredArgsConstructor
@Tag(name = "Fertilizer", description = "Endpoints for managing fertilizers")
public class FertilizerController {

    private final FertilizerService fertilizerService;

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping
    @Operation(summary = "Add fertilizer - Admin only")
    public ResponseEntity<FertilizerResponse> addFertilizer(@Valid @RequestBody FertilizerRequest request) {
        return ResponseEntity.ok(fertilizerService.addFertilizer(request));
    }

    @GetMapping
    @Operation(summary = "Get all fertilizers")
    public ResponseEntity<Page<FertilizerResponse>> getAllFertilizers(Pageable pageable) {
        return ResponseEntity.ok(fertilizerService.getAllFertilizer(pageable));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get fertilizer by ID")
    public ResponseEntity<FertilizerResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(fertilizerService.getFertilizerById(id));
    }

    @GetMapping("/crop")
    @Operation(summary = "Get fertilizers by crop type")
    public ResponseEntity<Page<FertilizerResponse>> getByCrop(@RequestParam String cropName, Pageable pageable) {
        return ResponseEntity.ok(fertilizerService.getByCrop(cropName, pageable));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/{id}")
    @Operation(summary = "Update fertilizer - Admin only")
    public ResponseEntity<FertilizerResponse> updateFertilizer(@PathVariable Long id,
                                                               @Valid @RequestBody FertilizerRequest request) {
        return ResponseEntity.ok(fertilizerService.updateFertilizer(id, request));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/{id}")
    @Operation(summary = "Delete fertilizer - Admin only")
    public ResponseEntity<String> deleteFertilizer(@PathVariable Long id) {
        fertilizerService.deleteFertilizer(id);
        return ResponseEntity.ok("Fertilizer deleted");
    }
}