package com.smartfarm.smartfarm.DTO;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class UpdateProfileRequest {

    @Size(min = 2, max = 80, message = "Name must be between 2 and 80 characters")
    private String name;

    private String district;

    private String soilType;

    @Pattern(regexp = "^(en|hi)$", message = "Preferred language must be 'en' or 'hi'")
    private String preferredLanguage;

    @DecimalMin(value = "6.0", message = "Latitude must be between 6 and 38")
    @DecimalMax(value = "38.0", message = "Latitude must be between 6 and 38")
    private Double latitude;

    @DecimalMin(value = "68.0", message = "Longitude must be between 68 and 98")
    @DecimalMax(value = "98.0", message = "Longitude must be between 68 and 98")
    private Double longitude;
}
