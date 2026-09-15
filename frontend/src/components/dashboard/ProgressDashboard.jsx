import React, { useEffect, useMemo, useState } from "react";
import api from "../../services/api";
import "./ProgressDashboard.css";

export default function ProgressDashboard({
  id = "progress-section",
  isTamil = false,
}) {
  const [loading, setLoading] = useState(true);

  const [progressData, setProgressData] = useState(null);
  const [retentionMetrics, setRetentionMetrics] = useState([]);
  const [dueCards, setDueCards] = useState([]);
  const [studySessions, setStudySessions] = useState([]);
  const [decks, setDecks] = useState([]);

  useEffect(() => {
    let cancelled = false;

    const loadProgressData = async () => {
      setLoading(true);

      let progress = null;
      let retention = [];
      let due = [];
      let sessions = [];
      let deckList = [];

      /* =========================================================
         1. OVERALL PROGRESS
         ========================================================= */
      try {
        const response = await api.get("/analytics/progress");
        progress = response?.data || null;
      } catch (error) {
        console.warn("Unable to load progress analytics:", error);
      }

      /* =========================================================
         2. RETENTION / MASTERY
         ========================================================= */
      try {
        const response = await api.get("/retention");

        retention = Array.isArray(response?.data)
          ? response.data
          : [];
      } catch (error) {
        console.warn("Unable to load retention data:", error);
      }

      /* =========================================================
         3. CARDS DUE FOR PRACTICE
         ========================================================= */
      try {
        const response = await api.get("/study/due");

        if (Array.isArray(response?.data)) {
          due = response.data;
        } else if (Array.isArray(response?.data?.cards)) {
          due = response.data.cards;
        } else {
          due = [];
        }
      } catch (error) {
        console.warn("Unable to load due cards:", error);
      }

      /* =========================================================
         4. REAL STUDY SESSIONS
         ========================================================= */
      try {
        const response = await api.get("/study/sessions");

        if (Array.isArray(response?.data)) {
          sessions = response.data;
        } else if (Array.isArray(response?.data?.sessions)) {
          sessions = response.data.sessions;
        }
      } catch (error) {
        /*
         * Existing project also uses /study as a fallback
         * for study-session retrieval.
         */
        try {
          const fallback = await api.get("/study");

          sessions = Array.isArray(fallback?.data)
            ? fallback.data
            : [];
        } catch (fallbackError) {
          console.warn(
            "Unable to load study sessions:",
            fallbackError
          );
        }
      }

      /* =========================================================
         5. DECKS
         ========================================================= */
      try {
        const response = await api.get("/decks");

        if (Array.isArray(response?.data)) {
          deckList = response.data;
        } else if (Array.isArray(response?.data?.decks)) {
          deckList = response.data.decks;
        } else {
          deckList = [];
        }
      } catch (error) {
        console.warn("Unable to load decks:", error);
      }

      if (cancelled) return;

      setProgressData(progress);
      setRetentionMetrics(retention);
      setDueCards(due);
      setStudySessions(sessions);
      setDecks(deckList);
      setLoading(false);
    };

    loadProgressData();

    return () => {
      cancelled = true;
    };
  }, []);

  /* =========================================================
     TOTAL FLASHCARDS
     Real backend data from /analytics/progress or /decks
     ========================================================= */
  const totalFlashcards = useMemo(() => {
    if (
      progressData?.totalFlashcards !== undefined &&
      progressData?.totalFlashcards !== null
    ) {
      return Number(progressData.totalFlashcards);
    }

    return decks.reduce((total, deck) => {
      const cards =
        Array.isArray(deck?.flashcards)
          ? deck.flashcards
          : Array.isArray(deck?.cards)
          ? deck.cards
          : [];

      if (cards.length > 0) {
        return total + cards.length;
      }

      if (Number.isFinite(Number(deck?.flashcardCount))) {
        return total + Number(deck.flashcardCount);
      }

      if (Number.isFinite(Number(deck?.cardCount))) {
        return total + Number(deck.cardCount);
      }

      return total;
    }, 0);
  }, [progressData, decks]);

  /* =========================================================
     LEARNED
     
     Real cards that have a retention record.
     If backend explicitly provides learnedCards, use it.
     ========================================================= */
  const learnedCards = useMemo(() => {
    if (
      progressData?.learnedCards !== undefined &&
      progressData?.learnedCards !== null
    ) {
      return Number(progressData.learnedCards);
    }

    /*
     * RetentionMetric represents actual learner/card
     * learning progress in this project.
     */
    return retentionMetrics.length;
  }, [progressData, retentionMetrics]);

  /* =========================================================
     MASTERED
     
     Source of truth:
     retentionMetric.masteryLevel === "MASTERED"
     
     If analytics explicitly provides masteredCards,
     use that backend value.
     ========================================================= */
  const masteredCards = useMemo(() => {
    if (
      progressData?.masteredCards !== undefined &&
      progressData?.masteredCards !== null
    ) {
      return Number(progressData.masteredCards);
    }

    return retentionMetrics.filter(
      (metric) =>
        String(metric?.masteryLevel || "").toUpperCase() ===
        "MASTERED"
    ).length;
  }, [progressData, retentionMetrics]);

  /* =========================================================
     NEED PRACTICE
     
     Source of truth:
     /study/due
     
     These are cards currently due for review.
     ========================================================= */
  const needPractice = dueCards.length;

  /* =========================================================
     OVERALL LEARNING PROGRESS
     
     IMPORTANT:
     Do not invent a percentage.
     
     Use an explicit percentage supplied by the backend.
     ========================================================= */
  const overallProgress = useMemo(() => {
    if (!progressData) {
      return null;
    }

    const backendValue =
      progressData.overallProgress ??
      progressData.progressPercentage ??
      progressData.completionPercentage ??
      progressData.overallCompletion;

    if (
      backendValue === undefined ||
      backendValue === null ||
      backendValue === ""
    ) {
      return null;
    }

    const numericValue = Number(backendValue);

    if (!Number.isFinite(numericValue)) {
      return null;
    }

    return Math.max(
      0,
      Math.min(100, Math.round(numericValue))
    );
  }, [progressData]);

  /* =========================================================
     REAL STUDY ACTIVITY
     
     ONLY sessions returned by the backend are displayed.
     
     NO:
     - fake bars
     - fake dates
     - fake card counts
     - fake activity
     ========================================================= */
  const recentSessions = useMemo(() => {
    return [...studySessions]
      .filter(Boolean)
      .sort((a, b) => {
        const dateA = new Date(
          a?.endTime ||
            a?.startTime ||
            a?.sessionDate ||
            a?.createdAt ||
            0
        ).getTime();

        const dateB = new Date(
          b?.endTime ||
            b?.startTime ||
            b?.sessionDate ||
            b?.createdAt ||
            0
        ).getTime();

        return dateB - dateA;
      })
      .slice(0, 8);
  }, [studySessions]);

  /* =========================================================
     DATE
     ========================================================= */
  const formatDate = (session) => {
    const rawDate =
      session?.endTime ||
      session?.startTime ||
      session?.sessionDate ||
      session?.createdAt;

    if (!rawDate) {
      return "—";
    }

    const date = new Date(rawDate);

    if (Number.isNaN(date.getTime())) {
      return "—";
    }

    return date.toLocaleDateString(
      isTamil ? "ta-IN" : "en-US",
      {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }
    );
  };

  /* =========================================================
     DECK NAME
     ========================================================= */
  const getDeckName = (session) => {
    if (session?.deck?.title) {
      return session.deck.title;
    }

    if (session?.deck?.name) {
      return session.deck.name;
    }

    if (session?.deckTitle) {
      return session.deckTitle;
    }

    /*
     * If the session only contains deckId,
     * resolve the name from the real deck list.
     */
    if (session?.deckId !== undefined && session?.deckId !== null) {
      const matchingDeck = decks.find(
        (deck) =>
          String(deck?.id) === String(session.deckId)
      );

      if (matchingDeck) {
        return (
          matchingDeck?.title ||
          matchingDeck?.name ||
          `Deck #${session.deckId}`
        );
      }

      return `Deck #${session.deckId}`;
    }

    return "Study Session";
  };

  /* =========================================================
     CARDS REVIEWED
     
     Only use fields actually returned by backend.
     No fallback fake value.
     ========================================================= */
  const getCardsReviewed = (session) => {
    const value =
      session?.cardsReviewed ??
      session?.totalCardsReviewed ??
      session?.reviewedCards;

    if (
      value === undefined ||
      value === null ||
      value === ""
    ) {
      return null;
    }

    const number = Number(value);

    return Number.isFinite(number) ? number : null;
  };

  /* =========================================================
     ACCURACY
     
     Priority:
     1. accuracyRate
     2. correctAnswers / cardsReviewed
     3. score
     
     If none exists, show —.
     ========================================================= */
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
      reviewed !== null &&
      reviewed > 0 &&
      correct !== null &&
      Number.isFinite(Number(correct))
    ) {
      return Math.round(
        (Number(correct) / reviewed) * 100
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
    <section
      className="progress-dashboard-section"
      id={id}
    >
      <div
        id="progress"
        className="progress-anchor"
      />

      {/* =====================================================
          PAGE HEADER
          ===================================================== */}
      <div className="progress-main-header">
        <div className="progress-header-left">
          <span className="progress-badge-tag">
            <span className="progress-badge-dot" />

            {isTamil
              ? "கற்றல் முன்னேற்றம்"
              : "PROGRESS"}
          </span>

          <h2 className="progress-section-title">
            {isTamil
              ? "முன்னேற்றம்"
              : "Progress"}
          </h2>

          <p className="progress-section-subtitle">
            {isTamil
              ? "உங்கள் உண்மையான கற்றல் முன்னேற்றம் மற்றும் படிப்பு செயல்பாட்டைக் கண்காணிக்கவும்."
              : "Track your real learning progress and study activity."}
          </p>
        </div>
      </div>

      {/* =====================================================
          1. LEARNING PROGRESS
          ===================================================== */}
      <section className="progress-glass-panel learning-progress-card">
        <div className="progress-panel-header">
          <div>
            <h2>
              {isTamil
                ? "கற்றல் முன்னேற்றம்"
                : "Learning Progress"}
            </h2>

            <p>
              {isTamil
                ? "உங்கள் ஒட்டுமொத்த கற்றல் முன்னேற்றம்"
                : "Your overall learning progress"}
            </p>
          </div>

          <strong className="learning-progress-percentage">
            {loading
              ? "—"
              : overallProgress === null
              ? "—"
              : `${overallProgress}%`}
          </strong>
        </div>

        <div
          className="learning-progress-track"
          role="progressbar"
          aria-valuenow={overallProgress ?? 0}
          aria-valuemin="0"
          aria-valuemax="100"
        >
          <div
            className="learning-progress-fill"
            style={{
              width:
                overallProgress === null
                  ? "0%"
                  : `${overallProgress}%`,
            }}
          />
        </div>

        {!loading && overallProgress === null && (
          <p className="progress-data-note">
            {isTamil
              ? "Backend-ல் ஒட்டுமொத்த முன்னேற்ற சதவீதம் கிடைக்கவில்லை."
              : "Overall progress percentage is not available from the backend."}
          </p>
        )}
      </section>

      {/* =====================================================
          2. ANALYTICS
          
          ONLY REAL DATA
          ===================================================== */}
      <section className="progress-glass-panel analytics-panel">
        <div className="progress-panel-header">
          <div>
            <h2>
              {isTamil
                ? "பகுப்பாய்வு"
                : "Analytics"}
            </h2>

            <p>
              {isTamil
                ? "உங்கள் உண்மையான கற்றல் தரவு"
                : "Your real learning data"}
            </p>
          </div>
        </div>

        <div className="progress-analytics-grid">

          {/* TOTAL FLASHCARDS */}
          <article className="progress-analytics-card cyan">
            <span>
              {isTamil
                ? "மொத்த FLASHCARDS"
                : "TOTAL FLASHCARDS"}
            </span>

            <strong>
              {loading
                ? "—"
                : totalFlashcards}
            </strong>

            <small>
              {isTamil
                ? "உங்கள் decks-ல் உள்ள மொத்த cards"
                : "Total cards available in your decks"}
            </small>
          </article>

          {/* LEARNED */}
          <article className="progress-analytics-card violet">
            <span>
              {isTamil
                ? "LEARNED"
                : "LEARNED"}
            </span>

            <strong>
              {loading
                ? "—"
                : learnedCards}
            </strong>

            <small>
              {isTamil
                ? "Retention record உள்ள cards"
                : "Cards with learning progress recorded"}
            </small>
          </article>

          {/* MASTERED */}
          <article className="progress-analytics-card green">
            <span>
              {isTamil
                ? "MASTERED"
                : "MASTERED"}
            </span>

            <strong>
              {loading
                ? "—"
                : masteredCards}
            </strong>

            <small>
              {isTamil
                ? "MASTERED status பெற்ற cards"
                : "Cards with MASTERED status"}
            </small>
          </article>

          {/* NEED PRACTICE */}
          <article className="progress-analytics-card amber">
            <span>
              {isTamil
                ? "NEED PRACTICE"
                : "NEED PRACTICE"}
            </span>

            <strong>
              {loading
                ? "—"
                : needPractice}
            </strong>

            <small>
              {isTamil
                ? "தற்போது review தேவைப்படும் cards"
                : "Cards currently due for review"}
            </small>
          </article>

        </div>
      </section>

      {/* =====================================================
          3. STUDY ACTIVITY
          
          REAL BACKEND DATA ONLY
          ===================================================== */}
      <section className="progress-glass-panel study-activity-panel">
        <div className="progress-panel-header">
          <div>
            <h2>
              {isTamil
                ? "படிப்பு செயல்பாடு"
                : "Study Activity"}
            </h2>

            <p>
              {isTamil
                ? "உங்கள் உண்மையான study session history"
                : "Your real study-session history"}
            </p>
          </div>

          <span className="study-activity-count">
            {loading
              ? "—"
              : studySessions.length}

            <small>
              {isTamil
                ? " sessions"
                : " sessions"}
            </small>
          </span>
        </div>

        {/* LOADING */}
        {loading && (
          <div className="progress-empty-state">
            Loading study activity...
          </div>
        )}

        {/* NO REAL DATA */}
        {!loading &&
          recentSessions.length === 0 && (
            <div className="progress-empty-state">
              <div className="progress-empty-icon">
                ◷
              </div>

              <strong>
                {isTamil
                  ? "இன்னும் study activity இல்லை"
                  : "No study activity yet"}
              </strong>

              <p>
                {isTamil
                  ? "நீங்கள் study session முடித்த பிறகு உண்மையான data இங்கே தோன்றும்."
                  : "Your real study activity will appear here after you complete a study session."}
              </p>
            </div>
          )}

        {/* REAL DATA TABLE */}
        {!loading &&
          recentSessions.length > 0 && (
            <div className="study-activity-table-wrap">
              <table className="study-activity-table">
                <thead>
                  <tr>
                    <th>
                      {isTamil
                        ? "DATE"
                        : "DATE"}
                    </th>

                    <th>
                      {isTamil
                        ? "DECK"
                        : "DECK"}
                    </th>

                    <th>
                      {isTamil
                        ? "CARDS REVIEWED"
                        : "CARDS REVIEWED"}
                    </th>

                    <th>
                      {isTamil
                        ? "ACCURACY"
                        : "ACCURACY"}
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {recentSessions.map(
                    (session, index) => {
                      const cardsReviewed =
                        getCardsReviewed(session);

                      const accuracy =
                        getAccuracy(session);

                      return (
                        <tr
                          key={
                            session?.id ??
                            `${formatDate(
                              session
                            )}-${index}`
                          }
                        >
                          <td>
                            {formatDate(session)}
                          </td>

                          <td className="study-deck-name">
                            {getDeckName(session)}
                          </td>

                          <td>
                            {cardsReviewed ===
                            null
                              ? "—"
                              : cardsReviewed}
                          </td>

                          <td>
                            {accuracy ===
                            null ? (
                              <span className="activity-no-value">
                                —
                              </span>
                            ) : (
                              <span className="activity-accuracy">
                                {accuracy}%
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    }
                  )}
                </tbody>
              </table>
            </div>
          )}
      </section>
    </section>
  );
}