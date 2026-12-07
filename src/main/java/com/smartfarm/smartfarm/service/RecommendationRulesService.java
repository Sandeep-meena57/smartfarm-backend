package com.smartfarm.smartfarm.service;

import com.smartfarm.smartfarm.DTO.AdviceCard;
import com.smartfarm.smartfarm.DTO.AdviceCard.AdviceSeverity;
import com.smartfarm.smartfarm.DTO.AdviceCard.AdviceType;
import com.smartfarm.smartfarm.DTO.ForecastDay;
import com.smartfarm.smartfarm.DTO.ForecastResponse;
import com.smartfarm.smartfarm.entity.Crop;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
public class RecommendationRulesService {

    public List<AdviceCard> evaluateCropRules(Crop crop, String stage, Long daysToHarvest, ForecastResponse forecast) {
        List<ForecastDay> days = forecast != null && forecast.getDays() != null ? forecast.getDays() : List.of();
        List<ForecastDay> next3 = days.stream().limit(3).toList();
        List<ForecastDay> next2 = next3.stream().limit(2).toList();

        List<AdviceCard> cards = new ArrayList<>();
        if (crop != null) {
            evaluateHeatRule(crop, next3).ifPresent(cards::add);
            evaluateColdRule(crop, next3).ifPresent(cards::add);
            cards.addAll(evaluateRainRules(stage, next2));
            evaluateIrrigationRule(crop, stage, next2).ifPresent(cards::add);
            evaluateDiseaseRiskRule(next3).ifPresent(cards::add);
            evaluateHarvestRule(daysToHarvest).ifPresent(cards::add);
        }

        if (cards.isEmpty()) {
            String cropName = crop != null && crop.getName() != null ? crop.getName() : "your crop";
            cards.add(AdviceCard.builder()
                    .type(AdviceType.INFO)
                    .severity(AdviceSeverity.INFO)
                    .title("Conditions look good")
                    .message("Conditions look good for " + cropName + " today.")
                    .messageHi("आज " + cropName + " के लिए मौसम की स्थिति अनुकूल है।")
                    .build());
        }
        return cards;
    }

    public List<AdviceCard> buildWeatherAlerts(ForecastResponse forecast, boolean hasRegisteredCrops) {
        List<AdviceCard> alerts = new ArrayList<>();
        List<ForecastDay> days = forecast != null && forecast.getDays() != null ? forecast.getDays() : List.of();

        boolean extremeHeat = days.stream().anyMatch(d -> d.getMaxTempC() > 42.0);
        if (extremeHeat) {
            alerts.add(AdviceCard.builder()
                    .type(AdviceType.HEAT)
                    .severity(AdviceSeverity.CRITICAL)
                    .title("Extreme heat alert")
                    .message("Temperatures above 42°C expected. Avoid midday fieldwork and schedule irrigation in the evening.")
                    .messageHi("तापमान 42°C से ऊपर जाने की संभावना है। दोपहर में खेत का काम टालें और शाम के समय सिंचाई करें।")
                    .build());
        }

        boolean extremeCold = days.stream().anyMatch(d -> d.getMinTempC() < 4.0);
        if (extremeCold) {
            alerts.add(AdviceCard.builder()
                    .type(AdviceType.COLD)
                    .severity(AdviceSeverity.CRITICAL)
                    .title("Frost risk alert")
                    .message("Minimum temperatures below 4°C expected. Protect sensitive crops from frost.")
                    .messageHi("न्यूनतम तापमान 4°C से नीचे जाने की संभावना है। पाले से फसलों की सुरक्षा करें।")
                    .build());
        }

        boolean extremeRain = days.stream().anyMatch(d -> d.getTotalPrecipMm() > 50.0);
        if (extremeRain) {
            alerts.add(AdviceCard.builder()
                    .type(AdviceType.RAIN)
                    .severity(AdviceSeverity.CRITICAL)
                    .title("Heavy rainfall alert")
                    .message("Heavy rainfall above 50 mm expected. Ensure field drainage and keep harvested produce covered.")
                    .messageHi("50 मिमी से अधिक भारी बारिश की संभावना है। खेतों में जल निकासी की व्यवस्था करें और कटी फसल को ढककर रखें।")
                    .build());
        }

        if (!hasRegisteredCrops) {
            alerts.add(AdviceCard.builder()
                    .type(AdviceType.INFO)
                    .severity(AdviceSeverity.INFO)
                    .title("Add your crops")
                    .message("You have not added any crops yet. Add your crops to get stage-wise daily advice.")
                    .messageHi("आपने अभी तक कोई फसल नहीं जोड़ी है। फसल-वार दैनिक सलाह पाने के लिए अपनी फसल जोड़ें।")
                    .build());
        }

        return alerts;
    }

