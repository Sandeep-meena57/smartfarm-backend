package com.smartfarm.smartfarm.DTO;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class AnswerRequest {

    @NotBlank(message = "Answer is required")
    @Size(max = 2000, message = "Answer must be at most 2000 characters")
    private String answers;
}
