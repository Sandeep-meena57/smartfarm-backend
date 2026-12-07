package com.smartfarm.smartfarm.controller;

import com.smartfarm.smartfarm.DTO.MarketPriceRequest;
import com.smartfarm.smartfarm.DTO.MarketPriceResponse;
import com.smartfarm.smartfarm.service.MarketPriceService;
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

@Tag(name = "Market Prices", description = "APIs for managing crop market prices")
@RestController
@RequestMapping("/api/market-prices")
@RequiredArgsConstructor
public class MarketPriceController {

    private final MarketPriceService marketPriceService;

    @Operation(summary = "Add new market price - Admin only")
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<MarketPriceResponse> addPrice(@Valid @RequestBody MarketPriceRequest request) {
        return ResponseEntity.ok(marketPriceService.addPrice(request));
    }

    @Operation(summary = "Get all market prices")
    @GetMapping
    public ResponseEntity<Page<MarketPriceResponse>> getAllPrices(
            @PageableDefault(sort = "date", direction = Sort.Direction.DESC) Pageable pageable) {
        return ResponseEntity.ok(marketPriceService.getAllPrices(pageable));
    }

    @Operation(summary = "Get market price by ID")
    @GetMapping("/{id}")
    public ResponseEntity<MarketPriceResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(marketPriceService.getById(id));
    }

    @Operation(summary = "Get market prices by crop name")
    @GetMapping("/crop")
    public ResponseEntity<Page<MarketPriceResponse>> getByCrop(
            @RequestParam String cropName,
            @PageableDefault(sort = "date", direction = Sort.Direction.DESC) Pageable pageable) {
        return ResponseEntity.ok(marketPriceService.getPriceByCrop(cropName, pageable));
    }

    @Operation(summary = "Update market price - Admin only")
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<MarketPriceResponse> updatePrice(@PathVariable Long id,
                                                           @Valid @RequestBody MarketPriceRequest request) {
        return ResponseEntity.ok(marketPriceService.updatedPrice(id, request));
    }

    @Operation(summary = "Delete market price - Admin only")
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<String> deletePrice(@PathVariable Long id) {
        marketPriceService.deleteMarketPrice(id);
        return ResponseEntity.ok("Market price entry deleted");
    }
}