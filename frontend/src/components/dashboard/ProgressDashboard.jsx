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
  const [sessions, setSessions] = useState([]);
  const [decks, setDecks] = useState([]);

  /* ============================================================
     LOAD REAL BACKEND DATA
     ============================================================ */
  useEffect(() => {
    let cancelled = false;

    const loadData = async () => {
      setLoading(true);

      let progress = null;
      let retention = [];
      let due = [];
      let studySessions = [];
      let deckList = [];

      /* -------------------------
         Overall progress
         ------------------------- */
      try {
        const response = await api.get("/analytics/progress");
        progress = response?.data || null;
      } catch (error) {
        console.warn(
          "Unable to load /analytics/progress:",
          error
        );
      }

      /* -------------------------
         Retention / mastery
         ------------------------- */
      try {
        const response = await api.get("/retention");

        retention = Array.isArray(response?.data)
          ? response.data
          : [];
      } catch (error) {
        console.warn(
          "Unable to load /retention:",
          error
        );
      }

      /* -------------------------
         Cards due for practice
         ------------------------- */
      try {
        const response = await api.get("/study/due");

        if (Array.isArray(response?.data)) {
          due = response.data;
        } else if (
          Array.isArray(response?.data?.cards)
        ) {
          due = response.data.cards;
        }
      } catch (error) {
        console.warn(
          "Unable to load /study/due:",
          error
        );
      }

      /* -------------------------
         REAL STUDY SESSIONS
         ------------------------- */
      try {
        const response = await api.get(
          "/study/sessions"
        );

        if (Array.isArray(response?.data)) {
          studySessions = response.data;
        } else if (
          Array.isArray(response?.data?.sessions)
        ) {
          studySessions = response.data.sessions;
        }
      } catch (error) {
        /*
         * Existing project supports /study as a fallback.
         */
        try {
          const fallback = await api.get("/study");

          studySessions = Array.isArray(
            fallback?.data
          )
            ? fallback.data
            : [];
        } catch (fallbackError) {
          console.warn(
            "Unable to load study sessions:",
            fallbackError
          );
        }
      }

      /* -------------------------
         Decks
         ------------------------- */
      try {
        const response = await api.get("/decks");

        if (Array.isArray(response?.data)) {
          deckList = response.data;
        } else if (
          Array.isArray(response?.data?.decks)
        ) {
          deckList = response.data.decks;
        }
      } catch (error) {
        console.warn(
          "Unable to load /decks:",
          error
        );
      }

      if (cancelled) return;

      setProgressData(progress);
      setRetentionMetrics(retention);
      setDueCards(due);
      setSessions(studySessions);
      setDecks(deckList);
      setLoading(false);
    };

    loadData();

    return () => {
      cancelled = true;
    };
  }, []);

  /* ============================================================
     TOTAL FLASHCARDS
     ============================================================ */
  const totalFlashcards = useMemo(() => {
    const backendTotal =
      progressData?.totalFlashcards ??
      progressData?.totalCards ??
      progressData?.cardCount;

    if (
      backendTotal !== undefined &&
      backendTotal !== null &&
      Number.isFinite(Number(backendTotal))
    ) {
      return Number(backendTotal);
    }

    return decks.reduce((total, deck) => {
      if (Array.isArray(deck?.flashcards)) {
        return total + deck.flashcards.length;
      }

      if (Array.isArray(deck?.cards)) {
        return total + deck.cards.length;
      }

      if (
        Number.isFinite(Number(deck?.flashcardCount))
      ) {
        return (
          total + Number(deck.flashcardCount)
        );
      }

      if (
        Number.isFinite(Number(deck?.cardCount))
      ) {
        return total + Number(deck.cardCount);
      }

      return total;
    }, 0);
  }, [progressData, decks]);

  /* ============================================================
     LEARNED
     
     A retention record is actual card-level learning evidence.
     ============================================================ */
  const learnedCards = useMemo(() => {
    const retentionCardIds = new Set(
      retentionMetrics
        .map(
          (metric) =>
            metric?.flashcard?.id ??
            metric?.flashcardId
        )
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

    if (
      backendLearned !== undefined &&
      backendLearned !== null &&
      Number.isFinite(Number(backendLearned))
    ) {
      return Number(backendLearned);
    }

    return 0;
  }, [retentionMetrics, progressData]);

  /* ============================================================
     MASTERED
     
     MASTERED comes from the actual retention state.
     ============================================================ */
  const masteredCards = useMemo(() => {
    if (
      progressData?.masteredCards !== undefined &&
      progressData?.masteredCards !== null &&
      Number.isFinite(
        Number(progressData.masteredCards)
      )
    ) {
      return Number(progressData.masteredCards);
    }

    return retentionMetrics.filter(
      (metric) =>
        String(
          metric?.masteryLevel || ""
        ).toUpperCase() === "MASTERED"
    ).length;
  }, [progressData, retentionMetrics]);

  /* ============================================================
     NEED PRACTICE
     
     /study/due = cards currently due for review.
     ============================================================ */
  const needPractice = dueCards.length;

  /* ============================================================
     OVERALL LEARNING PROGRESS
     
     First use the backend's explicit percentage.
     If backend does not provide it, use the same real
     learned / total-card calculation used in the project.
     ============================================================ */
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
      return Math.max(
        0,
        Math.min(
          100,
          Math.round(Number(backendProgress))
        )
      );
    }

    if (totalFlashcards > 0) {
      return Math.max(
        0,
        Math.min(
          100,
          Math.round(
            (learnedCards / totalFlashcards) * 100
          )
        )
      );
    }

    return 0;
  }, [
    progressData,
    totalFlashcards,
    learnedCards,
  ]);

  /* ============================================================
     GET SESSION DATE
     ============================================================ */
  const getSessionDateValue = (session) => {
    return (
      session?.endTime ||
      session?.startTime ||
      session?.sessionDate ||
      session?.createdAt ||
      null
    );
  };

  /* ============================================================
     CARDS REVIEWED BY SESSION
     ============================================================ */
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
      return 0;
    }

    const number = Number(value);

    return Number.isFinite(number)
      ? Math.max(0, number)
      : 0;
  };

  /* ============================================================
     ACCURACY
     ============================================================ */
  const getAccuracy = (session) => {
    if (
      session?.accuracyRate !== undefined &&
      session?.accuracyRate !== null &&
      Number.isFinite(
        Number(session.accuracyRate)
      )
    ) {
      return Math.max(
        0,
        Math.min(
          100,
          Math.round(
            Number(session.accuracyRate)
          )
        )
      );
    }

    const reviewed =
      getCardsReviewed(session);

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
        Math.min(
          100,
          Math.round(
            (Number(correct) / reviewed) *
              100
          )
        )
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

  /* ============================================================
     REAL STUDY SESSIONS
     
     Sort newest first.
     ============================================================ */
  const sortedSessions = useMemo(() => {
    return [...sessions]
      .filter(Boolean)
      .sort((a, b) => {
        const aTime = new Date(
          getSessionDateValue(a) || 0
        ).getTime();

        const bTime = new Date(
          getSessionDateValue(b) || 0
        ).getTime();

        return bTime - aTime;
      });
  }, [sessions]);

  /* ============================================================
     LAST 7 DAYS — REAL DATA CHART
     
     IMPORTANT:
     Every bar comes from /study/sessions.
     
     No:
     - fake numbers
     - demo values
     - random heights
     - hardcoded 6 / 18 / 24
     
     A day without a session = 0.
     ============================================================ */
  const weeklyActivity = useMemo(() => {
    const today = new Date();

    today.setHours(0, 0, 0, 0);

    const days = [];

    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);

      date.setDate(
        today.getDate() - i
      );

      days.push({
        date,
        key: `${date.getFullYear()}-${String(
          date.getMonth() + 1
        ).padStart(2, "0")}-${String(
          date.getDate()
        ).padStart(2, "0")}`,
        label: date.toLocaleDateString(
          isTamil ? "ta-IN" : "en-US",
          {
            weekday: "short",
          }
        ),
        cards: 0,
        sessions: 0,
      });
    }

    sessions.forEach((session) => {
      const rawDate =
        getSessionDateValue(session);

      if (!rawDate) return;

      const date = new Date(rawDate);

      if (Number.isNaN(date.getTime())) {
        return;
      }

      date.setHours(0, 0, 0, 0);

      const key = `${date.getFullYear()}-${String(
        date.getMonth() + 1
      ).padStart(2, "0")}-${String(
        date.getDate()
      ).padStart(2, "0")}`;

      const day = days.find(
        (item) => item.key === key
      );

      if (!day) return;

      /*
       * This is the real number stored on the
       * study session.
       */
      day.cards += getCardsReviewed(
        session
      );

      day.sessions += 1;
    });

    return days;
  }, [sessions, isTamil]);

  /* ============================================================
     CHART MAX
     
     Derived ONLY from real weekly data.
     ============================================================ */
  const chartMax = useMemo(() => {
    const maximum = Math.max(
      ...weeklyActivity.map(
        (day) => day.cards
      ),
      0
    );

    if (maximum <= 0) {
      return 1;
    }

    return maximum;
  }, [weeklyActivity]);

  /* ============================================================
     WEEK TOTAL
     ============================================================ */
  const weeklyCardsStudied = useMemo(() => {
    return weeklyActivity.reduce(
      (total, day) =>
        total + day.cards,
      0
    );
  }, [weeklyActivity]);

  /* ============================================================
     DECK NAME
     ============================================================ */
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

    if (
      session?.deckId !== undefined &&
      session?.deckId !== null
    ) {
      const deck = decks.find(
        (item) =>
          String(item?.id) ===
          String(session.deckId)
      );

      if (deck) {
        return (
          deck?.title ||
          deck?.name ||
          `Deck #${session.deckId}`
        );
      }

      return `Deck #${session.deckId}`;
    }

    return isTamil
      ? "படிப்பு அமர்வு"
      : "Study Session";
  };

  /* ============================================================
     DATE FORMAT
     ============================================================ */
  const formatSessionDate = (session) => {
    const raw =
      getSessionDateValue(session);

    if (!raw) {
      return "—";
    }

    const date = new Date(raw);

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

  return (
    <section
      className="progress-dashboard-section"
      id={id}
    >
      <div
        id="progress"
        className="progress-anchor"
      />

      {/* ========================================================
          PAGE HEADER
          ======================================================== */}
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
              : "Track what you learned, how much you completed, and your current learning activity."}
          </p>
        </div>
      </div>

      {/* ========================================================
          1. LEARNING PROGRESS
          ======================================================== */}
      <section className="progress-glass-panel overall-progress-card">
        <div className="overall-progress-top">
          <div className="overall-progress-heading">
            <div
              className="progress-check-icon"
              aria-hidden="true"
            >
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
                  ? "உங்கள் மொத்த கற்றல் நிறைவு."
                  : "Your overall learning completion."}
              </p>
            </div>
          </div>

          <div className="overall-progress-number">
            {loading
              ? "—"
              : `${overallProgress}%`}

            <span>
              {isTamil
                ? "நிறைவு"
                : "COMPLETION"}
            </span>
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
            style={{
              width: `${overallProgress}%`,
            }}
          />
        </div>

        <div className="overall-progress-pills">
          <span className="progress-info-pill">
            <i className="pill-dot learned" />

            {isTamil
              ? "கற்றது"
              : "Learned"}
            :{" "}
            <strong>
              {loading
                ? "—"
                : `${Math.min(
                    learnedCards,
                    totalFlashcards ||
                      learnedCards
                  )}${
                    totalFlashcards
                      ? ` / ${totalFlashcards}`
                      : ""
                  }`}
            </strong>
          </span>

          <span className="progress-info-pill">
            <i className="pill-dot mastered" />

            {isTamil
              ? "தேர்ச்சி"
              : "Mastered"}
            :{" "}
            <strong>
              {loading
                ? "—"
                : masteredCards}
            </strong>
          </span>

          <span className="progress-info-pill">
            <i className="pill-dot practice" />

            {isTamil
              ? "பயிற்சி தேவை"
              : "Need Practice"}
            :{" "}
            <strong>
              {loading
                ? "—"
                : needPractice}
            </strong>
          </span>
        </div>
      </section>

      {/* ========================================================
          2. ANALYTICS
          
          ONLY:
          Total Flashcards
          Learned
          Mastered
          Need Practice
          ======================================================== */}
      <section className="progress-glass-panel analytics-progress-panel">
        <div className="progress-panel-header">
          <div>
            <h2>
              {isTamil
                ? "பகுப்பாய்வு"
                : "Analytics"}
            </h2>

            <p>
              {isTamil
                ? "உங்கள் உண்மையான கற்றல் செயல்பாடு மற்றும் செயல்திறன்."
                : "Your learning activity and performance at a glance."}
            </p>
          </div>
        </div>

        <div className="progress-analytics-grid">

          {/* TOTAL FLASHCARDS */}
          <div className="progress-analytics-card cyan">
            <span>
              {isTamil
                ? "மொத்த ஃப்ளாஷ்கார்டுகள்"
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
                : "Total available learning cards"}
            </small>
          </div>

          {/* LEARNED */}
          <div className="progress-analytics-card violet">
            <span>
              {isTamil
                ? "கற்றது"
                : "LEARNED"}
            </span>

            <strong>
              {loading
                ? "—"
                : learnedCards}
            </strong>

            <small>
              {isTamil
                ? "கற்றல் பதிவு உள்ள cards"
                : "Cards with learning progress"}
            </small>
          </div>

          {/* MASTERED */}
          <div className="progress-analytics-card green">
            <span>
              {isTamil
                ? "தேர்ச்சி"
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
          </div>

          {/* NEED PRACTICE */}
          <div className="progress-analytics-card amber">
            <span>
              {isTamil
                ? "பயிற்சி தேவை"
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
          </div>

        </div>
      </section>

      {/* ========================================================
          3. STUDY ACTIVITY
          
          REAL DATA CHART ONLY.
          
          NO STREAK.
          NO FAKE NUMBERS.
          NO ACHIEVEMENTS.
          NO MILESTONES.
          ======================================================== */}
      <section className="progress-glass-panel study-activity-panel">

        <div className="progress-panel-header">
          <div>
            <h2>
              {isTamil
                ? "படிப்பு செயல்பாடு"
                : "Study Activity — Last 7 Days"}
            </h2>

            <p>
              {isTamil
                ? "உங்கள் உண்மையான study sessions அடிப்படையிலான செயல்பாடு."
                : "Your actual study activity from recorded sessions."}
            </p>
          </div>

          <span className="study-activity-count">
            {loading
              ? "—"
              : sessions.length}

            <small>
              {isTamil
                ? " sessions"
                : " sessions"}
            </small>
          </span>
        </div>

        {/* ======================================================
            REAL DATA BAR CHART
            ====================================================== */}
        {!loading &&
        sessions.length > 0 ? (
          <>
            <div className="real-activity-chart">

              {weeklyActivity.map(
                (day) => {
                  const height =
                    day.cards === 0
                      ? 0
                      : Math.max(
                          4,
                          (day.cards /
                            chartMax) *
                            100
                        );

                  return (
                    <div
                      className="real-chart-day"
                      key={day.key}
                    >
                      <div className="real-chart-value">
                        {day.cards > 0
                          ? day.cards
                          : ""}
                      </div>

                      <div className="real-chart-column">
                        <div
                          className="real-chart-bar"
                          style={{
                            height: `${height}%`,
                          }}
                          title={`${day.cards} cards`}
                        />
                      </div>

                      <span className="real-chart-label">
                        {day.label}
                      </span>
                    </div>
                  );
                }
              )}

            </div>

            {/* REAL WEEK SUMMARY */}
            <div className="real-activity-summary">
              <span>
                {isTamil
                  ? "Cards Studied"
                  : "Cards Studied"}{" "}
                <strong>
                  {weeklyCardsStudied}
                </strong>
              </span>

              <span>
                {isTamil
                  ? "Due for Review"
                  : "Due for Review"}{" "}
                <strong>
                  {needPractice}
                </strong>
              </span>
            </div>

            {/* ==================================================
                REAL SESSION HISTORY
                ================================================== */}
            <div className="study-session-history">

              <div className="study-session-history-header">
                <h3>
                  {isTamil
                    ? "சமீபத்திய Sessions"
                    : "Recent Study Sessions"}
                </h3>

                <span>
                  {Math.min(
                    sortedSessions.length,
                    8
                  )}{" "}
                  {isTamil
                    ? "shown"
                    : "shown"}
                </span>
              </div>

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
                    {sortedSessions
                      .slice(0, 8)
                      .map(
                        (
                          session,
                          index
                        ) => {
                          const accuracy =
                            getAccuracy(
                              session
                            );

                          return (
                            <tr
                              key={
                                session?.id ??
                                `${formatSessionDate(
                                  session
                                )}-${index}`
                              }
                            >
                              <td>
                                {formatSessionDate(
                                  session
                                )}
                              </td>

                              <td className="study-deck-name">
                                {getDeckName(
                                  session
                                )}
                              </td>

                              <td>
                                {getCardsReviewed(
                                  session
                                )}
                              </td>

                              <td>
                                {accuracy ===
                                null ? (
                                  <span className="activity-no-value">
                                    —
                                  </span>
                                ) : (
                                  <span
                                    className={`activity-accuracy ${
                                      accuracy >=
                                      80
                                        ? "high"
                                        : accuracy >=
                                          60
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
                        }
                      )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        ) : !loading ? (
          /* ======================================================
             NO REAL ACTIVITY
             ====================================================== */
          <div className="progress-empty-state">
            <div className="progress-empty-icon">
              ◷
            </div>

            <strong>
              {isTamil
                ? "இன்னும் படிப்பு செயல்பாடு இல்லை"
                : "No study activity yet"}
            </strong>

            <p>
              {isTamil
                ? "Study session முடித்த பிறகு உண்மையான activity இங்கே தோன்றும்."
                : "Your real study activity will appear here after you complete a study session."}
            </p>
          </div>
        ) : (
          <div className="progress-empty-state">
            Loading study activity...
          </div>
        )}

      </section>

    </section>
  );
}