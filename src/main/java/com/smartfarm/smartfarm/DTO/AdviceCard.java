package com.smartfarm.smartfarm.DTO;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AdviceCard {

    public enum AdviceType {
        IRRIGATION,
        HEAT,
        COLD,
        RAIN,
        HARVEST,
        DISEASE_RISK,
        INFO
    }

    public enum AdviceSeverity {
        INFO,
        WARNING,
        CRITICAL
    }

    private AdviceType type;
    private AdviceSeverity severity;
    private String title;
    private String message;
    private String messageHi;
}
