import React, { useEffect, useMemo, useState } from "react";
import api from "../../services/api";
import "./ProgressDashboard.css";

/**
 * Learner Progress
 *
 * Data sources:
 * - /analytics/progress -> overall progress when supplied by backend
 * - /retention -> real mastery state for cards
 * - /study/due -> real cards currently due for practice
 * - /study/sessions -> real study-session history
 * - /decks -> total available learning cards
 *
 * Intentionally removed:
 * - Progress by Language
 * - Daily Streak
 * - Achievements
 * - Milestones
 * - Fake/demo activity or fallback numbers
 */
export default function ProgressDashboard({
  id = "progress-section",
  isTamil = false,
}) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [progressData, setProgressData] = useState(null);
  const [retentionMetrics, setRetentionMetrics] = useState([]);
  const [dueCards, setDueCards] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [decks, setDecks] = useState([]);

  useEffect(() => {
    let cancelled = false;

    const loadProgress = async () => {
      setLoading(true);
      setError("");

      let progress = null;
      let retention = [];
      let due = [];
      let studySessions = [];
      let deckList = [];

      try {
        const result = await api.get("/analytics/progress");
        progress = result?.data || null;
      } catch (err) {
        // Overall progress can still be calculated from the real card/session data.
        console.warn("Could not load /analytics/progress:", err);
      }

      try {
        const result = await api.get("/retention");
        retention = Array.isArray(result?.data) ? result.data : [];
      } catch (err) {
        console.warn("Could not load /retention:", err);
      }

      try {
        const result = await api.get("/study/due");
        due = Array.isArray(result?.data)
          ? result.data
          : Array.isArray(result?.data?.cards)
          ? result.data.cards
          : [];
      } catch (err) {
        console.warn("Could not load /study/due:", err);
      }

      try {
        const result = await api.get("/study/sessions");
        studySessions = Array.isArray(result?.data)
          ? result.data
          : result?.data?.sessions || [];
      } catch (err) {
        // The existing backend also exposes /study as a fallback.
        try {
          const fallback = await api.get("/study");
          studySessions = Array.isArray(fallback?.data) ? fallback.data : [];
        } catch (fallbackErr) {
          console.warn("Could not load study sessions:", fallbackErr);
        }
      }

      try {
        const result = await api.get("/decks");
        deckList = Array.isArray(result?.data)
          ? result.data
          : result?.data?.decks || [];
      } catch (err) {
        console.warn("Could not load /decks:", err);
      }

      if (cancelled) return;

      setProgressData(progress);
      setRetentionMetrics(retention);
      setDueCards(due);
      setSessions(studySessions);
      setDecks(deckList);

      if (
        progress === null &&
        retention.length === 0 &&
        due.length === 0 &&
        studySessions.length === 0 &&
        deckList.length === 0
      ) {
        setError(
          isTamil
            ? "முன்னேற்றத் தரவை ஏற்ற முடியவில்லை."
            : "Unable to load progress data."
        );
      }

      setLoading(false);
    };

    loadProgress();

    return () => {
      cancelled = true;
    };
  }, [isTamil]);

  const totalCards = useMemo(() => {
    const fromDecks = decks.reduce((sum, deck) => {
      const count =
        Array.isArray(deck?.flashcards)
          ? deck.flashcards.length
          : Array.isArray(deck?.cards)
          ? deck.cards.length
          : Number(deck?.flashcardCount ?? deck?.cardCount ?? 0);

      return sum + (Number.isFinite(count) ? count : 0);
    }, 0);

    const backendTotal =
      progressData?.totalFlashcards ??
      progressData?.totalCards ??
      progressData?.cardCount;

    return fromDecks > 0
      ? fromDecks
      : Number.isFinite(Number(backendTotal))
      ? Number(backendTotal)
      : 0;
  }, [decks, progressData]);

  const learnedCards = useMemo(() => {
    // Retention metrics are card-level evidence that the learner has
    // entered the adaptive learning cycle.
    const retentionCardIds = new Set(
      retentionMetrics
        .map((metric) => metric?.flashcard?.id ?? metric?.flashcardId)
        .filter(Boolean)
        .map(String)
    );

    if (retentionCardIds.size > 0) {
      return retentionCardIds.size;
    }

    const backendLearned =
      progressData?.cardsStudied ??
      progressData?.learnedCards ??
      progressData?.completedCards;

    return Number.isFinite(Number(backendLearned))
      ? Number(backendLearned)
      : 0;
  }, [retentionMetrics, progressData]);

  const masteredCards = useMemo(() => {
    return retentionMetrics.filter(
      (metric) => String(metric?.masteryLevel || "").toUpperCase() === "MASTERED"
    ).length;
  }, [retentionMetrics]);

  const needPractice = dueCards.length;

  const overallProgress = useMemo(() => {
    const backendProgress =
      progressData?.overallProgress ??
      progressData?.progressPercentage ??
      progressData?.completionPercentage;

    if (
      backendProgress !== undefined &&
      backendProgress !== null &&
      Number.isFinite(Number(backendProgress))
    ) {
      return Math.max(0, Math.min(100, Math.round(Number(backendProgress))));
    }

    if (totalCards > 0) {
      return Math.max(
        0,
        Math.min(100, Math.round((learnedCards / totalCards) * 100))
      );
    }

    return 0;
  }, [progressData, totalCards, learnedCards]);

  const activity = useMemo(() => {
    return [...sessions]
      .filter(Boolean)
      .sort((a, b) => {
        const aDate = new Date(
          a?.endTime || a?.startTime || a?.sessionDate || a?.createdAt || 0
        ).getTime();
        const bDate = new Date(
          b?.endTime || b?.startTime || b?.sessionDate || b?.createdAt || 0
        ).getTime();
        return bDate - aDate;
      })
      .slice(0, 8);
  }, [sessions]);

  const getSessionDate = (session) => {
    const raw =
      session?.endTime ||
      session?.startTime ||
      session?.sessionDate ||
      session?.createdAt;

    if (!raw) return "—";

    const date = new Date(raw);
    if (Number.isNaN(date.getTime())) return "—";

    return date.toLocaleDateString(isTamil ? "ta-IN" : "en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const getDeckName = (session) => {
    return (
      session?.deck?.title ||
      session?.deck?.name ||
      session?.deckTitle ||
      (isTamil ? "படிப்பு அமர்வு" : "Study Session")
    );
  };

  const getCardsReviewed = (session) => {
    const value =
      session?.cardsReviewed ??
      session?.totalCardsReviewed ??
      session?.reviewedCards;

    return Number.isFinite(Number(value)) ? Number(value) : 0;
  };

  const getAccuracy = (session) => {
    if (
      session?.accuracyRate !== undefined &&
      session?.accuracyRate !== null &&
      Number.isFinite(Number(session.accuracyRate))
    ) {
      return Math.round(Number(session.accuracyRate));
    }

    const reviewed = getCardsReviewed(session);
    const correct =
      session?.correctAnswers ??
      session?.correct ??
      null;

    if (
      reviewed > 0 &&
      correct !== null &&
      Number.isFinite(Number(correct))
    ) {
      return Math.max(
        0,
        Math.min(100, Math.round((Number(correct) / reviewed) * 100))
      );
    }

    if (
      session?.score !== undefined &&
      session?.score !== null &&
      Number.isFinite(Number(session.score))
    ) {
      return Math.round(Number(session.score));
    }

    return null;
  };

  return (
    <section className="progress-dashboard-section" id={id}>
      <div id="progress" className="progress-anchor" />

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
              ? "நீங்கள் என்ன கற்றுக்கொண்டீர்கள், எவ்வளவு முடித்துள்ளீர்கள், மற்றும் உங்கள் தற்போதைய கற்றல் செயல்பாட்டைக் கண்காணிக்கவும்."
              : "Track what you learned, how much you completed, and your current learning activity."}
          </p>
        </div>
      </div>

      {error && (
        <div className="progress-data-notice" role="status">
          {error}
        </div>
      )}

      {/* 1. OVERALL LEARNING PROGRESS — KEPT */}
      <section className="progress-glass-panel overall-progress-card">
        <div className="overall-progress-top">
          <div className="overall-progress-heading">
            <div className="progress-check-icon" aria-hidden="true">
              ✓
            </div>

            <div>
              <h2>
                {isTamil
                  ? `ஒட்டுமொத்த கற்றல் முன்னேற்றம் — ${overallProgress}%`
                  : `Overall Learning Progress — ${overallProgress}%`}
              </h2>

              <p>
                {isTamil
                  ? "தேர்ந்தெடுக்கப்பட்ட கற்றல் உள்ளடக்கத்தின் உங்கள் ஒட்டுமொத்த நிறைவு."
                  : "Your overall completion across the selected learning content."}
              </p>
            </div>
          </div>

          <div className="overall-progress-number">
            {loading ? "—" : `${overallProgress}%`}
            <span>{isTamil ? "நிறைவு" : "COMPLETION"}</span>
          </div>
        </div>

        <div
          className="overall-progress-track"
          role="progressbar"
          aria-valuenow={overallProgress}
          aria-valuemin="0"
          aria-valuemax="100"
        >
          <div
            className="overall-progress-fill"
            style={{ width: `${overallProgress}%` }}
          />
        </div>

        <div className="overall-progress-pills">
          <span className="progress-info-pill">
            <i className="pill-dot learned" />
            {isTamil ? "கற்றது" : "Learned"}:{" "}
            <strong>
              {loading ? "—" : `${Math.min(learnedCards, totalCards || learnedCards)}${totalCards ? ` / ${totalCards}` : ""}`}
            </strong>
          </span>

          <span className="progress-info-pill">
            <i className="pill-dot mastered" />
            {isTamil ? "தேர்ச்சி" : "Mastered"}:{" "}
            <strong>{loading ? "—" : masteredCards}</strong>
          </span>

          <span className="progress-info-pill">
            <i className="pill-dot practice" />
            {isTamil ? "பயிற்சி தேவை" : "Need Practice"}:{" "}
            <strong>{loading ? "—" : needPractice}</strong>
          </span>
        </div>
      </section>

      {/* 2. ANALYTICS — MASTERED + NEED PRACTICE ARE REAL DATA */}
      <section className="progress-glass-panel analytics-progress-panel">
        <div className="progress-panel-header">
          <div>
            <h2>{isTamil ? "பகுப்பாய்வு" : "Analytics"}</h2>
            <p>
              {isTamil
                ? "உங்கள் உண்மையான கற்றல் செயல்பாடு மற்றும் செயல்திறன்"
                : "Your real learning activity and performance at a glance"}
            </p>
          </div>
        </div>

        <div className="progress-analytics-grid">
          <div className="progress-analytics-card cyan">
            <span>{isTamil ? "மொத்த ஃப்ளாஷ்கார்டுகள்" : "TOTAL FLASHCARDS"}</span>
            <strong>{loading ? "—" : totalCards}</strong>
            <small>{isTamil ? "கிடைக்கும் கற்றல் அட்டைகள்" : "Available learning cards"}</small>
          </div>

          <div className="progress-analytics-card violet">
            <span>{isTamil ? "கற்றது" : "LEARNED"}</span>
            <strong>{loading ? "—" : learnedCards}</strong>
            <small>{isTamil ? "கற்றல் சுழற்சியில் உள்ள அட்டைகள்" : "Cards entered into learning"}</small>
          </div>

          <div className="progress-analytics-card green">
            <span>{isTamil ? "தேர்ச்சி" : "MASTERED"}</span>
            <strong>{loading ? "—" : masteredCards}</strong>
            <small>{isTamil ? "MASTERED என குறிக்கப்பட்ட அட்டைகள்" : "Cards marked MASTERED"}</small>
          </div>

          <div className="progress-analytics-card amber">
            <span>{isTamil ? "பயிற்சி தேவை" : "NEED PRACTICE"}</span>
            <strong>{loading ? "—" : needPractice}</strong>
            <small>{isTamil ? "தற்போது மதிப்பாய்வுக்கு நிலுவையில்" : "Currently due for review"}</small>
          </div>
        </div>
      </section>

      {/* 3. STUDY ACTIVITY — REAL SESSIONS ONLY */}
      <section className="progress-glass-panel study-activity-panel">
        <div className="progress-panel-header">
          <div>
            <h2>{isTamil ? "படிப்பு செயல்பாடு" : "Study Activity"}</h2>
            <p>
              {isTamil
                ? "பதிவுசெய்யப்பட்ட உண்மையான படிப்பு அமர்வுகள்"
                : "Recorded study sessions from your learning history"}
            </p>
          </div>

          <span className="study-activity-count">
            {loading ? "—" : sessions.length}
            <small>{isTamil ? " அமர்வுகள்" : " sessions"}</small>
          </span>
        </div>

        {loading ? (
          <div className="progress-empty-state">
            {isTamil ? "தரவை ஏற்றுகிறது..." : "Loading study activity..."}
          </div>
        ) : activity.length === 0 ? (
          <div className="progress-empty-state">
            <div className="progress-empty-icon">◷</div>
            <strong>
              {isTamil ? "இன்னும் படிப்பு செயல்பாடு இல்லை" : "No study activity yet"}
            </strong>
            <p>
              {isTamil
                ? "உங்கள் முதல் படிப்பு அமர்வை முடித்த பிறகு உண்மையான செயல்பாடு இங்கே தோன்றும்."
                : "Complete a study session and your real activity will appear here."}
            </p>
          </div>
        ) : (
          <div className="study-activity-table-wrap">
            <table className="study-activity-table">
              <thead>
                <tr>
                  <th>{isTamil ? "தேதி" : "DATE"}</th>
                  <th>{isTamil ? "தொகுப்பு" : "DECK"}</th>
                  <th>{isTamil ? "மதிப்பாய்வு செய்த அட்டைகள்" : "CARDS REVIEWED"}</th>
                  <th>{isTamil ? "துல்லியம் / மதிப்பெண்" : "ACCURACY / SCORE"}</th>
                </tr>
              </thead>

              <tbody>
                {activity.map((session, index) => {
                  const accuracy = getAccuracy(session);

                  return (
                    <tr key={session?.id ?? `${getSessionDate(session)}-${index}`}>
                      <td>{getSessionDate(session)}</td>
                      <td className="study-deck-name">{getDeckName(session)}</td>
                      <td>{getCardsReviewed(session)}</td>
                      <td>
                        {accuracy === null ? (
                          <span className="activity-no-value">—</span>
                        ) : (
                          <span
                            className={`activity-accuracy ${
                              accuracy >= 80
                                ? "high"
                                : accuracy >= 60
                                ? "medium"
                                : "low"
                            }`}
                          >
                            {accuracy}%
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </section>
  );
}
