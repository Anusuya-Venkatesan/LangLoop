package com.example.demo.dto;

public class SessionResultDto {

    private int cardsReviewed;
    private int correctAnswers;
    private double accuracy;

    public SessionResultDto() {
    }

    public SessionResultDto(int cardsReviewed, int correctAnswers, double accuracy) {
        this.cardsReviewed = cardsReviewed;
        this.correctAnswers = correctAnswers;
        this.accuracy = accuracy;
    }

    public int getCardsReviewed() {
        return cardsReviewed;
    }

    public void setCardsReviewed(int cardsReviewed) {
        this.cardsReviewed = cardsReviewed;
    }

    public int getCorrectAnswers() {
        return correctAnswers;
    }

    public void setCorrectAnswers(int correctAnswers) {
        this.correctAnswers = correctAnswers;
    }

    public double getAccuracy() {
        return accuracy;
    }

    public void setAccuracy(double accuracy) {
        this.accuracy = accuracy;
    }
}