    private Optional<AdviceCard> evaluateHeatRule(Crop crop, List<ForecastDay> next3) {
        if (crop.getIdealTempMax() == null || next3.isEmpty()) {
            return Optional.empty();
        }
        double peakMaxTemp = next3.stream().mapToDouble(ForecastDay::getMaxTempC).max().orElse(Double.NaN);
        if (peakMaxTemp > crop.getIdealTempMax() + 6.0) {
            return Optional.of(AdviceCard.builder()
                    .type(AdviceType.HEAT)
                    .severity(AdviceSeverity.CRITICAL)
                    .title("Severe heat stress risk")
                    .message("Max temperature exceeds ideal limit by over 6°C. Irrigate in the evening and avoid spraying in the afternoon.")
                    .messageHi("अधिकतम तापमान आदर्श सीमा से 6°C से अधिक ऊपर है। शाम को सिंचाई करें और दोपहर में छिड़काव से बचें।")
                    .build());
        }
        if (peakMaxTemp > crop.getIdealTempMax() + 3.0) {
            return Optional.of(AdviceCard.builder()
                    .type(AdviceType.HEAT)
                    .severity(AdviceSeverity.WARNING)
                    .title("Heat stress warning")
                    .message("Warm weather expected above ideal range. Irrigate in the evening and avoid spraying in the afternoon.")
                    .messageHi("तापमान आदर्श सीमा से अधिक रहने की संभावना है। शाम को सिंचाई करें और दोपहर में छिड़काव न करें।")
                    .build());
        }
        return Optional.empty();
    }

    private Optional<AdviceCard> evaluateColdRule(Crop crop, List<ForecastDay> next3) {
        if (crop.getIdealTempMin() == null || next3.isEmpty()) {
            return Optional.empty();
        }
        double lowestMinTemp = next3.stream().mapToDouble(ForecastDay::getMinTempC).min().orElse(Double.NaN);
        if (lowestMinTemp < 4.0) {
            return Optional.of(AdviceCard.builder()
                    .type(AdviceType.COLD)
                    .severity(AdviceSeverity.CRITICAL)
                    .title("Frost risk")
                    .message("Minimum temperature below 4°C expected. High frost risk; give light evening irrigation or cover young plants.")
                    .messageHi("न्यूनतम तापमान 4°C से नीचे जाने की संभावना है। पाले का गंभीर खतरा है; शाम को हल्की सिंचाई करें या पौधों को ढकें।")
                    .build());
        }
        if (lowestMinTemp < crop.getIdealTempMin() - 3.0) {
            return Optional.of(AdviceCard.builder()
                    .type(AdviceType.COLD)
                    .severity(AdviceSeverity.WARNING)
                    .title("Cold weather warning")
                    .message("Minimum temperature may drop below the crop's ideal range. Monitor for cold stress.")
                    .messageHi("न्यूनतम तापमान फसल की आदर्श सीमा से नीचे जा सकता है। ठंड के असर पर नजर रखें।")
                    .build());
        }
        return Optional.empty();
    }

    private List<AdviceCard> evaluateRainRules(String stage, List<ForecastDay> next2) {
        if (next2.isEmpty()) {
            return List.of();
        }
        List<AdviceCard> rainCards = new ArrayList<>();
        boolean rainLikely = next2.stream()
                .anyMatch(d -> d.getChanceOfRain() >= 60 || d.getTotalPrecipMm() >= 10.0);
        if (rainLikely) {
            rainCards.add(AdviceCard.builder()
                    .type(AdviceType.RAIN)
                    .severity(AdviceSeverity.WARNING)
                    .title("Rain expected")
                    .message("Rain is likely in the next 2 days. Hold irrigation and delay fertilizer application or spraying.")
                    .messageHi("अगले 2 दिनों में बारिश की संभावना है। सिंचाई रोकें और खाद या छिड़काव टाल दें।")
                    .build());
        }

        boolean heavyRain = next2.stream().anyMatch(d -> d.getTotalPrecipMm() >= 25.0);
        boolean nearHarvestStage = "Ready to harvest".equals(stage) || "Grain/Fruit filling".equals(stage);
        if (heavyRain && nearHarvestStage) {
            rainCards.add(AdviceCard.builder()
                    .type(AdviceType.RAIN)
                    .severity(AdviceSeverity.WARNING)
                    .title("Heavy rain near harvest")
                    .message("Heavy rain (25 mm or more) expected soon. Harvest mature produce early if possible.")
                    .messageHi("जल्द ही 25 मिमी या अधिक भारी बारिश की संभावना है। संभव हो तो पकी हुई फसल की कटाई जल्दी करें।")
                    .build());
        }
        return rainCards;
    }

