package com.example.demo.dto;

public class ProgressResponseDto {

    private int totalDecks;
    private int totalFlashcards;
    private int completedSessions;
    private double retentionScore;

    public ProgressResponseDto() {
    }

    public ProgressResponseDto(int totalDecks, int totalFlashcards,
                               int completedSessions, double retentionScore) {
        this.totalDecks = totalDecks;
        this.totalFlashcards = totalFlashcards;
        this.completedSessions = completedSessions;
        this.retentionScore = retentionScore;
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
}