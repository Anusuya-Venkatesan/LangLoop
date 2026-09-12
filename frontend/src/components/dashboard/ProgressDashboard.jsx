import React, { useMemo } from "react";
import "./ProgressDashboard.css";

/**
 * ProgressDashboard: Pure Learning Progress / Achievement Section
 *
 * Strictly contains ONLY these 5 sections:
 * 1. Overall Learning Progress
 * 2. Deck Progress
 * 3. Learning Stats
 * 4. Study Activity — Last 7 Days
 * 5. Achievements
 *
 * Exclusively answers:
 * - "What did I learn?" (Learned, Mastered, Need Practice)
 * - "How much have I completed?" (Overall Progress, Deck Progress)
 * - "How active have I been?" (7-Day Study Activity)
 * - "What achievements have I unlocked?" (Milestones based on real data)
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

      // Completed / learned cards in this deck
      let completedInDeck = deckMetrics.filter((m) => {
        const rep = m?.repetitionCount || 0;
        const score = m?.retentionScore || 0;
        const lvl = (m?.masteryLevel || "").toUpperCase();
        return rep > 0 || score > 0 || (lvl && lvl !== "NEW");
      }).length;

      // Fallback to real session reviews for this deck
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

      const pct =
        deckCardCount > 0
          ? Math.min(100, Math.round((completedInDeck / deckCardCount) * 100))
          : 0;

      const rawLang =
        deck.language?.languageName ||
        deck.language?.name ||
        deck.languageName ||
        (isTamil ? "ஆங்கிலம்" : "English");

      const rawLevel =
        deck.difficultyLevel ||
        deck.language?.difficultyLevel ||
        deck.level ||
        "BEGINNER";

      return {
        id: deck.id,
        title: deck.title,
        totalCards: deckCardCount,
        completedCards: completedInDeck,
        pct,
        languageName: rawLang,
        difficultyLevel: String(rawLevel).toUpperCase(),
      };
    });

    return {
      computedDecks: list,
      totalDeckCards: sumTotalCards,
      totalCompletedCards: sumCompletedCards,
    };
  }, [safeDecks, safeMetrics, safeSessions, isTamil]);

  // ---------------------------------------------------------------------------
  // 2. Learning Stats & Overall Completion %
  // ---------------------------------------------------------------------------
  const { totalCards, learnedCards, masteredCards, needPracticeCards, overallPct } =
    useMemo(() => {
      // Total cards available in learning content
      const total =
        stats?.totalFlashcards > 0
          ? stats.totalFlashcards
          : Math.max(totalDeckCards, 0);

      // Learned cards (actively practiced)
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

      // Mastered cards according to SRS (masteryLevel === "MASTERED" or retentionScore >= 80)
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

      // Need Practice cards (cards that need more practice/review to reach mastery)
      const practiceCount = Math.max(0, total - masteredCount);

      // Overall Progress Percentage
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
    }, [stats, totalDeckCards, totalCompletedCards, safeMetrics]);

  // ---------------------------------------------------------------------------
  // 3. Weekly Study Activity — Last 7 Days (Mon - Sun, Real Data Only)
  // ---------------------------------------------------------------------------
  const { weeklyDays, weekTotalCards, todayCards } = useMemo(() => {
    const now = new Date();
    const dayOfWeek = now.getDay(); // 0 = Sun, 1 = Mon ...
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

    const calculatedDays = daysArr.map((d) => ({
      ...d,
      height: d.count > 0 ? `${Math.max(16, Math.round((d.count / maxCount) * 100))}%` : "6%",
    }));

    const todayCount = daysArr.find((d) => d.isToday)?.count || 0;

    return {
      weeklyDays: calculatedDays,
      weekTotalCards: totalThisWeek,
      todayCards: todayCount,
    };
  }, [safeSessions]);

  // ---------------------------------------------------------------------------
  // 4. Consecutive Study Streak & Highest Quiz Accuracy
  // ---------------------------------------------------------------------------
  const currentStreak = useMemo(() => {
    // 1. Calculate consecutive study days ending today or yesterday from real sessions
    if (safeSessions.length > 0) {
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

      if (dateSet.size > 0) {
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

        if (checkDate) {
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
        }
      }
    }

    // 2. Check backend stats if sessions weren't loaded
    const backendStreak = Number(stats?.streak);
    if (!isNaN(backendStreak) && backendStreak > 0) return backendStreak;

    return 0;
  }, [safeSessions, stats]);

  const highestAccuracy = useMemo(() => {
    let maxRate = 0;
    if (safeSessions.length > 0) {
      safeSessions.forEach((s) => {
        if (s.accuracyRate !== null && s.accuracyRate !== undefined && !isNaN(Number(s.accuracyRate))) {
          maxRate = Math.max(maxRate, Number(s.accuracyRate));
        } else {
          const reviewed = Number(s.cardsReviewed || s.totalCardsReviewed || 0);
          const correct = Number(s.correctAnswers || s.score || 0);
          if (reviewed > 0) {
            maxRate = Math.max(maxRate, (correct / reviewed) * 100);
          }
        }
      });
    }
    if (maxRate === 0 && Number(stats?.accuracyRate) > 0 && stats?.completedSessions > 0) {
      maxRate = Number(stats.accuracyRate);
    }
    return maxRate;
  }, [safeSessions, stats]);

  // ---------------------------------------------------------------------------
  // 5. Achievements (Based on Real Available Data Only)
  // ---------------------------------------------------------------------------
  const achievements = useMemo(() => {
    // 1. First Deck Completed: Unlocked when at least one deck reaches 100% completion
    const isFirstDeckCompleted = computedDecks.some(
      (d) => d.totalCards > 0 && d.completedCards >= d.totalCards
    );

    // 2. 100 Cards Learned: Unlocked when learner has learned at least 100 cards
    const is100Cards = learnedCards >= 100 || (stats?.cardsStudied || 0) >= 100;

    // 3. 7 Day Streak: Unlocked when learner has a real 7 consecutive day study streak
    const is7DayStreak = currentStreak >= 7;

    // 4. 90% Quiz Score: Unlocked when real quiz/test accuracy reaches 90% or higher
    const is90Quiz = highestAccuracy >= 90;

    return [
      {
        id: "first_deck",
        title: isTamil ? "முதல் தொகுப்பு முடிந்தது" : "First Deck Completed",
        icon: "🏆",
        unlocked: isFirstDeckCompleted,
        statusText: isFirstDeckCompleted
          ? isTamil ? "திறக்கப்பட்டது" : "Unlocked"
          : isTamil ? "பூட்டப்பட்டது" : "Locked",
        desc: isFirstDeckCompleted
          ? isTamil
            ? "குறைந்தது ஒரு தொகுப்பை 100% முடித்துவிட்டீர்கள்."
            : "Completed a deck to 100%."
          : isTamil
          ? "திறக்க ஏதேனும் ஒரு தொகுப்பை 100% முடிக்கவும்."
          : "Complete any deck to 100% to unlock.",
      },
      {
        id: "100_cards",
        title: isTamil ? "100 அட்டைகள் கற்றவை" : "100 Cards Learned",
        icon: "🧠",
        unlocked: is100Cards,
        statusText: is100Cards
          ? isTamil ? "திறக்கப்பட்டது" : "Unlocked"
          : isTamil ? "பூட்டப்பட்டது" : "Locked",
        desc: is100Cards
          ? isTamil
            ? "100 அட்டைகள் வெற்றிகரமாகக் கற்கப்பட்டன."
            : "100 / 100 cards learned."
          : `${Math.min(learnedCards, 100)} / 100 ${isTamil ? "அட்டைகள்" : "cards"}`,
      },
      {
        id: "7_day_streak",
        title: isTamil ? "7 நாள் படிப்புத் தொடர்ச்சி" : "7 Day Streak",
        icon: "🔥",
        unlocked: is7DayStreak,
        statusText: is7DayStreak
          ? isTamil ? "திறக்கப்பட்டது" : "Unlocked"
          : isTamil ? "பூட்டப்பட்டது" : "Locked",
        desc: is7DayStreak
          ? isTamil
            ? "7 நாட்கள் தொடர் கற்றல் நிறைவடைந்தது."
            : "7 / 7 days streak achieved."
          : `${Math.min(currentStreak, 7)} / 7 ${isTamil ? "நாட்கள்" : "days"}`,
      },
      {
        id: "90_quiz",
        title: isTamil ? "90% வினாடி வினா மதிப்பெண்" : "90% Quiz Score",
        icon: "🎯",
        unlocked: is90Quiz,
        statusText: is90Quiz
          ? isTamil ? "திறக்கப்பட்டது" : "Unlocked"
          : isTamil ? "பூட்டப்பட்டது" : "Locked",
        desc: is90Quiz
          ? isTamil
            ? "90%+ வினாடி வினா துல்லியம் எட்டப்பட்டது."
            : "90%+ quiz score achieved."
          : highestAccuracy > 0
          ? `${Math.round(highestAccuracy)}% / 90%`
          : isTamil
          ? "திறக்க வினாடி வினாவில் 90%+ பெறவும்."
          : "Score 90% or higher to unlock.",
      },
    ];
  }, [computedDecks, learnedCards, stats, currentStreak, highestAccuracy, isTamil]);

  // ---------------------------------------------------------------------------
  // 6. Loading State (Dark Smooth Shimmer Skeleton — No white flash)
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
          </div>
          <div className="skeleton-grid-row">
            <div className="progress-skeleton-shimmer skeleton-card-box" />
            <div className="progress-skeleton-shimmer skeleton-card-box" />
            <div className="progress-skeleton-shimmer skeleton-card-box" />
            <div className="progress-skeleton-shimmer skeleton-card-box" />
          </div>
        </div>
      </section>
    );
  }

  // ---------------------------------------------------------------------------
  // 7. Error State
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
  // 8. Main Progress Render (Strictly the 5 Required Sections)
  // ---------------------------------------------------------------------------
  return (
    <section className="progress-dashboard-section" id={id}>
      <div id="progress" className="progress-anchor" />

      {/* Progress Main Header */}
      <div className="progress-main-header">
        <div className="progress-header-left">
          <span className="progress-badge-tag">
            <span className="progress-badge-dot" />
            {isTamil ? "கற்றல் முன்னேற்றம்" : "PROGRESS"}
          </span>
          <h2 className="progress-section-title">
            {isTamil ? "முன்னேற்றம்" : "Progress"}
          </h2>
          <p className="progress-section-subtitle">
            {isTamil
              ? "நீங்கள் என்ன கற்றுக்கொண்டீர்கள், எவ்வளவு முடித்துள்ளீர்கள், மற்றும் உங்கள் தற்போதைய கற்றல் செயல்பாடு ஆகியவற்றைக் கண்காணிக்கவும்."
              : "Track what you learned, how much you completed, and your current learning activity."}
          </p>
        </div>
      </div>

      {/* ======================================================================
          1. OVERALL LEARNING PROGRESS
          Title: Overall Learning Progress
          Description: "Your overall completion across the selected learning content."
          Display:
          XX% Completed
          Progress bar
          Then:
          Learned: XX / YY cards
          Mastered: XX
          Need Practice: XX
      ====================================================================== */}
      <div className="progress-glass-panel overall-progress-hero-card">
        <div className="overall-hero-top-row">
          <div className="overall-hero-title-group">
            <div className="overall-hero-icon-box" aria-hidden="true">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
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

        {/* Dynamic Progress Bar */}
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

        {/* Supporting Metric Information: Learned, Mastered, Need Practice */}
        <div className="overall-hero-chips-row">
          <div className="overall-metric-chip">
            <span className="chip-accent-dot learned" />
            <span>
              {isTamil ? "கற்றவை:" : "Learned:"}{" "}
              <strong>{learnedCards} / {totalCards} {isTamil ? "அட்டைகள்" : "cards"}</strong>
            </span>
          </div>
          <div className="overall-metric-chip">
            <span className="chip-accent-dot mastered" />
            <span>
              {isTamil ? "தேர்ச்சி பெற்றவை:" : "Mastered:"}{" "}
              <strong>{masteredCards}</strong>
            </span>
          </div>
          <div className="overall-metric-chip">
            <span className="chip-accent-dot practice" />
            <span>
              {isTamil ? "பயிற்சி தேவை:" : "Need Practice:"}{" "}
              <strong>{needPracticeCards}</strong>
            </span>
          </div>
        </div>
      </div>

      {/* ======================================================================
          2. DECK PROGRESS
          Title: Deck Progress
          Description: "Completion progress for each of your learning decks."
          For every learner deck show:
          Language     Level
          Deck Name
          XX%
          Progress bar
          XX / YY lessons completed
      ====================================================================== */}
      <div className="progress-glass-panel decks-progress-subpanel">
        <div className="decks-progress-header">
          <div>
            <h3 className="decks-progress-title">
              {isTamil ? "தொகுப்பு முன்னேற்றம்" : "Deck Progress"}
            </h3>
            <p className="decks-progress-subtitle">
              {isTamil
                ? "உங்கள் ஒவ்வொரு படிப்புத் தொகுப்பின் கற்றல் நிறைவு நிலை."
                : "Completion progress for each of your learning decks."}
            </p>
          </div>
        </div>

        {computedDecks.length === 0 ? (
          <div className="decks-empty-box">
            <p className="decks-empty-desc">
              {isTamil
                ? "நீங்கள் இன்னும் எந்த தொகுப்புகளையும் தொடங்கவில்லை."
                : "You haven't started any decks yet."}
            </p>
          </div>
        ) : (
          <div className="decks-progress-grid">
            {computedDecks.map((deck) => (
              <div key={deck.id} className="deck-progress-item-card">
                <div className="deck-progress-card-content">
                  {/* Top Row: Language & Level */}
                  <div className="deck-progress-top-row">
                    <span className="deck-lang-pill">{deck.languageName}</span>
                    <span className="deck-level-pill">{deck.difficultyLevel}</span>
                  </div>

                  {/* Deck Title */}
                  <h4 className="deck-progress-card-title" title={deck.title}>
                    {deck.title}
                  </h4>

                  {/* Percentage */}
                  <div className="deck-completion-pct-row">
                    <span className="deck-completion-pct">{deck.pct}%</span>
                  </div>

                  {/* Progress Bar */}
                  <div className="deck-progress-track">
                    <div
                      className="deck-progress-fill-bar"
                      style={{ width: `${deck.pct}%` }}
                    />
                  </div>

                  {/* Lessons Completed */}
                  <div className="deck-completion-text-row">
                    <span className="deck-completion-text">
                      {deck.completedCards} / {deck.totalCards}{" "}
                      {isTamil ? "பாடங்கள் முடிந்தது" : "lessons completed"}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ======================================================================
          3. LEARNING STATS
          Title: Learning Stats
          Description: "Key mastery metrics from your active spaced repetition study data."
          Show exactly:
          Total Cards: "Total cards available in your learning content"
          Learned: "Cards you have actively practiced"
          Mastered: "Cards that reached mastery according to SRS"
          Need Practice: "Cards that need more practice/review"
      ====================================================================== */}
      <div className="progress-glass-panel learning-stats-subpanel">
        <div className="progress-section-subhead">
          <h3 className="section-subhead-title">
            {isTamil ? "கற்றல் புள்ளிவிவரங்கள்" : "Learning Stats"}
          </h3>
          <p className="section-subhead-desc">
            {isTamil
              ? "உங்கள் சொல்லகராதி தேர்ச்சியின் உண்மையான புள்ளிவிவரங்கள்."
              : "Key mastery metrics from your active spaced repetition study data."}
          </p>
        </div>

        <div className="progress-stats-grid">
          {/* Total Cards */}
          <div className="progress-stat-card stat-total">
            <span className="stat-card-label">
              {isTamil ? "மொத்த அட்டைகள்" : "Total Cards"}
            </span>
            <h4 className="stat-card-number">{totalCards}</h4>
            <p className="stat-card-description">
              {isTamil
                ? "உங்கள் கற்றல் உள்ளடக்கத்தில் உள்ள மொத்த அட்டைகள்"
                : "Total cards available in your learning content"}
            </p>
          </div>

          {/* Learned */}
          <div className="progress-stat-card stat-learned">
            <span className="stat-card-label">
              {isTamil ? "கற்றவை" : "Learned"}
            </span>
            <h4 className="stat-card-number">{learnedCards}</h4>
            <p className="stat-card-description">
              {isTamil
                ? "நீங்கள் தீவிரமாகப் பயிற்சி செய்த அட்டைகள்"
                : "Cards you have actively practiced"}
            </p>
          </div>

          {/* Mastered */}
          <div className="progress-stat-card stat-mastered">
            <span className="stat-card-label">
              {isTamil ? "தேர்ச்சி பெற்றவை" : "Mastered"}
            </span>
            <h4 className="stat-card-number">{masteredCards}</h4>
            <p className="stat-card-description">
              {isTamil
                ? "எஸ்ஆர்எஸ் படி தேர்ச்சி பெற்ற அட்டைகள்"
                : "Cards that reached mastery according to SRS"}
            </p>
          </div>

          {/* Need Practice */}
          <div className="progress-stat-card stat-practice">
            <span className="stat-card-label">
              {isTamil ? "பயிற்சி தேவை" : "Need Practice"}
            </span>
            <h4 className="stat-card-number">{needPracticeCards}</h4>
            <p className="stat-card-description">
              {isTamil
                ? "கூடுதல் பயிற்சி/மதிப்பாய்வு தேவைப்படும் அட்டைகள்"
                : "Cards that need more practice/review"}
            </p>
          </div>
        </div>
      </div>

      {/* ======================================================================
          4. STUDY ACTIVITY — LAST 7 DAYS
          Title: Study Activity — Last 7 Days
          Description: "Daily flashcard reviews based on your real study session data."
          Simple 7-day chart: Mon Tue Wed Thu Fri Sat Sun
          Reviewed this week: XX cards
          Today: XX cards
      ====================================================================== */}
      <div className="progress-glass-panel study-activity-streak-panel">
        <div className="weekly-activity-header">
          <div className="weekly-title-wrap">
            <h3 className="activity-panel-title">
              {isTamil ? "படிப்பு செயல்பாடு — கடந்த 7 நாட்கள்" : "Study Activity — Last 7 Days"}
            </h3>
            <p className="activity-panel-subtitle">
              {isTamil
                ? "தினசரி ஆய்வு அமர்வுகளின் அடிப்படையில் அட்டைகள் மதிப்பாய்வு."
                : "Daily flashcard reviews based on your real study session data."}
            </p>
          </div>
        </div>

        {/* Real Activity Bar Chart */}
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

          {/* Activity Footer Summary */}
          <div className="weekly-footer-summary">
            <span>
              {isTamil ? "இந்த வாரம் பயிற்சி:" : "Reviewed this week:"}{" "}
              <strong>{weekTotalCards} {isTamil ? "அட்டைகள்" : "cards"}</strong>
            </span>
            <span>
              {isTamil ? "இன்று:" : "Today:"}{" "}
              <strong>
                {todayCards}{" "}
                {isTamil ? "அட்டைகள்" : "cards"}
              </strong>
            </span>
          </div>
        </div>
      </div>

      {/* ======================================================================
          5. ACHIEVEMENTS
          Title: Achievements
          4 achievement types:
          - First Deck Completed
          - 100 Cards Learned
          - 7 Day Streak
          - 90% Quiz Score
      ====================================================================== */}
      <div className="progress-glass-panel achievements-subpanel">
        <div className="achievements-header">
          <div>
            <h3 className="achievements-title">
              {isTamil ? "சாதனைகள்" : "Achievements"}
            </h3>
            <p className="achievements-subtitle">
              {isTamil
                ? "உங்கள் கற்றல் மைல்கற்கள் மற்றும் சாதனைகள்."
                : "Earn recognition as you reach real learning milestones."}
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

              <span className={`achievement-status-tag ${item.unlocked ? "unlocked" : "locked"}`}>
                {item.unlocked ? "✓ " : ""}{item.statusText}
              </span>

              <p className="achievement-description">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
