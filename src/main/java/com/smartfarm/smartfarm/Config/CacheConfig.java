package com.smartfarm.smartfarm.Config;

import com.github.benmanes.caffeine.cache.Caffeine;
import org.springframework.cache.CacheManager;
import org.springframework.cache.annotation.EnableCaching;
import org.springframework.cache.caffeine.CaffeineCache;
import org.springframework.cache.support.SimpleCacheManager;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.List;
import java.util.concurrent.TimeUnit;

@Configuration
@EnableCaching
public class CacheConfig {

    public static final String WEATHER_FORECAST_CACHE = "weatherForecast";
    public static final String WEATHER_CURRENT_CACHE = "weatherCurrent";

    @Bean
    public CacheManager cacheManager() {
        CaffeineCache forecastCache = new CaffeineCache(
                WEATHER_FORECAST_CACHE,
                Caffeine.newBuilder()
                        .expireAfterWrite(30, TimeUnit.MINUTES)
                        .maximumSize(500)
                        .build()
        );
        CaffeineCache currentCache = new CaffeineCache(
                WEATHER_CURRENT_CACHE,
                Caffeine.newBuilder()
                        .expireAfterWrite(10, TimeUnit.MINUTES)
                        .maximumSize(500)
                        .build()
        );

        SimpleCacheManager manager = new SimpleCacheManager();
        manager.setCaches(List.of(forecastCache, currentCache));
        return manager;
    }
}
