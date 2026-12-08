package com.smartfarm.smartfarm.DTO;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;
import lombok.ToString;

/**
 * Request payload for changing the authenticated user's password.
 */
@Data
@ToString(exclude = {"currentPassword", "newPassword"})
public class ChangePasswordRequest {

    @NotBlank(message = "Current password is required")
    private String currentPassword;

    @NotBlank(message = "New password is required")
    @Size(min = 10, max = 72, message = "New password must be between 10 and 72 characters")
    private String newPassword;

    @AssertTrue(message = "New password must be different from current password")
    @JsonIgnore
    public boolean isNewPasswordDifferent() {
        if (currentPassword == null || newPassword == null) {
            return true;
        }
        return !currentPassword.equals(newPassword);
    }
}
