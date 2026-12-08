package com.smartfarm.smartfarm.DTO;

import com.smartfarm.smartfarm.entity.MarketPrice;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MarketPriceResponse {
    private Long id;
    private String cropName;
    private double pricePerKg;
    private LocalDate date;

    public static MarketPriceResponse from(MarketPrice price) {
        return MarketPriceResponse.builder()
                .id(price.getId())
                .cropName(price.getCropName())
                .pricePerKg(price.getPricePerKg())
                .date(price.getDate())
                .build();
    }
}
