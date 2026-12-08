package com.smartfarm.smartfarm.Config;

import com.smartfarm.smartfarm.entity.Crop;
import com.smartfarm.smartfarm.repositories.CropRepo;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;

@Slf4j
@Component
@RequiredArgsConstructor
public class MpCropSeeder {

    private final CropRepo cropRepo;

    private static final Map<String, String> CROP_ALIASES = Map.ofEntries(
            Map.entry("soybean", "soybean"),
            Map.entry("soyabean", "soybean"),
            Map.entry("wheat", "wheat"),
            Map.entry("chickpea", "chickpea"),
            Map.entry("gram", "chickpea"),
            Map.entry("chickpea (gram)", "chickpea"),
            Map.entry("chana", "chickpea"),
            Map.entry("pigeon pea", "pigeon pea"),
            Map.entry("pigeon pea (tur)", "pigeon pea"),
            Map.entry("tur", "pigeon pea"),
            Map.entry("arhar", "pigeon pea"),
            Map.entry("toor", "pigeon pea"),
            Map.entry("cotton", "cotton"),
            Map.entry("maize", "maize"),
            Map.entry("mustard", "mustard"),
            Map.entry("lentil", "lentil"),
            Map.entry("lentil (masoor)", "lentil"),
            Map.entry("masoor", "lentil"),
            Map.entry("groundnut", "groundnut"),
            Map.entry("sugarcane", "sugarcane"),
            Map.entry("rice", "rice"),
            Map.entry("paddy", "rice"),
            Map.entry("rice (paddy)", "rice"),
            Map.entry("garlic", "garlic"),
            Map.entry("onion", "onion"),
            Map.entry("potato", "potato"),
            Map.entry("coriander", "coriander"),
            Map.entry("sorghum", "sorghum"),
            Map.entry("jowar", "sorghum"),
            Map.entry("sorghum (jowar)", "sorghum"),
            Map.entry("green gram", "green gram"),
            Map.entry("green gram (moong)", "green gram"),
            Map.entry("moong", "green gram"),
            Map.entry("black gram", "black gram"),
            Map.entry("black gram (urad)", "black gram"),
            Map.entry("urad", "black gram")
    );

