import React, { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import "./ProgressDashboard.css";

/**
 * ProgressDashboard: User Dashboard Progress Section
 *
 * Implements the LangLoop Progress hierarchy:
 * 1. PROGRESS Header
 * 2. Overall Learning Progress (Prominent card, dynamic % & progress bar, supporting text)
 * 3. Your Decks (Title, language/level, % completed, dynamic bar, completed/total cards, action)
 * 4. Learning Stats (Total Cards, Learned, Mastered, Need Practice)
 * 5. Study Activity — Last 7 Days (Mon - Sun real activity chart, or empty state)
 * 6. Streak (Real streak below weekly activity chart, motivational message when meaningful)
 * 7. Achievements (First Deck, 100 Cards, 7 Day Streak, 90% Quiz Score - real unlock states)
 *
 * Clearly answers:
 * 1. What did I learn? (Learned / Mastered / Deck progress)
 * 2. How much have I completed? (Overall Progress / Deck progress %)
 * 3. What should I practice next? (Need Practice / In-progress deck / Next to Practice)
 */
export default function ProgressDashboard({
  id = "progress-section",
  decks = [],
  stats = {},
  retentionMetrics = [],
  userSessions = [],
  dueCardsCount = 0,
  loading = false,
  error = "",
  onRetry,
  isTamil = false,
}) {
  const navigate = useNavigate();

  // Normalize input datasets safely
  const safeDecks = useMemo(() => (Array.isArray(decks) ? decks : []), [decks]);
  const safeMetrics = useMemo(
    () => (Array.isArray(retentionMetrics) ? retentionMetrics : []),
    [retentionMetrics]
  );
  const safeSessions = useMemo(
    () => (Array.isArray(userSessions) ? userSessions : []),
    [userSessions]
  );

  // ---------------------------------------------------------------------------
  // 1. Calculate Real Per-Deck Progress & Aggregate Completion
  // ---------------------------------------------------------------------------
  const { computedDecks, totalDeckCards, totalCompletedCards } = useMemo(() => {
    let sumTotalCards = 0;
    let sumCompletedCards = 0;

    const list = safeDecks.map((deck) => {
      const cards = deck.flashcards || deck.cards || [];
      const deckCardCount = cards.length || deck.flashcardCount || deck.cardCount || 0;
      sumTotalCards += deckCardCount;

      const cardIdSet = new Set(cards.map((c) => c?.id).filter(Boolean));

      // Filter retention metrics corresponding to this deck's flashcards
      const deckMetrics = safeMetrics.filter((m) => {
        const cId = m?.flashcard?.id || m?.flashcardId;
        const dId = m?.flashcard?.deck?.id || m?.deckId;
        if (cId && cardIdSet.has(cId)) return true;
        if (dId && String(dId) === String(deck.id)) return true;
        return false;
      });

      // Real completed/learned cards in this deck from retention metrics
      let completedInDeck = deckMetrics.filter((m) => {
        const rep = m?.repetitionCount || 0;
        const score = m?.retentionScore || 0;
        const lvl = (m?.masteryLevel || "").toUpperCase();
        return rep > 0 || score > 0 || (lvl && lvl !== "NEW");
      }).length;

      // Fallback: if card metrics not found, check real session reviews for this deck
      if (completedInDeck === 0 && deckCardCount > 0) {
        const deckSessions = safeSessions.filter(
          (s) => (s?.deck?.id || s?.deckId) === deck.id
        );
        if (deckSessions.length > 0) {
          const reviewedCount = deckSessions.reduce(
            (acc, s) => acc + (s.cardsReviewed || s.totalCardsReviewed || 0),
            0
          );
          completedInDeck = Math.min(deckCardCount, reviewedCount);
        }
      }

      sumCompletedCards += completedInDeck;

      // Percentage calculated only from real available completion data
      const pct =
        deckCardCount > 0
          ? Math.min(100, Math.round((completedInDeck / deckCardCount) * 100))
          : 0;

      // Real average retention score for this deck
      let deckAvgRetention = 0;
      if (deckMetrics.length > 0) {
        const totalScore = deckMetrics.reduce((acc, m) => acc + (m.retentionScore || 0), 0);
        deckAvgRetention = Math.round(totalScore / deckMetrics.length);
      }

      const rawLang =
        deck.language?.languageName ||
        deck.language?.name ||
        deck.languageName ||
        (isTamil ? "ஆங்கிலம்" : "English");

      const rawLevel =
        deck.difficultyLevel ||
        deck.language?.difficultyLevel ||
        deck.level ||
        "Beginner";

      return {
        ...deck,
        totalCards: deckCardCount,
        completedCards: completedInDeck,
        pct,
        avgRetention: deckAvgRetention,
        languageName: rawLang,
        difficultyLevel: rawLevel,
      };
    });

    return {
      computedDecks: list,
      totalDeckCards: sumTotalCards,
      totalCompletedCards: sumCompletedCards,
    };
  }, [safeDecks, safeMetrics, safeSessions, isTamil]);

  // ---------------------------------------------------------------------------
  // 2. Learning Stats (Total Cards, Learned, Mastered, Need Practice) & Overall %
  // ---------------------------------------------------------------------------
  const { totalCards, learnedCards, masteredCards, needPracticeCards, overallPct } =
    useMemo(() => {
      // Total cards across all user decks or from backend stats
      const total =
        stats?.totalFlashcards > 0
          ? stats.totalFlashcards
          : Math.max(totalDeckCards, 0);

      // Learned: cards that learner has successfully learned/practiced
      let learnedCount = 0;
      if (safeMetrics.length > 0) {
        learnedCount = safeMetrics.filter((m) => {
          const rep = m?.repetitionCount || 0;
          const score = m?.retentionScore || 0;
          const lvl = (m?.masteryLevel || "").toUpperCase();
          return rep > 0 || score > 0 || (lvl && lvl !== "NEW");
        }).length;
      } else if (totalCompletedCards > 0) {
        learnedCount = totalCompletedCards;
      } else if (stats?.cardsStudied > 0) {
        learnedCount = Math.min(total, stats.cardsStudied);
      }

      // Mastered: cards that repeatedly answer correctly and reached SRS mastery (masteryLevel === 'MASTERED' or score >= 80)
      let masteredCount = 0;
      if (safeMetrics.length > 0) {
        masteredCount = safeMetrics.filter((m) => {
          const lvl = (m?.masteryLevel || "").toUpperCase();
          const score = m?.retentionScore || 0;
          return lvl === "MASTERED" || score >= 80;
        }).length;
      } else if (stats?.masteredCards > 0) {
        masteredCount = Math.min(total, stats.masteredCards);
      }

      // Need Practice: cards requiring additional practice according to progress/SRS/mastery data
      let practiceCount = 0;
      if (safeMetrics.length > 0) {
        practiceCount = safeMetrics.filter((m) => {
          const lvl = (m?.masteryLevel || "").toUpperCase();
          const score = m?.retentionScore || 0;
          return lvl === "LEARNING" || lvl === "REVIEW" || (score > 0 && score < 80);
        }).length;
      }
      const effectiveDue =
        stats?.dueCount !== undefined && stats?.dueCount !== null
          ? stats.dueCount
          : dueCardsCount;
      if (effectiveDue > 0) {
        practiceCount = Math.max(practiceCount, effectiveDue);
      }

      // Overall progress percentage calculated from real user completion data
      const pct =
        total > 0
          ? Math.min(100, Math.round((Math.max(learnedCount, totalCompletedCards) / total) * 100))
          : 0;

      return {
        totalCards: total,
        learnedCards: learnedCount,
        masteredCards: masteredCount,
        needPracticeCards: practiceCount,
        overallPct: pct,
      };
    }, [stats, totalDeckCards, totalCompletedCards, safeMetrics, dueCardsCount]);

  // ---------------------------------------------------------------------------
  // 3. What should I practice next? (Prioritized Deck Recommendation)
  // ---------------------------------------------------------------------------
  const nextRecommendedDeck = useMemo(() => {
    // 1. In-progress deck closest to 100%
    const inProgress = computedDecks
      .filter((d) => d.pct > 0 && d.pct < 100)
      .sort((a, b) => b.pct - a.pct);
    if (inProgress.length > 0) return inProgress[0];

    // 2. Unstarted deck with available flashcards
    const unstarted = computedDecks.find((d) => d.pct === 0 && d.totalCards > 0);
    if (unstarted) return unstarted;

    // 3. First available deck
    if (computedDecks.length > 0) return computedDecks[0];

    return null;
  }, [computedDecks]);

  // ---------------------------------------------------------------------------
  // 4. Weekly Study Activity — Last 7 Days (Mon - Sun, Real Data Only)
  // ---------------------------------------------------------------------------
  const { weeklyDays, weekTotalCards, hasWeeklyActivity } = useMemo(() => {
    const now = new Date();
    const dayOfWeek = now.getDay(); // 0 = Sun, 1 = Mon ...
    // Monday of the current week (Mon = 0, Tue = 1, ... Sun = 6)
    const monOffset = (dayOfWeek + 6) % 7;
    const mondayDate = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() - monOffset
    );

    const dayLabels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    const daysArr = [];

    for (let i = 0; i < 7; i++) {
      const d = new Date(
        mondayDate.getFullYear(),
        mondayDate.getMonth(),
        mondayDate.getDate() + i
      );
      const isToday = d.toDateString() === now.toDateString();
      daysArr.push({
        dateObj: d,
        label: dayLabels[i],
        dateFormatted: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
        isToday,
        count: 0,
      });
    }

    let totalThisWeek = 0;

    safeSessions.forEach((session) => {
      const rawDate = session.sessionDate || session.startTime || session.createdAt;
      if (!rawDate) return;
      const sessionDate = Array.isArray(rawDate)
        ? new Date(rawDate[0], rawDate[1] - 1, rawDate[2])
        : new Date(rawDate);

      if (isNaN(sessionDate.getTime())) return;

      const reviewed =
        Number(session.cardsReviewed || session.totalCardsReviewed) ||
        (session.correctAnswers ? Number(session.correctAnswers) : 1);

      daysArr.forEach((dayItem) => {
        // Group by user's local date
        if (
          sessionDate.getDate() === dayItem.dateObj.getDate() &&
          sessionDate.getMonth() === dayItem.dateObj.getMonth() &&
          sessionDate.getFullYear() === dayItem.dateObj.getFullYear()
        ) {
          dayItem.count += reviewed;
          totalThisWeek += reviewed;
        }
      });
    });

    const maxCount = Math.max(...daysArr.map((d) => d.count), 1);
    const hasActivity = totalThisWeek > 0;

    const calculatedDays = daysArr.map((d) => ({
      ...d,
      height: d.count > 0 ? `${Math.max(16, Math.round((d.count / maxCount) * 100))}%` : "6%",
    }));

    return {
      weeklyDays: calculatedDays,
      weekTotalCards: totalThisWeek,
      hasWeeklyActivity: hasActivity,
    };
  }, [safeSessions]);

  // ---------------------------------------------------------------------------
  // 5. Streak (Real data only, no fake streak)
  // ---------------------------------------------------------------------------
  const currentStreak = useMemo(() => {
    // 1. Check backend stats for daily streak
    const backendStreak = Number(stats?.dailyStreak || stats?.streak) || 0;
    if (backendStreak > 0) return backendStreak;

    // 2. Calculate consecutive study days ending today or yesterday from real sessions
    if (safeSessions.length === 0) return 0;

    const dateSet = new Set();
    safeSessions.forEach((session) => {
      const rawDate = session.sessionDate || session.startTime || session.createdAt;
      if (!rawDate) return;
      const d = Array.isArray(rawDate)
        ? new Date(rawDate[0], rawDate[1] - 1, rawDate[2])
        : new Date(rawDate);
      if (!isNaN(d.getTime())) {
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
          d.getDate()
        ).padStart(2, "0")}`;
        dateSet.add(key);
      }
    });

    if (dateSet.size === 0) return 0;

    const now = new Date();
    const todayKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(
      now.getDate()
    ).padStart(2, "0")}`;

    const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
    const yesterdayKey = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, "0")}-${String(
      yesterday.getDate()
    ).padStart(2, "0")}`;

    let streak = 0;
    let checkDate = dateSet.has(todayKey) ? now : dateSet.has(yesterdayKey) ? yesterday : null;

    if (!checkDate) return 0;

    while (checkDate) {
      const k = `${checkDate.getFullYear()}-${String(checkDate.getMonth() + 1).padStart(2, "0")}-${String(
        checkDate.getDate()
      ).padStart(2, "0")}`;
      if (dateSet.has(k)) {
        streak += 1;
        checkDate = new Date(checkDate.getFullYear(), checkDate.getMonth(), checkDate.getDate() - 1);
      } else {
        break;
      }
    }

    return streak;
  }, [stats, safeSessions]);

  // ---------------------------------------------------------------------------
  // 6. Achievements (Real Progress Rules Only — Never Faked)
  // ---------------------------------------------------------------------------
  const { achievements, unlockedCount } = useMemo(() => {
    // 1. First Deck Completed: At least one deck reaches 100% completion
    const isFirstDeckCompleted = computedDecks.some(
      (d) => d.totalCards > 0 && d.completedCards >= d.totalCards
    );
    const highestDeckPct = computedDecks.reduce((max, d) => Math.max(max, d.pct || 0), 0);

    // 2. 100 Cards Learned: Learner has learned at least 100 cards
    const is100Cards = learnedCards >= 100 || (stats?.cardsStudied || 0) >= 100;

    // 3. 7 Day Streak: Current streak reaches at least 7 consecutive study days
    const is7DayStreak = currentStreak >= 7;

    // 4. 90% Quiz Score: Learner achieved at least 90% in a real study session
    const highestAccuracy = safeSessions.reduce((max, s) => {
      const rate = s.accuracyRate != null ? Number(s.accuracyRate) : 0;
      return Math.max(max, rate);
    }, Number(stats?.accuracyRate) || 0);

    const has90Quiz =
      highestAccuracy >= 90 ||
      safeSessions.some((s) => (s.accuracyRate != null ? Number(s.accuracyRate) : 0) >= 90);

    const list = [
      {
        id: "first_deck",
        title: isTamil ? "முதல் தொகுப்பு முடிந்தது" : "First Deck Completed",
        desc: isTamil
          ? isFirstDeckCompleted
            ? "உங்கள் முதல் படிப்புக் தொகுப்பை 100% முடித்துவிட்டீர்கள்."
            : "ஏதேனும் ஒரு தொகுப்பை 100% முடித்து இந்த சாதனையைத் திறக்கவும்."
          : isFirstDeckCompleted
          ? "Successfully completed your first study deck."
          : "Complete any deck to 100% to unlock.",
        icon: "🏆",
        unlocked: isFirstDeckCompleted,
        progressText: isFirstDeckCompleted
          ? "100%"
          : `${highestDeckPct}% completed`,
      },
      {
        id: "100_cards",
        title: isTamil ? "100 அட்டைகள் கற்றவை" : "100 Cards Learned",
        desc: isTamil
          ? is100Cards
            ? "100-க்கும் மேற்பட்ட சொற்களைப் படித்து முடித்துவிட்டீர்கள்."
            : "அனைத்து தொகுப்புகளிலும் 100 அட்டைகளைக் கற்கவும்."
          : is100Cards
          ? "Learned 100 vocabulary cards across your decks."
          : "Practice 100 cards across all decks to unlock.",
        icon: "🧠",
        unlocked: is100Cards,
        progressText: is100Cards
          ? "100 / 100"
          : `${Math.min(learnedCards, 100)} / 100 cards`,
      },
      {
        id: "7_day_streak",
        title: isTamil ? "7 நாள் படிப்புத் தொடர்ச்சி" : "7 Day Streak",
        desc: isTamil
          ? is7DayStreak
            ? "தொடர்ந்து 7 நாட்கள் படித்து சிறந்த பழக்கத்தை நிலைநாட்டினீர்கள்."
            : "தொடர்ந்து 7 நாட்கள் படித்து பழக்கத்தை உருவாக்கவும்."
          : is7DayStreak
          ? "Maintained a consistent 7-day study streak."
          : "Study consistently for 7 days to unlock.",
        icon: "🔥",
        unlocked: is7DayStreak,
        progressText: is7DayStreak
          ? "7 / 7 Days"
          : `${Math.min(currentStreak, 7)} / 7 days`,
      },
      {
        id: "90_quiz",
        title: isTamil ? "90% வினாடி வினா மதிப்பெண்" : "90% Quiz Score",
        desc: isTamil
          ? has90Quiz
            ? "ஒரு படிப்பு அமர்வில் 90% அல்லது அதற்கு மேற்பட்ட துல்லியத்தை எட்டினீர்கள்."
            : "ஒரு அமர்வில் 90%+ துல்லியத்தை எட்டுங்கள்."
          : has90Quiz
          ? "Achieved 90%+ quiz accuracy in a study session."
          : "Score 90% or higher in a study session to unlock.",
        icon: "🎯",
        unlocked: has90Quiz,
        progressText: has90Quiz
          ? "High Score"
          : `${Math.round(highestAccuracy)}% / 90%`,
      },
    ];

    const unlocked = list.filter((a) => a.unlocked).length;
    return { achievements: list, unlockedCount: unlocked };
  }, [computedDecks, learnedCards, currentStreak, safeSessions, stats, isTamil]);

  // ---------------------------------------------------------------------------
  // 7. Loading State (Dark Smooth Shimmer Skeleton — No white flash)
  // ---------------------------------------------------------------------------
  if (loading && safeDecks.length === 0) {
    return (
      <section className="progress-dashboard-section" id={id}>
        <div id="progress" className="progress-anchor" />
        <div className="progress-glass-panel progress-skeleton-panel">
          <div className="progress-skeleton-shimmer skeleton-hero-box" />
          <div className="skeleton-grid-row">
            <div className="progress-skeleton-shimmer skeleton-card-box" />
            <div className="progress-skeleton-shimmer skeleton-card-box" />
            <div className="progress-skeleton-shimmer skeleton-card-box" />
            <div className="progress-skeleton-shimmer skeleton-card-box" />
          </div>
          <div className="skeleton-grid-row">
            <div className="progress-skeleton-shimmer skeleton-card-box" />
            <div className="progress-skeleton-shimmer skeleton-card-box" />
          </div>
        </div>
      </section>
    );
  }

  // ---------------------------------------------------------------------------
  // 8. Error State (Clear error with Retry)
  // ---------------------------------------------------------------------------
  if (error && safeDecks.length === 0) {
    return (
      <section className="progress-dashboard-section" id={id}>
        <div id="progress" className="progress-anchor" />
        <div className="progress-glass-panel progress-error-state-card">
          <div className="error-icon-circle" aria-hidden="true">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
          </div>
          <h3 className="empty-state-title">
            {isTamil ? "முன்னேற்றத் தரவை ஏற்ற முடியவில்லை" : "Unable to Load Learning Progress"}
          </h3>
          <p className="empty-state-desc">
            {error ||
              (isTamil
                ? "கற்றல் முன்னேற்றத் தகவலைப் பெறும்போது பிழை ஏற்பட்டது."
                : "There was a problem retrieving your study progress metrics.")}
          </p>
          {onRetry && (
            <button type="button" className="error-retry-btn" onClick={onRetry}>
              {isTamil ? "மீண்டும் முயற்சிக்கவும்" : "Retry Loading"}
            </button>
          )}
        </div>
      </section>
    );
  }

  // ---------------------------------------------------------------------------
  // 9. Main Progress Render (Strictly following the 7-section hierarchy)
  // ---------------------------------------------------------------------------
  return (
    <section className="progress-dashboard-section" id={id}>
      <div id="progress" className="progress-anchor" />

      {/* PROGRESS Section Header */}
      <div className="progress-main-header">
        <div className="progress-header-left">
          <span className="progress-badge-tag">
            <span className="progress-badge-dot" />
            {isTamil ? "கற்றல் முன்னேற்றம் மற்றும் தேர்ச்சி" : "LEARNING PROGRESS & MASTERY"}
          </span>
          <h2 className="progress-section-title">
            {isTamil ? "முன்னேற்றம்" : "PROGRESS"}
          </h2>
          <p className="progress-section-subtitle">
            {isTamil
              ? "உங்கள் கற்றல் நிலை, பாடத்திட்ட நிறைவு மற்றும் அடுத்த பயிற்சிகள்."
              : "Track what you learned, your overall completion, and what to practice next."}
          </p>
        </div>
      </div>

      {/* ======================================================================
          1. OVERALL LEARNING PROGRESS
          Prominent card with dynamic % and progress bar matching the percentage
      ====================================================================== */}
      <div className="progress-glass-panel overall-progress-hero-card">
        <div className="overall-hero-top-row">
          <div className="overall-hero-title-group">
            <div className="overall-hero-icon-box" aria-hidden="true">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                <polyline points="22 4 12 14.01 9 11.01" />
              </svg>
            </div>
            <div>
              <h3 className="overall-hero-heading">
                {isTamil ? "ஒட்டுமொத்த கற்றல் முன்னேற்றம்" : "Overall Learning Progress"}
              </h3>
              <p className="overall-hero-formula">
                {isTamil
                  ? "தேர்ந்தெடுக்கப்பட்ட கற்றல் உள்ளடக்கத்தில் உங்கள் ஒட்டுமொத்த நிறைவு."
                  : "Your overall completion across the selected learning content."}
              </p>
            </div>
          </div>

          <div className="overall-hero-percentage-wrap">
            <span className="overall-hero-percentage-number">{overallPct}%</span>
            <span className="overall-hero-percentage-label">
              {isTamil ? "முடிக்கப்பட்டது" : "Completed"}
            </span>
          </div>
        </div>

        {/* Dynamic Glowing Progress Bar */}
        <div className="overall-progress-bar-container">
          <div
            className="overall-progress-track"
            role="progressbar"
            aria-valuenow={overallPct}
            aria-valuemin="0"
            aria-valuemax="100"
            aria-label="Overall Learning Progress"
          >
            <div
              className="overall-progress-fill"
              style={{ width: `${overallPct}%` }}
            />
          </div>
        </div>

        {/* Real Content Breakdown Chips */}
        <div className="overall-hero-chips-row">
          <div className="overall-metric-chip">
            <span className="chip-accent-dot learned" />
            <span>
              {isTamil ? "கற்றவை:" : "Learned:"} <strong>{learnedCards}</strong> / {totalCards} {isTamil ? "அட்டைகள்" : "cards"}
            </span>
          </div>
          <div className="overall-metric-chip">
            <span className="chip-accent-dot mastered" />
            <span>
              {isTamil ? "தேர்ச்சி பெற்றவை:" : "Mastered:"} <strong>{masteredCards}</strong>
            </span>
          </div>
          <div className="overall-metric-chip">
            <span className="chip-icon">📚</span>
            <span>
              {isTamil ? "தொகுப்புகள்:" : "Decks:"} <strong>{computedDecks.length}</strong>
            </span>
          </div>
          {currentStreak > 0 && (
            <div className="overall-metric-chip">
              <span className="chip-icon">🔥</span>
              <span>
                {currentStreak} {isTamil ? "நாள் தொடர்ச்சி" : "Day Streak"}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* ======================================================================
          2. YOUR DECKS
          For every deck: Title, Language/level, %, Progress bar, Completed/total
      ====================================================================== */}
      <div className="progress-glass-panel decks-progress-subpanel">
        <div className="decks-progress-header">
          <div>
            <h3 className="decks-progress-title">
              {isTamil ? "உங்கள் தொகுப்புகள்" : "Your Decks"}
            </h3>
            <p className="decks-progress-subtitle">
              {isTamil
                ? "உங்கள் ஒவ்வொரு படிப்புத் தொகுப்பின் கற்றல் முன்னேற்றம் மற்றும் நிலை."
                : "Curriculum completion and practice status for every deck in your library."}
            </p>
          </div>
          {nextRecommendedDeck && (
            <button
              type="button"
              className="recommended-quick-jump-btn"
              onClick={() => navigate(`/study/${nextRecommendedDeck.id}`)}
              title={isTamil ? "அடுத்த பயிற்சியைத் தொடர்க" : "Continue with next recommended practice"}
            >
              <span>
                🎯 {isTamil ? "அடுத்த பயிற்சி:" : "Next to Practice:"}{" "}
                <strong>{nextRecommendedDeck.title}</strong>
              </span>
              <span className="btn-arrow-icon" aria-hidden="true">→</span>
            </button>
          )}
        </div>

        {computedDecks.length === 0 ? (
          <div className="decks-empty-box">
            <div className="decks-empty-icon" aria-hidden="true">📚</div>
            <h4 className="decks-empty-title">
              {isTamil
                ? "நீங்கள் இன்னும் எந்த தொகுப்புகளையும் தொடங்கவில்லை."
                : "You haven't started any decks yet."}
            </h4>
            <p className="decks-empty-desc">
              {isTamil
                ? "சொற்களஞ்சியத்தை உருவாக்க மற்றும் உங்கள் முன்னேற்றத்தைக் கண்காணிக்க ஒரு புதிய தொகுப்பைத் தொடங்குங்கள்."
                : "Explore our language catalog or create a custom deck to begin tracking your learning progress."}
            </p>
            <div className="decks-empty-actions">
              <button
                type="button"
                className="empty-action-primary"
                onClick={() => navigate("/decks")}
              >
                {isTamil ? "தொகுப்புகளை ஆராய்க" : "Explore Decks"}
              </button>
            </div>
          </div>
        ) : (
          <div className="decks-progress-grid">
            {computedDecks.map((deck) => {
              const isNextPractice = nextRecommendedDeck?.id === deck.id;
              return (
                <div
                  key={deck.id}
                  className={`deck-progress-item-card ${isNextPractice ? "is-recommended" : ""}`}
                >
                  <div>
                    {/* Top Row: Language & Level + In-progress Tag */}
                    <div className="deck-progress-top-row">
                      <div className="deck-badges-cluster">
                        <span className="deck-lang-pill">{deck.languageName}</span>
                        <span className="deck-level-pill">{deck.difficultyLevel}</span>
                      </div>
                      {isNextPractice && (
                        <span className="deck-recommended-tag">
                          {isTamil ? "அடுத்த பயிற்சி" : "Next to Practice"}
                        </span>
                      )}
                    </div>

                    {/* Deck Title */}
                    <h4 className="deck-progress-card-title" title={deck.title}>
                      {deck.title}
                    </h4>

                    {/* Percentage & Completed/Total Cards Clearly Labeled */}
                    <div className="deck-completion-metrics-row">
                      <span className="deck-completion-pct">{deck.pct}%</span>
                      <span className="deck-completion-text">
                        {deck.completedCards} / {deck.totalCards}{" "}
                        {isTamil ? "அட்டைகள் முடிந்தது" : "cards completed"}
                      </span>
                    </div>

                    {/* Dynamic Progress Bar */}
                    <div className="deck-progress-track">
                      <div
                        className="deck-progress-fill-bar"
                        style={{ width: `${deck.pct}%` }}
                      />
                    </div>
                  </div>

                  {/* Clear Action Button */}
                  <button
                    type="button"
                    className={`deck-continue-btn ${isNextPractice ? "highlight-action" : ""}`}
                    onClick={() => navigate(`/study/${deck.id}`)}
                  >
                    <span>
                      {deck.pct === 100
                        ? isTamil ? "மீண்டும் பயில்க" : "Review Deck"
                        : deck.pct > 0
                        ? isTamil ? "படிப்பைத் தொடர்க" : "Continue Studying"
                        : isTamil ? "படிக்கத் தொடங்கு" : "Start Studying"}
                    </span>
                    <span className="btn-arrow-icon" aria-hidden="true">→</span>
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ======================================================================
          3. LEARNING STATS
          Total Cards, Learned, Mastered, Need Practice
      ====================================================================== */}
      <div className="progress-stats-section-wrap">
        <div className="progress-section-subhead">
          <h3 className="section-subhead-title">
            {isTamil ? "கற்றல் புள்ளிவிவரங்கள்" : "Learning Stats"}
          </h3>
          <p className="section-subhead-desc">
            {isTamil
              ? "நினைவாற்றல் மற்றும் இடைவெளி நினைவூட்டல் அமைப்பின் உண்மையான நிலைகள்."
              : "Real-time vocabulary mastery breakdown from the spaced repetition system."}
          </p>
        </div>

        <div className="progress-stats-grid">
          {/* Total Cards */}
          <div className="progress-stat-card stat-total">
            <div className="stat-card-header">
              <span className="stat-card-label">
                {isTamil ? "மொத்த அட்டைகள்" : "Total Cards"}
              </span>
              <div className="stat-card-icon-bubble" aria-hidden="true">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="3" width="18" height="18" rx="2" />
                  <line x1="3" y1="9" x2="21" y2="9" />
                  <line x1="9" y1="21" x2="9" y2="9" />
                </svg>
              </div>
            </div>
            <h4 className="stat-card-number">{totalCards}</h4>
            <p className="stat-card-description">
              {isTamil
                ? "அனைத்து தொகுப்புகளின் மொத்த சொற்களஞ்சியம்"
                : "Total vocabulary in your library"}
            </p>
          </div>

          {/* Learned */}
          <div className="progress-stat-card stat-learned">
            <div className="stat-card-header">
              <span className="stat-card-label">
                {isTamil ? "கற்றவை" : "Learned"}
              </span>
              <div className="stat-card-icon-bubble" aria-hidden="true">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 2v4" />
                  <path d="M12 18v4" />
                  <path d="M4.93 4.93l2.83 2.83" />
                  <path d="M16.24 16.24l2.83 2.83" />
                  <path d="M2 12h4" />
                  <path d="M18 12h4" />
                  <path d="M4.93 19.07l2.83-2.83" />
                  <path d="M16.24 7.76l2.83-2.83" />
                </svg>
              </div>
            </div>
            <h4 className="stat-card-number">{learnedCards}</h4>
            <p className="stat-card-description">
              {isTamil
                ? "பயிற்சி அமர்வுகளில் கற்ற அட்டைகள்"
                : "Cards actively practiced in sessions"}
            </p>
          </div>

          {/* Mastered */}
          <div className="progress-stat-card stat-mastered">
            <div className="stat-card-header">
              <span className="stat-card-label">
                {isTamil ? "தேர்ச்சி பெற்றவை" : "Mastered"}
              </span>
              <div className="stat-card-icon-bubble" aria-hidden="true">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                  <polyline points="22 4 12 14.01 9 11.01" />
                </svg>
              </div>
            </div>
            <h4 className="stat-card-number">{masteredCards}</h4>
            <p className="stat-card-description">
              {isTamil
                ? "எஸ்ஆர்எஸ் தேர்ச்சி எட்டப்பட்டது (நினைவாற்றல் ≥ 80%)"
                : "Cards reaching SRS mastery (≥ 80% retention)"}
            </p>
          </div>

          {/* Need Practice */}
          <div className="progress-stat-card stat-practice">
            <div className="stat-card-header">
              <span className="stat-card-label">
                {isTamil ? "பயிற்சி தேவை" : "Need Practice"}
              </span>
              <div className="stat-card-icon-bubble" aria-hidden="true">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 16 14" />
                </svg>
              </div>
            </div>
            <h4 className="stat-card-number">{needPracticeCards}</h4>
            <p className="stat-card-description">
              {isTamil
                ? "இடைவெளி நினைவூட்டல் மதிப்பாய்வுக்கு தயாராக உள்ளவை"
                : "Cards due for spaced repetition review"}
            </p>
            {needPracticeCards > 0 && (
              <button
                type="button"
                className="stat-card-action-link"
                onClick={() => navigate("/study")}
              >
                <span>{isTamil ? "இப்போதே மீளாய்வு செய்க →" : "Review Due Cards →"}</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ======================================================================
          4 & 5. STUDY ACTIVITY — LAST 7 DAYS & STREAK
          7-Day Activity Chart with Mon, Tue, Wed, Thu, Fri, Sat, Sun
          Streak positioned below weekly activity chart
      ====================================================================== */}
      <div className="progress-glass-panel study-activity-streak-panel">
        <div className="weekly-activity-header">
          <div className="weekly-title-wrap">
            <h3 className="activity-panel-title">
              {isTamil ? "படிப்பு செயல்பாடு — கடந்த 7 நாட்கள்" : "Study Activity — Last 7 Days"}
            </h3>
            <p className="activity-panel-subtitle">
              {isTamil
                ? "உங்கள் உண்மையான படிப்பு அமர்வுகளின் அடிப்படையில் அட்டைகள் மீளாய்வு."
                : "Daily flashcards reviewed based on your real study sessions."}
            </p>
          </div>
        </div>

        {/* Real Activity Bar Chart or Empty State */}
        {!hasWeeklyActivity ? (
          <div className="activity-empty-state">
            <div className="activity-empty-icon" aria-hidden="true">📅</div>
            <h4 className="activity-empty-title">
              {isTamil ? "படிப்பு நடவடிக்கைகள் எதுவும் இல்லை." : "No study activity yet."}
            </h4>
            <p className="activity-empty-subtitle">
              {isTamil
                ? "உங்கள் 7-நாள் கற்றல் செயல்பாட்டைக் காண ஒரு படிப்பு அமர்வை முடிக்கவும்."
                : "Complete a study session to track your 7-day learning momentum."}
            </p>
            <button
              type="button"
              className="activity-start-btn"
              onClick={() =>
                navigate(nextRecommendedDeck ? `/study/${nextRecommendedDeck.id}` : "/study")
              }
            >
              {isTamil ? "படிப்பைத் தொடங்குக →" : "Start Studying →"}
            </button>
          </div>
        ) : (
          <div className="weekly-chart-wrapper">
            <div className="weekly-chart-plot-area">
              {weeklyDays.map((day) => (
                <div
                  key={day.label}
                  className={`weekly-bar-column ${day.isToday ? "today" : ""}`}
                  title={`${day.dateFormatted}: ${day.count} cards reviewed`}
                >
                  <span className="weekly-bar-count-tooltip">
                    {day.count > 0 ? day.count : ""}
                  </span>
                  <div className="weekly-bar-track">
                    <div
                      className="weekly-bar-fill"
                      style={{ height: day.height }}
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Day Labels Row: Mon, Tue, Wed, Thu, Fri, Sat, Sun */}
            <div className="weekly-day-labels-row">
              {weeklyDays.map((day) => (
                <div
                  key={day.label}
                  className={`weekly-day-label-item ${day.isToday ? "is-today" : ""}`}
                >
                  <span className="day-abbr-text">{day.label}</span>
                  {day.isToday && <span className="day-today-indicator" title="Today" />}
                </div>
              ))}
            </div>

            <div className="weekly-footer-summary">
              <span>
                {isTamil ? "இந்த வாரம் பயிற்சி:" : "Reviewed this week:"}{" "}
                <strong>{weekTotalCards} {isTamil ? "அட்டைகள்" : "cards"}</strong>
              </span>
              <span>
                {isTamil ? "இன்று:" : "Today:"}{" "}
                <strong>
                  {weeklyDays.find((d) => d.isToday)?.count || 0}{" "}
                  {isTamil ? "அட்டைகள்" : "cards"}
                </strong>
              </span>
            </div>
          </div>
        )}

        {/* 5. STREAK: Positioned directly below weekly activity chart */}
        <div
          className={`study-streak-row-card ${
            currentStreak > 0 ? "active-streak" : "neutral-streak"
          }`}
        >
          <div className="streak-icon-box" aria-hidden="true">
            {currentStreak > 0 ? "🔥" : "⚡"}
          </div>
          <div className="streak-content-col">
            <h4 className="streak-number-heading">
              {currentStreak} {isTamil ? "நாள் தொடர்ச்சி" : "Day Streak"}
            </h4>
            <p className="streak-sub-text">
              {currentStreak > 0
                ? isTamil
                  ? "தொடர்ந்து செல்லுங்கள் — நீங்கள் ஒரு சிறந்த பழக்கத்தை உருவாக்குகிறீர்கள்."
                  : "Keep going — you're building a great habit."
                : isTamil
                ? "உங்கள் தினசரி பழக்கத் தொடர்ச்சியைத் தொடங்க இன்று படிக்கவும்."
                : "Start studying today to begin your streak."}
            </p>
          </div>
          {currentStreak > 0 && (
            <span className="streak-verified-pill">
              ✓ {isTamil ? "செயலில் உள்ளது" : "Active Habit"}
            </span>
          )}
        </div>
      </div>

      {/* ======================================================================
          6. ACHIEVEMENTS
          First Deck, 100 Cards, 7 Day Streak, 90% Quiz Score
      ====================================================================== */}
      <div className="progress-glass-panel achievements-subpanel">
        <div className="achievements-header">
          <div>
            <h3 className="achievements-title">
              {isTamil ? "சாதனைகள்" : "Achievements"}
            </h3>
            <p className="achievements-subtitle">
              {unlockedCount === 0
                ? isTamil
                  ? "சாதனைகளைத் திறக்க பாடங்களை முடித்து தொடர்ந்து பயிற்சி செய்யுங்கள்."
                  : "Complete lessons and practice regularly to unlock achievements."
                : isTamil
                ? `${achievements.length}-ல் ${unlockedCount} சாதனைகள் திறக்கப்பட்டன.`
                : `${unlockedCount} of ${achievements.length} achievements unlocked based on real progress.`}
            </p>
          </div>
        </div>

        <div className="achievements-grid">
          {achievements.map((item) => (
            <div
              key={item.id}
              className={`achievement-badge-card ${item.unlocked ? "unlocked" : "locked"}`}
            >
              <div className="achievement-icon-circle">
                <span>{item.icon}</span>
                {!item.unlocked && (
                  <span className="achievement-lock-overlay" title="Locked" aria-label="Locked">
                    🔒
                  </span>
                )}
              </div>

              <h4 className="achievement-name">{item.title}</h4>
              <p className="achievement-description">{item.desc}</p>

              <span className="achievement-status-tag">
                {item.unlocked
                  ? isTamil ? "✓ திறக்கப்பட்டது" : "✓ Unlocked"
                  : item.progressText}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
