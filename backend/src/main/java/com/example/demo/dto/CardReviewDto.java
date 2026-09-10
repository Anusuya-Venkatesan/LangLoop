package com.example.demo.dto;

public class CardReviewDto {
    private Long flashcardId;
    private Long cardId;
    private Boolean correct;
    private Boolean isCorrect;
    private String rating;
    private Double quality;

    public CardReviewDto() {}

    public CardReviewDto(Long flashcardId, Boolean correct) {
        this.flashcardId = flashcardId;
        this.cardId = flashcardId;
        this.correct = correct;
        this.isCorrect = correct;
    }

    public Long getFlashcardId() {
        return flashcardId != null ? flashcardId : cardId;
    }

    public void setFlashcardId(Long flashcardId) {
        this.flashcardId = flashcardId;
        if (this.cardId == null) this.cardId = flashcardId;
    }

    public Long getCardId() {
        return cardId != null ? cardId : flashcardId;
    }

    public void setCardId(Long cardId) {
        this.cardId = cardId;
        if (this.flashcardId == null) this.flashcardId = cardId;
    }

    public Boolean isCorrect() {
        if (isCorrect != null) return isCorrect;
        if (correct != null) return correct;
        if (rating != null) {
            return rating.equalsIgnoreCase("good") || rating.equalsIgnoreCase("easy");
        }
        return true;
    }

    public Boolean getCorrect() {
        return isCorrect();
    }

    public void setCorrect(Boolean correct) {
        this.correct = correct;
        this.isCorrect = correct;
    }

    public Boolean getIsCorrect() {
        return isCorrect();
    }

    public void setIsCorrect(Boolean isCorrect) {
        this.isCorrect = isCorrect;
        this.correct = isCorrect;
    }

    public String getRating() {
        return rating;
    }

    public void setRating(String rating) {
        this.rating = rating;
    }

    public Double getQuality() {
        return quality;
    }

    public void setQuality(Double quality) {
        this.quality = quality;
    }

    private Long userId;

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }
}
