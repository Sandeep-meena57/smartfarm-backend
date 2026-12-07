package com.smartfarm.smartfarm.service;

import com.smartfarm.smartfarm.DTO.CropRequest;
import com.smartfarm.smartfarm.DTO.CropResponse;
import com.smartfarm.smartfarm.entity.Crop;
import com.smartfarm.smartfarm.exception.ResourceNotFoundException;
import com.smartfarm.smartfarm.repositories.CropRepo;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.Month;
import java.time.ZoneId;
import java.util.List;
import java.util.Locale;

@Service
@RequiredArgsConstructor
public class CropService {

    private final CropRepo cropRepo;

    // CRUD operations
    public CropResponse addCrop(CropRequest request) {
        Crop crop = Crop.builder().build();
        applyRequest(crop, request);
        return CropResponse.from(cropRepo.save(crop));
    }

    public List<CropResponse> getAllCrops() {
        return cropRepo.findAll().stream()
                .map(CropResponse::from)
                .toList();
    }

    public Page<CropResponse> getAllCrops(Pageable pageable) {
        return cropRepo.findAll(pageable).map(CropResponse::from);
    }

    public CropResponse getCropByName(String name) {
        Crop crop = cropRepo.findByNameIgnoreCase(name)
                .orElseThrow(() -> new ResourceNotFoundException("Crop data not available for: " + name));
        return CropResponse.from(crop);
    }

    public CropResponse updateCrop(Long id, CropRequest request) {
        Crop existing = cropRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Crop not found with id " + id));
        applyRequest(existing, request);
        return CropResponse.from(cropRepo.save(existing));
    }

    private void applyRequest(Crop target, CropRequest request) {
        target.setName(request.getName());
        target.setCategory(request.getCategory());
        target.setDescription(request.getDescription());
        target.setSoilType(request.getSoilType());
        target.setWaterRequirement(request.getWaterRequirement());
        target.setPlantingSeason(request.getPlantingSeason());
        target.setHarvestSeason(request.getHarvestSeason());
        target.setIdealTempMin(request.getIdealTempMin());
        target.setIdealTempMax(request.getIdealTempMax());
        target.setIdealHumidityMin(request.getIdealHumidityMin());
        target.setIdealHumidityMax(request.getIdealHumidityMax());
        target.setGrowthDurationDays(request.getGrowthDurationDays());
        target.setPopular(request.getPopular());
        target.setImageUrl(request.getImageUrl());
    }

    public void deleteCrop(Long id) {
        if (!cropRepo.existsById(id)) {
            throw new ResourceNotFoundException("Crop not found with id " + id);
        }
        cropRepo.deleteById(id);
    }

    // Search by name
    public List<CropResponse> searchCrops(String query) {
        return cropRepo.findByNameContainingIgnoreCase(query).stream()
                .map(CropResponse::from)
                .toList();
    }

    // Recommendation based on weather + planting season
    public List<CropResponse> recommendCrops(Float currentTemp, Float currentHumidity) {
        if (currentTemp == null || currentHumidity == null) {
            return List.of();
        }
        Month currentMonth = LocalDate.now(ZoneId.of("Asia/Kolkata")).getMonth();

        return cropRepo.findAll().stream()
                .filter(crop -> {
                    if (crop.getIdealTempMin() == null || crop.getIdealTempMax() == null
                            || crop.getIdealHumidityMin() == null || crop.getIdealHumidityMax() == null
                            || crop.getPopular() == null) {
                        return false;
                    }
                    boolean tempMatch = currentTemp >= crop.getIdealTempMin()
                            && currentTemp <= crop.getIdealTempMax();
                    boolean humidityMatch = currentHumidity >= crop.getIdealHumidityMin()
                            && currentHumidity <= crop.getIdealHumidityMax();
                    boolean seasonMatch = isMonthInSeason(crop.getPlantingSeason(), currentMonth);

                    return tempMatch && humidityMatch && seasonMatch;
                })
                .sorted((c1, c2) -> Boolean.compare(
                        Boolean.TRUE.equals(c2.getPopular()),
                        Boolean.TRUE.equals(c1.getPopular())))
                .map(CropResponse::from)
                .toList();
    }

    private boolean isMonthInSeason(String plantingSeason, Month currentMonth) {
        if (plantingSeason == null || plantingSeason.isBlank()) {
            return false;
        }
        int target = currentMonth.getValue();
        for (String segment : plantingSeason.split(",")) {
            String trimmed = segment.trim();
            if (trimmed.isEmpty()) {
                continue;
            }
            String[] parts = trimmed.split("-");
            if (parts.length == 2) {
                Month start = parseMonth(parts[0]);
                Month end = parseMonth(parts[1]);
                if (start != null && end != null) {
                    int s = start.getValue();
                    int e = end.getValue();
                    boolean inRange = (s <= e) ? (target >= s && target <= e) : (target >= s || target <= e);
                    if (inRange) {
                        return true;
                    }
                }
            } else if (parts.length == 1) {
                Month single = parseMonth(parts[0]);
                if (single == currentMonth) {
                    return true;
                }
            }
        }
        return false;
    }

    private Month parseMonth(String raw) {
        String normalized = raw.trim().toUpperCase(Locale.ROOT);
        if (normalized.length() < 3) {
            return null;
        }
        String prefix = normalized.substring(0, 3);
        for (Month month : Month.values()) {
            if (month.name().substring(0, 3).equals(prefix)) {
                return month;
            }
        }
        return null;
    }
}
