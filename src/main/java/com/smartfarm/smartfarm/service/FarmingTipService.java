package com.smartfarm.smartfarm.service;

import com.smartfarm.smartfarm.DTO.TipRequest;
import com.smartfarm.smartfarm.DTO.TipResponse;
import com.smartfarm.smartfarm.entity.FarmingTip;
import com.smartfarm.smartfarm.entity.User;
import com.smartfarm.smartfarm.repositories.FarmingTipRepo;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.ZoneId;

@Service
@RequiredArgsConstructor
public class FarmingTipService {

    private final FarmingTipRepo farmingTipRepo;
    private final CurrentUserService currentUserService;

    public TipResponse addTip(TipRequest request) {
        User user = currentUserService.getCurrentUser();
        FarmingTip tip = FarmingTip.builder()
                .title(request.getTitle().trim())
                .content(request.getContent().trim())
                .cropType(request.getCropType())
                .region(request.getRegion())
                .date(LocalDate.now(ZoneId.of("Asia/Kolkata")))
                .user(user)
                .build();
        return TipResponse.from(farmingTipRepo.save(tip));
    }

    public Page<TipResponse> getAllTips(Pageable pageable) {
        return farmingTipRepo.findAll(pageable).map(TipResponse::from);
    }

    public Page<TipResponse> getTipsByRegion(String region, Pageable pageable) {
        return farmingTipRepo.findByRegion(region, pageable).map(TipResponse::from);
    }

    public Page<TipResponse> getTipsByCrop(String cropType, Pageable pageable) {
        return farmingTipRepo.findByCropType(cropType, pageable).map(TipResponse::from);
    }
}