    private Optional<AdviceCard> evaluateIrrigationRule(Crop crop, String stage, List<ForecastDay> next2) {
        if (crop.getIdealHumidityMin() == null || next2.isEmpty()) {
            return Optional.empty();
        }
        boolean activeWaterStage = "Vegetative".equals(stage) || "Flowering".equals(stage);
        if (!activeWaterStage) {
            return Optional.empty();
        }
        boolean noRainExpected = next2.stream().allMatch(d -> d.getChanceOfRain() < 30);
        double avgHumidity2Days = next2.stream().mapToDouble(ForecastDay::getAvgHumidity).average().orElse(0.0);
        if (noRainExpected && avgHumidity2Days < crop.getIdealHumidityMin()) {
            String waterContext = (crop.getWaterRequirement() != null && !crop.getWaterRequirement().isBlank())
                    ? " (Crop water requirement: " + crop.getWaterRequirement() + ")."
                    : ".";
            String waterContextHi = (crop.getWaterRequirement() != null && !crop.getWaterRequirement().isBlank())
                    ? " (फसल की पानी आवश्यकता: " + crop.getWaterRequirement() + ")।"
                    : "।";
            return Optional.of(AdviceCard.builder()
                    .type(AdviceType.IRRIGATION)
                    .severity(AdviceSeverity.WARNING)
                    .title("Irrigate today")
                    .message("Dry weather with low humidity and minimal rain chance during " + stage + " stage. Irrigate today" + waterContext)
                    .messageHi(stage + " अवस्था में कम नमी और बारिश की कम संभावना है। आज सिंचाई करें" + waterContextHi)
                    .build());
        }
        return Optional.empty();
    }

    private Optional<AdviceCard> evaluateDiseaseRiskRule(List<ForecastDay> next3) {
        if (next3.isEmpty()) {
            return Optional.empty();
        }
        long riskyDays = next3.stream()
                .filter(d -> d.getAvgHumidity() > 80.0 && d.getAvgTempC() >= 20.0 && d.getAvgTempC() <= 30.0)
                .count();
        if (riskyDays >= 2) {
            return Optional.of(AdviceCard.builder()
                    .type(AdviceType.DISEASE_RISK)
                    .severity(AdviceSeverity.WARNING)
                    .title("Fungal disease risk")
                    .message("High humidity (>80%) and 20–30°C temperatures for multiple days increase fungal disease risk. Inspect leaves closely.")
                    .messageHi("लगातार अधिक नमी (>80%) और 20–30°C तापमान से फफूंद रोग का खतरा बढ़ गया है। पत्तियों की जांच करें।")
                    .build());
        }
        return Optional.empty();
    }

    private Optional<AdviceCard> evaluateHarvestRule(Long daysToHarvest) {
        if (daysToHarvest == null) {
            return Optional.empty();
        }
        if (daysToHarvest < 0) {
            return Optional.of(AdviceCard.builder()
                    .type(AdviceType.HARVEST)
                    .severity(AdviceSeverity.WARNING)
                    .title("Harvest overdue")
                    .message("Harvest is overdue by " + Math.abs(daysToHarvest) + " day(s). Plan harvesting at the earliest.")
                    .messageHi("फसल की कटाई " + Math.abs(daysToHarvest) + " दिन से लंबित है। जल्द से जल्द कटाई की योजना बनाएं।")
                    .build());
        }
        if (daysToHarvest <= 10) {
            return Optional.of(AdviceCard.builder()
                    .type(AdviceType.HARVEST)
                    .severity(AdviceSeverity.INFO)
                    .title("Harvest soon")
                    .message("Crop will be ready for harvest in " + daysToHarvest + " day(s). Prepare harvesting and storage.")
                    .messageHi("फसल " + daysToHarvest + " दिन में कटाई के लिए तैयार होगी। कटाई और भंडारण की तैयारी करें।")
                    .build());
        }
        return Optional.empty();
    }
}
