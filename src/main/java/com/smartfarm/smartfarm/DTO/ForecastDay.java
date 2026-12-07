package com.smartfarm.smartfarm.DTO;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ForecastDay {
    private LocalDate date;
    private double minTempC;
    private double maxTempC;
    private double avgTempC;
    private double avgHumidity;
    private double totalPrecipMm;
    private int chanceOfRain;
    private double maxWindKph;
    private String condition;
}
