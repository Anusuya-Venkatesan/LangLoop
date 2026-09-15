// package com.example.demo.controller;

// import com.example.demo.dto.CardReviewDto;
// import com.example.demo.dto.SessionResultDto;
// import com.example.demo.entity.Flashcard;
// import com.example.demo.entity.RetentionMetric;
// import com.example.demo.entity.StudySession;
// import com.example.demo.entity.SystemUser;
// import com.example.demo.repository.SystemUserRepository;
// import com.example.demo.service.RetentionMetricService;
// import com.example.demo.service.StudySessionService;
// import org.springframework.beans.factory.annotation.Autowired;
// import org.springframework.http.ResponseEntity;
// import org.springframework.security.core.Authentication;
// import org.springframework.security.core.context.SecurityContextHolder;
// import org.springframework.web.bind.annotation.*;

// import java.util.List;

// @RestController
// @RequestMapping({"/api/study", "/api/study-sessions"})
// @CrossOrigin("*")
// public class StudyController {

//     @Autowired
//     private StudySessionService studySessionService;

//     @Autowired
//     private RetentionMetricService retentionMetricService;

//     @Autowired
//     private SystemUserRepository systemUserRepository;

//     @PostMapping("/start/{id}")
//     public ResponseEntity<StudySession> startSession(
//             @PathVariable Long id) {

//         return ResponseEntity.ok(
//                 studySessionService.startSession(id));
//     }

//     @PostMapping("/finish/{sessionId}")
//     public ResponseEntity<SessionResultDto> finishSession(
//             @PathVariable Long sessionId) {

//         return ResponseEntity.ok(
//                 studySessionService.finishSession(sessionId));
//     }

//     @PostMapping({"", "/complete"})
//     public ResponseEntity<StudySession> completeSession(
//             @RequestBody CompleteSessionRequest request) {

//         Authentication auth = SecurityContextHolder.getContext().getAuthentication();
//         String username = (auth != null && auth.isAuthenticated() && !auth.getName().equals("anonymousUser"))
//                 ? auth.getName()
//                 : null;

//         if (username == null && request.getUserId() != null) {
//             username = systemUserRepository.findById(request.getUserId())
//                     .map(SystemUser::getUsername)
//                     .orElse(null);
//         }

//         StudySession session = studySessionService.completeSession(
//                 request.getDeckId(),
//                 request.getTotalCardsReviewed(),
//                 request.getCorrectAnswers(),
//                 request.getIncorrectAnswers(),
//                 request.getAccuracyRate(),
//                 username,
//                 request.getCardReviews()
//         );

//         return ResponseEntity.ok(session);
//     }

//     @PostMapping({"/review", "/cards/{cardId}/review"})
//     public ResponseEntity<RetentionMetric> reviewCard(
//             @PathVariable(required = false) Long cardId,
//             @RequestBody(required = false) CardReviewDto review) {

//         Authentication auth = SecurityContextHolder.getContext().getAuthentication();
//         String username = (auth != null && auth.isAuthenticated() && !auth.getName().equals("anonymousUser"))
//                 ? auth.getName()
//                 : null;

//         Long flashcardId = (cardId != null) ? cardId : (review != null ? review.getFlashcardId() : null);
//         boolean isCorrect = review != null && review.isCorrect();

//         SystemUser user = null;
//         if (username != null) {
//             user = systemUserRepository.findByUsername(username).orElse(null);
//         }
//         if (user == null && review != null && review.getUserId() != null) {
//             user = systemUserRepository.findById(review.getUserId()).orElse(null);
//         }

//         if (flashcardId == null || user == null) {
//             return ResponseEntity.badRequest().build();
//         }

//         RetentionMetric metric = retentionMetricService.recordCardReview(
//                 user.getId(),
//                 flashcardId,
//                 isCorrect
//         );

//         return ResponseEntity.ok(metric);
//     }

//     @GetMapping("/due")
//     public ResponseEntity<List<Flashcard>> getDueCards(
//             @RequestParam(required = false) Long deckId,
//             @RequestParam(required = false) Long userId,
//             @RequestParam(required = false) String mode) {

