package com.smartfarm.smartfarm.service;

import com.smartfarm.smartfarm.DTO.PestAlertRequest;
import com.smartfarm.smartfarm.DTO.PestAlertResponse;
import com.smartfarm.smartfarm.entity.PestAlert;
import com.smartfarm.smartfarm.repositories.PestAlertRepo;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.ZoneId;
import java.util.List;

@Service
@RequiredArgsConstructor
public class PestAlertService {

    private final PestAlertRepo pestAlertRepo;

    public PestAlertResponse addAlert(PestAlertRequest request) {
        PestAlert alert = new PestAlert();
        alert.setRegion(request.getRegion().trim());
        alert.setPestName(request.getPestName().trim());
        alert.setDescription(request.getDescription());
        alert.setDate(request.getDate() != null ? request.getDate() : LocalDate.now(ZoneId.of("Asia/Kolkata")));
        alert.setCropAffected(request.getCropAffected().trim());
        return PestAlertResponse.from(pestAlertRepo.save(alert));
    }

    public Page<PestAlertResponse> getAlertsByRegion(String region, Pageable pageable) {
        return pestAlertRepo.findByRegionIgnoreCase(region, pageable).map(PestAlertResponse::from);
    }

    public Page<PestAlertResponse> getAllAlerts(Pageable pageable) {
        return pestAlertRepo.findAll(pageable).map(PestAlertResponse::from);
    }

    public List<PestAlert> getAlertsByCrop(String crop) {
        return pestAlertRepo.findByCropAffected(crop);
    }
}
