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

    @Autowired
    private com.example.demo.repository.RetentionMetricRepository retentionMetricRepository;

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
        return addFlashcard(deckId, question, answer, pronunciationGuide, exampleSentence, difficultyRating, "PUBLISHED");
    }

    @Override
    public Flashcard addFlashcard(
            Long deckId,
            String question,
            String answer,
            String pronunciationGuide,
            String exampleSentence,
            String difficultyRating,
            String status) {

        StudyDeck deck = studyDeckRepository
                .findById(deckId)
                .orElseThrow(() ->
                        new com.example.demo.exception.ResourceNotFoundException(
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
        flashcard.setStatus(status != null && !status.trim().isEmpty() ? status.trim().toUpperCase() : "PUBLISHED");

        int currentCount = flashcardRepository.findFlashcardsByDeckId(deckId).size();
        flashcard.setOrderIndex(currentCount + 1);

        return flashcardRepository.save(flashcard);
    }

    @org.springframework.transaction.annotation.Transactional
    @Override
    public Flashcard updateFlashcard(
            Long cardId,
            Long deckId,
            String question,
            String answer,
            String pronunciationGuide,
            String exampleSentence,
            String difficultyRating,
            String status) {

        Flashcard flashcard = flashcardRepository.findById(cardId)
                .orElseThrow(() ->
                        new com.example.demo.exception.ResourceNotFoundException(
                                "Flashcard not found with id: " + cardId
                        )
                );

        if (deckId != null && (flashcard.getDeck() == null || !deckId.equals(flashcard.getDeck().getId()))) {
            StudyDeck newDeck = studyDeckRepository.findById(deckId)
                    .orElseThrow(() ->
                            new com.example.demo.exception.ResourceNotFoundException(
                                    "Deck not found with id: " + deckId
                            )
                    );
            flashcard.setDeck(newDeck);
        }

        if (question != null) {
            flashcard.setQuestion(question);
        }
        if (answer != null) {
            flashcard.setAnswer(answer);
        }
        if (pronunciationGuide != null) {
            flashcard.setPronunciationGuide(pronunciationGuide);
        }
        if (exampleSentence != null) {
            flashcard.setExampleSentence(exampleSentence);
        }
        if (difficultyRating != null) {
            flashcard.setDifficultyRating(difficultyRating);
        }
        if (status != null && !status.trim().isEmpty()) {
            flashcard.setStatus(status.trim().toUpperCase());
        }

        return flashcardRepository.save(flashcard);
    }

    @org.springframework.transaction.annotation.Transactional
    @Override
    public Flashcard duplicateFlashcard(Long cardId) {
        Flashcard original = flashcardRepository.findById(cardId)
                .orElseThrow(() ->
                        new com.example.demo.exception.ResourceNotFoundException(
                                "Flashcard not found with id: " + cardId
                        )
                );

        Flashcard copy = new Flashcard();
        copy.setQuestion(original.getQuestion());
        copy.setAnswer(original.getAnswer());
        copy.setPronunciationGuide(original.getPronunciationGuide());
        copy.setExampleSentence(original.getExampleSentence());
        copy.setDifficultyRating(original.getDifficultyRating());
        copy.setDeck(original.getDeck());
        copy.setStatus(original.getStatus());

        if (original.getDeck() != null) {
            int currentCount = flashcardRepository.findFlashcardsByDeckId(original.getDeck().getId()).size();
            copy.setOrderIndex(currentCount + 1);
        }

        return flashcardRepository.save(copy);
    }

    @org.springframework.transaction.annotation.Transactional
    @Override
    public Flashcard archiveFlashcard(Long cardId) {
        Flashcard flashcard = flashcardRepository.findById(cardId)
                .orElseThrow(() ->
                        new com.example.demo.exception.ResourceNotFoundException(
                                "Flashcard not found with id: " + cardId
                        )
                );

        flashcard.setStatus("ARCHIVED");
        return flashcardRepository.save(flashcard);
    }

    @Override
    public List<Flashcard> getFlashcards(Long deckId) {
        return flashcardRepository
                .findByDeckIdOrderByOrderindexAsc(deckId);
    }

    @Override
    public List<Flashcard> getAllFlashcards() {
        return flashcardRepository.findAll();
    }

    @Override
    public Flashcard getFlashcardById(Long cardId) {
        return flashcardRepository.findById(cardId)
                .orElseThrow(() ->
                        new com.example.demo.exception.ResourceNotFoundException(
                                "Flashcard not found with id: " + cardId
                        )
                );
    }

    @org.springframework.transaction.annotation.Transactional
    @Override
    public void deleteFlashcard(Long cardId) {

        if (!flashcardRepository.existsById(cardId)) {
            throw new com.example.demo.exception.ResourceNotFoundException(
                    "Flashcard not found with id: " + cardId
            );
        }

        List<com.example.demo.entity.RetentionMetric> metrics =
                retentionMetricRepository.findByFlashcardId(cardId);
        if (metrics != null && !metrics.isEmpty()) {
            retentionMetricRepository.deleteAll(metrics);
            retentionMetricRepository.flush();
        }

        flashcardRepository.deleteById(cardId);
        flashcardRepository.flush();
    }
}