//         Authentication auth = SecurityContextHolder.getContext().getAuthentication();
//         String username = (auth != null && auth.isAuthenticated() && !auth.getName().equals("anonymousUser"))
//                 ? auth.getName()
//                 : null;

//         if (username == null && userId != null) {
//             username = systemUserRepository.findById(userId)
//                     .map(SystemUser::getUsername)
//                     .orElse(null);
//         }

//         if (mode != null && (mode.equalsIgnoreCase("restudy") || mode.equalsIgnoreCase("all") || mode.equalsIgnoreCase("manual") || mode.equalsIgnoreCase("review"))) {
//             return ResponseEntity.ok(studySessionService.getDeckCards(deckId));
//         }

//         return ResponseEntity.ok(studySessionService.getDueCards(deckId, username));
//     }

//     @GetMapping({"/deck/{deckId}/cards", "/decks/{deckId}/cards"})
//     public ResponseEntity<List<Flashcard>> getDeckStudyCards(@PathVariable Long deckId) {
//         return ResponseEntity.ok(studySessionService.getDeckCards(deckId));
//     }

//     @GetMapping("/sessions")
//     public ResponseEntity<List<StudySession>> getUserSessions() {
//         Authentication auth = SecurityContextHolder.getContext().getAuthentication();
//         String username = (auth != null && auth.isAuthenticated() && !auth.getName().equals("anonymousUser"))
//                 ? auth.getName()
//                 : null;

//         return ResponseEntity.ok(studySessionService.getSessionsForUser(username));
//     }

//     @GetMapping
//     public ResponseEntity<List<StudySession>> getAllSessions() {

//         return ResponseEntity.ok(
//                 studySessionService.getAllSessions());
//     }

//     public static class CompleteSessionRequest {
//         private Long deckId;
//         private Integer totalCardsReviewed;
//         private Integer cardsReviewed;
//         private Integer score;
//         private Integer totalQuestions;
//         private Integer correctAnswers;
//         private Integer incorrectAnswers;
//         private Double accuracyRate;
//         private Long userId;

//         public CompleteSessionRequest() {}

//         public Long getDeckId() {
//             return deckId;
//         }

//         public void setDeckId(Long deckId) {
//             this.deckId = deckId;
//         }

//         public Integer getTotalCardsReviewed() {
//             if (totalCardsReviewed != null) return totalCardsReviewed;
//             if (cardsReviewed != null) return cardsReviewed;
//             return totalQuestions != null ? totalQuestions : 0;
//         }

//         public void setTotalCardsReviewed(Integer totalCardsReviewed) {
//             this.totalCardsReviewed = totalCardsReviewed;
//         }

//         public Integer getCardsReviewed() {
//             return getTotalCardsReviewed();
//         }

//         public void setCardsReviewed(Integer cardsReviewed) {
//             this.cardsReviewed = cardsReviewed;
//         }

//         public Integer getCorrectAnswers() {
//             if (correctAnswers != null) return correctAnswers;
//             return score != null ? score : 0;
//         }

//         public void setCorrectAnswers(Integer correctAnswers) {
//             this.correctAnswers = correctAnswers;
//         }

//         public Integer getIncorrectAnswers() {
//             if (incorrectAnswers != null) return incorrectAnswers;
//             return Math.max(0, getTotalCardsReviewed() - getCorrectAnswers());
//         }

//         public void setIncorrectAnswers(Integer incorrectAnswers) {
//             this.incorrectAnswers = incorrectAnswers;
//         }

//         public Double getAccuracyRate() {
//             if (accuracyRate != null) return accuracyRate;
//             int total = getTotalCardsReviewed();
//             return total > 0 ? ((double) getCorrectAnswers() / total) * 100.0 : 0.0;
//         }

//         public void setAccuracyRate(Double accuracyRate) {
//             this.accuracyRate = accuracyRate;
//         }

//         public Long getUserId() {
//             return userId;
//         }

//         public void setUserId(Long userId) {
//             this.userId = userId;
//         }

