package com.example.demo.service;

import com.example.demo.entity.Flashcard;
import java.util.List;

public interface FlashcardService {

    Flashcard addFlashcard(
            Long deckId,
            String question,
            String answer
    );

    Flashcard addFlashcard(
            Long deckId,
            String question,
            String answer,
            String pronunciationGuide,
            String exampleSentence,
            String difficultyRating
    );

    Flashcard addFlashcard(
            Long deckId,
            String question,
            String answer,
            String pronunciationGuide,
            String exampleSentence,
            String difficultyRating,
            String status
    );

    Flashcard updateFlashcard(
            Long cardId,
            Long deckId,
            String question,
            String answer,
            String pronunciationGuide,
            String exampleSentence,
            String difficultyRating,
            String status
    );

    Flashcard duplicateFlashcard(Long cardId);

    Flashcard archiveFlashcard(Long cardId);

    List<Flashcard> getFlashcards(Long deckId);

    List<Flashcard> getAllFlashcards();

    Flashcard getFlashcardById(Long cardId);

    void deleteFlashcard(Long cardId);
}