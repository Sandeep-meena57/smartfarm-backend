package com.smartfarm.smartfarm.DTO;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PastOrPresent;
import lombok.Data;

import java.time.LocalDate;

@Data
public class MarketPriceRequest {

    @NotBlank(message = "Crop name is required")
    private String cropName;

    @NotNull(message = "Price per kg is required")
    @DecimalMin(value = "0.0", inclusive = false, message = "Price per kg must be greater than 0")
    @DecimalMax(value = "100000.0", inclusive = false, message = "Price per kg must be less than 100000")
    private Double pricePerKg;

    @NotNull(message = "Date is required")
    @PastOrPresent(message = "Date cannot be in the future")
    private LocalDate date;
}