//         public Integer getScore() {
//             return getCorrectAnswers();
//         }

//         public void setScore(Integer score) {
//             this.score = score;
//         }

//         public Integer getTotalQuestions() {
//             return getTotalCardsReviewed();
//         }

//         public void setTotalQuestions(Integer totalQuestions) {
//             this.totalQuestions = totalQuestions;
//         }

//         private List<CardReviewDto> cardReviews;
//         private List<CardReviewDto> reviews;

//         public List<CardReviewDto> getCardReviews() {
//             if (cardReviews != null) return cardReviews;
//             return reviews;
//         }

//         public void setCardReviews(List<CardReviewDto> cardReviews) {
//             this.cardReviews = cardReviews;
//         }

//         public List<CardReviewDto> getReviews() {
//             return getCardReviews();
//         }

//         public void setReviews(List<CardReviewDto> reviews) {
//             this.reviews = reviews;
//         }
//     }
// }



package com.example.demo.controller;

import com.example.demo.dto.CardReviewDto;
import com.example.demo.dto.SessionResultDto;
import com.example.demo.entity.Flashcard;
import com.example.demo.entity.RetentionMetric;
import com.example.demo.entity.StudySession;
import com.example.demo.entity.SystemUser;
import com.example.demo.repository.SystemUserRepository;
import com.example.demo.service.RetentionMetricService;
import com.example.demo.service.StudySessionService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping({"/api/study", "/api/study-sessions"})
@CrossOrigin("*")
public class StudyController {

    @Autowired
    private StudySessionService studySessionService;

    @Autowired
    private RetentionMetricService retentionMetricService;

    @Autowired
    private SystemUserRepository systemUserRepository;


    // ============================================================
    // START SESSION
    // ============================================================

