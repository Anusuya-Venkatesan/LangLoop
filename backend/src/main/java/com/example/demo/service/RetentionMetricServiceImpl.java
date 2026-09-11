package com.example.demo.service;

import com.example.demo.entity.Flashcard;
import com.example.demo.entity.RetentionMetric;
import com.example.demo.entity.SystemUser;
import com.example.demo.repository.FlashcardRepository;
import com.example.demo.repository.RetentionMetricRepository;
import com.example.demo.repository.SystemUserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.Collections;
import java.util.List;
import java.util.Optional;

@Service
public class RetentionMetricServiceImpl implements RetentionMetricService {

    @Autowired
    private RetentionMetricRepository retentionMetricRepository;

    @Autowired
    private FlashcardRepository flashcardRepository;

    @Autowired
    private SystemUserRepository systemUserRepository;

    @Autowired
    private SpacedRepetitionService spacedRepetitionService;

    @Override
    public RetentionMetric recordCardReview(SystemUser user, Flashcard flashcard, boolean isCorrect) {
        if (user == null || flashcard == null) {
            throw new IllegalArgumentException("User and flashcard must not be null");
        }

        RetentionMetric metric = retentionMetricRepository.findByUserAndFlashcard(user, flashcard)
                .orElseGet(() -> new RetentionMetric(user, flashcard));

        LocalDateTime now = LocalDateTime.now();
        metric.setLastReviewedAt(now);

        double easeFactor = metric.getEaseFactor() != null ? metric.getEaseFactor() : 2.5;
        int repetitionCount = metric.getRepetitionCount() != null ? metric.getRepetitionCount() : 0;
        int intervalDays = metric.getIntervalDays() != null ? metric.getIntervalDays() : 1;
        int streak = metric.getStreak() != null ? metric.getStreak() : 0;
        double currentScore = metric.getRetentionScore() != null ? metric.getRetentionScore() : 0.0;

        if (isCorrect) {
            repetitionCount++;
            streak++;
            if (repetitionCount == 1) {
                intervalDays = 1;
            } else if (repetitionCount == 2) {
                intervalDays = 6;
            } else {
                int prev = intervalDays;
                intervalDays = (int) Math.round(prev * easeFactor);
                if (intervalDays <= prev) {
                    intervalDays = prev + 1;
                }
            }
            easeFactor = Math.min(3.0, Math.max(1.3, easeFactor + 0.1));
            double newScore = (currentScore == 0.0) ? 100.0 : (currentScore * 0.7 + 100.0 * 0.3);
            metric.setRetentionScore(Math.round(newScore * 10.0) / 10.0);
        } else {
            repetitionCount = 0;
            streak = 0;
            intervalDays = 1;
            easeFactor = Math.max(1.3, easeFactor - 0.2);
            double newScore = currentScore * 0.7;
            metric.setRetentionScore(Math.round(newScore * 10.0) / 10.0);
        }

        metric.setRepetitionCount(repetitionCount);
        metric.setIntervalDays(intervalDays);
        metric.setStreak(streak);
        metric.setEaseFactor(Math.round(easeFactor * 100.0) / 100.0);
        metric.setNextReviewDate(now.plusDays(intervalDays));

        if (isCorrect) {
            if (repetitionCount >= 3 || intervalDays >= 6 || streak >= 3) {
                metric.setMasteryLevel("MASTERED");
            } else {
                metric.setMasteryLevel("LEARNING");
            }
        } else {
            metric.setMasteryLevel("LEARNING");
        }

        // Update flashcard review count
        int cardReviews = flashcard.getReviewCount() != null ? flashcard.getReviewCount() : 0;
        flashcard.setReviewCount(cardReviews + 1);
        flashcardRepository.save(flashcard);

        RetentionMetric saved = retentionMetricRepository.save(metric);

        // Also update overall user metric summary
        updateUserSummary(user, isCorrect);

        return saved;
    }

    private void updateUserSummary(SystemUser user, boolean isCorrect) {
        RetentionMetric summary = retentionMetricRepository.findByUser(user)
                .orElseGet(() -> {
                    RetentionMetric s = new RetentionMetric();
                    s.setUser(user);
                    s.setStreak(0);
                    s.setRetentionScore(0.0);
                    return s;
                });

        summary.setLastReviewedAt(LocalDateTime.now());
        int currentStreak = summary.getStreak() != null ? summary.getStreak() : 0;
        if (isCorrect) {
            summary.setStreak(currentStreak + 1);
        } else {
            summary.setStreak(0);
        }

        int interval = Math.max(1, summary.getStreak());
        summary.setIntervalDays(interval);
        summary.setNextReviewDate(LocalDateTime.now().plusDays(interval));

        // Compute average retention score across all card metrics for user
        List<RetentionMetric> allCards = retentionMetricRepository.findAllByUser(user);
        if (!allCards.isEmpty()) {
            double avgScore = allCards.stream()
                    .mapToDouble(m -> m.getRetentionScore() != null ? m.getRetentionScore() : 0.0)
                    .average()
                    .orElse(0.0);
            summary.setRetentionScore(Math.round(avgScore * 10.0) / 10.0);
        }

        retentionMetricRepository.save(summary);
    }

    @Override
    public RetentionMetric recordCardReview(Long userId, Long flashcardId, boolean isCorrect) {
        SystemUser user = systemUserRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found: " + userId));
        Flashcard flashcard = flashcardRepository.findById(flashcardId)
                .orElseThrow(() -> new RuntimeException("Flashcard not found: " + flashcardId));

        return recordCardReview(user, flashcard, isCorrect);
    }

    @Override
    public List<RetentionMetric> getMetricsForUser(Long userId) {
        if (userId == null) return Collections.emptyList();
        return retentionMetricRepository.findAllByUserId(userId);
    }

    @Override
    public List<RetentionMetric> getMetricsForUser(String username) {
        if (username == null) return Collections.emptyList();
        Optional<SystemUser> userOpt = systemUserRepository.findByUsername(username);
        return userOpt.map(retentionMetricRepository::findAllByUser).orElse(Collections.emptyList());
    }

    @Override
    public Optional<RetentionMetric> getMetricForCard(Long userId, Long flashcardId) {
        if (userId == null || flashcardId == null) return Optional.empty();
        return retentionMetricRepository.findByUserIdAndFlashcardId(userId, flashcardId);
    }

    @Override
    public List<Flashcard> getDueFlashcards(Long userId, Long deckId) {
        return spacedRepetitionService.getDueFlashcards(userId, deckId);
    }

    @Override
    public RetentionMetric getUserSummaryMetric(String username) {
        if (username == null) return null;
        Optional<SystemUser> userOpt = systemUserRepository.findByUsername(username);
        return userOpt.flatMap(retentionMetricRepository::findByUser).orElse(null);
    }
}
