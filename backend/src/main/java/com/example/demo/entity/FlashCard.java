package com.example.demo.entity;

import com.fasterxml.jackson.annotation.JsonBackReference;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import java.time.LocalDateTime;

@Entity
@Table(name = "flashcards")
public class Flashcard {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank
    private String question;

    @NotBlank
    private String answer;

    private String pronunciationGuide;

    @Column(length = 1000)
    private String exampleSentence;

    private String difficultyRating;

    private Integer reviewCount = 0;

    private Integer orderIndex = 0;

    private LocalDateTime createdAt;

    @JsonBackReference
    @ManyToOne
    @JoinColumn(name = "deck_id")
    private StudyDeck deck;

    public Flashcard() {
        this.createdAt = LocalDateTime.now();
        this.reviewCount = 0;
    }

    public Flashcard(
            Long id,
            String question,
            String answer,
            StudyDeck deck) {

        this.id = id;
        this.question = question;
        this.answer = answer;
        this.deck = deck;
        this.createdAt = LocalDateTime.now();
        this.reviewCount = 0;
    }

    @PrePersist
    public void prePersist() {
        if (this.createdAt == null) {
            this.createdAt = LocalDateTime.now();
        }
        if (this.reviewCount == null) {
            this.reviewCount = 0;
        }
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getQuestion() {
        return question;
    }

    public void setQuestion(String question) {
        this.question = question;
    }

    public String getFrontText() {
        return question;
    }

    public void setFrontText(String frontText) {
        this.question = frontText;
    }

    public String getFrontContent() {
        return question;
    }

    public void setFrontContent(String frontContent) {
        this.question = frontContent;
    }

    public String getAnswer() {
        return answer;
    }

    public void setAnswer(String answer) {
        this.answer = answer;
    }

    public String getBackText() {
        return answer;
    }

    public void setBackText(String backText) {
        this.answer = backText;
    }

    public String getBackContent() {
        return answer;
    }

    public void setBackContent(String backContent) {
        this.answer = backContent;
    }

    public Integer getOrderIndex() {
        return orderIndex;
    }

    public void setOrderIndex(Integer orderIndex) {
        this.orderIndex = orderIndex;
    }

    public Integer getOrderindex() {
        return orderIndex;
    }

    public void setOrderindex(Integer orderindex) {
        this.orderIndex = orderindex;
    }

    public String getPronunciationGuide() {
        return pronunciationGuide;
    }

    public void setPronunciationGuide(String pronunciationGuide) {
        this.pronunciationGuide = pronunciationGuide;
    }

    public String getExampleSentence() {
        return exampleSentence;
    }

    public void setExampleSentence(String exampleSentence) {
        this.exampleSentence = exampleSentence;
    }

    public String getDifficultyRating() {
        return difficultyRating;
    }

    public void setDifficultyRating(String difficultyRating) {
        this.difficultyRating = difficultyRating;
    }

    public Integer getReviewCount() {
        return reviewCount;
    }

    public void setReviewCount(Integer reviewCount) {
        this.reviewCount = reviewCount;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public StudyDeck getDeck() {
        return deck;
    }

    public void setDeck(StudyDeck deck) {
        this.deck = deck;
    }
}