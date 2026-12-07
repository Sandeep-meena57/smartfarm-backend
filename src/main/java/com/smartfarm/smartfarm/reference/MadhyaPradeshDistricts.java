package com.smartfarm.smartfarm.reference;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.util.List;
import java.util.Optional;

/**
 * Static reference data for Madhya Pradesh districts.
 * Note: Latitude and longitude coordinates represent approximate district centres.
 */
public final class MadhyaPradeshDistricts {

    private MadhyaPradeshDistricts() {
    }

    @Getter
    @AllArgsConstructor
    public static class DistrictInfo {
        private final String name;
        private final double latitude;
        private final double longitude;
    }

    private static final List<DistrictInfo> DISTRICTS = List.of(
            new DistrictInfo("Agar Malwa", 23.7100, 76.0150),
            new DistrictInfo("Alirajpur", 22.3033, 74.3647),
            new DistrictInfo("Anuppur", 23.1028, 81.6889),
            new DistrictInfo("Ashoknagar", 24.5775, 77.7289),
            new DistrictInfo("Balaghat", 21.8129, 80.1838),
            new DistrictInfo("Barwani", 22.0339, 74.9006),
            new DistrictInfo("Betul", 21.9006, 77.8997),
            new DistrictInfo("Bhind", 26.5649, 78.7873),
            new DistrictInfo("Bhopal", 23.2599, 77.4126),
            new DistrictInfo("Burhanpur", 21.3100, 76.2300),
            new DistrictInfo("Chhatarpur", 24.9164, 79.5880),
            new DistrictInfo("Chhindwara", 22.0574, 78.9382),
            new DistrictInfo("Damoh", 23.8323, 79.4421),
            new DistrictInfo("Datia", 25.6653, 78.4609),
            new DistrictInfo("Dewas", 22.9676, 76.0534),
            new DistrictInfo("Dhar", 22.5937, 75.2977),
            new DistrictInfo("Dindori", 22.9416, 81.0771),
            new DistrictInfo("Guna", 24.6473, 77.3106),
            new DistrictInfo("Gwalior", 26.2183, 78.1828),
            new DistrictInfo("Harda", 22.3442, 77.0933),
            new DistrictInfo("Indore", 22.7196, 75.8577),
            new DistrictInfo("Jabalpur", 23.1815, 79.9864),
            new DistrictInfo("Jhabua", 22.7676, 74.5910),
            new DistrictInfo("Katni", 23.8343, 80.3894),
            new DistrictInfo("Khandwa", 21.8314, 76.3498),
            new DistrictInfo("Khargone", 21.8235, 75.6102),
            new DistrictInfo("Maihar", 24.2654, 80.7586),
            new DistrictInfo("Mandla", 22.5988, 80.3711),
            new DistrictInfo("Mandsaur", 24.0718, 75.0699),
            new DistrictInfo("Mauganj", 24.6775, 81.8780),
            new DistrictInfo("Morena", 26.4980, 77.9912),
            new DistrictInfo("Narmadapuram", 22.7519, 77.7289),
            new DistrictInfo("Narsinghpur", 22.9489, 79.1939),
            new DistrictInfo("Neemuch", 24.4716, 74.8726),
            new DistrictInfo("Niwari", 25.3676, 78.8038),
            new DistrictInfo("Pandhurna", 21.5951, 78.5236),
            new DistrictInfo("Panna", 24.7186, 80.1882),
            new DistrictInfo("Raisen", 23.3316, 77.7897),
            new DistrictInfo("Rajgarh", 24.0063, 76.7302),
            new DistrictInfo("Ratlam", 23.3315, 75.0367),
            new DistrictInfo("Rewa", 24.5362, 81.3037),
            new DistrictInfo("Sagar", 23.8388, 78.7378),
            new DistrictInfo("Satna", 24.6005, 80.8322),
            new DistrictInfo("Sehore", 23.2032, 77.0844),
            new DistrictInfo("Seoni", 22.0869, 79.5435),
            new DistrictInfo("Shahdol", 23.2968, 81.3612),
            new DistrictInfo("Shajapur", 23.4273, 76.2730),
            new DistrictInfo("Sheopur", 25.6672, 76.6975),
            new DistrictInfo("Shivpuri", 25.4234, 77.6607),
            new DistrictInfo("Sidhi", 24.4071, 81.8805),
            new DistrictInfo("Singrauli", 24.1992, 82.6754),
            new DistrictInfo("Tikamgarh", 24.7440, 78.8312),
            new DistrictInfo("Ujjain", 23.1765, 75.7885),
            new DistrictInfo("Umaria", 23.5245, 80.8364),
            new DistrictInfo("Vidisha", 23.5251, 77.8081)
    );

    public static List<DistrictInfo> getAll() {
        return DISTRICTS;
    }

    public static Optional<DistrictInfo> findByName(String name) {
        if (name == null || name.isBlank()) {
            return Optional.empty();
        }
        String normalized = name.trim();
        return DISTRICTS.stream()
                .filter(d -> d.getName().equalsIgnoreCase(normalized))
                .findFirst();
    }
}