    @PostMapping("/start/{id}")
    public ResponseEntity<StudySession> startSession(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                studySessionService.startSession(id)
        );
    }


    // ============================================================
    // FINISH EXISTING SESSION
    // ============================================================

    @PostMapping("/finish/{sessionId}")
    public ResponseEntity<SessionResultDto> finishSession(
            @PathVariable Long sessionId) {

        return ResponseEntity.ok(
                studySessionService.finishSession(sessionId)
        );
    }


    // ============================================================
    // COMPLETE SESSION
    // ============================================================

    @PostMapping({"", "/complete"})
    public ResponseEntity<StudySession> completeSession(
            @RequestBody CompleteSessionRequest request) {

        Authentication auth =
                SecurityContextHolder
                        .getContext()
                        .getAuthentication();

        String username =
                (auth != null
                        && auth.isAuthenticated()
                        && !auth.getName().equals("anonymousUser"))
                        ? auth.getName()
                        : null;


        // --------------------------------------------------------
        // Fallback to userId if authentication is unavailable
        // --------------------------------------------------------

        if (username == null && request.getUserId() != null) {

            username =
                    systemUserRepository
                            .findById(request.getUserId())
                            .map(SystemUser::getUsername)
                            .orElse(null);
        }


        // --------------------------------------------------------
        // Complete session
        // --------------------------------------------------------

        StudySession session =
                studySessionService.completeSession(
                        request.getDeckId(),
                        request.getTotalCardsReviewed(),
                        request.getCorrectAnswers(),
                        request.getIncorrectAnswers(),
                        request.getAccuracyRate(),
                        username,
                        request.getStartTime(),
                        request.getEndTime(),
                        request.getCardReviews()
                );

        return ResponseEntity.ok(session);
    }


    // ============================================================
    // REVIEW CARD
    // ============================================================

    @PostMapping({"/review", "/cards/{cardId}/review"})
    public ResponseEntity<RetentionMetric> reviewCard(
            @PathVariable(required = false) Long cardId,
            @RequestBody(required = false) CardReviewDto review) {

        Authentication auth =
                SecurityContextHolder
                        .getContext()
                        .getAuthentication();

        String username =
                (auth != null
                        && auth.isAuthenticated()
                        && !auth.getName().equals("anonymousUser"))
                        ? auth.getName()
                        : null;


        Long flashcardId =
                (cardId != null)
                        ? cardId
                        : (review != null
                            ? review.getFlashcardId()
                            : null);

        boolean isCorrect =
                review != null && review.isCorrect();


        SystemUser user = null;


        // --------------------------------------------------------
        // Find authenticated user
        // --------------------------------------------------------

        if (username != null) {

            user =
                    systemUserRepository
                            .findByUsername(username)
                            .orElse(null);
        }


        // --------------------------------------------------------
        // Fallback to userId
        // --------------------------------------------------------

        if (user == null
                && review != null
                && review.getUserId() != null) {

            user =
                    systemUserRepository
                            .findById(review.getUserId())
                            .orElse(null);
        }


        if (flashcardId == null || user == null) {
            return ResponseEntity.badRequest().build();
        }


        RetentionMetric metric =
                retentionMetricService.recordCardReview(
                        user.getId(),
                        flashcardId,
                        isCorrect
                );

        return ResponseEntity.ok(metric);
    }


    // ============================================================
    // GET DUE CARDS
    // ============================================================

    @GetMapping("/due")
    public ResponseEntity<List<Flashcard>> getDueCards(
            @RequestParam(required = false) Long deckId,
            @RequestParam(required = false) Long userId,
            @RequestParam(required = false) String mode) {

        Authentication auth =
                SecurityContextHolder
                        .getContext()
                        .getAuthentication();

        String username =
                (auth != null
                        && auth.isAuthenticated()
                        && !auth.getName().equals("anonymousUser"))
                        ? auth.getName()
                        : null;


        // --------------------------------------------------------
        // Fallback to userId
        // --------------------------------------------------------

        if (username == null && userId != null) {

            username =
                    systemUserRepository
                            .findById(userId)
                            .map(SystemUser::getUsername)
                            .orElse(null);
        }


        // --------------------------------------------------------
        // Restudy / all / manual / review mode
        // --------------------------------------------------------

        if (mode != null
                && (
                    mode.equalsIgnoreCase("restudy")
                    || mode.equalsIgnoreCase("all")
                    || mode.equalsIgnoreCase("manual")
                    || mode.equalsIgnoreCase("review")
                )) {

            return ResponseEntity.ok(
                    studySessionService.getDeckCards(deckId)
            );
        }


        return ResponseEntity.ok(
                studySessionService.getDueCards(
                        deckId,
                        username
                )
        );
    }


    // ============================================================
    // GET DECK CARDS
    // ============================================================

    @GetMapping({
            "/deck/{deckId}/cards",
            "/decks/{deckId}/cards"
    })
    public ResponseEntity<List<Flashcard>> getDeckStudyCards(
            @PathVariable Long deckId) {

        return ResponseEntity.ok(
                studySessionService.getDeckCards(deckId)
        );
    }


    // ============================================================
    // GET CURRENT USER SESSIONS
    // ============================================================

    @GetMapping("/sessions")
    public ResponseEntity<List<StudySession>> getUserSessions() {

        Authentication auth =
                SecurityContextHolder
                        .getContext()
                        .getAuthentication();

        String username =
                (auth != null
                        && auth.isAuthenticated()
                        && !auth.getName().equals("anonymousUser"))
                        ? auth.getName()
                        : null;

        return ResponseEntity.ok(
                studySessionService.getSessionsForUser(username)
        );
    }


    // ============================================================
    // GET ALL SESSIONS
    // ============================================================

    @GetMapping
    public ResponseEntity<List<StudySession>> getAllSessions() {

        return ResponseEntity.ok(
                studySessionService.getAllSessions()
        );
    }


    // ============================================================
    // COMPLETE SESSION REQUEST DTO
    // ============================================================

    public static class CompleteSessionRequest {

        private Long deckId;

        private Integer totalCardsReviewed;

        private Integer cardsReviewed;

        private Integer score;

        private Integer totalQuestions;

        private Integer correctAnswers;

        private Integer incorrectAnswers;

        private Double accuracyRate;

        private Long userId;

        // --------------------------------------------------------
        // NEW: REAL STUDY TIME
        // --------------------------------------------------------

        private LocalDateTime startTime;

        private LocalDateTime endTime;


        // --------------------------------------------------------
        // Card reviews
        // --------------------------------------------------------

        private List<CardReviewDto> cardReviews;

        private List<CardReviewDto> reviews;


        public CompleteSessionRequest() {
        }


        // ========================================================
        // Deck
        // ========================================================

        public Long getDeckId() {
            return deckId;
        }

        public void setDeckId(Long deckId) {
            this.deckId = deckId;
        }


        // ========================================================
        // Cards reviewed
        // ========================================================

        public Integer getTotalCardsReviewed() {

            if (totalCardsReviewed != null) {
                return totalCardsReviewed;
            }

            if (cardsReviewed != null) {
                return cardsReviewed;
            }

            return totalQuestions != null
                    ? totalQuestions
                    : 0;
        }

        public void setTotalCardsReviewed(
                Integer totalCardsReviewed) {

            this.totalCardsReviewed = totalCardsReviewed;
        }


        public Integer getCardsReviewed() {
            return getTotalCardsReviewed();
        }

        public void setCardsReviewed(Integer cardsReviewed) {
            this.cardsReviewed = cardsReviewed;
        }


        // ========================================================
        // Correct answers
        // ========================================================

        public Integer getCorrectAnswers() {

            if (correctAnswers != null) {
                return correctAnswers;
            }

            return score != null
                    ? score
                    : 0;
        }

        public void setCorrectAnswers(
                Integer correctAnswers) {

            this.correctAnswers = correctAnswers;
        }


        // ========================================================
        // Incorrect answers
        // ========================================================

        public Integer getIncorrectAnswers() {

            if (incorrectAnswers != null) {
                return incorrectAnswers;
            }

            return Math.max(
                    0,
                    getTotalCardsReviewed()
                            - getCorrectAnswers()
            );
        }

        public void setIncorrectAnswers(
                Integer incorrectAnswers) {

            this.incorrectAnswers = incorrectAnswers;
        }


        // ========================================================
        // Accuracy
        // ========================================================

        public Double getAccuracyRate() {

            if (accuracyRate != null) {
                return accuracyRate;
            }

            int total = getTotalCardsReviewed();

            return total > 0
                    ? ((double) getCorrectAnswers() / total) * 100.0
                    : 0.0;
        }

        public void setAccuracyRate(
                Double accuracyRate) {

            this.accuracyRate = accuracyRate;
        }


        // ========================================================
        // User
        // ========================================================

        public Long getUserId() {
            return userId;
        }

        public void setUserId(Long userId) {
            this.userId = userId;
        }


        // ========================================================
        // Score
        // ========================================================

        public Integer getScore() {
            return getCorrectAnswers();
        }

        public void setScore(Integer score) {
            this.score = score;
        }


        // ========================================================
        // Total questions
        // ========================================================

        public Integer getTotalQuestions() {
            return getTotalCardsReviewed();
        }

        public void setTotalQuestions(
                Integer totalQuestions) {

            this.totalQuestions = totalQuestions;
        }


        // ========================================================
        // NEW: START TIME
        // ========================================================

        public LocalDateTime getStartTime() {
            return startTime;
        }

        public void setStartTime(
                LocalDateTime startTime) {

            this.startTime = startTime;
        }


        // ========================================================
        // NEW: END TIME
        // ========================================================

        public LocalDateTime getEndTime() {
            return endTime;
        }

        public void setEndTime(
                LocalDateTime endTime) {

            this.endTime = endTime;
        }


        // ========================================================
        // CARD REVIEWS
        // ========================================================

        public List<CardReviewDto> getCardReviews() {

            if (cardReviews != null) {
                return cardReviews;
            }

            return reviews;
        }

        public void setCardReviews(
                List<CardReviewDto> cardReviews) {

            this.cardReviews = cardReviews;
        }


        public List<CardReviewDto> getReviews() {
            return getCardReviews();
        }

        public void setReviews(
                List<CardReviewDto> reviews) {

            this.reviews = reviews;
        }
    }
}