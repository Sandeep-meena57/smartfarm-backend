package com.smartfarm.smartfarm.service;

import com.smartfarm.smartfarm.entity.WeatherData;
import com.smartfarm.smartfarm.exception.ResourceNotFoundException;
import com.smartfarm.smartfarm.reference.MadhyaPradeshDistricts;
import com.smartfarm.smartfarm.repositories.UserRepo;
import com.smartfarm.smartfarm.repositories.WeatherDataRepo;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Objects;

@Slf4j
@Service
@RequiredArgsConstructor
public class WeatherDataService {

    private final WeatherDataRepo weatherDataRepo;
    private final WeatherService weatherService;
    private final UserRepo userRepo;

    public WeatherData saveData(WeatherData data){
        return weatherDataRepo.save(data);
    }

    public WeatherData getById(Long id){
        return weatherDataRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Weather data not found"));
    }

    public List<WeatherData> getByLocation(String location){
        return weatherDataRepo.findByLocationOrderByDateDesc(location);
    }

    public List<WeatherData> getAllData(){
        return weatherDataRepo.findAll();
    }

    public List<LocationPoint> resolveTargetLocations() {
        List<LocationPoint> farmerDistricts = userRepo.findDistinctDistricts().stream()
                .map(name -> MadhyaPradeshDistricts.findByName(name).orElse(null))
                .filter(Objects::nonNull)
                .map(d -> new LocationPoint(d.getName(), d.getLatitude(), d.getLongitude()))
                .toList();

        if (!farmerDistricts.isEmpty()) {
            return farmerDistricts;
        }

        return List.of("Indore", "Bhopal").stream()
                .map(name -> MadhyaPradeshDistricts.findByName(name).orElseThrow())
                .map(d -> new LocationPoint(d.getName(), d.getLatitude(), d.getLongitude()))
                .toList();
    }

    @Scheduled(cron = "0 0 6 * * *") // every day at 6 AM
    public void autoFetchWeatherData() {
        List<LocationPoint> locations = resolveTargetLocations();

        for (LocationPoint loc : locations) {
            try {
                WeatherData data =
                        weatherService.fetchWeatherData(loc.getLat(), loc.getLon());

                if (data != null) {
                    data.setLocation(loc.getName());
                    weatherDataRepo.save(data);
                    log.info("Saved weather for: {}", loc.getName());
                }
            } catch (Exception e) {
                log.error("Failed to fetch weather for {}: {}", loc.getName(), e.getMessage());
            }
        }
    }
}
