package com.example.demo.service;

import com.example.demo.entity.Flashcard;

import java.util.List;

public interface FlashcardService {

    Flashcard addFlashcard(
            Long deckId,
            String question,
            String answer
    );

    List<Flashcard> getFlashcards(Long deckId);

    void deleteFlashcard(Long cardId);
}