package com.example.demo.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "retention_metrics")
public class RetentionMetric {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Double retentionScore = 0.0;

    private Integer streak = 0;

    private Double easeFactor = 2.5;

    private Integer repetitionCount = 0;

    private Integer intervalDays = 1;

    private LocalDateTime nextReviewDate;

    private LocalDateTime lastReviewedAt;

    @OneToOne
    @JoinColumn(name = "user_id")
    private SystemUser user;

    @ManyToOne
    @JoinColumn(name = "flashcard_id")
    private Flashcard flashcard;

    public RetentionMetric() {
        this.lastReviewedAt = LocalDateTime.now();
        this.nextReviewDate = LocalDateTime.now().plusDays(1);
    }

    public RetentionMetric(Long id, Double retentionScore, Integer streak, SystemUser user) {
        this.id = id;
        this.retentionScore = retentionScore;
        this.streak = streak;
        this.user = user;
        this.lastReviewedAt = LocalDateTime.now();
        this.nextReviewDate = LocalDateTime.now().plusDays(1);
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Double getRetentionScore() {
        return retentionScore;
    }

    public void setRetentionScore(Double retentionScore) {
        this.retentionScore = retentionScore;
    }

    public Integer getStreak() {
        return streak;
    }

    public void setStreak(Integer streak) {
        this.streak = streak;
    }

    public Double getEaseFactor() {
        return easeFactor;
    }

    public void setEaseFactor(Double easeFactor) {
        this.easeFactor = easeFactor;
    }

    public Integer getRepetitionCount() {
        return repetitionCount;
    }

    public void setRepetitionCount(Integer repetitionCount) {
        this.repetitionCount = repetitionCount;
    }

    public Integer getIntervalDays() {
        return intervalDays;
    }

    public void setIntervalDays(Integer intervalDays) {
        this.intervalDays = intervalDays;
    }

    public LocalDateTime getNextReviewDate() {
        return nextReviewDate;
    }

    public void setNextReviewDate(LocalDateTime nextReviewDate) {
        this.nextReviewDate = nextReviewDate;
    }

    public LocalDateTime getLastReviewedAt() {
        return lastReviewedAt;
    }

    public void setLastReviewedAt(LocalDateTime lastReviewedAt) {
        this.lastReviewedAt = lastReviewedAt;
    }

    public SystemUser getUser() {
        return user;
    }

    public void setUser(SystemUser user) {
        this.user = user;
    }

    public Flashcard getFlashcard() {
        return flashcard;
    }

    public void setFlashcard(Flashcard flashcard) {
        this.flashcard = flashcard;
    }
}