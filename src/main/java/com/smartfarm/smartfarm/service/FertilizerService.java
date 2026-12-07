package com.smartfarm.smartfarm.service;

import com.smartfarm.smartfarm.DTO.FertilizerRequest;
import com.smartfarm.smartfarm.DTO.FertilizerResponse;
import com.smartfarm.smartfarm.entity.Fertilizer;
import com.smartfarm.smartfarm.exception.ResourceNotFoundException;
import com.smartfarm.smartfarm.repositories.FertilizerRepo;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class FertilizerService {

    private final FertilizerRepo fertilizerRepo;

    public FertilizerResponse addFertilizer(FertilizerRequest request) {
        Fertilizer fertilizer = new Fertilizer();
        fertilizer.setName(request.getName().trim());
        fertilizer.setRecommendedForCrop(request.getRecommendedForCrop());
        fertilizer.setUsageInstruction(request.getUsageInstruction().trim());
        return FertilizerResponse.from(fertilizerRepo.save(fertilizer));
    }

    public FertilizerResponse getFertilizerById(Long id) {
        Fertilizer fertilizer = fertilizerRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Fertilizer Not Found "));
        return FertilizerResponse.from(fertilizer);
    }

    public Page<FertilizerResponse> getAllFertilizer(Pageable pageable) {
        return fertilizerRepo.findAll(pageable).map(FertilizerResponse::from);
    }

    public Page<FertilizerResponse> getByCrop(String cropName, Pageable pageable) {
        return fertilizerRepo.findByRecommendedForCrop(cropName, pageable).map(FertilizerResponse::from);
    }

    public FertilizerResponse updateFertilizer(Long id, FertilizerRequest request) {
        Fertilizer fert = fertilizerRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Fertilizer not found"));
        fert.setName(request.getName().trim());
        fert.setRecommendedForCrop(request.getRecommendedForCrop());
        fert.setUsageInstruction(request.getUsageInstruction().trim());
        return FertilizerResponse.from(fertilizerRepo.save(fert));
    }

    public void deleteFertilizer(Long id) {
        if (!fertilizerRepo.existsById(id)) {
            throw new ResourceNotFoundException("Fertilizer not found");
        }
        fertilizerRepo.deleteById(id);
    }
}
