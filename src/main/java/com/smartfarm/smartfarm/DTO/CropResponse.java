package com.smartfarm.smartfarm.DTO;

import com.smartfarm.smartfarm.entity.Crop;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CropResponse {
    private Long id;
    private String name;
    private String category;
    private Float idealTempMin;
    private Float idealTempMax;
    private Float idealHumidityMin;
    private Float idealHumidityMax;
    private String soilType;
    private String waterRequirement;
    private String plantingSeason;
    private String harvestSeason;
    private Integer growthDurationDays;
    private Boolean popular;
    private String description;
    private String imageUrl;

    public static CropResponse from(Crop crop) {
        return CropResponse.builder()
                .id(crop.getId())
                .name(crop.getName())
                .category(crop.getCategory())
                .idealTempMin(crop.getIdealTempMin())
                .idealTempMax(crop.getIdealTempMax())
                .idealHumidityMin(crop.getIdealHumidityMin())
                .idealHumidityMax(crop.getIdealHumidityMax())
                .soilType(crop.getSoilType())
                .waterRequirement(crop.getWaterRequirement())
                .plantingSeason(crop.getPlantingSeason())
                .harvestSeason(crop.getHarvestSeason())
                .growthDurationDays(crop.getGrowthDurationDays())
                .popular(crop.getPopular())
                .description(crop.getDescription())
                .imageUrl(crop.getImageUrl())
                .build();
    }
}
