// package com.example.demo.service;

// import com.example.demo.dto.SessionResultDto;
// import com.example.demo.entity.Flashcard;
// import com.example.demo.entity.StudySession;

// import java.util.List;

// public interface StudySessionService {

//     StudySession startSession(Long userId);

//     StudySession startSession(Long userId, Long deckId);

//     SessionResultDto finishSession(Long sessionId);

//     StudySession completeSession(
//             Long deckId,
//             Integer totalCardsReviewed,
//             Integer correctAnswers,
//             Integer incorrectAnswers,
//             Double accuracyRate,
//             String username
//     );

//     default StudySession completeSession(
//             Long deckId,
//             Integer totalCardsReviewed,
//             Integer correctAnswers,
//             Integer incorrectAnswers,
//             Double accuracyRate,
//             String username,
//             java.util.List<com.example.demo.dto.CardReviewDto> cardReviews
//     ) {
//         return completeSession(deckId, totalCardsReviewed, correctAnswers, incorrectAnswers, accuracyRate, username);
//     }

//     List<Flashcard> getDueCards(Long deckId, String username);

//     default List<Flashcard> getDeckCards(Long deckId) {
//         return getDueCards(deckId, null);
//     }

//     List<StudySession> getAllSessions();

//     List<StudySession> getSessionsForUser(String username);
// }



package com.example.demo.service;

import com.example.demo.dto.CardReviewDto;
import com.example.demo.dto.SessionResultDto;
import com.example.demo.entity.Flashcard;
import com.example.demo.entity.StudySession;

import java.time.LocalDateTime;
import java.util.List;

public interface StudySessionService {

    // ============================================================
    // START SESSION
    // ============================================================

    StudySession startSession(Long userId);

    StudySession startSession(Long userId, Long deckId);


    // ============================================================
    // FINISH EXISTING SESSION
    // ============================================================

    SessionResultDto finishSession(Long sessionId);


    // ============================================================
    // COMPLETE SESSION
    // ============================================================

    StudySession completeSession(
            Long deckId,
            Integer totalCardsReviewed,
            Integer correctAnswers,
            Integer incorrectAnswers,
            Double accuracyRate,
            String username,
            LocalDateTime startTime,
            LocalDateTime endTime,
            List<CardReviewDto> cardReviews
    );


    // ============================================================
    // DUE CARDS
    // ============================================================

    List<Flashcard> getDueCards(
            Long deckId,
            String username
    );


    // ============================================================
    // DECK CARDS
    // ============================================================

    default List<Flashcard> getDeckCards(Long deckId) {
        return getDueCards(deckId, null);
    }


    // ============================================================
    // ALL SESSIONS
    // ============================================================

    List<StudySession> getAllSessions();


    // ============================================================
    // USER SESSIONS
    // ============================================================

    List<StudySession> getSessionsForUser(
            String username
    );
}