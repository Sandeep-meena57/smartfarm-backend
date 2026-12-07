package com.smartfarm.smartfarm.DTO;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.time.LocalDate;

@Data
public class PestAlertRequest {

    @NotBlank(message = "Region is required")
    private String region;

    @NotBlank(message = "Pest name is required")
    private String pestName;

    @Size(max = 1000, message = "Description must be at most 1000 characters")
    private String description;

    private LocalDate date;

    @NotBlank(message = "Crop affected is required")
    private String cropAffected;
}
