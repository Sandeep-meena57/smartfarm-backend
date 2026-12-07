package com.smartfarm.smartfarm.DTO;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class TipRequest {

    @NotBlank(message = "Title is required")
    @Size(max = 150, message = "Title must be at most 150 characters")
    private String title;

    @NotBlank(message = "Content is required")
    @Size(max = 3000, message = "Content must be at most 3000 characters")
    private String content;

    private String cropType;

    private String region;
}
