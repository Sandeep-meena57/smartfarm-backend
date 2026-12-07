package com.smartfarm.smartfarm.scheduler;

import com.smartfarm.smartfarm.entity.Recommendation;
import com.smartfarm.smartfarm.entity.WeatherData;
import com.smartfarm.smartfarm.model.SeverityLevel;
import com.smartfarm.smartfarm.service.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.util.List;

@Slf4j
@Component
@RequiredArgsConstructor
public class WeatherAlertScheduler {

    private final WeatherDataService weatherDataService;
    private final RecommendationService recommendationService;
    private final NotificationService notificationService;

    @Scheduled(cron = "0 0 */3 * * *") // every 3 hours
    public void generateAlerts() {
        List<LocationPoint> locations = weatherDataService.resolveTargetLocations();
        String cropName = "wheat";

        for (LocationPoint loc : locations) {
            String location = loc.getName();
            try {
                List<WeatherData> weatherList = weatherDataService.getByLocation(location);
                if (weatherList.isEmpty()) {
                    continue;
                }

                WeatherData latestWeather = weatherList.get(0);
                List<Recommendation> recommendations = recommendationService.generate(latestWeather, cropName);

                for (Recommendation r : recommendations) {
                    if (r.getSeverity() == SeverityLevel.HIGH) {
                        notificationService.createNotification(r, cropName, location);
                    }
                }
            } catch (Exception e) {
                log.error("Failed to generate weather alerts for {}: {}", location, e.getMessage(), e);
            }
        }
    }
}
