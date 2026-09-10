package com.example.demo.dto;

public class ProgressResponseDto {

    private int totalDecks;
    private int totalFlashcards;
    private int completedSessions;
    private double retentionScore;
    private int masteredCards;
    private int dueCount;
    private int streak;

    public ProgressResponseDto() {
    }

    public ProgressResponseDto(int totalDecks, int totalFlashcards,
                               int completedSessions, double retentionScore) {
        this.totalDecks = totalDecks;
        this.totalFlashcards = totalFlashcards;
        this.completedSessions = completedSessions;
        this.retentionScore = retentionScore;
        this.masteredCards = 0;
        this.dueCount = 0;
        this.streak = 0;
    }

    public ProgressResponseDto(int totalDecks, int totalFlashcards,
                               int completedSessions, double retentionScore,
                               int masteredCards, int dueCount, int streak) {
        this.totalDecks = totalDecks;
        this.totalFlashcards = totalFlashcards;
        this.completedSessions = completedSessions;
        this.retentionScore = retentionScore;
        this.masteredCards = masteredCards;
        this.dueCount = dueCount;
        this.streak = streak;
    }

    public int getTotalDecks() {
        return totalDecks;
    }

    public void setTotalDecks(int totalDecks) {
        this.totalDecks = totalDecks;
    }

    public int getTotalFlashcards() {
        return totalFlashcards;
    }

    public void setTotalFlashcards(int totalFlashcards) {
        this.totalFlashcards = totalFlashcards;
    }

    public int getCompletedSessions() {
        return completedSessions;
    }

    public void setCompletedSessions(int completedSessions) {
        this.completedSessions = completedSessions;
    }

    public double getRetentionScore() {
        return retentionScore;
    }

    public void setRetentionScore(double retentionScore) {
        this.retentionScore = retentionScore;
    }

    public int getMasteredCards() {
        return masteredCards;
    }

    public void setMasteredCards(int masteredCards) {
        this.masteredCards = masteredCards;
    }

    public int getDueCount() {
        return dueCount;
    }

    public void setDueCount(int dueCount) {
        this.dueCount = dueCount;
    }

    public int getStreak() {
        return streak;
    }

    public void setStreak(int streak) {
        this.streak = streak;
    }
}