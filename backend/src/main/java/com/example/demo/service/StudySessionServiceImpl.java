// package com.example.demo.service;

// import com.example.demo.dto.CardReviewDto;
// import com.example.demo.dto.SessionResultDto;
// import com.example.demo.entity.Flashcard;
// import com.example.demo.entity.RetentionMetric;
// import com.example.demo.entity.StudySession;
// import com.example.demo.entity.SystemUser;
// import com.example.demo.repository.FlashcardRepository;
// import com.example.demo.repository.RetentionMetricRepository;
// import com.example.demo.repository.StudyDeckRepository;
// import com.example.demo.repository.StudySessionRepository;
// import com.example.demo.repository.SystemUserRepository;

// import org.springframework.beans.factory.annotation.Autowired;
// import org.springframework.stereotype.Service;

// import java.time.LocalDateTime;
// import java.util.List;
// import java.util.Optional;

// @Service
// public class StudySessionServiceImpl implements StudySessionService {

//     @Autowired
//     private StudySessionRepository studySessionRepository;

//     @Autowired
//     private StudyDeckRepository studyDeckRepository;

//     @Autowired
//     private SystemUserRepository systemUserRepository;

//     @Autowired
//     private RetentionMetricRepository retentionMetricRepository;

//     @Autowired
//     private FlashcardRepository flashcardRepository;

//     @Autowired
//     private SpacedRepetitionService spacedRepetitionService;

//     @Autowired
//     private RetentionMetricService retentionMetricService;

//     @Override
//     public StudySession startSession(Long userId) {
//         StudySession session = new StudySession();
//         session.setSessionDate(LocalDateTime.now());
//         session.setStartTime(LocalDateTime.now());
//         session.setCardsReviewed(0);
//         session.setCorrectAnswers(0);
//         session.setSessionStatus("IN_PROGRESS");

//         if (userId != null) {
//             systemUserRepository.findById(userId).ifPresent(session::setUser);
//         }

//         return studySessionRepository.save(session);
//     }

//     @Override
//     public StudySession startSession(Long userId, Long deckId) {
//         StudySession session = startSession(userId);
//         if (deckId != null) {
//             studyDeckRepository.findById(deckId).ifPresent(session::setDeck);
//             session = studySessionRepository.save(session);
//         }
//         return session;
//     }

//     @Override
//     public SessionResultDto finishSession(Long sessionId) {
//         StudySession session = studySessionRepository.findById(sessionId)
//                 .orElseThrow(() ->
//                         new RuntimeException("Study session not found")
//                 );

//         int cardsReviewed = session.getCardsReviewed() == null 
//                 ? 0 
//                 : session.getCardsReviewed();

//         int correctAnswers = session.getCorrectAnswers() == null 
//                 ? 0 
//                 : session.getCorrectAnswers();

//         double accuracy = 0;
//         if (cardsReviewed > 0) {
//             accuracy = ((double) correctAnswers / cardsReviewed) * 100;
//         }

//         session.setAccuracyRate(accuracy);
//         session.setEndTime(LocalDateTime.now());
//         session.setSessionStatus("COMPLETED");
//         studySessionRepository.save(session);

//         return new SessionResultDto(
//                 cardsReviewed,
//                 correctAnswers,
//                 accuracy
//         );
//     }

//     @Override
//     public StudySession completeSession(
//             Long deckId,
//             Integer totalCardsReviewed,
//             Integer correctAnswers,
//             Integer incorrectAnswers,
//             Double accuracyRate,
//             String username
//     ) {
//         return completeSession(deckId, totalCardsReviewed, correctAnswers, incorrectAnswers, accuracyRate, username, null);
//     }

//     @Override
//     public StudySession completeSession(
//             Long deckId,
//             Integer totalCardsReviewed,
//             Integer correctAnswers,
//             Integer incorrectAnswers,
//             Double accuracyRate,
//             String username,
//             List<CardReviewDto> cardReviews
//     ) {
//         StudySession session = new StudySession();
//         session.setSessionDate(LocalDateTime.now());
//         session.setStartTime(LocalDateTime.now());
//         session.setEndTime(LocalDateTime.now());
//         session.setSessionStatus("COMPLETED");

