import React, { useEffect, useMemo, useState } from "react";
import api from "../../services/api";
import "./ProgressDashboard.css";

/**
 * Learner Progress Dashboard
 *
 * IMPORTANT:
 * - No demo/fake numbers are used.
 * - Overall Learning Progress is displayed only when the backend
 *   provides an explicit progress percentage.
 * - MASTERED comes from /retention -> masteryLevel === "MASTERED".
 * - NEED PRACTICE comes from /study/due.
 * - STUDY ACTIVITY comes from /study/sessions.
 *
 * Removed:
 * - Progress by Language
 * - Daily Streak
 * - Achievements
 * - Milestones
 */
export default function ProgressDashboard({
  id = "progress-section",
  isTamil = false,
}) {
  const [loading, setLoading] = useState(true);
  const [progressData, setProgressData] = useState(null);
  const [retentionMetrics, setRetentionMetrics] = useState([]);
  const [dueCards, setDueCards] = useState([]);
  const [sessions, setSessions] = useState([]);

  useEffect(() => {
    let cancelled = false;

    const loadData = async () => {
      setLoading(true);

      let progress = null;
      let retention = [];
      let due = [];
      let studySessions = [];

      // Overall progress: use the backend's explicit progress value only.
      try {
        const response = await api.get("/analytics/progress");
        progress = response?.data || null;
      } catch (error) {
        console.warn("Could not load /analytics/progress:", error);
      }

      // Mastered cards: real retention/mastery records.
      try {
        const response = await api.get("/retention");
        retention = Array.isArray(response?.data) ? response.data : [];
      } catch (error) {
        console.warn("Could not load /retention:", error);
      }

      // Need Practice: real cards currently due.
      try {
        const response = await api.get("/study/due");
        due = Array.isArray(response?.data)
          ? response.data
          : Array.isArray(response?.data?.cards)
          ? response.data.cards
          : [];
      } catch (error) {
        console.warn("Could not load /study/due:", error);
      }

      // Study Activity: real session history.
      try {
        const response = await api.get("/study/sessions");
        studySessions = Array.isArray(response?.data)
          ? response.data
          : response?.data?.sessions || [];
      } catch (error) {
        // Existing learner implementation uses /study as the fallback.
        try {
          const fallback = await api.get("/study");
          studySessions = Array.isArray(fallback?.data)
            ? fallback.data
            : [];
        } catch (fallbackError) {
          console.warn("Could not load study sessions:", fallbackError);
        }
      }

      if (cancelled) return;

      setProgressData(progress);
      setRetentionMetrics(retention);
      setDueCards(due);
      setSessions(studySessions);
      setLoading(false);
    };

    loadData();

    return () => {
      cancelled = true;
    };
  }, []);

  /*
   * OVERALL LEARNING PROGRESS
   *
   * Do NOT calculate this from:
   *   mastered / total
   * or:
   *   reviewed cards / total
   *
   * Those are not necessarily the same as overall completion.
   * The existing learner dashboard already gets /analytics/progress
   * from the backend, so this component uses an explicit backend
   * percentage when one exists.
   */
  const overallProgress = useMemo(() => {
    if (!progressData) return null;

    const possibleValues = [
      progressData.overallProgress,
      progressData.progressPercentage,
      progressData.completionPercentage,
      progressData.overallCompletion,
    ];

    const value = possibleValues.find(
      (item) =>
        item !== undefined &&
        item !== null &&
        item !== "" &&
        Number.isFinite(Number(item))
    );

    if (value === undefined) return null;

    return Math.max(0, Math.min(100, Math.round(Number(value))));
  }, [progressData]);

  /*
   * MASTERED
   *
   * The learner dashboard's existing logic treats mastery as real
   * only when analytics explicitly supplies masteredCards OR retention
   * records exist. Here we count actual retention records whose
   * masteryLevel is MASTERED.
   */
  const masteredCards = useMemo(() => {
    if (progressData?.masteredCards !== undefined &&
        progressData?.masteredCards !== null) {
      return Number(progressData.masteredCards) || 0;
    }

    return retentionMetrics.filter(
      (metric) =>
        String(metric?.masteryLevel || "").toUpperCase() === "MASTERED"
    ).length;
  }, [progressData, retentionMetrics]);

  /*
   * NEED PRACTICE
   *
   * /study/due is the source of truth for cards currently due for
   * spaced-repetition review.
   */
  const needPractice = dueCards.length;

  /*
   * STUDY ACTIVITY
   *
   * Only actual backend study sessions are rendered.
   * Nothing is generated if the backend has no activity.
   */
  const recentSessions = useMemo(() => {
    return [...sessions]
      .filter(Boolean)
      .sort((a, b) => {
        const aTime = new Date(
          a?.endTime ||
          a?.startTime ||
          a?.sessionDate ||
          a?.createdAt ||
          0
        ).getTime();

        const bTime = new Date(
          b?.endTime ||
          b?.startTime ||
          b?.sessionDate ||
          b?.createdAt ||
          0
        ).getTime();

        return bTime - aTime;
      })
      .slice(0, 8);
  }, [sessions]);

  const formatDate = (session) => {
    const raw =
      session?.endTime ||
      session?.startTime ||
      session?.sessionDate ||
      session?.createdAt;

    if (!raw) return "—";

    const date = new Date(raw);
    if (Number.isNaN(date.getTime())) return "—";

    return date.toLocaleDateString(isTamil ? "ta-IN" : "en-US", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getDeckName = (session) =>
    session?.deck?.title ||
    session?.deck?.name ||
    session?.deckTitle ||
    (isTamil ? "படிப்பு அமர்வு" : "Study Session");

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
      return Math.round((Number(correct) / reviewed) * 100);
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

      {/* HEADER */}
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
              ? "உங்கள் உண்மையான கற்றல் முன்னேற்றம் மற்றும் படிப்பு செயல்பாட்டைக் கண்காணிக்கவும்."
              : "Track your real learning progress and study activity."}
          </p>
        </div>
      </div>

      {/* =========================================================
          1. LEARNING PROGRESS
          ========================================================= */}
      <section className="progress-glass-panel learning-progress-card">
        <div className="progress-panel-header">
          <div>
            <h2>
              {isTamil ? "கற்றல் முன்னேற்றம்" : "Learning Progress"}
            </h2>
            <p>
              {isTamil
                ? "உங்கள் ஒட்டுமொத்த கற்றல் நிறைவு"
                : "Your overall learning completion"}
            </p>
          </div>

          <div className="learning-progress-percentage">
            {loading
              ? "—"
              : overallProgress === null
              ? "—"
              : `${overallProgress}%`}
          </div>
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
              width: overallProgress === null
                ? "0%"
                : `${overallProgress}%`,
            }}
          />
        </div>

        {overallProgress === null && !loading && (
          <p className="progress-data-note">
            {isTamil
              ? "ஒட்டுமொத்த முன்னேற்ற சதவீதம் backend-ல் கிடைக்கவில்லை."
              : "Overall progress percentage is not available from the backend yet."}
          </p>
        )}
      </section>

      {/* =========================================================
          2. ANALYTICS
          ========================================================= */}
      <section className="progress-glass-panel analytics-panel">
        <div className="progress-panel-header">
          <div>
            <h2>{isTamil ? "பகுப்பாய்வு" : "Analytics"}</h2>
            <p>
              {isTamil
                ? "உண்மையான கற்றல் தரவின் சுருக்கம்"
                : "A summary of your real learning data"}
            </p>
          </div>
        </div>

        <div className="analytics-grid">
          <article className="analytics-card">
            <span>{isTamil ? "தேர்ச்சி பெற்றவை" : "MASTERED"}</span>
            <strong>{loading ? "—" : masteredCards}</strong>
            <p>
              {isTamil
                ? "MASTERED என பதிவுசெய்யப்பட்ட அட்டைகள்"
                : "Cards recorded with MASTERED status"}
            </p>
          </article>

          <article className="analytics-card">
            <span>{isTamil ? "பயிற்சி தேவை" : "NEED PRACTICE"}</span>
            <strong>{loading ? "—" : needPractice}</strong>
            <p>
              {isTamil
                ? "தற்போது review-க்கு நிலுவையில் உள்ள அட்டைகள்"
                : "Cards currently due for review"}
            </p>
          </article>
        </div>
      </section>

      {/* =========================================================
          3. STUDY ACTIVITY
          ========================================================= */}
      <section className="progress-glass-panel study-activity-panel">
        <div className="progress-panel-header">
          <div>
            <h2>{isTamil ? "படிப்பு செயல்பாடு" : "Study Activity"}</h2>
            <p>
              {isTamil
                ? "உண்மையான படிப்பு அமர்வு வரலாறு"
                : "Your real study-session history"}
            </p>
          </div>

          <span className="session-count">
            {loading ? "—" : sessions.length}
            <small>{isTamil ? " அமர்வுகள்" : " sessions"}</small>
          </span>
        </div>

        {loading ? (
          <div className="progress-empty-state">
            {isTamil ? "தரவை ஏற்றுகிறது..." : "Loading study activity..."}
          </div>
        ) : recentSessions.length === 0 ? (
          <div className="progress-empty-state">
            <div className="progress-empty-icon">◷</div>
            <strong>
              {isTamil
                ? "இன்னும் படிப்பு செயல்பாடு இல்லை"
                : "No study activity yet"}
            </strong>
            <p>
              {isTamil
                ? "நீங்கள் study session முடித்த பிறகு உண்மையான தரவு இங்கே தோன்றும்."
                : "Your real activity will appear here after you complete a study session."}
            </p>
          </div>
        ) : (
          <div className="study-activity-table-wrap">
            <table className="study-activity-table">
              <thead>
                <tr>
                  <th>{isTamil ? "தேதி" : "DATE"}</th>
                  <th>{isTamil ? "தொகுப்பு" : "DECK"}</th>
                  <th>{isTamil ? "மதிப்பாய்வு செய்தவை" : "CARDS REVIEWED"}</th>
                  <th>{isTamil ? "துல்லியம்" : "ACCURACY"}</th>
                </tr>
              </thead>

              <tbody>
                {recentSessions.map((session, index) => {
                  const accuracy = getAccuracy(session);

                  return (
                    <tr
                      key={session?.id ?? `${formatDate(session)}-${index}`}
                    >
                      <td>{formatDate(session)}</td>
                      <td className="study-deck-name">
                        {getDeckName(session)}
                      </td>
                      <td>{getCardsReviewed(session)}</td>
                      <td>
                        {accuracy === null ? (
                          <span className="activity-no-value">—</span>
                        ) : (
                          <span className="activity-accuracy">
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