    // Agronomic values below are approximate for Madhya Pradesh and should be verified
    // against ICAR or the Madhya Pradesh agriculture department before real use.
    private static List<Crop> buildMpCrops() {
        return List.of(
                Crop.builder()
                        .name("Soybean")
                        .category("Oilseed")
                        .idealTempMin(20f)
                        .idealTempMax(32f)
                        .idealHumidityMin(60f)
                        .idealHumidityMax(85f)
                        .soilType("Black Soil")
                        .waterRequirement("Medium")
                        .plantingSeason("Jun-Jul")
                        .harvestSeason("Sep-Oct")
                        .growthDurationDays(100)
                        .popular(true)
                        .description("Primary Kharif oilseed crop widely cultivated across Malwa and Vindhya plateaus.")
                        .imageUrl(null)
                        .build(),
                Crop.builder()
                        .name("Wheat")
                        .category("Cereal")
                        .idealTempMin(10f)
                        .idealTempMax(25f)
                        .idealHumidityMin(50f)
                        .idealHumidityMax(75f)
                        .soilType("Loamy")
                        .waterRequirement("Medium")
                        .plantingSeason("Oct-Dec")
                        .harvestSeason("Mar-Apr")
                        .growthDurationDays(120)
                        .popular(true)
                        .description("Major Rabi cereal crop suited to cool winters and irrigated black or alluvial soils.")
                        .imageUrl(null)
                        .build(),
                Crop.builder()
                        .name("Chickpea (Gram)")
                        .category("Pulse")
                        .idealTempMin(12f)
                        .idealTempMax(26f)
                        .idealHumidityMin(40f)
                        .idealHumidityMax(70f)
                        .soilType("Black Soil")
                        .waterRequirement("Low")
                        .plantingSeason("Oct-Nov")
                        .harvestSeason("Feb-Mar")
                        .growthDurationDays(110)
                        .popular(true)
                        .description("Drought-tolerant Rabi pulse crop thriving on residual soil moisture in Madhya Pradesh.")
                        .imageUrl(null)
                        .build(),
                Crop.builder()
                        .name("Pigeon Pea (Tur)")
                        .category("Pulse")
                        .idealTempMin(20f)
                        .idealTempMax(34f)
                        .idealHumidityMin(55f)
                        .idealHumidityMax(80f)
                        .soilType("Loamy")
                        .waterRequirement("Low")
                        .plantingSeason("Jun-Jul")
                        .harvestSeason("Dec-Feb")
                        .growthDurationDays(170)
                        .popular(true)
                        .description("Long-duration Kharif pulse crop valued for rainfed cultivation and soil nitrogen fixation.")
                        .imageUrl(null)
                        .build(),
                Crop.builder()
                        .name("Cotton")
                        .category("Fiber Crop")
                        .idealTempMin(22f)
                        .idealTempMax(35f)
                        .idealHumidityMin(50f)
                        .idealHumidityMax(80f)
                        .soilType("Black Soil")
                        .waterRequirement("Medium")
                        .plantingSeason("May-Jun")
                        .harvestSeason("Oct-Dec")
                        .growthDurationDays(160)
                        .popular(true)
                        .description("Key Kharif fiber crop grown predominantly in the Nimar black cotton soil belt.")
                        .imageUrl(null)
                        .build(),
                Crop.builder()
                        .name("Maize")
                        .category("Cereal")
                        .idealTempMin(18f)
                        .idealTempMax(32f)
                        .idealHumidityMin(55f)
                        .idealHumidityMax(80f)
                        .soilType("Loamy")
                        .waterRequirement("Medium")
                        .plantingSeason("Jun-Jul")
                        .harvestSeason("Sep-Oct")
                        .growthDurationDays(105)
                        .popular(true)
                        .description("Versatile Kharif cereal crop grown across Chhindwara and tribal districts for grain and fodder.")
                        .imageUrl(null)
                        .build(),
                Crop.builder()
                        .name("Mustard")
                        .category("Oilseed")
                        .idealTempMin(10f)
                        .idealTempMax(25f)
                        .idealHumidityMin(45f)
                        .idealHumidityMax(70f)
                        .soilType("Alluvial")
                        .waterRequirement("Low")
                        .plantingSeason("Oct-Nov")
                        .harvestSeason("Feb-Mar")
                        .growthDurationDays(115)
                        .popular(true)
                        .description("Cool-season Rabi oilseed crop prominent in northern Madhya Pradesh districts.")
                        .imageUrl(null)
                        .build(),
                Crop.builder()
                        .name("Lentil (Masoor)")
                        .category("Pulse")
                        .idealTempMin(12f)
                        .idealTempMax(25f)
                        .idealHumidityMin(45f)
                        .idealHumidityMax(70f)
                        .soilType("Clay Loam")
                        .waterRequirement("Low")
                        .plantingSeason("Oct-Nov")
                        .harvestSeason("Feb-Mar")
                        .growthDurationDays(115)
                        .popular(true)
                        .description("Hardy Rabi pulse crop well adapted to Bundelkhand and Baghelkhand rainfed lands.")
                        .imageUrl(null)
                        .build(),
                Crop.builder()
                        .name("Groundnut")
                        .category("Oilseed")
                        .idealTempMin(20f)
                        .idealTempMax(32f)
                        .idealHumidityMin(50f)
                        .idealHumidityMax(75f)
                        .soilType("Sandy Loam")
                        .waterRequirement("Medium")
                        .plantingSeason("Jun-Jul")
                        .harvestSeason("Oct-Nov")
                        .growthDurationDays(120)
                        .popular(true)
                        .description("Kharif oilseed legume preferring well-drained sandy loam soils during monsoon.")
                        .imageUrl(null)
                        .build(),
                Crop.builder()
                        .name("Sugarcane")
                        .category("Cash Crop")
                        .idealTempMin(20f)
                        .idealTempMax(35f)
                        .idealHumidityMin(65f)
                        .idealHumidityMax(85f)
                        .soilType("Loamy")
                        .waterRequirement("High")
                        .plantingSeason("Oct-Mar")
                        .harvestSeason("Nov-Mar")
                        .growthDurationDays(330)
                        .popular(true)
                        .description("High-water cash crop cultivated in the Narmada valley and irrigated river basins.")
                        .imageUrl(null)
                        .build(),
                Crop.builder()
                        .name("Rice (Paddy)")
                        .category("Cereal")
                        .idealTempMin(20f)
                        .idealTempMax(35f)
                        .idealHumidityMin(70f)
                        .idealHumidityMax(90f)
                        .soilType("Clay")
                        .waterRequirement("High")
                        .plantingSeason("Jun-Jul")
                        .harvestSeason("Oct-Nov")
                        .growthDurationDays(135)
                        .popular(true)
                        .description("Monsoon staple cereal grown extensively in eastern Madhya Pradesh clay soils.")
                        .imageUrl(null)
                        .build(),
                Crop.builder()
                        .name("Garlic")
                        .category("Spice")
                        .idealTempMin(12f)
                        .idealTempMax(25f)
                        .idealHumidityMin(50f)
                        .idealHumidityMax(70f)
                        .soilType("Black Soil")
                        .waterRequirement("Medium")
                        .plantingSeason("Oct-Nov")
                        .harvestSeason("Feb-Mar")
                        .growthDurationDays(135)
                        .popular(true)
                        .description("High-value Rabi spice bulb crop widely cultivated in the Malwa region.")
                        .imageUrl(null)
                        .build(),
                Crop.builder()
                        .name("Onion")
                        .category("Vegetable")
                        .idealTempMin(15f)
                        .idealTempMax(28f)
                        .idealHumidityMin(50f)
                        .idealHumidityMax(75f)
                        .soilType("Loamy")
                        .waterRequirement("Medium")
                        .plantingSeason("Oct-Dec")
                        .harvestSeason("Mar-May")
                        .growthDurationDays(120)
                        .popular(true)
                        .description("Major commercial bulb vegetable grown across Malwa and Nimar plains.")
                        .imageUrl(null)
                        .build(),
                Crop.builder()
                        .name("Potato")
                        .category("Vegetable")
                        .idealTempMin(15f)
                        .idealTempMax(24f)
                        .idealHumidityMin(60f)
                        .idealHumidityMax(80f)
                        .soilType("Sandy Loam")
                        .waterRequirement("Medium")
                        .plantingSeason("Oct-Nov")
                        .harvestSeason("Jan-Mar")
                        .growthDurationDays(100)
                        .popular(true)
                        .description("Cool-season tuber crop favored around Indore, Ujjain, and Gwalior belts.")
                        .imageUrl(null)
                        .build(),
                Crop.builder()
                        .name("Coriander")
                        .category("Spice")
                        .idealTempMin(15f)
                        .idealTempMax(28f)
                        .idealHumidityMin(45f)
                        .idealHumidityMax(70f)
                        .soilType("Black Soil")
                        .waterRequirement("Low")
                        .plantingSeason("Oct-Nov")
                        .harvestSeason("Feb-Mar")
                        .growthDurationDays(105)
                        .popular(true)
                        .description("Aromatic Rabi seed-spice crop heavily grown in Guna, Rajgarh, and Vidisha.")
                        .imageUrl(null)
                        .build(),
                Crop.builder()
                        .name("Sorghum (Jowar)")
                        .category("Cereal")
                        .idealTempMin(20f)
                        .idealTempMax(35f)
                        .idealHumidityMin(40f)
                        .idealHumidityMax(70f)
                        .soilType("Loamy")
                        .waterRequirement("Low")
                        .plantingSeason("Jun-Jul")
                        .harvestSeason("Oct-Nov")
                        .growthDurationDays(110)
                        .popular(false)
                        .description("Resilient rainfed Kharif millet grown for both food grain and livestock fodder.")
                        .imageUrl(null)
                        .build(),
                Crop.builder()
                        .name("Green Gram (Moong)")
                        .category("Pulse")
                        .idealTempMin(22f)
                        .idealTempMax(36f)
                        .idealHumidityMin(50f)
                        .idealHumidityMax(75f)
                        .soilType("Loamy")
                        .waterRequirement("Low")
                        .plantingSeason("Jun-Jul")
                        .harvestSeason("Aug-Sep")
                        .growthDurationDays(65)
                        .popular(true)
                        .description("Short-duration Kharif and summer pulse crop popular in the Narmadapuram belt.")
                        .imageUrl(null)
                        .build(),
                Crop.builder()
                        .name("Black Gram (Urad)")
                        .category("Pulse")
                        .idealTempMin(22f)
                        .idealTempMax(35f)
                        .idealHumidityMin(55f)
                        .idealHumidityMax(80f)
                        .soilType("Black Soil")
                        .waterRequirement("Low")
                        .plantingSeason("Jun-Jul")
                        .harvestSeason("Sep-Oct")
                        .growthDurationDays(75)
                        .popular(true)
                        .description("Fast-maturing Kharif pulse crop suited to rainfed black and loamy soils.")
                        .imageUrl(null)
                        .build()
        );
    }

