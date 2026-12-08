package com.smartfarm.smartfarm.DTO;

import com.smartfarm.smartfarm.entity.PestAlert;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PestAlertResponse {
    private Long id;
    private String region;
    private String pestName;
    private String description;
    private LocalDate date;
    private String cropAffected;

    public static PestAlertResponse from(PestAlert alert) {
        return PestAlertResponse.builder()
                .id(alert.getId())
                .region(alert.getRegion())
                .pestName(alert.getPestName())
                .description(alert.getDescription())
                .date(alert.getDate())
                .cropAffected(alert.getCropAffected())
                .build();
    }
}
