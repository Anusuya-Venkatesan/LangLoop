// package com.example.demo.controller;

// import com.example.demo.entity.Flashcard;
// import com.example.demo.service.FlashcardService;

// import jakarta.validation.Valid;
// import jakarta.validation.constraints.NotBlank;

// import org.springframework.beans.factory.annotation.Autowired;
// import org.springframework.http.HttpStatus;
// import org.springframework.http.ResponseEntity;
// import org.springframework.web.bind.annotation.*;

// import java.util.List;

// @RestController
// @RequestMapping("/api/decks")
// @CrossOrigin(origins = "*")
// public class FlashcardController {

//     @Autowired
//     private FlashcardService flashcardService;

//     // =========================================================
//     // ADD FLASHCARD
//     // =========================================================

//     @PostMapping("/{deckId}/cards")
//     public ResponseEntity<Flashcard> addFlashcard(
//             @PathVariable Long deckId,
//             @Valid @RequestBody FlashcardRequest request) {

//         Flashcard flashcard =
//                 flashcardService.addFlashcard(
//                         deckId,
//                         request.getQuestion(),
//                         request.getAnswer()
//                 );

//         return ResponseEntity
//                 .status(HttpStatus.OK)
//                 .body(flashcard);
//     }

//     // =========================================================
//     // GET FLASHCARDS
//     // =========================================================

//     @GetMapping("/{deckId}/cards")
//     public ResponseEntity<List<Flashcard>> getFlashcards(
//             @PathVariable Long deckId) {

//         return ResponseEntity.ok(
//                 flashcardService.getFlashcards(deckId)
//         );
//     }

//     // =========================================================
//     // DELETE FLASHCARD
//     // =========================================================

//     @DeleteMapping("/cards/{cardId}")
//     public ResponseEntity<String> deleteFlashcard(
//             @PathVariable Long cardId) {

//         flashcardService.deleteFlashcard(cardId);

//         return ResponseEntity.ok(
//                 "Flashcard deleted successfully"
//         );
//     }

//     // =========================================================
//     // REQUEST BODY
//     // =========================================================

//     public static class FlashcardRequest {

//         @NotBlank
//         private String question;

//         @NotBlank
//         private String answer;

//         public FlashcardRequest() {
//         }

//         public String getQuestion() {
//             return question;
//         }

//         public void setQuestion(String question) {
//             this.question = question;
//         }

//         public String getAnswer() {
//             return answer;
//         }

//         public void setAnswer(String answer) {
//             this.answer = answer;
//         }
//     }
// }


package com.example.demo.controller;

import com.example.demo.entity.Flashcard;
import com.example.demo.service.FlashcardService;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/decks")
@CrossOrigin(origins = "*")
public class FlashcardController {

    @Autowired
    private FlashcardService flashcardService;

    @PostMapping("/{deckId}/cards")
    public ResponseEntity<Flashcard> addFlashcard(
            @PathVariable Long deckId,
            @Valid @RequestBody FlashcardRequest request) {

        Flashcard flashcard =
                flashcardService.addFlashcard(
                        deckId,
                        request.getQuestion(),
                        request.getAnswer()
                );

        return ResponseEntity
                .status(HttpStatus.OK)
                .body(flashcard);
    }

    @GetMapping("/{deckId}/cards")
    public ResponseEntity<List<Flashcard>> getFlashcards(
            @PathVariable Long deckId) {

        return ResponseEntity.ok(
                flashcardService.getFlashcards(deckId)
        );
    }

    @DeleteMapping("/cards/{cardId}")
    public ResponseEntity<String> deleteFlashcard(
            @PathVariable Long cardId) {

        flashcardService.deleteFlashcard(cardId);

        return ResponseEntity.ok(
                "Flashcard deleted successfully"
        );
    }

    public static class FlashcardRequest {

        @NotBlank
        private String question;

        @NotBlank
        private String answer;

        public FlashcardRequest() {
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
    }
}