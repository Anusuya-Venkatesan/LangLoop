// package com.example.demo.entity;

// import jakarta.persistence.*;
// import jakarta.validation.constraints.NotBlank;

// @Entity
// @Table(name = "flashcards")
// public class Flashcard {

//     @Id
//     @GeneratedValue(strategy = GenerationType.IDENTITY)
//     private Long id;

//     @NotBlank
//     private String question;

//     @NotBlank
//     private String answer;

//     @ManyToOne
//     @JoinColumn(name = "deck_id")
//     private StudyDeck deck;

//     public Flashcard() {
//     }

//     public Flashcard(Long id, String question, String answer, StudyDeck deck) {
//         this.id = id;
//         this.question = question;
//         this.answer = answer;
//         this.deck = deck;
//     }

//     public Long getId() {
//         return id;
//     }

//     public void setId(Long id) {
//         this.id = id;
//     }

//     public String getQuestion() {
//         return question;
//     }

//     public void setQuestion(String question) {
//         this.question = question;
//     }

//     public String getAnswer() {
//         return answer;
//     }

//     public void setAnswer(String answer) {
//         this.answer = answer;
//     }

//     public StudyDeck getDeck() {
//         return deck;
//     }

//     public void setDeck(StudyDeck deck) {
//         this.deck = deck;
//     }
// }


package com.example.demo.entity;

import com.fasterxml.jackson.annotation.JsonBackReference;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;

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

    @JsonBackReference
    @ManyToOne
    @JoinColumn(name = "deck_id")
    private StudyDeck deck;

    public Flashcard() {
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

    public String getAnswer() {
        return answer;
    }

    public void setAnswer(String answer) {
        this.answer = answer;
    }

    public StudyDeck getDeck() {
        return deck;
    }

    public void setDeck(StudyDeck deck) {
        this.deck = deck;
    }
}