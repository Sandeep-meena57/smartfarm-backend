package com.smartfarm.smartfarm.controller;

import com.smartfarm.smartfarm.DTO.CropRequest;
import com.smartfarm.smartfarm.DTO.CropResponse;
import com.smartfarm.smartfarm.exception.ResourceNotFoundException;
import com.smartfarm.smartfarm.service.CropService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@CrossOrigin(origins = "http://localhost:5173")
@RestController
@RequestMapping("/api/crops")
@RequiredArgsConstructor
public class CropController {

    private final CropService cropService;

    // Search endpoint
    @GetMapping("/search")
    public ResponseEntity<List<CropResponse>> searchCrops(@RequestParam String query) {
        return ResponseEntity.ok(cropService.searchCrops(query));
    }

    // Recommendation endpoint (GET: temp & humidity)
    @GetMapping("/recommend")
    public ResponseEntity<List<CropResponse>> recommendCrops(@RequestParam Float temp, @RequestParam Float humidity) {
        return ResponseEntity.ok(cropService.recommendCrops(temp, humidity));
    }

    // CRUD endpoints
    @GetMapping
    public ResponseEntity<Page<CropResponse>> getAllCrops(
            @PageableDefault(sort = "name", direction = Sort.Direction.ASC) Pageable pageable) {
        return ResponseEntity.ok(cropService.getAllCrops(pageable));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping
    public ResponseEntity<CropResponse> addCrop(@Valid @RequestBody CropRequest request) {
        return ResponseEntity.ok(cropService.addCrop(request));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/{id}")
    public ResponseEntity<CropResponse> updateCrop(@PathVariable Long id, @Valid @RequestBody CropRequest request) {
        return ResponseEntity.ok(cropService.updateCrop(id, request));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteCrop(@PathVariable Long id) {
        cropService.deleteCrop(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/by-name")
    public ResponseEntity<?> searchCrop(@RequestParam String name) {
        try {
            CropResponse crop = cropService.getCropByName(name);
            return ResponseEntity.ok(crop);
        } catch (ResourceNotFoundException e) {
            return ResponseEntity
                    .status(404)
                    .body(Map.of("message", e.getMessage()));
        }
    }

}
