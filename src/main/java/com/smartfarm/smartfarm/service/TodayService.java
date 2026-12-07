package com.smartfarm.smartfarm.service;

import com.smartfarm.smartfarm.DTO.AdviceCard;
import com.smartfarm.smartfarm.DTO.CropToday;
import com.smartfarm.smartfarm.DTO.ForecastResponse;
import com.smartfarm.smartfarm.DTO.TodayResponse;
import com.smartfarm.smartfarm.DTO.TodayResponse.TodayWeather;
import com.smartfarm.smartfarm.entity.Crop;
import com.smartfarm.smartfarm.entity.User;
import com.smartfarm.smartfarm.entity.UserCrop;
import com.smartfarm.smartfarm.exception.BadRequestException;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.ZoneId;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Service
@RequiredArgsConstructor
public class TodayService {

    private final CurrentUserService currentUserService;
    private final UserCropService userCropService;
    private final WeatherService weatherService;
    private final RecommendationRulesService rulesService;

    @Value("${weather.forecast.days:3}")
    private int forecastDays;

    public TodayResponse getTodayForCurrentFarmer() {
        User farmer = currentUserService.getCurrentUser();
        if (farmer.getLatitude() == null || farmer.getLongitude() == null) {
            throw new BadRequestException("Location not set. Please set a district in your profile.");
        }

        ForecastResponse forecast = weatherService.fetchForecast(
                farmer.getLatitude(),
                farmer.getLongitude(),
                forecastDays
        );

        List<UserCrop> userCrops = userCropService.getMyCropEntities(farmer);
        List<CropToday> cropTodayList = userCrops.stream()
                .map(uc -> buildCropToday(uc, forecast))
                .toList();

        List<AdviceCard> alerts = rulesService.buildWeatherAlerts(forecast, !userCrops.isEmpty());

        TodayWeather weather = TodayWeather.builder()
                .currentTempC(forecast.getCurrent() != null ? forecast.getCurrent().getTempC() : 0.0)
                .humidity(forecast.getCurrent() != null ? forecast.getCurrent().getHumidity() : 0)
                .condition(forecast.getCurrent() != null ? forecast.getCurrent().getCondition() : null)
                .nextDays(forecast.getDays())
                .build();

        String district = (farmer.getDistrict() != null && !farmer.getDistrict().isBlank())
                ? farmer.getDistrict()
                : forecast.getLocationName();

        return TodayResponse.builder()
                .district(district)
                .weather(weather)
                .crops(cropTodayList)
                .alerts(alerts)
                .build();
    }

    private static final ZoneId IST_ZONE = ZoneId.of("Asia/Kolkata");

    private CropToday buildCropToday(UserCrop userCrop, ForecastResponse forecast) {
        Crop crop = userCrop.getCrop();
        LocalDate sowingDate = userCrop.getSowingDate();
        long daysSinceSowing = sowingDate != null
                ? ChronoUnit.DAYS.between(sowingDate, LocalDate.now(IST_ZONE))
                : 0L;

        Integer duration = crop != null ? crop.getGrowthDurationDays() : null;
        int progressPercent = 0;
        Long daysToHarvest = null;
        if (duration != null && duration > 0) {
            int rawPercent = (int) Math.round((daysSinceSowing * 100.0) / duration);
            progressPercent = Math.max(0, Math.min(100, rawPercent));
            daysToHarvest = duration - daysSinceSowing;
        }

        String stage = determineStage(progressPercent);
        List<AdviceCard> advice = rulesService.evaluateCropRules(crop, stage, daysToHarvest, forecast);

        return CropToday.builder()
                .userCropId(userCrop.getId())
                .cropName(crop != null ? crop.getName() : null)
                .areaInAcres(userCrop.getAreaInAcres())
                .sowingDate(sowingDate)
                .daysSinceSowing(daysSinceSowing)
                .growthDurationDays(duration)
                .progressPercent(progressPercent)
                .daysToHarvest(daysToHarvest)
                .stage(stage)
                .advice(advice)
                .build();
    }

    private String determineStage(int progressPercent) {
        if (progressPercent < 15) {
            return "Germination";
        }
        if (progressPercent < 40) {
            return "Vegetative";
        }
        if (progressPercent < 70) {
            return "Flowering";
        }
        if (progressPercent < 90) {
            return "Grain/Fruit filling";
        }
        return "Ready to harvest";
    }
}
