package com.smartfarm.smartfarm.service;

import com.smartfarm.smartfarm.DTO.MarketPriceRequest;
import com.smartfarm.smartfarm.DTO.MarketPriceResponse;
import com.smartfarm.smartfarm.entity.MarketPrice;
import com.smartfarm.smartfarm.exception.ResourceNotFoundException;
import com.smartfarm.smartfarm.repositories.MarketPriceRepo;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class MarketPriceService {

    private final MarketPriceRepo marketPriceRepo;

    public MarketPriceResponse addPrice(MarketPriceRequest request) {
        MarketPrice price = new MarketPrice();
        price.setCropName(request.getCropName().trim());
        price.setPricePerKg(request.getPricePerKg());
        price.setDate(request.getDate());
        return MarketPriceResponse.from(marketPriceRepo.save(price));
    }

    public MarketPriceResponse getById(Long id) {
        MarketPrice price = marketPriceRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("market price not found"));
        return MarketPriceResponse.from(price);
    }

    public Page<MarketPriceResponse> getPriceByCrop(String cropName, Pageable pageable) {
        return marketPriceRepo.findByCropName(cropName, pageable).map(MarketPriceResponse::from);
    }

    public Page<MarketPriceResponse> getAllPrices(Pageable pageable) {
        return marketPriceRepo.findAll(pageable).map(MarketPriceResponse::from);
    }

    public MarketPriceResponse updatedPrice(Long id, MarketPriceRequest request) {
        MarketPrice price = marketPriceRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Price Not Found "));
        price.setPricePerKg(request.getPricePerKg());
        price.setDate(request.getDate());
        price.setCropName(request.getCropName().trim());
        return MarketPriceResponse.from(marketPriceRepo.save(price));
    }

    public void deleteMarketPrice(Long id) {
        if (!marketPriceRepo.existsById(id)) {
            throw new ResourceNotFoundException("market price not found");
        }
        marketPriceRepo.deleteById(id);
    }
}
