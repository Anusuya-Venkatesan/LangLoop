package com.example.demo.service;

import java.util.Map;

public interface LinguistAnalyticsService {

    /**
     * Aggregates comprehensive real learner analytics for the Linguist Portal.
     * Preserves backward compatibility by including:
     * tracksCount, totalDecks, totalFlashcards, completedSessions, averageAccuracy.
     */
    Map<String, Object> getComprehensiveLinguistAnalytics(String linguistUsername);

    /**
     * Returns detailed metrics for a specific learner by userId.
     */
    Map<String, Object> getLearnerDetailAnalytics(Long learnerId);
}
