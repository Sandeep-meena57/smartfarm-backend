package com.smartfarm.smartfarm.service;

import com.smartfarm.smartfarm.Config.CacheConfig;
import com.smartfarm.smartfarm.DTO.ForecastDay;
import com.smartfarm.smartfarm.DTO.ForecastResponse;
import com.smartfarm.smartfarm.DTO.ForecastResponse.CurrentWeather;
import com.smartfarm.smartfarm.entity.WeatherData;
import com.smartfarm.smartfarm.exception.ExternalServiceException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.json.JSONArray;
import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.time.LocalDate;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

@Slf4j
@Service
@RequiredArgsConstructor
public class WeatherService {

    @Value("${weather.api.key}")
    private String apiKey;

    @Value("${weather.api.url}")
    private String apiUrl;

    @Value("${weather.api.forecast-url:https://api.weatherapi.com/v1/forecast.json}")
    private String forecastUrl;

    private final RestTemplate restTemplate;

    public static String currentCacheKey(double lat, double lon) {
        return formatCoord(lat) + "," + formatCoord(lon);
    }

    public static String forecastCacheKey(double lat, double lon, int days) {
        return formatCoord(lat) + "," + formatCoord(lon) + "," + days;
    }

    private static String formatCoord(double value) {
        double rounded = Math.round(value * 100.0) / 100.0;
        if (rounded == 0.0) {
            rounded = 0.0;
        }
        return String.format(Locale.ROOT, "%.2f", rounded);
    }

    @Cacheable(
            cacheNames = CacheConfig.WEATHER_CURRENT_CACHE,
            key = "T(com.smartfarm.smartfarm.service.WeatherService).currentCacheKey(#lat, #lon)"
    )
    public WeatherData fetchWeatherData(double lat, double lon) {
        String url = apiUrl + "?key=" + apiKey + "&q=" + lat + "," + lon + "&aqi=no";
        try {
            String response = restTemplate.getForObject(url, String.class);
            if (response == null || response.isBlank()) {
                throw new ExternalServiceException("Empty response from weather provider");
            }
            JSONObject json = new JSONObject(response);
            JSONObject location = json.getJSONObject("location");
            JSONObject current = json.getJSONObject("current");
            JSONObject condition = current.getJSONObject("condition");

            WeatherData data = new WeatherData();
            data.setLocation(location.getString("name"));
            data.setTemperature(current.getDouble("temp_c"));
            data.setHumidity(current.getInt("humidity"));
            data.setCondition(condition.getString("text"));
            data.setWindSpeed(current.getDouble("wind_kph"));
            data.setDate(LocalDate.now(ZoneId.of("Asia/Kolkata")));
            return data;
        } catch (ExternalServiceException e) {
            throw e;
        } catch (Exception e) {
            log.error("Failed to fetch current weather for ({}, {}): {}", formatCoord(lat), formatCoord(lon), e.getClass().getSimpleName());
            throw new ExternalServiceException("Failed to fetch current weather from weather provider");
        }
    }

    @Cacheable(
            cacheNames = CacheConfig.WEATHER_FORECAST_CACHE,
            key = "T(com.smartfarm.smartfarm.service.WeatherService).forecastCacheKey(#lat, #lon, #days)"
    )
    public ForecastResponse fetchForecast(double lat, double lon, int days) {
        String url = forecastUrl + "?key=" + apiKey + "&q=" + lat + "," + lon
                + "&days=" + days + "&aqi=no&alerts=no";
        try {
            String response = restTemplate.getForObject(url, String.class);
            if (response == null || response.isBlank()) {
                throw new ExternalServiceException("Empty response from weather forecast provider");
            }
            JSONObject json = new JSONObject(response);
            JSONObject location = json.getJSONObject("location");
            JSONObject current = json.getJSONObject("current");
            JSONObject currentCondition = current.getJSONObject("condition");
            JSONArray forecastDays = json.getJSONObject("forecast").getJSONArray("forecastday");

            CurrentWeather currentWeather = CurrentWeather.builder()
                    .tempC(current.getDouble("temp_c"))
                    .humidity(current.getInt("humidity"))
                    .condition(currentCondition.getString("text"))
                    .windKph(current.getDouble("wind_kph"))
                    .build();

            List<ForecastDay> daysList = new ArrayList<>();
            for (int i = 0; i < forecastDays.length(); i++) {
                JSONObject dayEntry = forecastDays.getJSONObject(i);
                JSONObject dayObj = dayEntry.getJSONObject("day");
                JSONObject dayCondition = dayObj.getJSONObject("condition");

                daysList.add(ForecastDay.builder()
                        .date(LocalDate.parse(dayEntry.getString("date")))
                        .minTempC(dayObj.getDouble("mintemp_c"))
                        .maxTempC(dayObj.getDouble("maxtemp_c"))
                        .avgTempC(dayObj.getDouble("avgtemp_c"))
                        .avgHumidity(dayObj.getDouble("avghumidity"))
                        .totalPrecipMm(dayObj.getDouble("totalprecip_mm"))
                        .chanceOfRain(dayObj.optInt("daily_chance_of_rain", 0))
                        .maxWindKph(dayObj.getDouble("maxwind_kph"))
                        .condition(dayCondition.getString("text"))
                        .build());
            }

            return ForecastResponse.builder()
                    .locationName(location.getString("name"))
                    .current(currentWeather)
                    .days(daysList)
                    .build();
        } catch (ExternalServiceException e) {
            throw e;
        } catch (Exception e) {
            log.error("Failed to fetch forecast for ({}, {}, {}d): {}", formatCoord(lat), formatCoord(lon), days, e.getClass().getSimpleName());
            throw new ExternalServiceException("Failed to fetch weather forecast from weather provider");
        }
    }
}