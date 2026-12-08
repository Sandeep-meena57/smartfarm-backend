package com.smartfarm.smartfarm.DTO;

import com.smartfarm.smartfarm.entity.Crop;
import com.smartfarm.smartfarm.entity.UserCrop;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserCropResponse {
    private Long id;
    private CropSummary crop;
    private double areaInAcres;
    private LocalDate sowingDate;
    private String notes;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CropSummary {
        private Long id;
        private String name;
        private String category;
        private Integer growthDurationDays;
        private String imageUrl;

        public static CropSummary from(Crop crop) {
            if (crop == null) {
                return null;
            }
            return CropSummary.builder()
                    .id(crop.getId())
                    .name(crop.getName())
                    .category(crop.getCategory())
                    .growthDurationDays(crop.getGrowthDurationDays())
                    .imageUrl(crop.getImageUrl())
                    .build();
        }
    }

    public static UserCropResponse from(UserCrop userCrop) {
        return UserCropResponse.builder()
                .id(userCrop.getId())
                .crop(CropSummary.from(userCrop.getCrop()))
                .areaInAcres(userCrop.getAreaInAcres())
                .sowingDate(userCrop.getSowingDate())
                .notes(userCrop.getNotes())
                .build();
    }
}
