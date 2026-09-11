package com.example.demo.repository;

import com.example.demo.entity.Flashcard;
import com.example.demo.entity.RetentionMetric;
import com.example.demo.entity.SystemUser;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface RetentionMetricRepository extends JpaRepository<RetentionMetric, Long> {

    @Query("SELECT r FROM RetentionMetric r WHERE r.user = :user AND r.flashcard IS NULL")
    Optional<RetentionMetric> findByUser(@Param("user") SystemUser user);

    Optional<RetentionMetric> findByUserAndFlashcard(SystemUser user, Flashcard flashcard);

    @Query("SELECT r FROM RetentionMetric r WHERE r.user.id = :userId AND r.flashcard.id = :flashcardId")
    Optional<RetentionMetric> findByUserIdAndFlashcardId(@Param("userId") Long userId, @Param("flashcardId") Long flashcardId);

    @Query("SELECT r FROM RetentionMetric r WHERE r.user = :user AND r.flashcard IS NOT NULL")
    List<RetentionMetric> findAllByUser(@Param("user") SystemUser user);

    @Query("SELECT r FROM RetentionMetric r WHERE r.user.id = :userId AND r.flashcard IS NOT NULL")
    List<RetentionMetric> findAllByUserId(@Param("userId") Long userId);

    @Query("SELECT r FROM RetentionMetric r WHERE r.user = :user AND r.flashcard IS NOT NULL AND (r.nextReviewDate IS NULL OR r.nextReviewDate <= :cutoff)")
    List<RetentionMetric> findDueMetrics(@Param("user") SystemUser user, @Param("cutoff") LocalDateTime cutoff);

    @Query("SELECT r FROM RetentionMetric r WHERE r.flashcard.deck.id = :deckId AND r.user = :user")
    List<RetentionMetric> findByDeckIdAndUser(@Param("deckId") Long deckId, @Param("user") SystemUser user);

    @Query("SELECT r FROM RetentionMetric r WHERE r.flashcard.deck.id = :deckId")
    List<RetentionMetric> findByDeckId(@Param("deckId") Long deckId);

    @Query("SELECT r FROM RetentionMetric r WHERE r.flashcard.id = :flashcardId")
    List<RetentionMetric> findByFlashcardId(@Param("flashcardId") Long flashcardId);

    List<RetentionMetric> findByNextReviewDateBefore(LocalDateTime cutoff);

    List<RetentionMetric> findByNextReviewDateLessThanEqual(LocalDateTime cutoff);

    List<RetentionMetric> findByUserAndNextReviewDateLessThanEqual(SystemUser user, LocalDateTime cutoff);
}