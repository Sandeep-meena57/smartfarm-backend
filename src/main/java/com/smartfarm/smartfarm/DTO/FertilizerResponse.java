package com.smartfarm.smartfarm.DTO;

import com.smartfarm.smartfarm.entity.Fertilizer;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class FertilizerResponse {
    private Long id;
    private String name;
    private String recommendedForCrop;
    private String usageInstruction;

    public static FertilizerResponse from(Fertilizer fertilizer) {
        return FertilizerResponse.builder()
                .id(fertilizer.getId())
                .name(fertilizer.getName())
                .recommendedForCrop(fertilizer.getRecommendedForCrop())
                .usageInstruction(fertilizer.getUsageInstruction())
                .build();
    }
}
