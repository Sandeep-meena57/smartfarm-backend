package com.smartfarm.smartfarm.DTO;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TodayResponse {
    private String district;
    private TodayWeather weather;
    private List<CropToday> crops;
    private List<AdviceCard> alerts;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class TodayWeather {
        private double currentTempC;
        private int humidity;
        private String condition;
        private List<ForecastDay> nextDays;
    }
}
