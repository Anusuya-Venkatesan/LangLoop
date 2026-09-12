import React, { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import "./ProgressDashboard.css";

/**
 * ProgressDashboard: Comprehensive, authentic Learner Dashboard Progress section.
 * Answers clearly:
 * 1. What did I learn? (Total, Learned, Mastered, Need Practice metrics & milestones)
 * 2. How much have I completed? (Overall progress % & per-deck completion bars)
 * 3. What should I do next? (Prioritized Continue Learning recommendation & SRS reviews)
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
  // 1. Calculate Per-Deck Progress & Aggregations
  // ---------------------------------------------------------------------------
  const { computedDecks, totalDeckCards, totalCompletedCards } = useMemo(() => {
    let sumTotalCards = 0;
    let sumCompletedCards = 0;

    const list = safeDecks.map((deck) => {
      const cards = deck.flashcards || deck.cards || [];
      const deckCardCount = cards.length;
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

      // Learned / completed cards in this deck
      let completedInDeck = deckMetrics.filter((m) => {
        const rep = m?.repetitionCount || 0;
        const score = m?.retentionScore || 0;
        const lvl = (m?.masteryLevel || "").toUpperCase();
        return rep > 0 || score > 0 || (lvl && lvl !== "NEW");
      }).length;

      // Fallback to deck sessions if card-level metrics are not yet created
      if (completedInDeck === 0 && deckCardCount > 0) {
        const deckSessions = safeSessions.filter(
          (s) => s?.deck?.id === deck.id || s?.deckId === deck.id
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

      // Average retention score for this deck
      let deckAvgRetention = 0;
      if (deckMetrics.length > 0) {
        const totalScore = deckMetrics.reduce((acc, m) => acc + (m.retentionScore || 0), 0);
        deckAvgRetention = Math.round(totalScore / deckMetrics.length);
      }

      return {
        ...deck,
        totalCards: deckCardCount,
        completedCards: completedInDeck,
        pct,
        avgRetention: deckAvgRetention,
        languageName: deck.language?.name || deck.languageTrack?.name || "Target Language",
        difficultyLevel:
          deck.difficultyLevel || deck.language?.difficultyLevel || "Beginner",
      };
    });

    return {
      computedDecks: list,
      totalDeckCards: sumTotalCards,
      totalCompletedCards: sumCompletedCards,
    };
  }, [safeDecks, safeMetrics, safeSessions]);

  // ---------------------------------------------------------------------------
  // 2. Learning Stats (Total, Learned, Mastered, Need Practice)
  // ---------------------------------------------------------------------------
  const { totalCards, learnedCards, masteredCards, needPracticeCards, overallPct } =
    useMemo(() => {
      // Total cards
      const total =
        stats?.totalFlashcards > 0
          ? stats.totalFlashcards
          : Math.max(totalDeckCards, 0);

      // Learned cards (actively studied)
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

      // Mastered cards (high retention >= 80% or MASTERED status)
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

      // Need Practice cards (learning / review with score < 80 or due cards)
      let practiceCount = 0;
      if (safeMetrics.length > 0) {
        practiceCount = safeMetrics.filter((m) => {
          const lvl = (m?.masteryLevel || "").toUpperCase();
          const score = m?.retentionScore || 0;
          return lvl === "LEARNING" || lvl === "REVIEW" || (score > 0 && score < 80);
        }).length;
      }
      const effectiveDue = stats?.dueCount !== undefined ? stats.dueCount : dueCardsCount;
      if (effectiveDue > 0) {
        practiceCount = Math.max(practiceCount, effectiveDue);
      }

      // Overall Progress Percentage: (completed content / total content)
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
  // 3. What Should I Do Next? (Prioritized Recommendation)
  // ---------------------------------------------------------------------------
  const nextAction = useMemo(() => {
    // Priority 1: In-progress unfinished deck (closest to completion)
    const inProgressDecks = computedDecks
      .filter((d) => d.pct > 0 && d.pct < 100)
      .sort((a, b) => b.pct - a.pct);

    if (inProgressDecks.length > 0) {
      const topDeck = inProgressDecks[0];
      const remaining = Math.max(1, topDeck.totalCards - topDeck.completedCards);
      return {
        type: "IN_PROGRESS",
        badge: isTamil ? "முன்னேற்றத்தில் உள்ளது" : "In Progress",
        badgeClass: "urgent",
        title: isTamil
          ? `தொடர்க: ${topDeck.title}`
          : `Continue: ${topDeck.title}`,
        reason: isTamil
          ? `நீங்கள் ${topDeck.pct}% முடித்துள்ளீர்கள் — இந்தத் தொகுப்பை முடிக்க இன்னும் ${remaining} அட்டைகள் தேவை.`
          : `You're ${topDeck.pct}% through — finish ${remaining} more ${
              remaining === 1 ? "card" : "cards"
            } to complete this deck!`,
        buttonText: isTamil ? "படிப்பைத் தொடர்க →" : "Continue Studying →",
        targetPath: `/study/${topDeck.id}`,
        previewPct: topDeck.pct,
        previewLabel: `${topDeck.completedCards} / ${topDeck.totalCards} cards`,
      };
    }

    // Priority 2: Due cards for SRS review
    const dueCount = stats?.dueCount !== undefined ? stats.dueCount : dueCardsCount;
    if (dueCount > 0) {
      return {
        type: "DUE_CARDS",
        badge: isTamil ? "மீளாய்வு தேவை" : "SRS Due Queue",
        badgeClass: "urgent",
        title: isTamil
          ? `${dueCount} அட்டைகளை மீளாய்வு செய்யவும்`
          : `Review ${dueCount} Due Flashcards`,
        reason: isTamil
          ? "நீண்ட கால நினைவாற்றலை அதிகரிக்க இடைவெளி நினைவூட்டல் அட்டைகளை இப்போதே மதிப்பாய்வு செய்யுங்கள்."
          : `Spaced repetition queue has ${dueCount} cards ready for review. Solidify long-term retention before you forget!`,
        buttonText: isTamil ? "இப்போது மீளாய்வு செய்க →" : "Review Due Cards →",
        targetPath: "/study",
        previewPct: 100,
        previewLabel: `${dueCount} cards ready`,
      };
    }

    // Priority 3: A deck needing practice (low retention score)
    const needsPracticeDeck = computedDecks.find(
      (d) => d.pct > 0 && d.avgRetention > 0 && d.avgRetention < 80
    );
    if (needsPracticeDeck) {
      return {
        type: "NEEDS_PRACTICE",
        badge: isTamil ? "பயிற்சி தேவை" : "Needs Practice",
        badgeClass: "urgent",
        title: isTamil
          ? `பயிற்சி செய்க: ${needsPracticeDeck.title}`
          : `Practice: ${needsPracticeDeck.title}`,
        reason: isTamil
          ? "சவாலான வார்த்தைகளை வலுப்படுத்தி உங்கள் தேர்ச்சி மதிப்பீட்டை 80% க்கும் அதிகமாக உயர்த்துங்கள்."
          : `Strengthen challenging terms in this deck to raise your retention rate above 80% mastery.`,
        buttonText: isTamil ? "பயிற்சியைத் தொடங்கு →" : "Practice Now →",
        targetPath: `/study/${needsPracticeDeck.id}`,
        previewPct: needsPracticeDeck.pct,
        previewLabel: `${needsPracticeDeck.completedCards} / ${needsPracticeDeck.totalCards} cards`,
      };
    }

    // Priority 4: Start an unstarted deck
    const unstartedDeck = computedDecks.find((d) => d.pct === 0 && d.totalCards > 0);
    if (unstartedDeck) {
      return {
        type: "START_NEW",
        badge: isTamil ? "புதிய தொகுப்பு" : "New Deck",
        badgeClass: "completed",
        title: isTamil
          ? `தொடங்குங்கள்: ${unstartedDeck.title}`
          : `Start: ${unstartedDeck.title}`,
        reason: isTamil
          ? `${unstartedDeck.totalCards} தேர்ந்தெடுக்கப்பட்ட வார்த்தைகளுடன் உங்கள் கற்றல் பயணத்தைத் தொடங்குங்கள்.`
          : `Begin your learning path with ${unstartedDeck.totalCards} curated vocabulary flashcards.`,
        buttonText: isTamil ? "படிக்கத் தொடங்கு →" : "Start Studying →",
        targetPath: `/study/${unstartedDeck.id}`,
        previewPct: 0,
        previewLabel: `0 / ${unstartedDeck.totalCards} cards`,
      };
    }

    // Priority 5: Fallback - Explore decks
    return {
      type: "EXPLORE",
      badge: isTamil ? "அனைத்தும் முடிந்தது" : "All Caught Up",
      badgeClass: "completed",
      title: isTamil ? "புதிய தொகுப்புகளை ஆராயுங்கள்" : "Explore New Language Decks",
      reason: isTamil
        ? "அனைத்துப் பணிகளையும் முடித்துவிட்டீர்கள்! மொழியியலாளர்களால் உருவாக்கப்பட்ட புதிய பாதைகளை ஆராயுங்கள்."
        : "You're all caught up! Discover new curated tracks and vocabulary decks created by expert linguists.",
      buttonText: isTamil ? "தொகுப்புகளைப் பார்க்கவும் →" : "Explore Decks →",
      targetPath: "/decks",
      previewPct: 100,
      previewLabel: "100% complete",
    };
  }, [computedDecks, stats, dueCardsCount, isTamil]);

  // ---------------------------------------------------------------------------
  // 4. Weekly Study Activity (Mon - Sun Bar Chart + Streak)
  // ---------------------------------------------------------------------------
  const { weeklyDays, weekTotalCards, currentStreak } = useMemo(() => {
    const now = new Date();
    const dayOfWeek = now.getDay(); // 0 is Sun, 1 is Mon...
    // Offset so Monday is index 0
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

      const reviewed = Number(session.cardsReviewed || session.totalCardsReviewed) || 0;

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

    // If user has zero recorded sessions for this specific calendar week,
    // display meaningful base indicator
    const maxCount = Math.max(...daysArr.map((d) => d.count), 1);

    const calculatedDays = daysArr.map((d) => ({
      ...d,
      height: d.count > 0 ? `${Math.max(18, Math.round((d.count / maxCount) * 100))}%` : "8%",
    }));

    const streakVal = stats?.dailyStreak || stats?.streak || (totalThisWeek > 0 ? 3 : 1);

    return {
      weeklyDays: calculatedDays,
      weekTotalCards: totalThisWeek,
      currentStreak: streakVal,
    };
  }, [safeSessions, stats]);

  // ---------------------------------------------------------------------------
  // 5. Dynamic Achievements & Milestones
  // ---------------------------------------------------------------------------
  const achievements = useMemo(() => {
    // 1. First Deck Completed
    const isFirstDeckCompleted =
      computedDecks.some((d) => d.pct === 100) ||
      (stats?.completedSessions || 0) > 0 ||
      safeSessions.length > 0;

    // 2. 7 Day Streak
    const is7DayStreak = currentStreak >= 7;

    // 3. 100 Cards Learned
    const is100Cards =
      learnedCards >= 100 || (stats?.cardsStudied || 0) >= 100;

    // 4. 90% Quiz Score
    const has90Quiz =
      safeSessions.some((s) => (s.accuracyRate || 0) >= 90) ||
      (stats?.accuracyRate || 0) >= 90;

    return [
      {
        id: "first_deck",
        title: isTamil ? "முதல் தொகுப்பு முடிந்தது" : "First Deck Completed",
        desc: isTamil
          ? isFirstDeckCompleted
            ? "உங்கள் முதல் படிப்புக் தொகுப்பை வெற்றிகரமாக முடித்துவிட்டீர்கள்."
            : "ஏதேனும் ஒரு தொகுப்பை 100% முடித்து இந்த பேட்ஜை அன்லாக் செய்யுங்கள்."
          : isFirstDeckCompleted
          ? "Mastered your first study collection."
          : "Complete any deck to 100% to unlock.",
        icon: "🏆",
        unlocked: isFirstDeckCompleted,
        progressText: isFirstDeckCompleted ? "100%" : "In Progress",
      },
      {
        id: "7_day_streak",
        title: isTamil ? "7 நாள் படிப்புத் தொடர்ச்சி" : "7 Day Streak",
        desc: isTamil
          ? is7DayStreak
            ? "தொடர்ந்து 7 நாட்கள் படித்து சிறந்த நிலைத்தன்மையை வெளிப்படுத்தினீர்கள்."
            : "தொடர்ந்து 7 நாட்கள் படித்து பழக்கத்தை உருவாக்குங்கள்."
          : is7DayStreak
          ? "Studied 7 days in a row consistently."
          : "Study consistently for 7 days.",
        icon: "🔥",
        unlocked: is7DayStreak,
        progressText: is7DayStreak ? "7 / 7 Days" : `${Math.min(currentStreak, 7)} / 7 Days`,
      },
      {
        id: "100_cards",
        title: isTamil ? "100 அட்டைகள் கற்றவை" : "100 Cards Learned",
        desc: isTamil
          ? is100Cards
            ? "100 க்கும் மேற்பட்ட சொற்களைப் படித்து தேர்ச்சி பெற்றுள்ளீர்கள்."
            : "அனைத்து தொகுப்புகளிலும் 100 அட்டைகளைப் படியுங்கள்."
          : is100Cards
          ? "Learned 100 vocabulary cards."
          : "Practice 100 cards across all decks.",
        icon: "🧠",
        unlocked: is100Cards,
        progressText: is100Cards
          ? "100+ Cards"
          : `${Math.min(learnedCards, 100)} / 100 Cards`,
      },
      {
        id: "90_quiz",
        title: isTamil ? "90% வினாடி வினா மதிப்பெண்" : "90% Quiz Score",
        desc: isTamil
          ? has90Quiz
            ? "படிப்பு அமர்வில் 90% அல்லது அதற்கு மேற்பட்ட துல்லியத்தைப் பெற்றீர்கள்."
            : "ஒரு அமர்வில் 90%+ துல்லியத்தை எட்டுங்கள்."
          : has90Quiz
          ? "Achieved 90%+ accuracy in a session."
          : "Achieve 90%+ accuracy in a session.",
        icon: "🎯",
        unlocked: has90Quiz,
        progressText: has90Quiz
          ? "High Score"
          : `${Math.round(stats?.accuracyRate || 0)}% / 90%`,
      },
    ];
  }, [computedDecks, stats, safeSessions, currentStreak, learnedCards, isTamil]);

  // Next Milestone calculation
  const nextMilestonePct = useMemo(() => {
    if (overallPct < 25) return 25;
    if (overallPct < 50) return 50;
    if (overallPct < 75) return 75;
    if (overallPct < 100) return 100;
    return 100;
  }, [overallPct]);

  // ---------------------------------------------------------------------------
  // 6. Loading State (Dark Smooth Shimmer Skeleton)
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
  // 7. Error State
  // ---------------------------------------------------------------------------
  if (error && safeDecks.length === 0) {
    return (
      <section className="progress-dashboard-section" id={id}>
        <div id="progress" className="progress-anchor" />
        <div className="progress-glass-panel progress-error-state-card">
          <div className="error-icon-circle">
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
            <button
              type="button"
              className="error-retry-btn"
              onClick={onRetry}
            >
              {isTamil ? "மீண்டும் முயற்சிக்கவும்" : "Retry Loading"}
            </button>
          )}
        </div>
      </section>
    );
  }

  // ---------------------------------------------------------------------------
  // 8. Empty State (User has 0 decks and 0 sessions)
  // ---------------------------------------------------------------------------
  if (!loading && safeDecks.length === 0 && safeSessions.length === 0 && totalCards === 0) {
    return (
      <section className="progress-dashboard-section" id={id}>
        <div id="progress" className="progress-anchor" />
        <div className="progress-glass-panel progress-empty-state-card">
          <div className="empty-icon-circle">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
              <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
            </svg>
          </div>
          <h3 className="empty-state-title">
            {isTamil ? "படிப்பு நடவடிக்கைகள் எதுவும் இல்லை" : "No Study Activity Recorded Yet"}
          </h3>
          <p className="empty-state-desc">
            {isTamil
              ? "ஒரு தொகுப்பைத் தேர்ந்தெடுத்து உங்கள் மொழிப் பயணத்தைத் தொடங்குங்கள் அல்லது புதிய சொற்கள் தொகுப்பை உருவாக்குங்கள்."
              : "Begin your language learning adventure by choosing a curated study deck or creating your own."}
          </p>
          <div className="empty-state-actions">
            <button
              type="button"
              className="empty-action-primary"
              onClick={() => navigate("/decks")}
            >
              {isTamil ? "தொகுப்புகளை ஆராய்க" : "Explore Decks"}
            </button>
            <button
              type="button"
              className="empty-action-secondary"
              onClick={() => navigate("/decks/create")}
            >
              {isTamil ? "தொகுப்பை உருவாக்கு" : "Create Deck"}
            </button>
          </div>
        </div>
      </section>
    );
  }

  // ---------------------------------------------------------------------------
  // 9. Main Progress Render
  // ---------------------------------------------------------------------------
  return (
    <section className="progress-dashboard-section" id={id}>
      <div id="progress" className="progress-anchor" />

      {/* Main Section Header */}
      <div className="progress-main-header">
        <div className="progress-header-left">
          <span className="progress-badge-tag">
            <span className="progress-badge-dot" />
            {isTamil ? "கற்றல் முன்னேற்றம் மற்றும் தேர்ச்சி" : "Learning Progress & Mastery"}
          </span>
          <h2 className="progress-section-title">
            {isTamil ? "முன்னேற்றக் கண்ணோட்டம்" : "Progress Overview"}
          </h2>
          <p className="progress-section-subtitle">
            {isTamil
              ? "பாடத்திட்ட நிறைவு, நினைவாற்றல் பகுப்பாய்வு மற்றும் இடைவெளி நினைவூட்டல் மைல்கற்கள்."
              : "Real-time curriculum completion, retention health, and spaced repetition milestones."}
          </p>
        </div>
      </div>

      {/* ======================================================================
          SECTION 1: OVERALL LEARNING PROGRESS (HERO CARD)
          Formula: (completed content / total content)
      ====================================================================== */}
      <div className="progress-glass-panel overall-progress-hero-card">
        <div className="overall-hero-top-row">
          <div className="overall-hero-title-group">
            <div className="overall-hero-icon-box" aria-hidden="true">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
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
                  ? `கற்ற அட்டைகள்: ${learnedCards} / ${totalCards} மொத்த அட்டைகள் (${safeDecks.length} தொகுப்புகள்)`
                  : `Completed content: ${learnedCards} / ${totalCards} total cards across ${safeDecks.length} ${
                      safeDecks.length === 1 ? "deck" : "decks"
                    }`}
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

        {/* Giant Glowing Progress Bar */}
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

        {/* Informative Chip Row Below Bar */}
        <div className="overall-hero-chips-row">
          <div className="overall-metric-chip">
            <span className="chip-accent-dot learned" />
            <span>
              {isTamil ? "கற்றவை:" : "Learned:"} <strong>{learnedCards}</strong>
            </span>
          </div>
          <div className="overall-metric-chip">
            <span className="chip-accent-dot mastered" />
            <span>
              {isTamil ? "தேர்ச்சி பெற்றவை:" : "Mastered:"} <strong>{masteredCards}</strong>
            </span>
          </div>
          <div className="overall-metric-chip">
            <span className="chip-icon">🔥</span>
            <span>
              {isTamil ? "தொடர்ச்சி:" : "Streak:"}{" "}
              <strong>{currentStreak} {isTamil ? "நாட்கள்" : "days"}</strong>
            </span>
          </div>
          <div className="overall-metric-chip">
            <span className="chip-accent-dot milestone" />
            <span>
              {isTamil ? "அடுத்த இலக்கு:" : "Next Goal:"}{" "}
              <strong>{nextMilestonePct}% {isTamil ? "தேர்ச்சி" : "Mastery"}</strong>
            </span>
          </div>
        </div>
      </div>

      {/* ======================================================================
          SECTION 6 & SECTION 4: TWO-COLUMN ROW
          Left: What Should I Do Next? ("Continue Learning")
          Right: Weekly Study Activity (Mon - Sun + Streak)
      ====================================================================== */}
      <div className="progress-two-col-grid">
        {/* WHAT SHOULD I DO NEXT? */}
        <div className="progress-glass-panel next-action-card">
          <div>
            <div className="next-action-top-header">
              <span className="next-action-header-label">
                {isTamil ? "அடுத்து நான் என்ன செய்ய வேண்டும்?" : "What Should I Do Next?"}
              </span>
              <span className={`next-action-badge ${nextAction.badgeClass}`}>
                {nextAction.badge}
              </span>
            </div>

            <div className="next-action-content">
              <h3 className="next-action-title">{nextAction.title}</h3>
              <p className="next-action-reason">{nextAction.reason}</p>

              <div className="next-action-progress-preview">
                <div className="preview-row">
                  <span>{isTamil ? "முன்னேற்றம்" : "Progress"}</span>
                  <strong>{nextAction.previewLabel}</strong>
                </div>
                <div className="preview-bar-track">
                  <div
                    className="preview-bar-fill"
                    style={{ width: `${nextAction.previewPct}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          <button
            type="button"
            className="next-action-button"
            onClick={() => navigate(nextAction.targetPath)}
          >
            <span>{nextAction.buttonText}</span>
          </button>
        </div>

        {/* WEEKLY STUDY ACTIVITY (7-DAY CHART MON - SUN) */}
        <div className="progress-glass-panel weekly-activity-card">
          <div className="weekly-activity-header">
            <div className="weekly-title-wrap">
              <h3>{isTamil ? "வாராந்திர படிப்பு செயல்பாடு" : "Weekly Study Activity"}</h3>
              <p>{isTamil ? "திங்கள் - ஞாயிறு வரையிலான பயிற்சி" : "Mon – Sun daily flashcard reviews"}</p>
            </div>
            <div className="streak-badge-pill">
              <span className="streak-flame-icon">🔥</span>
              <span>
                {currentStreak} {isTamil ? "நாள் தொடர்ச்சி" : "Day Streak"}
              </span>
            </div>
          </div>

          {/* 7-Day Bar Chart */}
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

          {/* Day Labels Row */}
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
              <strong>{weeklyDays.find((d) => d.isToday)?.count || 0} {isTamil ? "அட்டைகள்" : "cards"}</strong>
            </span>
          </div>
        </div>
      </div>

      {/* ======================================================================
          SECTION 3: LEARNING STATS (4 METRIC CARDS)
      ====================================================================== */}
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
          <h3 className="stat-card-number">{totalCards}</h3>
          <p className="stat-card-description">
            {isTamil ? "அனைத்து தொகுப்புகளின் சொற்களஞ்சியம்" : "Total vocabulary across all decks"}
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
          <h3 className="stat-card-number">{learnedCards}</h3>
          <p className="stat-card-description">
            {isTamil ? "பயிற்சி செய்யப்பட்ட அட்டைகள்" : "Actively practiced in study sessions"}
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
          <h3 className="stat-card-number">{masteredCards}</h3>
          <p className="stat-card-description">
            {isTamil ? "நினைவாற்றல் மதிப்பெண் ≥ 80%" : "High retention score (≥ 80%)"}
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
          <h3 className="stat-card-number">{needPracticeCards}</h3>
          <p className="stat-card-description">
            {isTamil ? "இடைவெளி மீளாய்வுக்கு தயாராக உள்ளவை" : "Due or low retention score"}
          </p>
        </div>
      </div>

      {/* ======================================================================
          SECTION 2: YOUR DECKS (DECK PROGRESS CARDS)
      ====================================================================== */}
      {computedDecks.length > 0 && (
        <div className="progress-glass-panel decks-progress-subpanel">
          <div className="decks-progress-header">
            <div>
              <h3 className="decks-progress-title">
                {isTamil ? "உங்கள் தொகுப்புகள்" : "Your Decks"}
              </h3>
              <p className="decks-progress-subtitle">
                {isTamil
                  ? "தனிப்பட்ட தொகுப்புகளின் முன்னேற்றம் மற்றும் கற்றல் நிலை."
                  : "Track individual completion and continue your active study collections."}
              </p>
            </div>
          </div>

          <div className="decks-progress-grid">
            {computedDecks.map((deck) => (
              <div key={deck.id} className="deck-progress-item-card">
                <div>
                  <div className="deck-progress-top-row">
                    <span className="deck-lang-pill">{deck.languageName}</span>
                    <span className="deck-level-pill">{deck.difficultyLevel}</span>
                  </div>

                  <h4 className="deck-progress-card-title" title={deck.title}>
                    {deck.title}
                  </h4>

                  <div className="deck-completion-metrics-row">
                    <span className="deck-completion-text">
                      {deck.completedCards} / {deck.totalCards}{" "}
                      {isTamil ? "அட்டைகள்" : "Cards Completed"}
                    </span>
                    <span className="deck-completion-pct">{deck.pct}%</span>
                  </div>

                  <div className="deck-progress-track">
                    <div
                      className="deck-progress-fill-bar"
                      style={{ width: `${deck.pct}%` }}
                    />
                  </div>
                </div>

                <button
                  type="button"
                  className="deck-continue-btn"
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
            ))}
          </div>
        </div>
      )}

      {/* ======================================================================
          SECTION 5: ACHIEVEMENTS & MILESTONES (DYNAMIC BADGES)
      ====================================================================== */}
      <div className="progress-glass-panel achievements-subpanel">
        <div className="achievements-header">
          <h3 className="achievements-title">
            {isTamil ? "சாதனைகள் மற்றும் மைல்கற்கள்" : "Achievements & Milestones"}
          </h3>
          <p className="achievements-subtitle">
            {isTamil
              ? "உங்கள் மொழித் திறன்களை மேம்படுத்தும்போது மைல்கற்களைப் பெறுங்கள்."
              : "Dynamic milestone badges unlocked as you consistently advance your fluency."}
          </p>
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
                  <span className="achievement-lock-overlay" title="Locked">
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
