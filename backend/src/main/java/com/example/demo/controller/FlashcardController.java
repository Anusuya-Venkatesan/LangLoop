package com.example.demo.controller;

import com.example.demo.entity.Flashcard;
import com.example.demo.service.FlashcardService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/decks")
@CrossOrigin(origins = "*")
public class FlashcardController {

    @Autowired
    private FlashcardService flashcardService;

    @PreAuthorize("hasAnyRole('ADMIN', 'LINGUIST')")
    @PostMapping("/{deckId}/cards")
    public ResponseEntity<Flashcard> addFlashcard(
            @PathVariable Long deckId,
            @RequestBody FlashcardRequest request) {

        String question = request.getQuestion();
        String answer = request.getAnswer();

        Flashcard flashcard = flashcardService.addFlashcard(
                deckId,
                question,
                answer,
                request.getPronunciationGuide(),
                request.getExampleSentence(),
                request.getDifficultyRating()
        );

        return ResponseEntity
                .status(HttpStatus.OK)
                .body(flashcard);
    }

    @PreAuthorize("hasAnyRole('ADMIN', 'LINGUIST', 'LEARNER')")
    @GetMapping("/{deckId}/cards")
    public ResponseEntity<List<Flashcard>> getFlashcards(
            @PathVariable Long deckId) {

        return ResponseEntity.ok(
                flashcardService.getFlashcards(deckId)
        );
    }

    @PreAuthorize("hasAnyRole('ADMIN', 'LINGUIST')")
    @DeleteMapping("/cards/{cardId}")
    public ResponseEntity<String> deleteFlashcard(
            @PathVariable Long cardId) {

        flashcardService.deleteFlashcard(cardId);

        return ResponseEntity.ok(
                "Flashcard deleted successfully"
        );
    }

    public static class FlashcardRequest {

        private String question;
        private String answer;
        private String frontText;
        private String backText;
        private String pronunciationGuide;
        private String exampleSentence;
        private String difficultyRating;

        public FlashcardRequest() {
        }

        public String getQuestion() {
            return (question != null && !question.trim().isEmpty()) ? question : frontText;
        }

        public void setQuestion(String question) {
            this.question = question;
        }

        public String getAnswer() {
            return (answer != null && !answer.trim().isEmpty()) ? answer : backText;
        }

        public void setAnswer(String answer) {
            this.answer = answer;
        }

        public String getFrontText() {
            return frontText;
        }

        public void setFrontText(String frontText) {
            this.frontText = frontText;
        }

        public String getBackText() {
            return backText;
        }

        public void setBackText(String backText) {
            this.backText = backText;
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
    }
}