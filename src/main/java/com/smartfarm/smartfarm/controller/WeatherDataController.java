package com.smartfarm.smartfarm.controller;

import com.smartfarm.smartfarm.DTO.ForecastResponse;
import com.smartfarm.smartfarm.entity.User;
import com.smartfarm.smartfarm.entity.WeatherData;
import com.smartfarm.smartfarm.exception.BadRequestException;
import com.smartfarm.smartfarm.reference.MadhyaPradeshDistricts;
import com.smartfarm.smartfarm.reference.MadhyaPradeshDistricts.DistrictInfo;
import com.smartfarm.smartfarm.service.CurrentUserService;
import com.smartfarm.smartfarm.service.WeatherService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/weather")
@RequiredArgsConstructor
@Tag(name = "Weather API")
@CrossOrigin(origins = "http://localhost:5173")
public class WeatherDataController {

    private final WeatherService weatherService;
    private final CurrentUserService currentUserService;

    @Value("${weather.forecast.days:3}")
    private int forecastDays;

    @Operation(summary = "Get live weather data by latitude and longitude (or farmer's saved location)")
    @GetMapping("/live")
    public ResponseEntity<WeatherData> getLiveWeather(
            @RequestParam(required = false) Double lat,
            @RequestParam(required = false) Double lon) {
        double[] coords = resolveCoordinates(lat, lon, null);
        return ResponseEntity.ok(weatherService.fetchWeatherData(coords[0], coords[1]));
    }

    @Operation(summary = "Get weather forecast by lat/lon, district, or farmer's saved location")
    @GetMapping("/forecast")
    public ResponseEntity<ForecastResponse> getForecast(
            @RequestParam(required = false) Double lat,
            @RequestParam(required = false) Double lon,
            @RequestParam(required = false) String district) {
        double[] coords = resolveCoordinates(lat, lon, district);
        return ResponseEntity.ok(weatherService.fetchForecast(coords[0], coords[1], forecastDays));
    }

    private double[] resolveCoordinates(Double lat, Double lon, String district) {
        if (lat != null && lon != null) {
            return new double[]{lat, lon};
        }
        if (lat != null || lon != null) {
            throw new BadRequestException("Both lat and lon must be provided together.");
        }
        if (district != null && !district.isBlank()) {
            DistrictInfo info = MadhyaPradeshDistricts.findByName(district)
                    .orElseThrow(() -> new BadRequestException("Unknown Madhya Pradesh district: " + district));
            return new double[]{info.getLatitude(), info.getLongitude()};
        }
        User user = currentUserService.getCurrentUser();
        if (user.getLatitude() != null && user.getLongitude() != null) {
            return new double[]{user.getLatitude(), user.getLongitude()};
        }
        if (user.getDistrict() != null && !user.getDistrict().isBlank()) {
            DistrictInfo info = MadhyaPradeshDistricts.findByName(user.getDistrict())
                    .orElseThrow(() -> new BadRequestException("Location not set. Please set a district in your profile."));
            return new double[]{info.getLatitude(), info.getLongitude()};
        }
        throw new BadRequestException("Location not set. Please set a district in your profile.");
    }
}

