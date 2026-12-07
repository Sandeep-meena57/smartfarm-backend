package com.smartfarm.smartfarm.service;

import com.smartfarm.smartfarm.Config.CacheConfig;
import com.smartfarm.smartfarm.DTO.ForecastDay;
import com.smartfarm.smartfarm.DTO.ForecastResponse;
import com.smartfarm.smartfarm.exception.ExternalServiceException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.cache.Cache;
import org.springframework.cache.CacheManager;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.context.junit.jupiter.SpringJUnitConfig;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestTemplate;

import java.time.LocalDate;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@SpringJUnitConfig(classes = {CacheConfig.class, WeatherService.class})
@TestPropertySource(properties = {
        "weather.api.key=dummy-secret-key",
        "weather.api.url=https://example.invalid/v1/current.json",
        "weather.api.forecast-url=https://example.invalid/v1/forecast.json"
})
class WeatherServiceTest {

    private static final String SAMPLE_FORECAST_JSON = """
            {
              "location": { "name": "Bhopal" },
              "current": {
                "temp_c": 26.5,
                "humidity": 52,
                "wind_kph": 11.2,
                "condition": { "text": "Partly cloudy" }
              },
              "forecast": {
                "forecastday": [
                  {
                    "date": "2026-12-05",
                    "day": {
                      "mintemp_c": 14.0,
                      "maxtemp_c": 28.0,
                      "avgtemp_c": 21.0,
                      "avghumidity": 55,
                      "totalprecip_mm": 0.0,
                      "daily_chance_of_rain": 10,
                      "maxwind_kph": 14.4,
                      "condition": { "text": "Sunny" }
                    }
                  },
                  {
                    "date": "2026-12-06",
                    "day": {
                      "mintemp_c": 15.2,
                      "maxtemp_c": 27.4,
                      "avgtemp_c": 21.3,
                      "avghumidity": 60,
                      "totalprecip_mm": 2.4,
                      "daily_chance_of_rain": 45,
                      "maxwind_kph": 16.0,
                      "condition": { "text": "Patchy rain possible" }
                    }
                  }
                ]
              }
            }
            """;

    @MockitoBean
    private RestTemplate restTemplate;

    @Autowired
    private WeatherService weatherService;

    @Autowired
    private CacheManager cacheManager;

    @BeforeEach
    void setUp() {
        reset(restTemplate);
        Cache forecastCache = cacheManager.getCache(CacheConfig.WEATHER_FORECAST_CACHE);
        if (forecastCache != null) {
            forecastCache.clear();
        }
        Cache currentCache = cacheManager.getCache(CacheConfig.WEATHER_CURRENT_CACHE);
        if (currentCache != null) {
            currentCache.clear();
        }
    }

    @Test
    void fetchForecast_parsesSampleWeatherApiJson() {
        when(restTemplate.getForObject(anyString(), eq(String.class)))
                .thenReturn(SAMPLE_FORECAST_JSON);

        ForecastResponse response = weatherService.fetchForecast(23.2599, 77.4126, 2);

        assertEquals("Bhopal", response.getLocationName());
        assertNotNull(response.getCurrent());
        assertEquals(26.5, response.getCurrent().getTempC(), 0.001);
        assertEquals(52, response.getCurrent().getHumidity());
        assertEquals("Partly cloudy", response.getCurrent().getCondition());
        assertEquals(11.2, response.getCurrent().getWindKph(), 0.001);

        assertEquals(2, response.getDays().size());
        ForecastDay day1 = response.getDays().get(0);
        assertEquals(LocalDate.of(2026, 12, 5), day1.getDate());
        assertEquals(14.0, day1.getMinTempC(), 0.001);
        assertEquals(28.0, day1.getMaxTempC(), 0.001);
        assertEquals(21.0, day1.getAvgTempC(), 0.001);
        assertEquals(55.0, day1.getAvgHumidity(), 0.001);
        assertEquals(0.0, day1.getTotalPrecipMm(), 0.001);
        assertEquals(10, day1.getChanceOfRain());
        assertEquals(14.4, day1.getMaxWindKph(), 0.001);
        assertEquals("Sunny", day1.getCondition());

        ForecastDay day2 = response.getDays().get(1);
        assertEquals(LocalDate.of(2026, 12, 6), day2.getDate());
        assertEquals(2.4, day2.getTotalPrecipMm(), 0.001);
        assertEquals(45, day2.getChanceOfRain());
        assertEquals("Patchy rain possible", day2.getCondition());
    }

    @Test
    void fetchForecast_returnsCachedResultWithoutCallingMockAgain() {
        when(restTemplate.getForObject(anyString(), eq(String.class)))
                .thenReturn(SAMPLE_FORECAST_JSON);

        ForecastResponse first = weatherService.fetchForecast(23.2599, 77.4126, 3);
        // Slightly different coordinates rounding to the same 2-decimal key (23.26, 77.41)
        ForecastResponse second = weatherService.fetchForecast(23.2610, 77.4140, 3);

        assertSame(first, second);
        verify(restTemplate, times(1)).getForObject(anyString(), eq(String.class));
    }

    @Test
    void fetchForecast_throwsExternalServiceExceptionWithoutLeakingApiKey() {
        when(restTemplate.getForObject(anyString(), eq(String.class)))
                .thenThrow(new RestClientException("401 Unauthorized on https://example.invalid/v1/forecast.json?key=dummy-secret-key"));

        ExternalServiceException ex = assertThrows(
                ExternalServiceException.class,
                () -> weatherService.fetchForecast(23.2599, 77.4126, 3)
        );
        assertFalse(ex.getMessage().contains("dummy-secret-key"));
    }
}
