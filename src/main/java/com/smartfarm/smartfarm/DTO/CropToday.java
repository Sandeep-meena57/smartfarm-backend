package com.smartfarm.smartfarm.DTO;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CropToday {
    private Long userCropId;
    private String cropName;
    private double areaInAcres;
    private LocalDate sowingDate;
    private long daysSinceSowing;
    private Integer growthDurationDays;
    private int progressPercent;
    private Long daysToHarvest;
    private String stage;
    private List<AdviceCard> advice;
}