    @EventListener(ApplicationReadyEvent.class)
    public void scheduleBackgroundSeed() {
        Thread seederThread = new Thread(this::seedMissingMpCrops, "mp-crop-seeder");
        seederThread.setDaemon(true);
        seederThread.start();
    }

    private void seedMissingMpCrops() {
        try {
            Set<String> existingKeys = new HashSet<>();
            for (Crop existing : cropRepo.findAll()) {
                if (existing.getName() != null && !existing.getName().isBlank()) {
                    existingKeys.add(normalizeName(existing.getName()));
                }
            }

            List<Crop> toInsert = new ArrayList<>();
            int skippedCount = 0;

            for (Crop candidate : buildMpCrops()) {
                String key = normalizeName(candidate.getName());
                if (existingKeys.contains(key)) {
                    skippedCount++;
                } else {
                    existingKeys.add(key);
                    toInsert.add(candidate);
                }
            }

            if (!toInsert.isEmpty()) {
                cropRepo.saveAll(toInsert);
            }
            log.info("MP crop seeding finished: {} added, {} already present and skipped.",
                    toInsert.size(), skippedCount);
        } catch (Exception e) {
            log.warn("Failed to seed MP crops in background: {}", e.getMessage());
        }
    }

    private static String normalizeName(String rawName) {
        String lower = rawName.trim().toLowerCase(Locale.ROOT);
        return CROP_ALIASES.getOrDefault(lower, lower);
    }
}
