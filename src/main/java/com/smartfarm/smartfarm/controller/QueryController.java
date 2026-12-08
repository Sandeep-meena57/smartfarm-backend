package com.smartfarm.smartfarm.controller;

import com.smartfarm.smartfarm.DTO.AnswerRequest;
import com.smartfarm.smartfarm.DTO.QueryRequest;
import com.smartfarm.smartfarm.DTO.QueryResponse;
import com.smartfarm.smartfarm.entity.User;
import com.smartfarm.smartfarm.exception.ResourceNotFoundException;
import com.smartfarm.smartfarm.service.QueryService;
import com.smartfarm.smartfarm.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Tag(name = "Queries", description = "Farmers ask questions; Admins manage all queries")
@RestController
@RequestMapping("/api/queries")
@RequiredArgsConstructor
public class QueryController {

    private final QueryService queryService;
    private final UserService userService;

    @Operation(summary = "Submit a new query - Farmer only")
    @PostMapping
    @PreAuthorize("hasRole('FARMER')")
    public ResponseEntity<QueryResponse> submitQuery(@Valid @RequestBody QueryRequest request) {
        return ResponseEntity.ok(queryService.submitQuery(request));
    }

    @Operation(summary = "Get current farmer's own queries")
    @GetMapping("/my")
    @PreAuthorize("hasRole('FARMER')")
    public ResponseEntity<Page<QueryResponse>> getMyQueries(
            @PageableDefault(sort = "askedAt", direction = Sort.Direction.DESC) Pageable pageable) {
        return ResponseEntity.ok(queryService.getMyQueries(pageable));
    }

    @Operation(summary = "Get all queries - Admin only")
    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Page<QueryResponse>> getAllQueries(
            @PageableDefault(sort = "askedAt", direction = Sort.Direction.DESC) Pageable pageable) {
        return ResponseEntity.ok(queryService.getAllQueries(pageable));
    }

    @Operation(summary = "Get query by ID - Admin only")
    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<QueryResponse> getQueryById(@PathVariable Long id) {
        return ResponseEntity.ok(queryService.getQueryById(id));
    }

    @Operation(summary = "Get queries by user - Admin only")
    @GetMapping("/user/{userId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<QueryResponse>> getQueriesByUser(@PathVariable Long userId) {
        User user = userService.getUserById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return ResponseEntity.ok(queryService.getQueriesByUser(user));
    }

    @Operation(summary = "Answer a query - Admin only")
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<QueryResponse> updateQuery(@PathVariable Long id,
                                                     @Valid @RequestBody AnswerRequest request) {
        return ResponseEntity.ok(queryService.answerQuery(id, request));
    }

    @Operation(summary = "Delete a query - Admin only")
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<String> deleteQuery(@PathVariable Long id) {
        queryService.deleteQuery(id);
        return ResponseEntity.ok("Query deleted");
    }
}