package com.example.demo.controller;

import com.example.demo.dto.ProgressResponseDto;
import com.example.demo.entity.RetentionMetric;
import com.example.demo.entity.StudySession;
import com.example.demo.entity.SystemUser;
import com.example.demo.repository.FlashcardRepository;
import com.example.demo.repository.LanguageTrackRepository;
import com.example.demo.repository.RetentionMetricRepository;
import com.example.demo.repository.StudyDeckRepository;
import com.example.demo.repository.StudySessionRepository;
import com.example.demo.repository.SystemUserRepository;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/analytics")
@CrossOrigin(origins = "*")
public class AnalyticsController {

    @Autowired
    private StudyDeckRepository studyDeckRepository;

    @Autowired
    private FlashcardRepository flashcardRepository;

    @Autowired
    private StudySessionRepository studySessionRepository;

    @Autowired
    private RetentionMetricRepository retentionMetricRepository;

    @Autowired
    private SystemUserRepository systemUserRepository;

    @Autowired
    private LanguageTrackRepository languageTrackRepository;

    @Autowired
    private com.example.demo.service.SpacedRepetitionService spacedRepetitionService;

    @GetMapping("/progress")
    @PreAuthorize("hasAnyRole('ADMIN','LINGUIST','LEARNER') or hasAnyAuthority('ROLE_ADMIN','ROLE_LINGUIST','ROLE_LEARNER','ADMIN','LINGUIST','LEARNER')")
    public ResponseEntity<ProgressResponseDto> getProgress() {

        int totalDecks = (int) studyDeckRepository.count();
        int totalFlashcards = (int) flashcardRepository.count();
        int completedSessions = 0;
        double retentionScore = 0.0;
        int masteredCards = 0;
        int dueCount = 0;
        int streak = 0;

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.isAuthenticated() && !auth.getName().equals("anonymousUser")) {
            Optional<SystemUser> userOpt = systemUserRepository.findByUsername(auth.getName());
            if (userOpt.isPresent()) {
                SystemUser user = userOpt.get();
                List<StudySession> sessions = studySessionRepository.findByUser(user);
                completedSessions = sessions.size();
                masteredCards = (int) sessions.stream()
                        .filter(s -> s.getAccuracyRate() != null && s.getAccuracyRate() >= 80.0)
                        .count();

                Optional<RetentionMetric> metricOpt = retentionMetricRepository.findByUser(user);
                if (metricOpt.isPresent()) {
                    RetentionMetric metric = metricOpt.get();
                    retentionScore = metric.getRetentionScore() != null ? metric.getRetentionScore() : 0.0;
                    streak = metric.getStreak() != null ? metric.getStreak() : 0;
                }

                dueCount = spacedRepetitionService.getDueFlashcards(user.getId()).size();
            }
        }

        ProgressResponseDto dto = new ProgressResponseDto(
                totalDecks,
                totalFlashcards,
                completedSessions,
                retentionScore,
                masteredCards,
                dueCount,
                streak
        );

        return ResponseEntity.ok(dto);
    }

    @Autowired
    private com.example.demo.service.LinguistAnalyticsService linguistAnalyticsService;

    @GetMapping("/linguist")
    @PreAuthorize("hasAnyRole('ADMIN','LINGUIST') or hasAnyAuthority('ROLE_ADMIN','ROLE_LINGUIST','ADMIN','LINGUIST')")
    public ResponseEntity<Map<String, Object>> getLinguistAnalytics() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String username = (auth != null && auth.isAuthenticated() && !auth.getName().equals("anonymousUser"))
                ? auth.getName()
                : null;

        Map<String, Object> stats = linguistAnalyticsService.getComprehensiveLinguistAnalytics(username);
        return ResponseEntity.ok(stats);
    }

    @GetMapping("/linguist/learner/{userId}")
    @PreAuthorize("hasAnyRole('ADMIN','LINGUIST') or hasAnyAuthority('ROLE_ADMIN','ROLE_LINGUIST','ADMIN','LINGUIST')")
    public ResponseEntity<Map<String, Object>> getLearnerDetail(@PathVariable Long userId) {
        Map<String, Object> detail = linguistAnalyticsService.getLearnerDetailAnalytics(userId);
        return ResponseEntity.ok(detail);
    }
}