//         int reviewed = totalCardsReviewed != null ? totalCardsReviewed : 0;
//         int correct = correctAnswers != null ? correctAnswers : 0;
//         int incorrect = incorrectAnswers != null ? incorrectAnswers : Math.max(0, reviewed - correct);
//         double accuracy = accuracyRate != null ? accuracyRate : (reviewed > 0 ? ((double) correct / reviewed) * 100.0 : 0.0);

//         session.setCardsReviewed(reviewed);
//         session.setCorrectAnswers(correct);
//         session.setIncorrectAnswers(incorrect);
//         session.setAccuracyRate(accuracy);

//         if (deckId != null) {
//             studyDeckRepository.findById(deckId).ifPresent(session::setDeck);
//         }

//         SystemUser user = null;
//         if (username != null) {
//             Optional<SystemUser> userOpt = systemUserRepository.findByUsername(username);
//             if (userOpt.isPresent()) {
//                 user = userOpt.get();
//                 session.setUser(user);
//             }
//         }

//         StudySession savedSession = studySessionRepository.save(session);

//         if (user != null) {
//             updateRetentionMetric(user, accuracy, reviewed, correct);

//             // Update flashcard retention metrics
//             if (cardReviews != null && !cardReviews.isEmpty()) {
//                 for (CardReviewDto review : cardReviews) {
//                     if (review.getFlashcardId() != null) {
//                         Optional<Flashcard> cardOpt = flashcardRepository.findById(review.getFlashcardId());
//                         if (cardOpt.isPresent()) {
//                             Flashcard card = cardOpt.get();
//                             Optional<RetentionMetric> existing = retentionMetricRepository.findByUserAndFlashcard(user, card);
//                             if (existing.isPresent() && existing.get().getLastReviewedAt() != null) {
//                                 if (existing.get().getLastReviewedAt().isAfter(LocalDateTime.now().minusSeconds(5))) {
//                                     continue;
//                                 }
//                             }
//                             retentionMetricService.recordCardReview(user, card, review.isCorrect());
//                         }
//                     }
//                 }
//             } else if (deckId != null) {
//                 List<Flashcard> deckCards = flashcardRepository.findFlashcardsByDeckId(deckId);
//                 int count = 0;
//                 for (Flashcard card : deckCards) {
//                     Optional<RetentionMetric> existing = retentionMetricRepository.findByUserAndFlashcard(user, card);
//                     if (existing.isPresent() && existing.get().getLastReviewedAt() != null) {
//                         if (existing.get().getLastReviewedAt().isAfter(LocalDateTime.now().minusSeconds(5))) {
//                             count++;
//                             if (count >= reviewed && reviewed > 0) break;
//                             continue;
//                         }
//                     }
//                     boolean isCorrect = count < correct;
//                     retentionMetricService.recordCardReview(user, card, isCorrect);
//                     count++;
//                     if (count >= reviewed && reviewed > 0) break;
//                 }
//             }
//         }

//         return savedSession;
//     }

//     private void updateRetentionMetric(SystemUser user, double accuracy, int reviewed, int correct) {
//         RetentionMetric metric = retentionMetricRepository.findByUser(user)
//                 .orElseGet(() -> {
//                     RetentionMetric m = new RetentionMetric();
//                     m.setUser(user);
//                     m.setStreak(0);
//                     m.setRetentionScore(0.0);
//                     return m;
//                 });

//         metric.setLastReviewedAt(LocalDateTime.now());
//         int currentStreak = metric.getStreak() != null ? metric.getStreak() : 0;
//         if (accuracy >= 70.0) {
//             metric.setStreak(currentStreak + 1);
//         } else {
//             metric.setStreak(0);
//         }

//         double currentScore = metric.getRetentionScore() != null ? metric.getRetentionScore() : 0.0;
//         double newScore = (currentScore == 0.0) ? accuracy : (currentScore * 0.7 + accuracy * 0.3);
//         metric.setRetentionScore(Math.round(newScore * 10.0) / 10.0);

//         int interval = Math.max(1, metric.getStreak());
//         metric.setIntervalDays(interval);
//         metric.setNextReviewDate(LocalDateTime.now().plusDays(interval));

//         retentionMetricRepository.save(metric);
//     }

