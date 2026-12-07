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
public class ForecastResponse {
    private String locationName;
    private CurrentWeather current;
    private List<ForecastDay> days;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CurrentWeather {
        private double tempC;
        private int humidity;
        private String condition;
        private double windKph;
    }
}
