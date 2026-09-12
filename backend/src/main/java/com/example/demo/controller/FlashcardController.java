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
        String status = request.getStatus();

        Flashcard flashcard = flashcardService.addFlashcard(
                deckId,
                question,
                answer,
                request.getPronunciationGuide(),
                request.getExampleSentence(),
                request.getDifficultyRating(),
                status
        );

        return ResponseEntity
                .status(HttpStatus.OK)
                .body(flashcard);
    }

    @PreAuthorize("hasAnyRole('ADMIN', 'LINGUIST')")
    @PostMapping("/cards")
    public ResponseEntity<Flashcard> createFlashcard(
            @RequestBody FlashcardRequest request) {

        Long deckId = request.getDeckId();
        if (deckId == null) {
            throw new IllegalArgumentException("Deck ID is required to create a flashcard.");
        }

        String question = request.getQuestion();
        String answer = request.getAnswer();
        String status = request.getStatus();

        Flashcard flashcard = flashcardService.addFlashcard(
                deckId,
                question,
                answer,
                request.getPronunciationGuide(),
                request.getExampleSentence(),
                request.getDifficultyRating(),
                status
        );

        return ResponseEntity
                .status(HttpStatus.OK)
                .body(flashcard);
    }

    @PreAuthorize("hasAnyRole('ADMIN', 'LINGUIST')")
    @PostMapping("/cards/batch")
    public ResponseEntity<List<Flashcard>> createFlashcardsBatch(
            @RequestBody List<FlashcardRequest> requests) {

        List<Flashcard> createdList = new java.util.ArrayList<>();
        if (requests != null) {
            for (FlashcardRequest req : requests) {
                Long deckId = req.getDeckId();
                if (deckId != null && req.getQuestion() != null && req.getAnswer() != null) {
                    Flashcard card = flashcardService.addFlashcard(
                            deckId,
                            req.getQuestion(),
                            req.getAnswer(),
                            req.getPronunciationGuide(),
                            req.getExampleSentence(),
                            req.getDifficultyRating(),
                            req.getStatus()
                    );
                    createdList.add(card);
                }
            }
        }
        return ResponseEntity.ok(createdList);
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
    @GetMapping("/cards")
    public ResponseEntity<List<Flashcard>> getAllFlashcards() {
        return ResponseEntity.ok(
                flashcardService.getAllFlashcards()
        );
    }

    @PreAuthorize("hasAnyRole('ADMIN', 'LINGUIST')")
    @GetMapping("/cards/{cardId}")
    public ResponseEntity<Flashcard> getFlashcardById(
            @PathVariable Long cardId) {

        return ResponseEntity.ok(
                flashcardService.getFlashcardById(cardId)
        );
    }

    @PreAuthorize("hasAnyRole('ADMIN', 'LINGUIST')")
    @PutMapping("/cards/{cardId}")
    public ResponseEntity<Flashcard> updateFlashcard(
            @PathVariable Long cardId,
            @RequestBody FlashcardRequest request) {

        Flashcard updated = flashcardService.updateFlashcard(
                cardId,
                request.getDeckId(),
                request.getQuestion(),
                request.getAnswer(),
                request.getPronunciationGuide(),
                request.getExampleSentence(),
                request.getDifficultyRating(),
                request.getStatus()
        );

        return ResponseEntity.ok(updated);
    }

    @PreAuthorize("hasAnyRole('ADMIN', 'LINGUIST')")
    @PostMapping("/cards/{cardId}/duplicate")
    public ResponseEntity<Flashcard> duplicateFlashcard(
            @PathVariable Long cardId) {

        Flashcard duplicated = flashcardService.duplicateFlashcard(cardId);
        return ResponseEntity.ok(duplicated);
    }

    @PreAuthorize("hasAnyRole('ADMIN', 'LINGUIST')")
    @PostMapping("/cards/{cardId}/archive")
    public ResponseEntity<Flashcard> archiveFlashcard(
            @PathVariable Long cardId) {

        Flashcard archived = flashcardService.archiveFlashcard(cardId);
        return ResponseEntity.ok(archived);
    }

    @PreAuthorize("hasAnyRole('ADMIN', 'LINGUIST')")
    @PutMapping("/cards/{cardId}/archive")
    public ResponseEntity<Flashcard> archiveFlashcardPut(
            @PathVariable Long cardId) {

        Flashcard archived = flashcardService.archiveFlashcard(cardId);
        return ResponseEntity.ok(archived);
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

        private Long deckId;
        private String question;
        private String answer;
        private String frontText;
        private String backText;
        private String front;
        private String back;
        private String pronunciationGuide;
        private String pronunciation;
        private String exampleSentence;
        private String example;
        private String difficultyRating;
        private String level;
        private String status;

        public FlashcardRequest() {
        }

        public Long getDeckId() {
            return deckId;
        }

        public void setDeckId(Long deckId) {
            this.deckId = deckId;
        }

        public String getQuestion() {
            if (question != null && !question.trim().isEmpty()) return question;
            if (frontText != null && !frontText.trim().isEmpty()) return frontText;
            return front;
        }

        public void setQuestion(String question) {
            this.question = question;
        }

        public String getAnswer() {
            if (answer != null && !answer.trim().isEmpty()) return answer;
            if (backText != null && !backText.trim().isEmpty()) return backText;
            return back;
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

        public String getFront() {
            return front;
        }

        public void setFront(String front) {
            this.front = front;
        }

        public String getBack() {
            return back;
        }

        public void setBack(String back) {
            this.back = back;
        }

        public String getPronunciationGuide() {
            if (pronunciationGuide != null && !pronunciationGuide.trim().isEmpty()) return pronunciationGuide;
            return pronunciation;
        }

        public void setPronunciationGuide(String pronunciationGuide) {
            this.pronunciationGuide = pronunciationGuide;
        }

        public String getPronunciation() {
            return pronunciation;
        }

        public void setPronunciation(String pronunciation) {
            this.pronunciation = pronunciation;
        }

        public String getExampleSentence() {
            if (exampleSentence != null && !exampleSentence.trim().isEmpty()) return exampleSentence;
            return example;
        }

        public void setExampleSentence(String exampleSentence) {
            this.exampleSentence = exampleSentence;
        }

        public String getExample() {
            return example;
        }

        public void setExample(String example) {
            this.example = example;
        }

        public String getDifficultyRating() {
            if (difficultyRating != null && !difficultyRating.trim().isEmpty()) return difficultyRating;
            return level;
        }

        public void setDifficultyRating(String difficultyRating) {
            this.difficultyRating = difficultyRating;
        }

        public String getLevel() {
            return level;
        }

        public void setLevel(String level) {
            this.level = level;
        }

        public String getStatus() {
            return status;
        }

        public void setStatus(String status) {
            this.status = status;
        }
    }
}