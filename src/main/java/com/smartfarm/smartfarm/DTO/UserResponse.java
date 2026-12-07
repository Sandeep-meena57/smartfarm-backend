package com.smartfarm.smartfarm.DTO;

import com.smartfarm.smartfarm.entity.Role;
import com.smartfarm.smartfarm.entity.User;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserResponse {
    private Long id;
    private String name;
    private String email;
    private Role role;
    private String state;
    private String district;
    private Double latitude;
    private Double longitude;
    private String soilType;
    private String preferredLanguage;

    public static UserResponse from(User user) {
        return UserResponse.builder()
                .id(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .role(user.getRole())
                .state(user.getState() != null ? user.getState() : "Madhya Pradesh")
                .district(user.getDistrict())
                .latitude(user.getLatitude())
                .longitude(user.getLongitude())
                .soilType(user.getSoilType())
                .preferredLanguage(user.getPreferredLanguage())
                .build();
    }
}
