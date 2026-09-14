import React, { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import { useLanguage } from "../../utils/translations";
import mountainLakeBg from "../../assets/images/mountain_lake_study.jpg";
import "./ProgressDashboard.css";

/**
 * ProgressPage: Dedicated User Progress & Achievements Page
 * Route: /dashboard/progress
 *
 * Exclusively contains:
 * 1. Overall Learning Progress
 * 2. Deck Progress
 * 3. Learning Stats
 * 4. Study Activity — Last 7 Days (with Day Streak)
 * 5. Achievements
 */
export default function ProgressPage() {
  const navigate = useNavigate();
  const { isTamil, t } = useLanguage();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [stats, setStats] = useState({});
  const [decks, setDecks] = useState([]);
  const [retentionMetrics, setRetentionMetrics] = useState([]);
  const [userSessions, setUserSessions] = useState([]);

  useEffect(() => {
    loadProgressData();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const loadProgressData = async () => {
    setLoading(true);
    setError("");

    try {
      // 1. Fetch overall analytics progress
      try {
        const pRes = await api.get("/analytics/progress");
        if (pRes?.data) {
          setStats(pRes.data);
        }
      } catch (err) {
        console.warn("Could not load /analytics/progress:", err);
      }

      // 2. Fetch study sessions
      let sessions = [];
      try {
        const sRes = await api.get("/study/sessions");
        sessions = Array.isArray(sRes.data) ? sRes.data : sRes.data?.sessions || [];
      } catch (e) {
        try {
          const fallbackRes = await api.get("/study");
          sessions = Array.isArray(fallbackRes.data) ? fallbackRes.data : [];
        } catch (err) {
          sessions = [];
        }
      }
      setUserSessions(sessions);

      // 3. Fetch retention metrics
      try {
        const rRes = await api.get("/retention");
        setRetentionMetrics(Array.isArray(rRes.data) ? rRes.data : []);
      } catch (e) {
        setRetentionMetrics([]);
      }

      // 4. Fetch study decks
      try {
        const dRes = await api.get("/decks");
        setDecks(Array.isArray(dRes.data) ? dRes.data : dRes.data?.decks || []);
      } catch (e) {
        setDecks([]);
      }
    } catch (err) {
      setError(err?.message || "Unable to load progress data");
    } finally {
      setLoading(false);
    }
  };

  // Safe normalized datasets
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
  // 1. Deck Progress & Totals
  // ---------------------------------------------------------------------------
  const { computedDecks, totalDeckCards, totalCompletedCards } = useMemo(() => {
    let sumTotalCards = 0;
    let sumCompletedCards = 0;

    const list = safeDecks.map((deck) => {
      const cards = deck.flashcards || deck.cards || [];
      const deckCardCount = cards.length || deck.flashcardCount || deck.cardCount || 0;
      sumTotalCards += deckCardCount;

      const cardIdSet = new Set(cards.map((c) => c?.id).filter(Boolean));

      const deckMetrics = safeMetrics.filter((m) => {
        const cId = m?.flashcard?.id || m?.flashcardId;
        const dId = m?.flashcard?.deck?.id || m?.deckId;
        if (cId && cardIdSet.has(cId)) return true;
        if (dId && String(dId) === String(deck.id)) return true;
        return false;
      });

      let completedInDeck = deckMetrics.filter((m) => {
        const rep = m?.repetitionCount || 0;
        const score = m?.retentionScore || 0;
        const lvl = (m?.masteryLevel || "").toUpperCase();
        return rep > 0 || score > 0 || (lvl && lvl !== "NEW");
      }).length;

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
      const total =
        stats?.totalFlashcards > 0
          ? stats.totalFlashcards
          : Math.max(totalDeckCards, 0);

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

      const practiceCount = Math.max(0, total - masteredCount);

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

  // Group progress by language track
  const progressByLanguage = useMemo(() => {
    const langMap = new Map();
    computedDecks.forEach((deck) => {
      const lang = deck.rawLang || "English";
      if (!langMap.has(lang)) {
        langMap.set(lang, {
          languageName: lang,
          totalDecks: 0,
          totalCards: 0,
          completedCards: 0,
        });
      }
      const entry = langMap.get(lang);
      entry.totalDecks += 1;
      entry.totalCards += deck.cardCount || 0;
      entry.completedCards += deck.completedCards || 0;
    });

    return Array.from(langMap.values()).map((item) => ({
      ...item,
      progressPct: item.totalCards > 0 ? Math.min(100, Math.round((item.completedCards / item.totalCards) * 100)) : 0,
    }));
  }, [computedDecks]);

  // ---------------------------------------------------------------------------
  // 3. Weekly Study Activity — Last 7 Days (Mon - Sun, Real Data Only)
  // ---------------------------------------------------------------------------
  const { weeklyDays, weekTotalCards, todayCards } = useMemo(() => {
    const now = new Date();
    const dayOfWeek = now.getDay();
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
    const isFirstDeckCompleted = computedDecks.some(
      (d) => d.totalCards > 0 && d.completedCards >= d.totalCards
    );
    const is7DayStreak = currentStreak >= 7;
    const is100Cards = learnedCards >= 100 || (stats?.cardsStudied || 0) >= 100;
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
  }, [computedDecks, currentStreak, learnedCards, stats, highestAccuracy, isTamil]);

  // Check if learner has any real progress data yet
  const hasAnyProgress = useMemo(() => {
    return (
      (stats?.cardsStudied && stats.cardsStudied > 0) ||
      (stats?.masteredCards && stats.masteredCards > 0) ||
      learnedCards > 0 ||
      masteredCards > 0 ||
      totalCompletedCards > 0 ||
      safeSessions.length > 0 ||
      safeMetrics.some((m) => (m.repetitionCount || 0) > 0 || (m.retentionScore || 0) > 0)
    );
  }, [stats, learnedCards, masteredCards, totalCompletedCards, safeSessions, safeMetrics]);

  return (
    <div className="dashboard-layout cinematic-glass-dashboard progress-page-layout admin-dashboard-container">
      {/* Background Ambient Glow Lights */}
      <div className="admin-ambient-glow admin-glow-1" aria-hidden="true" />
      <div className="admin-ambient-glow admin-glow-2" aria-hidden="true" />
      <div className="admin-ambient-glow admin-glow-3" aria-hidden="true" />

      <main className="dashboard-main-content progress-page-main">
        <section className="progress-dashboard-section" id="progress-section">
          {/* Progress Page Main Header */}
          <div className="progress-main-header">
            <div className="progress-header-left">
              <span className="progress-badge-tag">
                <span className="progress-badge-dot" />
                {t.progressTitle || "PROGRESS"}
              </span>
              <h1 className="progress-section-title">
                {t.progressTitle || "Progress"}
              </h1>
              <p className="progress-section-subtitle">
                {t.progressSubtitle || "Track what you learned, how much you completed, and your current learning activity."}
              </p>
            </div>
          </div>

          {/* Loading Skeleton */}
          {loading && safeDecks.length === 0 ? (
            <div className="progress-glass-panel progress-skeleton-panel">
              <div className="progress-skeleton-shimmer skeleton-hero-box" />
              <div className="skeleton-grid-row">
                <div className="progress-skeleton-shimmer skeleton-card-box" />
                <div className="progress-skeleton-shimmer skeleton-card-box" />
              </div>
            </div>
          ) : error && safeDecks.length === 0 ? (
            <div className="progress-glass-panel progress-error-state-card">
              <div className="error-icon-circle" aria-hidden="true">⚠️</div>
              <h3 className="empty-state-title">
                {t.decksErrorTitle || "Unable to Load Progress"}
              </h3>
              <p className="empty-state-desc">{error}</p>
              <button type="button" className="error-retry-btn" onClick={loadProgressData}>
                {t.commonRetry || "Retry Loading"}
              </button>
            </div>
          ) : !hasAnyProgress && totalCards === 0 ? (
            /* Preferred Empty State */
            <div className="progress-glass-panel progress-empty-card">
              <div className="progress-empty-inner">
                <p className="progress-empty-text">
                  {t.decksEmptyDesc || "No progress data available yet."}
                </p>
              </div>
            </div>
          ) : (
            <>
              {/* ======================================================================
                  1. OVERALL LEARNING PROGRESS
                  Title: Overall Learning Progress — XX%
                  Progress bar
                  "Your overall completion across the selected learning content."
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
                      <h2 className="overall-hero-heading">
                        {typeof t.progressOverallTitle === "function"
                          ? t.progressOverallTitle(overallPct)
                          : `Overall Learning Progress — ${overallPct}%`}
                      </h2>
                      <p className="overall-hero-formula">
                        {t.progressOverallDesc || "Your overall completion across the selected learning content."}
                      </p>
                    </div>
                  </div>

                  <div className="overall-hero-percentage-wrap">
                    <span className="overall-hero-percentage-number">{overallPct}%</span>
                    <span className="overall-hero-percentage-label">
                      {t.analyticsCompletion || "Completed"}
                    </span>
                  </div>
                </div>

                {/* Progress Bar */}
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

                {/* Learned, Mastered, Need Practice */}
                <div className="overall-hero-chips-row">
                  <div className="overall-metric-chip">
                    <span className="chip-accent-dot learned" />
                    <span>
                      {t.progressLearned || "Learned:"}{" "}
                      <strong>{learnedCards} / {totalCards} {t.decksCardCount ? t.decksCardCount(totalCards) : "cards"}</strong>
                    </span>
                  </div>
                  <div className="overall-metric-chip">
                    <span className="chip-accent-dot mastered" />
                    <span>
                      {t.progressMastered || "Mastered:"}{" "}
                      <strong>{masteredCards}</strong>
                    </span>
                  </div>
                  <div className="overall-metric-chip">
                    <span className="chip-accent-dot practice" />
                    <span>
                      {t.progressNeedPractice || "Need Practice:"}{" "}
                      <strong>{needPracticeCards}</strong>
                    </span>
                  </div>
                </div>
              </div>

              {/* ======================================================================
                  2. DECK PROGRESS
                  Show each learner deck:
                  Deck Name
                  XX%
                  Progress bar
                  XX / YY lessons completed
              ====================================================================== */}
              <div className="progress-glass-panel decks-progress-subpanel">
                <div className="decks-progress-header">
                  <div>
                    <h3 className="decks-progress-title">
                      {t.progressDeckProgress || "Deck Progress"}
                    </h3>
                    <p className="decks-progress-subtitle">
                      {t.decksSubtitle || "Completion progress for each of your learning decks."}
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
                          {/* Deck Title */}
                          <h4 className="deck-progress-card-title" title={deck.title}>
                            {deck.title}
                          </h4>

                          {/* XX% */}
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

                          {/* XX / YY lessons completed */}
                          <div className="deck-completion-text-row">
                            <span className="deck-completion-text">
                              {deck.completedCards} / {deck.totalCards}{" "}
                              {t.dashLessonsComplete || "lessons completed"}
                            </span>
                          </div>

                          {/* Re-Study / Review Action */}
                          <div className="deck-completion-action-row" style={{ marginTop: "14px", display: "flex", justifyContent: "flex-end" }}>
                            <button
                              type="button"
                              className="deck-restudy-btn"
                              onClick={() => {
                                if (deck.id) {
                                  localStorage.setItem("selectedDeckId", String(deck.id));
                                  navigate(`/study/${deck.id}?mode=restudy`);
                                }
                              }}
                              aria-label={`Review ${deck.title}`}
                              style={{
                                display: "inline-flex",
                                alignItems: "center",
                                gap: "6px",
                                padding: "6px 14px",
                                borderRadius: "8px",
                                background: "rgba(99, 102, 241, 0.18)",
                                border: "1px solid rgba(129, 140, 248, 0.4)",
                                color: "#818cf8",
                                fontSize: "12.5px",
                                fontWeight: "600",
                                cursor: "pointer",
                                transition: "all 0.2s ease",
                              }}
                            >
                              <span>🔄</span>
                              <span>{isTamil ? "மீண்டும் படிக்கவும்" : "Review Again"}</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Progress by Language */}
              {progressByLanguage.length > 0 && (
                <div className="progress-glass-panel decks-progress-subpanel" style={{ marginTop: "24px" }}>
                  <div className="decks-progress-header">
                    <div>
                      <h3 className="decks-progress-title">
                        Progress by Language
                      </h3>
                      <p className="decks-progress-subtitle">
                        Tracking mastery across each of your enrolled language tracks.
                      </p>
                    </div>
                  </div>

                  <div className="decks-progress-grid">
                    {progressByLanguage.map((langItem) => (
                      <div key={langItem.languageName} className="deck-progress-item-card">
                        <div className="deck-progress-card-content">
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                            <h4 className="deck-progress-card-title">
                              {langItem.languageName}
                            </h4>
                            <span className="deck-completion-pct">{langItem.progressPct}%</span>
                          </div>

                          <div className="deck-progress-track" style={{ margin: "12px 0 8px" }}>
                            <div
                              className="deck-progress-fill"
                              style={{ width: `${langItem.progressPct}%` }}
                            />
                          </div>

                          <div className="deck-progress-card-footer">
                            <span className="deck-footer-lessons">
                              {langItem.completedCards} / {langItem.totalCards} cards • {langItem.totalDecks} deck{langItem.totalDecks === 1 ? "" : "s"}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* ======================================================================
                  3. LEARNING STATS
                  Total Cards: XX
                  Learned: XX
                  Mastered: XX
                  Need Practice: XX
              ====================================================================== */}
              <div className="progress-glass-panel learning-stats-subpanel">
                <div className="progress-section-subhead">
                  <h3 className="section-subhead-title">
                    {t.analyticsTitle || "Learning Stats"}
                  </h3>
                  <p className="section-subhead-desc">
                    {t.analyticsSubtitle || "Key mastery metrics from your active spaced repetition study data."}
                  </p>
                </div>

                <div className="progress-stats-grid">
                  {/* Total Cards */}
                  <div className="progress-stat-card stat-total">
                    <span className="stat-card-label">
                      {t.dashTotalFlashcards || "Total Cards"}
                    </span>
                    <h4 className="stat-card-number">{totalCards}</h4>
                    <p className="stat-card-description">
                      {t.dashTotalFlashcards || "Total cards available in your learning content"}
                    </p>
                  </div>

                  {/* Learned */}
                  <div className="progress-stat-card stat-learned">
                    <span className="stat-card-label">
                      {t.progressLearned || "Learned"}
                    </span>
                    <h4 className="stat-card-number">{learnedCards}</h4>
                    <p className="stat-card-description">
                      {t.progressLearned || "Cards you have actively practiced"}
                    </p>
                  </div>

                  {/* Mastered */}
                  <div className="progress-stat-card stat-mastered">
                    <span className="stat-card-label">
                      {t.dashMastered || "Mastered"}
                    </span>
                    <h4 className="stat-card-number">{masteredCards}</h4>
                    <p className="stat-card-description">
                      {t.dashMasteredCards || "Cards that reached mastery according to SRS"}
                    </p>
                  </div>

                  {/* Need Practice */}
                  <div className="progress-stat-card stat-practice">
                    <span className="stat-card-label">
                      {t.progressNeedPractice || "Need Practice"}
                    </span>
                    <h4 className="stat-card-number">{needPracticeCards}</h4>
                    <p className="stat-card-description">
                      {t.dashDueForReview || "Cards that need more practice/review"}
                    </p>
                  </div>
                </div>
              </div>

              {/* ======================================================================
                  4. STUDY ACTIVITY — LAST 7 DAYS
                  Mon, Tue, Wed, Thu, Fri, Sat, Sun
                  Reviewed this week: XX cards
                  Today: XX cards
                  XX Day Streak
              ====================================================================== */}
              <div className="progress-glass-panel study-activity-streak-panel">
                <div className="weekly-activity-header">
                  <div className="weekly-title-wrap">
                    <h3 className="activity-panel-title">
                      {t.analyticsStudyActivity || "Study Activity"} — {t.analyticsLast7Days || "Last 7 Days (Mon - Sun)"}
                    </h3>
                    <p className="activity-panel-subtitle">
                      {t.analyticsSubtitle || "Daily flashcard reviews based on your real study session data."}
                    </p>
                  </div>
                </div>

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

                  {/* Activity Summary Row */}
                  <div className="weekly-footer-summary">
                    <span>
                      {t.analyticsCardsStudied || "Reviewed this week:"}{" "}
                      <strong>{weekTotalCards} {t.decksCardCount ? t.decksCardCount(weekTotalCards) : "cards"}</strong>
                    </span>
                    <span>
                      {t.dashDueCount || "Today:"}{" "}
                      <strong>
                        {todayCards}{" "}
                        {t.decksCardCount ? t.decksCardCount(todayCards) : "cards"}
                      </strong>
                    </span>
                  </div>

                  {/* XX Day Streak Card */}
                  <div className={`study-streak-row-card ${currentStreak > 0 ? "active-streak" : "neutral-streak"}`}>
                    <div className="streak-icon-box" aria-hidden="true">
                      {currentStreak > 0 ? "🔥" : "⚡"}
                    </div>
                    <div className="streak-content-col">
                      <h4 className="streak-number-heading">
                        {currentStreak} {t.dashDailyStreak || "Day Streak"}
                      </h4>
                      <p className="streak-sub-text">
                        {currentStreak > 0
                          ? "Keep going — you're building a great habit."
                          : "Start studying today to begin your streak."}
                      </p>
                    </div>
                    {currentStreak > 0 && (
                      <span className="streak-verified-pill">
                        ✓ {t.navStudyActive || "Active Streak"}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* ======================================================================
                  5. ACHIEVEMENTS
                  First Deck Completed
                  7 Day Streak
                  100 Cards Learned
                  90% Quiz Score
              ====================================================================== */}
              <div className="progress-glass-panel achievements-subpanel">
                <div className="achievements-header">
                  <div>
                    <h3 className="achievements-title">
                      {t.analyticsMilestones || "Achievements"}
                    </h3>
                    <p className="achievements-subtitle">
                      {t.progressSubtitle || "Milestones unlocked through consistent study and high performance."}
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
            </>
          )}
        </section>
      </main>
    </div>
  );
}
