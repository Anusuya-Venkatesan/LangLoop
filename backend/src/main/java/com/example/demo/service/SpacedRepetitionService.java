package com.example.demo.service;

import com.example.demo.entity.Flashcard;

import java.util.List;

public interface SpacedRepetitionService {

    List<Flashcard> getDueFlashcards(Long userId);

    default List<Flashcard> getDueFlashcards(Long userId, Long deckId) {
        return getDueFlashcards(userId);
    }

}