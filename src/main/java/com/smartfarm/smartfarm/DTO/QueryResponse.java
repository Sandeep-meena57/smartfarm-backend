package com.smartfarm.smartfarm.DTO;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.smartfarm.smartfarm.entity.Query;
import com.smartfarm.smartfarm.entity.User;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class QueryResponse {
    private Long id;
    private String questions;
    private String answers;
    private LocalDateTime askedAt;

    @JsonInclude(JsonInclude.Include.NON_NULL)
    private UserSummary user;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class UserSummary {
        private Long id;
        private String name;
        private String email;

        public static UserSummary from(User user) {
            if (user == null) {
                return null;
            }
            return UserSummary.builder()
                    .id(user.getId())
                    .name(user.getName())
                    .email(user.getEmail())
                    .build();
        }
    }

    public static QueryResponse forFarmer(Query query) {
        return QueryResponse.builder()
                .id(query.getId())
                .questions(query.getQuestions())
                .answers(query.getAnswers())
                .askedAt(query.getAskedAt())
                .build();
    }

    public static QueryResponse forAdmin(Query query) {
        return QueryResponse.builder()
                .id(query.getId())
                .questions(query.getQuestions())
                .answers(query.getAnswers())
                .askedAt(query.getAskedAt())
                .user(UserSummary.from(query.getUser()))
                .build();
    }
}
