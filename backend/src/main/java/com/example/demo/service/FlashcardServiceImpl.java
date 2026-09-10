package com.example.demo.service;

import com.example.demo.entity.Flashcard;
import com.example.demo.entity.StudyDeck;
import com.example.demo.repository.FlashcardRepository;
import com.example.demo.repository.StudyDeckRepository;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class FlashcardServiceImpl implements FlashcardService {

    @Autowired
    private FlashcardRepository flashcardRepository;

    @Autowired
    private StudyDeckRepository studyDeckRepository;

    @Override
    public Flashcard addFlashcard(
            Long deckId,
            String question,
            String answer) {
        return addFlashcard(deckId, question, answer, null, null, null);
    }

    @Override
    public Flashcard addFlashcard(
            Long deckId,
            String question,
            String answer,
            String pronunciationGuide,
            String exampleSentence,
            String difficultyRating) {

        StudyDeck deck = studyDeckRepository
                .findById(deckId)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Deck not found with id: " + deckId
                        )
                );

        Flashcard flashcard = new Flashcard();

        flashcard.setQuestion(question);
        flashcard.setAnswer(answer);
        flashcard.setPronunciationGuide(pronunciationGuide);
        flashcard.setExampleSentence(exampleSentence);
        flashcard.setDifficultyRating(difficultyRating);
        flashcard.setDeck(deck);

        return flashcardRepository.save(flashcard);
    }

    @Override
    public List<Flashcard> getFlashcards(Long deckId) {

        return flashcardRepository
                .findFlashcardsByDeckId(deckId);
    }

    @Override
    public void deleteFlashcard(Long cardId) {

        if (!flashcardRepository.existsById(cardId)) {
            throw new RuntimeException(
                    "Flashcard not found with id: " + cardId
            );
        }

        flashcardRepository.deleteById(cardId);
    }
}