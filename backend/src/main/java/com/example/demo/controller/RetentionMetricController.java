package com.example.demo.controller;

import com.example.demo.dto.CardReviewDto;
import com.example.demo.entity.Flashcard;
import com.example.demo.entity.RetentionMetric;
import com.example.demo.entity.SystemUser;
import com.example.demo.repository.SystemUserRepository;
import com.example.demo.service.RetentionMetricService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.Collections;
import java.util.List;

@RestController
@RequestMapping({"/api/retention", "/api/retention-metrics"})
@CrossOrigin(origins = "*")
public class RetentionMetricController {

    @Autowired
    private RetentionMetricService retentionMetricService;

    @Autowired
    private SystemUserRepository systemUserRepository;

    private SystemUser getAuthenticatedUser() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.isAuthenticated() && !auth.getName().equals("anonymousUser")) {
            return systemUserRepository.findByUsername(auth.getName()).orElse(null);
        }
        return null;
    }

    @GetMapping
    public ResponseEntity<List<RetentionMetric>> getUserMetrics(@RequestParam(required = false) Long userId) {
        SystemUser user = getAuthenticatedUser();
        if (user == null && userId != null) {
            user = systemUserRepository.findById(userId).orElse(null);
        }
        if (user == null) {
            return ResponseEntity.ok(Collections.emptyList());
        }
        return ResponseEntity.ok(retentionMetricService.getMetricsForUser(user.getId()));
    }

    @GetMapping("/card/{cardId}")
    public ResponseEntity<RetentionMetric> getMetricForCard(
            @PathVariable Long cardId,
            @RequestParam(required = false) Long userId) {
        SystemUser user = getAuthenticatedUser();
        if (user == null && userId != null) {
            user = systemUserRepository.findById(userId).orElse(null);
        }
        if (user == null) {
            return ResponseEntity.notFound().build();
        }
        return retentionMetricService.getMetricForCard(user.getId(), cardId)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/review")
    public ResponseEntity<RetentionMetric> reviewCard(@RequestBody CardReviewDto reviewDto) {
        SystemUser user = getAuthenticatedUser();
        if (user == null && reviewDto != null && reviewDto.getUserId() != null) {
            user = systemUserRepository.findById(reviewDto.getUserId()).orElse(null);
        }
        if (user == null) {
            return ResponseEntity.status(401).build();
        }
        if (reviewDto == null || reviewDto.getFlashcardId() == null) {
            return ResponseEntity.badRequest().build();
        }
        RetentionMetric metric = retentionMetricService.recordCardReview(
                user.getId(),
                reviewDto.getFlashcardId(),
                reviewDto.isCorrect()
        );
        return ResponseEntity.ok(metric);
    }

    @GetMapping("/due")
    public ResponseEntity<List<Flashcard>> getDueCards(
            @RequestParam(required = false) Long deckId,
            @RequestParam(required = false) Long userId) {
        SystemUser user = getAuthenticatedUser();
        if (user == null && userId != null) {
            user = systemUserRepository.findById(userId).orElse(null);
        }
        if (user == null) {
            return ResponseEntity.ok(Collections.emptyList());
        }
        return ResponseEntity.ok(retentionMetricService.getDueFlashcards(user.getId(), deckId));
    }

    @GetMapping("/summary")
    public ResponseEntity<RetentionMetric> getUserSummary(@RequestParam(required = false) Long userId) {
        SystemUser user = getAuthenticatedUser();
        if (user == null && userId != null) {
            user = systemUserRepository.findById(userId).orElse(null);
        }
        if (user == null) {
            return ResponseEntity.notFound().build();
        }
        RetentionMetric summary = retentionMetricService.getUserSummaryMetric(user.getUsername());
        return summary != null ? ResponseEntity.ok(summary) : ResponseEntity.notFound().build();
    }
}