//     @Override
//     public List<Flashcard> getDueCards(Long deckId, String username) {
//         Long userId = null;
//         if (username != null) {
//             Optional<SystemUser> userOpt = systemUserRepository.findByUsername(username);
//             if (userOpt.isPresent()) {
//                 userId = userOpt.get().getId();
//             }
//         }
//         if (userId != null) {
//             return spacedRepetitionService.getDueFlashcards(userId, deckId);
//         }
//         if (deckId != null) {
//             return flashcardRepository.findFlashcardsByDeckId(deckId);
//         }
//         return flashcardRepository.findAll();
//     }

//     @Override
//     public List<Flashcard> getDeckCards(Long deckId) {
//         if (deckId != null) {
//             return flashcardRepository.findFlashcardsByDeckId(deckId);
//         }
//         return flashcardRepository.findAll();
//     }

//     @Override
//     public List<StudySession> getAllSessions() {
//         return studySessionRepository.findAll();
//     }

//     @Override
//     public List<StudySession> getSessionsForUser(String username) {
//         if (username != null) {
//             Optional<SystemUser> userOpt = systemUserRepository.findByUsername(username);
//             if (userOpt.isPresent()) {
//                 return studySessionRepository.findByUser(userOpt.get());
//             }
//         }
//         return studySessionRepository.findAll();
//     }
// }




package com.example.demo.service;

