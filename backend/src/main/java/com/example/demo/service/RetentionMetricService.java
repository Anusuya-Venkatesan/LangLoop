package com.example.demo.service;

import com.example.demo.entity.Flashcard;
import com.example.demo.entity.RetentionMetric;
import com.example.demo.entity.SystemUser;

import java.util.List;
import java.util.Optional;

public interface RetentionMetricService {

    RetentionMetric recordCardReview(SystemUser user, Flashcard flashcard, boolean isCorrect);

    RetentionMetric recordCardReview(Long userId, Long flashcardId, boolean isCorrect);

    List<RetentionMetric> getMetricsForUser(Long userId);

    List<RetentionMetric> getMetricsForUser(String username);

    Optional<RetentionMetric> getMetricForCard(Long userId, Long flashcardId);

    List<Flashcard> getDueFlashcards(Long userId, Long deckId);

    RetentionMetric getUserSummaryMetric(String username);
}
