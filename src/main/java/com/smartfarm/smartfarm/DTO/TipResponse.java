package com.smartfarm.smartfarm.DTO;

import com.smartfarm.smartfarm.entity.FarmingTip;
import com.smartfarm.smartfarm.entity.User;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TipResponse {
    private Long id;
    private String title;
    private String content;
    private String cropType;
    private String region;
    private LocalDate date;
    private AuthorSummary author;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class AuthorSummary {
        private Long id;
        private String name;

        public static AuthorSummary from(User user) {
            if (user == null) {
                return null;
            }
            return AuthorSummary.builder()
                    .id(user.getId())
                    .name(user.getName())
                    .build();
        }
    }

    public static TipResponse from(FarmingTip tip) {
        return TipResponse.builder()
                .id(tip.getId())
                .title(tip.getTitle())
                .content(tip.getContent())
                .cropType(tip.getCropType())
                .region(tip.getRegion())
                .date(tip.getDate())
                .author(AuthorSummary.from(tip.getUser()))
                .build();
    }
}
