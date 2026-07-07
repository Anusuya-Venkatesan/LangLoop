package com.example.demo.entity;

import jakarta.persistence.*;
import lombok.*;

import java.util.List;

@Entity
@Table(name = "study_decks")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class StudyDeck {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long deckId;

    @Column(nullable = false)
    private String deckName;

    private String description;

    @ManyToOne
    @JoinColumn(name = "user_id")
    private SystemUser user;

    @OneToMany(mappedBy = "studyDeck", cascade = CascadeType.ALL)
    private List<Flashcard> flashcards;
}