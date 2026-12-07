package com.smartfarm.smartfarm.DTO;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class FertilizerRequest {

    @NotBlank(message = "Fertilizer name is required")
    private String name;

    private String recommendedForCrop;

    @NotBlank(message = "Usage instruction is required")
    private String usageInstruction;
}