import com.example.demo.dto.CardReviewDto;
import com.example.demo.dto.SessionResultDto;
import com.example.demo.entity.Flashcard;
import com.example.demo.entity.RetentionMetric;
import com.example.demo.entity.StudySession;
import com.example.demo.entity.SystemUser;
import com.example.demo.repository.FlashcardRepository;
import com.example.demo.repository.RetentionMetricRepository;
import com.example.demo.repository.StudyDeckRepository;
import com.example.demo.repository.StudySessionRepository;
import com.example.demo.repository.SystemUserRepository;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class StudySessionServiceImpl
        implements StudySessionService {

    @Autowired
    private StudySessionRepository studySessionRepository;

    @Autowired
    private StudyDeckRepository studyDeckRepository;

    @Autowired
    private SystemUserRepository systemUserRepository;

    @Autowired
    private RetentionMetricRepository retentionMetricRepository;

    @Autowired
    private FlashcardRepository flashcardRepository;

    @Autowired
    private SpacedRepetitionService spacedRepetitionService;

    @Autowired
    private RetentionMetricService retentionMetricService;


    // ============================================================
    // START SESSION
    // ============================================================

    @Override
    public StudySession startSession(Long userId) {

        StudySession session = new StudySession();

        LocalDateTime now = LocalDateTime.now();

        session.setSessionDate(now);
        session.setStartTime(now);

        session.setCardsReviewed(0);
        session.setCorrectAnswers(0);
        session.setIncorrectAnswers(0);

        session.setSessionStatus("IN_PROGRESS");


        if (userId != null) {

            systemUserRepository
                    .findById(userId)
                    .ifPresent(session::setUser);
        }


        return studySessionRepository.save(session);
    }


    // ============================================================
    // START SESSION WITH DECK
    // ============================================================

    @Override
    public StudySession startSession(
            Long userId,
            Long deckId) {

        StudySession session =
                startSession(userId);


        if (deckId != null) {

            studyDeckRepository
                    .findById(deckId)
                    .ifPresent(session::setDeck);

            session =
                    studySessionRepository.save(session);
        }


        return session;
    }


    // ============================================================
    // FINISH EXISTING SESSION
    // ============================================================

    @Override
    public SessionResultDto finishSession(
            Long sessionId) {

        StudySession session =
                studySessionRepository
                        .findById(sessionId)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Study session not found"
                                )
                        );


        int cardsReviewed =
                session.getCardsReviewed() == null
                        ? 0
                        : session.getCardsReviewed();


        int correctAnswers =
                session.getCorrectAnswers() == null
                        ? 0
                        : session.getCorrectAnswers();


        double accuracy = 0;

        if (cardsReviewed > 0) {

            accuracy =
                    ((double) correctAnswers
                            / cardsReviewed) * 100;
        }


        session.setAccuracyRate(accuracy);

        session.setEndTime(
                LocalDateTime.now()
        );

        session.setSessionStatus(
                "COMPLETED"
        );


        studySessionRepository.save(session);


        return new SessionResultDto(
                cardsReviewed,
                correctAnswers,
                accuracy
        );
    }


    // ============================================================
    // COMPLETE SESSION
    //
    // IMPORTANT:
    // This method now receives the REAL startTime and endTime
    // from the frontend.
    // ============================================================

    @Override
    public StudySession completeSession(
            Long deckId,
            Integer totalCardsReviewed,
            Integer correctAnswers,
            Integer incorrectAnswers,
            Double accuracyRate,
            String username,
            LocalDateTime startTime,
            LocalDateTime endTime,
            List<CardReviewDto> cardReviews
    ) {

        StudySession session =
                new StudySession();


        // --------------------------------------------------------
        // REAL STUDY TIME
        // --------------------------------------------------------

        LocalDateTime actualStartTime =
                startTime != null
                        ? startTime
                        : LocalDateTime.now();


        LocalDateTime actualEndTime =
                endTime != null
                        ? endTime
                        : LocalDateTime.now();


        session.setSessionDate(
                actualStartTime
        );

        session.setStartTime(
                actualStartTime
        );

        session.setEndTime(
                actualEndTime
        );

        session.setSessionStatus(
                "COMPLETED"
        );


        // --------------------------------------------------------
        // REVIEW COUNTS
        // --------------------------------------------------------

        int reviewed =
                totalCardsReviewed != null
                        ? totalCardsReviewed
                        : 0;


        int correct =
                correctAnswers != null
                        ? correctAnswers
                        : 0;


        int incorrect =
                incorrectAnswers != null
                        ? incorrectAnswers
                        : Math.max(
                                0,
                                reviewed - correct
                        );


        double accuracy =
                accuracyRate != null
                        ? accuracyRate
                        : (
                            reviewed > 0
                                ? (
                                    (double) correct
                                    / reviewed
                                  ) * 100.0
                                : 0.0
                          );


        session.setCardsReviewed(
                reviewed
        );

        session.setCorrectAnswers(
                correct
        );

        session.setIncorrectAnswers(
                incorrect
        );

        session.setAccuracyRate(
                accuracy
        );


        // --------------------------------------------------------
        // DECK
        // --------------------------------------------------------

        if (deckId != null) {

            studyDeckRepository
                    .findById(deckId)
                    .ifPresent(session::setDeck);
        }


        // --------------------------------------------------------
        // USER
        // --------------------------------------------------------

        SystemUser user = null;

        if (username != null) {

            Optional<SystemUser> userOpt =
                    systemUserRepository
                            .findByUsername(username);


            if (userOpt.isPresent()) {

                user = userOpt.get();

                session.setUser(user);
            }
        }


        // --------------------------------------------------------
        // SAVE SESSION
        // --------------------------------------------------------

        StudySession savedSession =
                studySessionRepository.save(
                        session
                );


        // --------------------------------------------------------
        // RETENTION
        // --------------------------------------------------------

        if (user != null) {

            updateRetentionMetric(
                    user,
                    accuracy,
                    reviewed,
                    correct
            );


            // ====================================================
            // CARD REVIEWS PROVIDED BY FRONTEND
            // ====================================================

            if (cardReviews != null
                    && !cardReviews.isEmpty()) {

                for (CardReviewDto review : cardReviews) {

                    if (review.getFlashcardId() != null) {

                        Optional<Flashcard> cardOpt =
                                flashcardRepository
                                        .findById(
                                                review.getFlashcardId()
                                        );


                        if (cardOpt.isPresent()) {

                            Flashcard card =
                                    cardOpt.get();


                            Optional<RetentionMetric> existing =
                                    retentionMetricRepository
                                            .findByUserAndFlashcard(
                                                    user,
                                                    card
                                            );


                            if (existing.isPresent()
                                    && existing.get()
                                            .getLastReviewedAt()
                                            != null) {

                                if (
                                    existing.get()
                                            .getLastReviewedAt()
                                            .isAfter(
                                                LocalDateTime.now()
                                                    .minusSeconds(5)
                                            )
                                ) {

                                    continue;
                                }
                            }


                            retentionMetricService
                                    .recordCardReview(
                                            user,
                                            card,
                                            review.isCorrect()
                                    );
                        }
                    }
                }


            // ====================================================
            // FALLBACK CARD REVIEWS
            // ====================================================

            } else if (deckId != null) {

                List<Flashcard> deckCards =
                        flashcardRepository
                                .findFlashcardsByDeckId(
                                        deckId
                                );


                int count = 0;


                for (Flashcard card : deckCards) {

                    Optional<RetentionMetric> existing =
                            retentionMetricRepository
                                    .findByUserAndFlashcard(
                                            user,
                                            card
                                    );


                    if (existing.isPresent()
                            && existing.get()
                                    .getLastReviewedAt()
                                    != null) {

                        if (
                            existing.get()
                                    .getLastReviewedAt()
                                    .isAfter(
                                        LocalDateTime.now()
                                            .minusSeconds(5)
                                    )
                        ) {

                            count++;

                            if (
                                count >= reviewed
                                    && reviewed > 0
                            ) {
                                break;
                            }

                            continue;
                        }
                    }


                    boolean isCorrect =
                            count < correct;


                    retentionMetricService
                            .recordCardReview(
                                    user,
                                    card,
                                    isCorrect
                            );


                    count++;


                    if (
                        count >= reviewed
                            && reviewed > 0
                    ) {
                        break;
                    }
                }
            }
        }


        return savedSession;
    }


    // ============================================================
    // UPDATE RETENTION METRIC
    // ============================================================

    private void updateRetentionMetric(
            SystemUser user,
            double accuracy,
            int reviewed,
            int correct) {

        RetentionMetric metric =
                retentionMetricRepository
                        .findByUser(user)
                        .orElseGet(() -> {

                            RetentionMetric m =
                                    new RetentionMetric();

                            m.setUser(user);
                            m.setStreak(0);
                            m.setRetentionScore(0.0);

                            return m;
                        });


        metric.setLastReviewedAt(
                LocalDateTime.now()
        );


        int currentStreak =
                metric.getStreak() != null
                        ? metric.getStreak()
                        : 0;


        if (accuracy >= 70.0) {

            metric.setStreak(
                    currentStreak + 1
            );

        } else {

            metric.setStreak(0);
        }


        double currentScore =
                metric.getRetentionScore() != null
                        ? metric.getRetentionScore()
                        : 0.0;


        double newScore =
                (currentScore == 0.0)
                        ? accuracy
                        : (
                            currentScore * 0.7
                            + accuracy * 0.3
                          );


        metric.setRetentionScore(
                Math.round(newScore * 10.0)
                        / 10.0
        );


        int interval =
                Math.max(
                        1,
                        metric.getStreak()
                );


        metric.setIntervalDays(
                interval
        );


        metric.setNextReviewDate(
                LocalDateTime.now()
                        .plusDays(interval)
        );


        retentionMetricRepository.save(
                metric
        );
    }


    // ============================================================
    // GET DUE CARDS
    // ============================================================

    @Override
    public List<Flashcard> getDueCards(
            Long deckId,
            String username) {

        Long userId = null;


        if (username != null) {

            Optional<SystemUser> userOpt =
                    systemUserRepository
                            .findByUsername(username);


            if (userOpt.isPresent()) {

                userId =
                        userOpt.get().getId();
            }
        }


        if (userId != null) {

            return spacedRepetitionService
                    .getDueFlashcards(
                            userId,
                            deckId
                    );
        }


        if (deckId != null) {

            return flashcardRepository
                    .findFlashcardsByDeckId(
                            deckId
                    );
        }


        return flashcardRepository.findAll();
    }


    // ============================================================
    // GET DECK CARDS
    // ============================================================

    @Override
    public List<Flashcard> getDeckCards(
            Long deckId) {

        if (deckId != null) {

            return flashcardRepository
                    .findFlashcardsByDeckId(
                            deckId
                    );
        }

        return flashcardRepository.findAll();
    }


    // ============================================================
    // GET ALL SESSIONS
    // ============================================================

    @Override
    public List<StudySession> getAllSessions() {

        return studySessionRepository.findAll();
    }


    // ============================================================
    // GET USER SESSIONS
    // ============================================================

    @Override
    public List<StudySession> getSessionsForUser(
            String username) {

        if (username != null) {

            Optional<SystemUser> userOpt =
                    systemUserRepository
                            .findByUsername(username);


            if (userOpt.isPresent()) {

                return studySessionRepository
                        .findByUser(
                                userOpt.get()
                        );
            }
        }


        return studySessionRepository.findAll();
    }
}