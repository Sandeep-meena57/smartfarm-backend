package com.smartfarm.smartfarm.DTO;

import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class CropRequest {

    @NotBlank(message = "Crop name is required")
    @Size(max = 100, message = "Crop name must be at most 100 characters")
    private String name;

    @NotBlank(message = "Category is required")
    private String category;

    @DecimalMin(value = "-10.0", message = "idealTempMin must be between -10 and 60")
    @DecimalMax(value = "60.0", message = "idealTempMin must be between -10 and 60")
    private Float idealTempMin;

    @DecimalMin(value = "-10.0", message = "idealTempMax must be between -10 and 60")
    @DecimalMax(value = "60.0", message = "idealTempMax must be between -10 and 60")
    private Float idealTempMax;

    @DecimalMin(value = "0.0", message = "idealHumidityMin must be between 0 and 100")
    @DecimalMax(value = "100.0", message = "idealHumidityMin must be between 0 and 100")
    private Float idealHumidityMin;

    @DecimalMin(value = "0.0", message = "idealHumidityMax must be between 0 and 100")
    @DecimalMax(value = "100.0", message = "idealHumidityMax must be between 0 and 100")
    private Float idealHumidityMax;

    private String soilType;

    private String waterRequirement;

    private String plantingSeason;

    private String harvestSeason;

    @Positive(message = "growthDurationDays must be positive")
    private Integer growthDurationDays;

    private Boolean popular;

    @Size(max = 1000, message = "Description must be at most 1000 characters")
    private String description;

    private String imageUrl;

    @AssertTrue(message = "idealTempMin must be less than or equal to idealTempMax")
    public boolean isTempRangeValid() {
        return idealTempMin == null || idealTempMax == null || idealTempMin <= idealTempMax;
    }

    @AssertTrue(message = "idealHumidityMin must be less than or equal to idealHumidityMax")
    public boolean isHumidityRangeValid() {
        return idealHumidityMin == null || idealHumidityMax == null || idealHumidityMin <= idealHumidityMax;
    }
}
