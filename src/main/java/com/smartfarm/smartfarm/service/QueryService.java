package com.smartfarm.smartfarm.service;

import com.smartfarm.smartfarm.DTO.AnswerRequest;
import com.smartfarm.smartfarm.DTO.QueryRequest;
import com.smartfarm.smartfarm.DTO.QueryResponse;
import com.smartfarm.smartfarm.entity.Query;
import com.smartfarm.smartfarm.entity.User;
import com.smartfarm.smartfarm.exception.ResourceNotFoundException;
import com.smartfarm.smartfarm.repositories.QueryRepo;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.List;

@Service
@RequiredArgsConstructor
public class QueryService {

    private final QueryRepo queryRepo;
    private final CurrentUserService currentUserService;

    public QueryResponse submitQuery(QueryRequest request) {
        User user = currentUserService.getCurrentUser();
        Query query = new Query();
        query.setQuestions(request.getQuestions().trim());
        query.setUser(user);
        query.setAskedAt(LocalDateTime.now(ZoneId.of("Asia/Kolkata")));
        return QueryResponse.forFarmer(queryRepo.save(query));
    }

    public Page<QueryResponse> getMyQueries(Pageable pageable) {
        User user = currentUserService.getCurrentUser();
        return queryRepo.findByUser(user, pageable).map(QueryResponse::forFarmer);
    }

    public QueryResponse getQueryById(Long id) {
        Query query = queryRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Query not found"));
        return QueryResponse.forAdmin(query);
    }

    public List<QueryResponse> getQueriesByUser(User user) {
        return queryRepo.findByUser(user).stream()
                .map(QueryResponse::forAdmin)
                .toList();
    }

    public Page<QueryResponse> getAllQueries(Pageable pageable) {
        return queryRepo.findAll(pageable).map(QueryResponse::forAdmin);
    }

    public QueryResponse answerQuery(Long id, AnswerRequest request) {
        Query query = queryRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Query not found"));
        query.setAnswers(request.getAnswers().trim());
        return QueryResponse.forAdmin(queryRepo.save(query));
    }

    public void deleteQuery(Long id) {
        if (!queryRepo.existsById(id)) {
            throw new ResourceNotFoundException("Query not found");
        }
        queryRepo.deleteById(id);
    }
}
