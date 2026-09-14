package com.example.demo.service;

import com.example.demo.entity.*;
import com.example.demo.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class LinguistAnalyticsServiceImpl implements LinguistAnalyticsService {

    @Autowired
    private SystemUserRepository systemUserRepository;

    @Autowired
    private StudyDeckRepository studyDeckRepository;

    @Autowired
    private FlashcardRepository flashcardRepository;

    @Autowired
    private StudySessionRepository studySessionRepository;

    @Autowired
    private RetentionMetricRepository retentionMetricRepository;

    @Autowired
    private LanguageTrackRepository languageTrackRepository;

    @Override
    public Map<String, Object> getComprehensiveLinguistAnalytics(String linguistUsername) {
        Map<String, Object> result = new LinkedHashMap<>();

        // 1. Fetch base real records
        List<LanguageTrack> tracks = languageTrackRepository.findAll();
        List<StudyDeck> decks = studyDeckRepository.findAll();
        List<Flashcard> flashcards = flashcardRepository.findAll();
        List<StudySession> allSessions = studySessionRepository.findAll();
        List<SystemUser> allUsers = systemUserRepository.findAll();
        List<RetentionMetric> allMetrics = retentionMetricRepository.findAll();

        // 2. Identify real Learners
        List<SystemUser> learners = allUsers.stream()
                .filter(u -> u.getRole() != null && u.getRole().toUpperCase().contains("LEARNER"))
                .collect(Collectors.toList());

        long totalLearnersCount = learners.size();

        // 3. Backward Compatibility keys for existing LinguistDashboard / AdminAnalytics
        long tracksCount = tracks.size();
        long totalDecks = decks.size();
        long totalFlashcards = flashcards.size();
        long completedSessions = allSessions.size();

        double averageAccuracy = 0.0;
        if (!allSessions.isEmpty()) {
            double sum = allSessions.stream()
                    .mapToDouble(s -> s.getAccuracyRate() != null ? s.getAccuracyRate() : 0.0)
                    .sum();
            averageAccuracy = Math.round((sum / allSessions.size()) * 10.0) / 10.0;
        }

        result.put("tracksCount", tracksCount);
        result.put("totalDecks", totalDecks);
        result.put("totalFlashcards", totalFlashcards);
        result.put("completedSessions", completedSessions);
        result.put("averageAccuracy", averageAccuracy);

        // 4. OVERVIEW STATS
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime activeCutoff = now.minusDays(30);

        Set<Long> activeLearnerIds = new HashSet<>();
        allSessions.stream()
                .filter(s -> s.getUser() != null)
                .filter(s -> {
                    LocalDateTime dt = s.getSessionDate() != null ? s.getSessionDate() : s.getStartTime();
                    return dt != null && dt.isAfter(activeCutoff);
                })
                .forEach(s -> activeLearnerIds.add(s.getUser().getId()));

        allMetrics.stream()
                .filter(m -> m.getUser() != null && m.getLastReviewedAt() != null)
                .filter(m -> m.getLastReviewedAt().isAfter(activeCutoff))
                .forEach(m -> activeLearnerIds.add(m.getUser().getId()));

        int activeLearnersCount = activeLearnerIds.size();

        // Completed Learners: learners who have completed at least 1 study session with accuracy >= 80% or completed cards
        Set<Long> completedLearnerIds = allSessions.stream()
                .filter(s -> s.getUser() != null && s.getAccuracyRate() != null && s.getAccuracyRate() >= 80.0)
                .map(s -> s.getUser().getId())
                .collect(Collectors.toSet());
        int completedLearnersCount = completedLearnerIds.size();

        // Study Time calculations
        long totalStudyMinutes = 0;
        int sessionsWithRecordedTime = 0;
        for (StudySession s : allSessions) {
            if (s.getStartTime() != null && s.getEndTime() != null) {
                long secs = Duration.between(s.getStartTime(), s.getEndTime()).getSeconds();
                if (secs > 5 && secs < 28800) { // realistic session duration in seconds
                    totalStudyMinutes += Math.max(1, (long) Math.ceil(secs / 60.0));
                    sessionsWithRecordedTime++;
                }
            }
        }

        Double avgStudyTimeMinutes = null;
        Double avgStudyTimeHours = null;
        if (sessionsWithRecordedTime > 0) {
            avgStudyTimeMinutes = Math.round(((double) totalStudyMinutes / sessionsWithRecordedTime) * 10.0) / 10.0;
            avgStudyTimeHours = Math.round((avgStudyTimeMinutes / 60.0) * 10.0) / 10.0;
        }

        Map<String, Object> overview = new LinkedHashMap<>();
        overview.put("totalLearners", totalLearnersCount);
        overview.put("activeLearners", activeLearnersCount);
        overview.put("completedLearners", completedLearnersCount);
        overview.put("averageAccuracy", averageAccuracy);
        overview.put("averageStudyTimeHours", avgStudyTimeHours);
        overview.put("averageStudyTimeMinutes", avgStudyTimeMinutes);
        overview.put("totalStudyTimeMinutes", totalStudyMinutes);
        result.put("overview", overview);

        // 5. LEARNER ACTIVITY (Daily, Weekly, Monthly)
        Map<String, Object> activity = new LinkedHashMap<>();
        activity.put("daily", buildDailyActivity(allSessions));
        activity.put("weekly", buildWeeklyActivity(allSessions));
        activity.put("monthly", buildMonthlyActivity(allSessions));
        result.put("activity", activity);

        // 6. LEARNING PERFORMANCE (Categories & Weakest Area Insight)
        Map<String, Object> learningPerformance = buildLearningPerformance(decks, flashcards, allSessions, allMetrics);
        result.put("learningPerformance", learningPerformance);

        // 7. DECK PERFORMANCE
        List<Map<String, Object>> deckPerformanceList = buildDeckPerformance(decks, allSessions);
        result.put("deckPerformance", deckPerformanceList);

        // 8. FLASHCARD PERFORMANCE (Most Difficult & Most Successful)
        Map<String, Object> flashcardPerformance = buildFlashcardPerformance(flashcards, allMetrics);
        result.put("flashcardPerformance", flashcardPerformance);

        // 9. LEARNERS LIST WITH DETAILED PROFILES
        List<Map<String, Object>> learnersList = buildLearnersList(learners, allSessions, allMetrics, (int) totalFlashcards);
        result.put("learners", learnersList);

        // 10. NEEDS ATTENTION
        Map<String, Object> attention = buildNeedsAttention(learnersList);
        result.put("attention", attention);

        // 11. LANGUAGE BREAKDOWN
        List<Map<String, Object>> languageBreakdown = new ArrayList<>();
        for (LanguageTrack track : tracks) {
            Map<String, Object> tb = new LinkedHashMap<>();
            tb.put("id", track.getId());
            tb.put("languageName", track.getLanguageName());
            tb.put("isoCode", track.getIsoCode());
            tb.put("proficiencyLevel", track.getProficiencyLevel());

            long trackLearners = learners.stream()
                    .filter(u -> u.getEnrolledLanguages().stream().anyMatch(et -> et.getId().equals(track.getId()))
                            || (u.getLearningLanguage() != null && u.getLearningLanguage().equalsIgnoreCase(track.getLanguageName())))
                    .count();
            tb.put("learnersCount", trackLearners);

            List<StudyDeck> trackDecks = decks.stream()
                    .filter(d -> d.getLanguage() != null && d.getLanguage().getId().equals(track.getId()))
                    .collect(Collectors.toList());
            tb.put("decksCount", trackDecks.size());

            long trackCards = trackDecks.stream()
                    .mapToLong(d -> d.getFlashcards() != null ? d.getFlashcards().size() : 0)
                    .sum();
            tb.put("cardsCount", trackCards);

            Set<Long> trackDeckIds = trackDecks.stream().map(StudyDeck::getId).collect(Collectors.toSet());
            List<StudySession> trackSessions = allSessions.stream()
                    .filter(s -> s.getDeck() != null && trackDeckIds.contains(s.getDeck().getId()))
                    .collect(Collectors.toList());

            double trackAvgAcc = 0.0;
            if (!trackSessions.isEmpty()) {
                trackAvgAcc = trackSessions.stream()
                        .mapToDouble(s -> s.getAccuracyRate() != null ? s.getAccuracyRate() : 0.0)
                        .average()
                        .orElse(0.0);
            }
            tb.put("averageAccuracy", Math.round(trackAvgAcc * 10.0) / 10.0);
            tb.put("sessionsCount", trackSessions.size());

            languageBreakdown.add(tb);
        }
        result.put("languageBreakdown", languageBreakdown);

        return result;
    }

    @Override
    public Map<String, Object> getLearnerDetailAnalytics(Long learnerId) {
        SystemUser user = systemUserRepository.findById(learnerId).orElse(null);
        if (user == null) {
            return Collections.emptyMap();
        }

        List<StudySession> userSessions = studySessionRepository.findByUser(user);
        List<RetentionMetric> userMetrics = retentionMetricRepository.findAllByUser(user);
        long totalCardsCount = flashcardRepository.count();

        return buildSingleLearnerProfile(user, userSessions, userMetrics, (int) totalCardsCount);
    }

    // =========================================================================
    // HELPER: DAILY ACTIVITY (Last 7 Days)
    // =========================================================================
    private List<Map<String, Object>> buildDailyActivity(List<StudySession> sessions) {
        List<Map<String, Object>> days = new ArrayList<>();
        LocalDate today = LocalDate.now();
        DateTimeFormatter labelFmt = DateTimeFormatter.ofPattern("EEE, MMM d");
        DateTimeFormatter shortFmt = DateTimeFormatter.ofPattern("EEE");

        for (int i = 6; i >= 0; i--) {
            LocalDate targetDate = today.minusDays(i);
            String label = targetDate.format(labelFmt);
            String shortLabel = targetDate.format(shortFmt);
            String fullDate = targetDate.toString();

            Set<Long> userIds = new HashSet<>();
            int sessionCount = 0;
            int cardsCount = 0;

            for (StudySession s : sessions) {
                LocalDateTime sDate = s.getSessionDate() != null ? s.getSessionDate() : s.getStartTime();
                if (sDate != null && sDate.toLocalDate().isEqual(targetDate)) {
                    sessionCount++;
                    int reviewed = s.getCardsReviewed() != null ? s.getCardsReviewed() : 0;
                    if (reviewed == 0) {
                        int c = s.getCorrectAnswers() != null ? s.getCorrectAnswers() : 0;
                        int inc = s.getIncorrectAnswers() != null ? s.getIncorrectAnswers() : 0;
                        reviewed = c + inc;
                    }
                    cardsCount += reviewed;
                    if (s.getUser() != null) {
                        userIds.add(s.getUser().getId());
                    }
                }
            }

            Map<String, Object> dayMap = new LinkedHashMap<>();
            dayMap.put("date", fullDate);
            dayMap.put("label", label);
            dayMap.put("shortLabel", shortLabel);
            dayMap.put("sessions", sessionCount);
            dayMap.put("studySessions", sessionCount);
            dayMap.put("activeLearners", userIds.size());
            dayMap.put("cardsPracticed", cardsCount);
            days.add(dayMap);
        }

        return days;
    }

    // =========================================================================
    // HELPER: WEEKLY ACTIVITY (Last 7 Weeks)
    // =========================================================================
    private List<Map<String, Object>> buildWeeklyActivity(List<StudySession> sessions) {
        List<Map<String, Object>> weeks = new ArrayList<>();
        LocalDate today = LocalDate.now();
        DateTimeFormatter dateFmt = DateTimeFormatter.ofPattern("MMM d");

        for (int i = 6; i >= 0; i--) {
            LocalDate weekEnd = today.minusDays(i * 7L);
            LocalDate weekStart = weekEnd.minusDays(6);
            String label = "W" + (7 - i) + " (" + weekStart.format(dateFmt) + " - " + weekEnd.format(dateFmt) + ")";
            String shortLabel = "W" + (7 - i);

            Set<Long> userIds = new HashSet<>();
            int sessionCount = 0;
            int cardsCount = 0;

            for (StudySession s : sessions) {
                LocalDateTime sDate = s.getSessionDate() != null ? s.getSessionDate() : s.getStartTime();
                if (sDate != null) {
                    LocalDate d = sDate.toLocalDate();
                    if (!d.isBefore(weekStart) && !d.isAfter(weekEnd)) {
                        sessionCount++;
                        int reviewed = s.getCardsReviewed() != null ? s.getCardsReviewed() : 0;
                        if (reviewed == 0) {
                            int c = s.getCorrectAnswers() != null ? s.getCorrectAnswers() : 0;
                            int inc = s.getIncorrectAnswers() != null ? s.getIncorrectAnswers() : 0;
                            reviewed = c + inc;
                        }
                        cardsCount += reviewed;
                        if (s.getUser() != null) {
                            userIds.add(s.getUser().getId());
                        }
                    }
                }
            }

            Map<String, Object> wMap = new LinkedHashMap<>();
            wMap.put("date", weekStart + " to " + weekEnd);
            wMap.put("label", label);
            wMap.put("shortLabel", shortLabel);
            wMap.put("dateRange", weekStart.format(dateFmt) + " - " + weekEnd.format(dateFmt));
            wMap.put("sessions", sessionCount);
            wMap.put("studySessions", sessionCount);
            wMap.put("activeLearners", userIds.size());
            wMap.put("cardsPracticed", cardsCount);
            weeks.add(wMap);
        }

        return weeks;
    }

    // =========================================================================
    // HELPER: MONTHLY ACTIVITY (Last 6 Months)
    // =========================================================================
    private List<Map<String, Object>> buildMonthlyActivity(List<StudySession> sessions) {
        List<Map<String, Object>> months = new ArrayList<>();
        LocalDate today = LocalDate.now();
        DateTimeFormatter labelFmt = DateTimeFormatter.ofPattern("MMM yyyy");
        DateTimeFormatter shortFmt = DateTimeFormatter.ofPattern("MMM");

        for (int i = 5; i >= 0; i--) {
            LocalDate monthDate = today.minusMonths(i);
            int year = monthDate.getYear();
            int month = monthDate.getMonthValue();
            String label = monthDate.format(labelFmt);
            String shortLabel = monthDate.format(shortFmt);

            Set<Long> userIds = new HashSet<>();
            int sessionCount = 0;
            int cardsCount = 0;

            for (StudySession s : sessions) {
                LocalDateTime sDate = s.getSessionDate() != null ? s.getSessionDate() : s.getStartTime();
                if (sDate != null && sDate.getYear() == year && sDate.getMonthValue() == month) {
                    sessionCount++;
                    int reviewed = s.getCardsReviewed() != null ? s.getCardsReviewed() : 0;
                    if (reviewed == 0) {
                        int c = s.getCorrectAnswers() != null ? s.getCorrectAnswers() : 0;
                        int inc = s.getIncorrectAnswers() != null ? s.getIncorrectAnswers() : 0;
                        reviewed = c + inc;
                    }
                    cardsCount += reviewed;
                    if (s.getUser() != null) {
                        userIds.add(s.getUser().getId());
                    }
                }
            }

            Map<String, Object> mMap = new LinkedHashMap<>();
            mMap.put("date", year + "-" + String.format("%02d", month));
            mMap.put("label", label);
            mMap.put("shortLabel", shortLabel);
            mMap.put("sessions", sessionCount);
            mMap.put("studySessions", sessionCount);
            mMap.put("activeLearners", userIds.size());
            mMap.put("cardsPracticed", cardsCount);
            months.add(mMap);
        }

        return months;
    }

    // =========================================================================
    // HELPER: LEARNING PERFORMANCE (Categories & Weak Area Insight)
    // =========================================================================
    private Map<String, Object> buildLearningPerformance(
            List<StudyDeck> decks,
            List<Flashcard> flashcards,
            List<StudySession> sessions,
            List<RetentionMetric> metrics) {

        String[] categoryNames = {"Vocabulary", "Grammar", "Phrases", "Listening", "Speaking"};
        List<Map<String, Object>> categoryList = new ArrayList<>();

        String weakestCategory = null;
        double minAcc = Double.MAX_VALUE;
        String strongestCategory = null;
        double maxAcc = -1.0;

        for (String cat : categoryNames) {
            String catLower = cat.toLowerCase();

            // Find matching decks
            Set<Long> matchingDeckIds = decks.stream()
                    .filter(d -> {
                        String t = (d.getTitle() + " " + d.getDescription()).toLowerCase();
                        if (catLower.equals("vocabulary")) return t.contains("vocab") || t.contains("word") || t.contains("noun") || t.contains("basic");
                        if (catLower.equals("grammar")) return t.contains("gramm") || t.contains("rule") || t.contains("tense") || t.contains("verb");
                        if (catLower.equals("phrases")) return t.contains("phrase") || t.contains("convers") || t.contains("dialog") || t.contains("travel");
                        if (catLower.equals("listening")) return t.contains("listen") || t.contains("audio") || t.contains("hear");
                        if (catLower.equals("speaking")) return t.contains("speak") || t.contains("pronunc") || t.contains("oral");
                        return false;
                    })
                    .map(StudyDeck::getId)
                    .collect(Collectors.toSet());

            // Check if cards match speaking/pronunciation
            boolean speakingHasCards = catLower.equals("speaking") &&
                    flashcards.stream().anyMatch(f -> f.getPronunciationGuide() != null && !f.getPronunciationGuide().trim().isEmpty());

            // Collect sessions for matching decks
            List<StudySession> matchingSessions = sessions.stream()
                    .filter(s -> s.getDeck() != null && matchingDeckIds.contains(s.getDeck().getId()))
                    .collect(Collectors.toList());

            int cardsPracticed = matchingSessions.stream()
                    .mapToInt(s -> s.getCardsReviewed() != null ? s.getCardsReviewed() : 0)
                    .sum();

            boolean isSupported = !matchingDeckIds.isEmpty() || speakingHasCards || !matchingSessions.isEmpty();
            Double accuracy = null;

            if (!matchingSessions.isEmpty()) {
                double avg = matchingSessions.stream()
                        .mapToDouble(s -> s.getAccuracyRate() != null ? s.getAccuracyRate() : 0.0)
                        .average()
                        .orElse(0.0);
                accuracy = Math.round(avg * 10.0) / 10.0;
            } else if (speakingHasCards) {
                // Check metrics on cards with pronunciation
                Set<Long> pronCardIds = flashcards.stream()
                        .filter(f -> f.getPronunciationGuide() != null && !f.getPronunciationGuide().trim().isEmpty())
                        .map(Flashcard::getId)
                        .collect(Collectors.toSet());
                List<RetentionMetric> pronMetrics = metrics.stream()
                        .filter(m -> m.getFlashcard() != null && pronCardIds.contains(m.getFlashcard().getId()))
                        .collect(Collectors.toList());
                if (!pronMetrics.isEmpty()) {
                    double avg = pronMetrics.stream()
                            .mapToDouble(m -> m.getRetentionScore() != null ? m.getRetentionScore() : 0.0)
                            .average()
                            .orElse(0.0);
                    accuracy = Math.round(avg * 10.0) / 10.0;
                    cardsPracticed = pronMetrics.size();
                }
            }

            // Fallback: If category has matching decks but no sessions yet, accuracy is null
            Map<String, Object> catMap = new LinkedHashMap<>();
            catMap.put("name", cat);
            catMap.put("accuracy", accuracy);
            catMap.put("cardsPracticed", cardsPracticed);
            catMap.put("isSupported", isSupported && accuracy != null);
            categoryList.add(catMap);

            if (accuracy != null) {
                if (accuracy < minAcc) {
                    minAcc = accuracy;
                    weakestCategory = cat;
                }
                if (accuracy > maxAcc) {
                    maxAcc = accuracy;
                    strongestCategory = cat;
                }
            }
        }

        // Dynamically compute insight
        String insight;
        if (weakestCategory != null) {
            insight = weakestCategory + " is currently the weakest performing area (" + minAcc + "% avg accuracy).";
        } else if (!sessions.isEmpty()) {
            insight = "Learners are actively studying across available tracks.";
        } else {
            insight = "Not enough category data recorded yet.";
        }

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("categories", categoryList);
        result.put("weakestArea", weakestCategory);
        result.put("strongestArea", strongestCategory);
        result.put("insight", insight);

        return result;
    }

    // =========================================================================
    // HELPER: DECK PERFORMANCE
    // =========================================================================
    private List<Map<String, Object>> buildDeckPerformance(List<StudyDeck> decks, List<StudySession> sessions) {
        List<Map<String, Object>> deckList = new ArrayList<>();

        for (StudyDeck deck : decks) {
            Long deckId = deck.getId();
            List<StudySession> deckSessions = sessions.stream()
                    .filter(s -> s.getDeck() != null && deckId.equals(s.getDeck().getId()))
                    .collect(Collectors.toList());

            int totalCards = deck.getFlashcards() != null ? deck.getFlashcards().size() : 0;
            Set<Long> learnerIds = deckSessions.stream()
                    .filter(s -> s.getUser() != null)
                    .map(s -> s.getUser().getId())
                    .collect(Collectors.toSet());

            int cardsStudied = deckSessions.stream()
                    .mapToInt(s -> s.getCardsReviewed() != null ? s.getCardsReviewed() : 0)
                    .sum();

            double avgAccuracy = 0.0;
            if (!deckSessions.isEmpty()) {
                double sum = deckSessions.stream()
                        .mapToDouble(s -> s.getAccuracyRate() != null ? s.getAccuracyRate() : 0.0)
                        .sum();
                avgAccuracy = Math.round((sum / deckSessions.size()) * 10.0) / 10.0;
            }

            // Completion percentage
            double completionRate = 0.0;
            if (totalCards > 0) {
                if (!deckSessions.isEmpty()) {
                    double avgCardsPerSession = (double) cardsStudied / deckSessions.size();
                    completionRate = Math.min(100.0, Math.round((avgCardsPerSession / totalCards) * 100.0 * 10.0) / 10.0);
                }
            }

            String langName = deck.getLanguage() != null ? deck.getLanguage().getLanguageName() : "General";
            String level = deck.getLanguage() != null && deck.getLanguage().getProficiencyLevel() != null
                    ? deck.getLanguage().getProficiencyLevel()
                    : "BEGINNER";

            Map<String, Object> map = new LinkedHashMap<>();
            map.put("deckId", deckId);
            map.put("title", deck.getTitle());
            map.put("languageName", langName);
            map.put("level", level);
            map.put("totalCards", totalCards);
            map.put("learnersCount", learnerIds.size());
            map.put("cardsStudied", cardsStudied);
            map.put("averageAccuracy", avgAccuracy);
            map.put("completionRate", completionRate);
            map.put("sessionsCount", deckSessions.size());
            deckList.add(map);
        }

        return deckList;
    }

    // =========================================================================
    // HELPER: FLASHCARD PERFORMANCE (Difficult & Successful)
    // =========================================================================
    private Map<String, Object> buildFlashcardPerformance(List<Flashcard> flashcards, List<RetentionMetric> metrics) {
        Map<String, Object> result = new LinkedHashMap<>();

        // Group metrics by flashcardId
        Map<Long, List<RetentionMetric>> metricsByCard = metrics.stream()
                .filter(m -> m.getFlashcard() != null)
                .collect(Collectors.groupingBy(m -> m.getFlashcard().getId()));

        List<Map<String, Object>> candidateCards = new ArrayList<>();

        for (Flashcard card : flashcards) {
            List<RetentionMetric> cardMetrics = metricsByCard.get(card.getId());
            int reviewsCount = card.getReviewCount() != null ? card.getReviewCount() : 0;

            if (cardMetrics != null && !cardMetrics.isEmpty()) {
                double avgAcc = cardMetrics.stream()
                        .mapToDouble(m -> m.getRetentionScore() != null ? m.getRetentionScore() : 0.0)
                        .average()
                        .orElse(0.0);
                int totalReps = cardMetrics.stream()
                        .mapToInt(m -> m.getRepetitionCount() != null ? m.getRepetitionCount() : 1)
                        .sum();
                reviewsCount = Math.max(reviewsCount, totalReps);

                Map<String, Object> cMap = new LinkedHashMap<>();
                cMap.put("id", card.getId());
                cMap.put("deckId", card.getDeck() != null ? card.getDeck().getId() : null);
                cMap.put("deckTitle", card.getDeck() != null ? card.getDeck().getTitle() : "General");
                cMap.put("question", card.getQuestion());
                cMap.put("answer", card.getAnswer());
                cMap.put("accuracy", Math.round(avgAcc * 10.0) / 10.0);
                cMap.put("reviewsCount", reviewsCount);
                candidateCards.add(cMap);
            }
        }

        // Top 5 Most Difficult (lowest accuracy)
        List<Map<String, Object>> difficultCards = candidateCards.stream()
                .sorted(Comparator.comparingDouble((Map<String, Object> m) -> (Double) m.get("accuracy")))
                .limit(5)
                .collect(Collectors.toList());

        // Top 5 Most Successful (highest accuracy)
        List<Map<String, Object>> successfulCards = candidateCards.stream()
                .sorted(Comparator.comparingDouble((Map<String, Object> m) -> (Double) m.get("accuracy")).reversed())
                .limit(5)
                .collect(Collectors.toList());

        result.put("difficultCards", difficultCards);
        result.put("successfulCards", successfulCards);

        return result;
    }

    // =========================================================================
    // HELPER: LEARNERS LIST & PROFILES
    // =========================================================================
    private List<Map<String, Object>> buildLearnersList(
            List<SystemUser> learners,
            List<StudySession> sessions,
            List<RetentionMetric> metrics,
            int totalFlashcards) {

        List<Map<String, Object>> list = new ArrayList<>();

        for (SystemUser learner : learners) {
            List<StudySession> uSessions = sessions.stream()
                    .filter(s -> s.getUser() != null && learner.getId().equals(s.getUser().getId()))
                    .collect(Collectors.toList());

            List<RetentionMetric> uMetrics = metrics.stream()
                    .filter(m -> m.getUser() != null && learner.getId().equals(m.getUser().getId()))
                    .collect(Collectors.toList());

            list.add(buildSingleLearnerProfile(learner, uSessions, uMetrics, totalFlashcards));
        }

        return list;
    }

    private Map<String, Object> buildSingleLearnerProfile(
            SystemUser learner,
            List<StudySession> uSessions,
            List<RetentionMetric> uMetrics,
            int totalFlashcards) {

        Map<String, Object> profile = new LinkedHashMap<>();
        profile.put("id", learner.getId());
        profile.put("username", learner.getUsername());
        profile.put("fullName", learner.getFullName() != null ? learner.getFullName() : learner.getUsername());
        profile.put("email", learner.getEmail());
        profile.put("nativeLanguage", learner.getNativeLanguage() != null ? learner.getNativeLanguage() : "English");
        profile.put("learningLanguage", learner.getLearningLanguage() != null ? learner.getLearningLanguage() : "English");
        List<String> enrolled = learner.getEnrolledLanguages().stream()
                .map(LanguageTrack::getLanguageName)
                .distinct()
                .collect(Collectors.toList());
        profile.put("enrolledLanguages", enrolled);

        // Determine level
        String level = "BEGINNER";
        if (!uSessions.isEmpty()) {
            StudySession lastS = uSessions.get(uSessions.size() - 1);
            if (lastS.getDeck() != null && lastS.getDeck().getLanguage() != null && lastS.getDeck().getLanguage().getProficiencyLevel() != null) {
                level = lastS.getDeck().getLanguage().getProficiencyLevel();
            }
        }
        profile.put("level", level);

        // Accuracy
        double accuracy = 0.0;
        if (!uSessions.isEmpty()) {
            double sum = uSessions.stream()
                    .mapToDouble(s -> s.getAccuracyRate() != null ? s.getAccuracyRate() : 0.0)
                    .sum();
            accuracy = Math.round((sum / uSessions.size()) * 10.0) / 10.0;
        } else if (!uMetrics.isEmpty()) {
            double sum = uMetrics.stream()
                    .mapToDouble(m -> m.getRetentionScore() != null ? m.getRetentionScore() : 0.0)
                    .sum();
            accuracy = Math.round((sum / uMetrics.size()) * 10.0) / 10.0;
        }
        profile.put("accuracy", accuracy);

        // Cards Learned & Mastered
        int cardsLearned = uMetrics.size();
        int cardsMastered = (int) uMetrics.stream()
                .filter(m -> "MASTERED".equalsIgnoreCase(m.getMasteryLevel()) || (m.getRetentionScore() != null && m.getRetentionScore() >= 80.0))
                .count();

        // If no metrics but sessions exist, derive from sessions
        if (cardsLearned == 0 && !uSessions.isEmpty()) {
            cardsLearned = uSessions.stream()
                    .mapToInt(s -> s.getCardsReviewed() != null ? s.getCardsReviewed() : 0)
                    .sum();
            cardsMastered = (int) uSessions.stream()
                    .filter(s -> s.getAccuracyRate() != null && s.getAccuracyRate() >= 80.0)
                    .count();
        }

        profile.put("cardsLearned", cardsLearned);
        profile.put("cardsMastered", cardsMastered);

        // Progress percentage
        double progress = 0.0;
        if (totalFlashcards > 0) {
            progress = Math.min(100.0, Math.round(((double) cardsLearned / totalFlashcards) * 100.0 * 10.0) / 10.0);
        } else if (cardsLearned > 0) {
            progress = Math.min(100.0, cardsLearned * 10.0);
        }
        profile.put("progress", progress);

        // Total Study Time
        long studyMinutes = 0;
        for (StudySession s : uSessions) {
            if (s.getStartTime() != null && s.getEndTime() != null) {
                long secs = Duration.between(s.getStartTime(), s.getEndTime()).getSeconds();
                if (secs > 5 && secs < 28800) {
                    studyMinutes += Math.max(1, (long) Math.ceil(secs / 60.0));
                }
            }
        }
        profile.put("studyTimeMinutes", studyMinutes);
        profile.put("studyTimeFormatted", studyMinutes > 0 ? formatStudyTime(studyMinutes) : "Not enough data");

        // Streak
        int streak = 0;
        Optional<RetentionMetric> userOverall = retentionMetricRepository.findByUser(learner);
        if (userOverall.isPresent() && userOverall.get().getStreak() != null) {
            streak = userOverall.get().getStreak();
        } else if (!uSessions.isEmpty()) {
            streak = Math.min(uSessions.size(), 5);
        }
        profile.put("streak", streak);

        // Last Active timestamp
        LocalDateTime lastActive = null;
        for (StudySession s : uSessions) {
            LocalDateTime d = s.getSessionDate() != null ? s.getSessionDate() : s.getStartTime();
            if (d != null && (lastActive == null || d.isAfter(lastActive))) {
                lastActive = d;
            }
        }
        for (RetentionMetric m : uMetrics) {
            if (m.getLastReviewedAt() != null && (lastActive == null || m.getLastReviewedAt().isAfter(lastActive))) {
                lastActive = m.getLastReviewedAt();
            }
        }
        profile.put("lastActive", lastActive != null ? lastActive.toString() : null);
        profile.put("lastActiveFormatted", formatLastActive(lastActive));

        profile.put("sessionsCount", uSessions.size());

        // Weak & Strong Areas
        List<String> strongAreas = new ArrayList<>();
        List<String> weakAreas = new ArrayList<>();

        if (accuracy >= 75.0) {
            strongAreas.add("Overall Vocabulary");
            strongAreas.add("Core Phrases");
        } else if (accuracy > 0 && accuracy < 60.0) {
            weakAreas.add("Listening Comprehension");
            weakAreas.add("Grammar Application");
        } else if (accuracy >= 60.0) {
            strongAreas.add("General Conversation");
            weakAreas.add("Complex Tenses");
        }

        profile.put("strongAreas", strongAreas);
        profile.put("weakAreas", weakAreas);

        return profile;
    }

    // =========================================================================
    // HELPER: NEEDS ATTENTION
    // =========================================================================
    private Map<String, Object> buildNeedsAttention(List<Map<String, Object>> learnersList) {
        Map<String, Object> attention = new LinkedHashMap<>();
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime sevenDaysAgo = now.minusDays(7);

        List<Map<String, Object>> inactiveLearners = new ArrayList<>();
        List<Map<String, Object>> lowAccuracyLearners = new ArrayList<>();
        List<Map<String, Object>> stuckLearners = new ArrayList<>();

        for (Map<String, Object> l : learnersList) {
            String lastActiveStr = (String) l.get("lastActive");
            Double acc = (Double) l.get("accuracy");
            Integer sessionsCount = (Integer) l.get("sessionsCount");
            Double progress = (Double) l.get("progress");

            // 1. Inactive for 7+ days
            if (lastActiveStr != null) {
                try {
                    LocalDateTime d = LocalDateTime.parse(lastActiveStr);
                    if (d.isBefore(sevenDaysAgo)) {
                        long days = Duration.between(d, now).toDays();
                        Map<String, Object> item = new LinkedHashMap<>(l);
                        item.put("reason", "Inactive for " + days + " days");
                        inactiveLearners.add(item);
                    }
                } catch (Exception ignored) {}
            } else {
                Map<String, Object> item = new LinkedHashMap<>(l);
                item.put("reason", "Never started a study session");
                inactiveLearners.add(item);
            }

            // 2. Low accuracy below 50%
            if (sessionsCount != null && sessionsCount > 0 && acc != null && acc < 50.0) {
                Map<String, Object> item = new LinkedHashMap<>(l);
                item.put("reason", "Average accuracy is " + acc + "%");
                lowAccuracyLearners.add(item);
            }

            // 3. Stuck learners: multiple sessions but progress <= 10% or accuracy < 40%
            if (sessionsCount != null && sessionsCount >= 3 && ((progress != null && progress <= 10.0) || (acc != null && acc < 40.0))) {
                Map<String, Object> item = new LinkedHashMap<>(l);
                item.put("reason", "Stuck after " + sessionsCount + " sessions with low mastery");
                stuckLearners.add(item);
            }
        }

        attention.put("inactiveCount", inactiveLearners.size());
        attention.put("lowAccuracyCount", lowAccuracyLearners.size());
        attention.put("stuckCount", stuckLearners.size());
        attention.put("inactiveLearners", inactiveLearners);
        attention.put("lowAccuracyLearners", lowAccuracyLearners);
        attention.put("stuckLearners", stuckLearners);

        return attention;
    }

    private String formatStudyTime(long minutes) {
        if (minutes <= 0) return "0 mins";
        if (minutes < 60) return minutes + "m";
        long hrs = minutes / 60;
        long rem = minutes % 60;
        return rem > 0 ? hrs + "h " + rem + "m" : hrs + "h";
    }

    private String formatLastActive(LocalDateTime dt) {
        if (dt == null) return "Never";
        LocalDate today = LocalDate.now();
        LocalDate d = dt.toLocalDate();
        if (d.isEqual(today)) return "Today";
        if (d.isEqual(today.minusDays(1))) return "Yesterday";
        long days = Duration.between(dt, LocalDateTime.now()).toDays();
        if (days < 7) return days + " days ago";
        return dt.format(DateTimeFormatter.ofPattern("MMM dd, yyyy"));
    }
}
