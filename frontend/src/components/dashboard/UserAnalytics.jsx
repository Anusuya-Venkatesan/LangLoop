import React, { useState, useEffect, useMemo, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import api from "../../services/api";
import { useLanguage } from "../../utils/translations";
import "./UserAnalytics.css";

/**
 * Parses dates serialized by Spring Boot / Jackson:
 * - ISO strings ("2026-09-12T10:30:00")
 * - Number arrays ([2026, 9, 12, 10, 30, 0])
 * - Epoch timestamps
 */
function parseDateSafe(raw) {
  if (!raw) return null;
  if (Array.isArray(raw)) {
    return new Date(
      raw[0],
      (raw[1] || 1) - 1,
      raw[2] || 1,
      raw[3] || 0,
      raw[4] || 0,
      raw[5] || 0
    );
  }
  const d = new Date(raw);
  return isNaN(d.getTime()) ? null : d;
}

/**
 * Calculates duration in seconds for a study session.
 * Uses only the actual endTime - startTime recorded by the backend.
 */
function getSessionDurationSeconds(session) {
  if (!session) return 0;

  const start = parseDateSafe(session.startTime);
  const end = parseDateSafe(session.endTime);

  if (start && end && end.getTime() > start.getTime()) {
    const diffSeconds = Math.floor((end.getTime() - start.getTime()) / 1000);

    // Study time comes only from the actual recorded session duration.
    if (diffSeconds > 0) {
      return diffSeconds;
    }
  }

  // No recorded duration: do not invent or estimate a value.
  return 0;
}

/**
 * Formats seconds into "Xh Ym" or "Ym" (or "0m" if 0).
 */
function formatSecondsToDuration(seconds) {
  const sec = Math.max(0, Math.floor(seconds || 0));
  if (sec === 0) return "0m";

  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);

  if (h > 0) {
    return m > 0 ? `${h}h ${m}m` : `${h}h`;
  }
  return `${Math.max(1, m)}m`;
}


/**
 * Returns Monday 00:00:00 to Sunday 23:59:59 for a given offset from current week.
 * offsetWeeks = 0: current week
 * offsetWeeks = -1: last week
 */
function getCalendarWeekBoundaries(offsetWeeks = 0) {
  const now = new Date();
  const dayOfWeek = now.getDay(); // 0 is Sun, 1 is Mon...
  const monOffset = (dayOfWeek + 6) % 7;

  const refDate = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() - monOffset + offsetWeeks * 7
  );

  const monday = new Date(
    refDate.getFullYear(),
    refDate.getMonth(),
    refDate.getDate(),
    0,
    0,
    0,
    0
  );
  const sunday = new Date(
    monday.getFullYear(),
    monday.getMonth(),
    monday.getDate() + 6,
    23,
    59,
    59,
    999
  );

  return { start: monday, end: sunday };
}

/**
 * Returns start and end for calendar month with offset.
 * offsetMonths = 0: current month
 * offsetMonths = -1: last month
 */
function getCalendarMonthBoundaries(offsetMonths = 0) {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + offsetMonths;

  const start = new Date(year, month, 1, 0, 0, 0, 0);
  const end = new Date(year, month + 1, 0, 23, 59, 59, 999);

  return { start, end };
}

export default function UserAnalytics() {
  const navigate = useNavigate();
  const reduxUser = useSelector((state) => state.auth?.user);
  const { isTamil } = useLanguage();

  // Primary state
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [stats, setStats] = useState({});
  const [sessions, setSessions] = useState([]);
  const [decks, setDecks] = useState([]);

  // Trend view toggle: "weekly" | "monthly"
  const [trendView, setTrendView] = useState("weekly");

  const [activeTooltipDay, setActiveTooltipDay] = useState(null);

  // Controlled data loader
  const loadAnalyticsData = useCallback(async (isSilent = false) => {
    if (!isSilent) setLoading(true);
    else setRefreshing(true);
    setError("");

    try {
      const [pResult, sResult, dResult] = await Promise.allSettled([
        api.get("/analytics/progress"),
        api.get("/study/sessions"),
        api.get("/decks"),
      ]);

      const allFailed = [pResult, sResult, dResult].every(
        (r) => r.status === "rejected"
      );
      if (allFailed) {
        throw new Error("Unable to load analytics. Please try again.");
      }

      // 1. Progress stats
      let pData = {};
      if (pResult.status === "fulfilled") {
        pData = pResult.value?.data || {};
      }
      setStats(pData);

      // 2. Study sessions
      let sList = [];
      if (sResult.status === "fulfilled") {
        const raw = sResult.value?.data;
        sList = Array.isArray(raw) ? raw : raw?.sessions || [];
      } else {
        // Fallback to /study
        try {
          const fallbackRes = await api.get("/study");
          const allList = Array.isArray(fallbackRes?.data) ? fallbackRes.data : [];
          const curId = reduxUser?.id || reduxUser?.userId;
          const curUser = reduxUser?.username;
          sList = allList.filter((s) => {
            if (!s?.user) return true;
            if (curId && s.user.id === curId) return true;
            if (curUser && s.user.username === curUser) return true;
            return false;
          });
        } catch (e) {
          sList = [];
        }
      }
      setSessions(sList);

      // 3. Decks
      let dList = [];
      if (dResult.status === "fulfilled") {
        const rawDecks = dResult.value?.data;
        dList = Array.isArray(rawDecks) ? rawDecks : rawDecks?.decks || [];
      }
      setDecks(dList);
    } catch (err) {
      console.error("Failed to load user analytics:", err);
      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Unable to load analytics. Please try again."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [reduxUser]);

  useEffect(() => {
    loadAnalyticsData();
    try {
      if (
        typeof window !== "undefined" &&
        typeof window.scrollTo === "function" &&
        process.env.NODE_ENV !== "test"
      ) {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    } catch (e) {}
  }, [loadAnalyticsData]);

  // Safe collections
  const safeSessions = useMemo(
    () => (Array.isArray(sessions) ? sessions : []),
    [sessions]
  );
  const safeDecks = useMemo(
    () => (Array.isArray(decks) ? decks : []),
    [decks]
  );

  // ---------------------------------------------------------------------------
  // KPI 1: Study Time (Total, This Week, Last Week, Comparison)
  // ---------------------------------------------------------------------------
  const studyTimeMetrics = useMemo(() => {
    let totalSeconds = 0;
    safeSessions.forEach((s) => {
      totalSeconds += getSessionDurationSeconds(s);
    });

    const thisWeekRange = getCalendarWeekBoundaries(0);
    const lastWeekRange = getCalendarWeekBoundaries(-1);

    let thisWeekSeconds = 0;
    let lastWeekSeconds = 0;

    safeSessions.forEach((s) => {
      const rawDate = s.sessionDate || s.startTime || s.createdAt;
      const sDate = parseDateSafe(rawDate);
      if (!sDate) return;

      const dur = getSessionDurationSeconds(s);
      if (sDate >= thisWeekRange.start && sDate <= thisWeekRange.end) {
        thisWeekSeconds += dur;
      } else if (sDate >= lastWeekRange.start && sDate <= lastWeekRange.end) {
        lastWeekSeconds += dur;
      }
    });

    let comparisonText = "";
    let comparisonType = "neutral"; // "positive" | "negative" | "neutral"

    if (lastWeekSeconds === 0) {
      if (thisWeekSeconds > 0) {
        comparisonText = "New this week";
        comparisonType = "positive";
      } else {
        comparisonText = "0m this week";
        comparisonType = "neutral";
      }
    } else {
      const diffPct = Math.round(
        ((thisWeekSeconds - lastWeekSeconds) / lastWeekSeconds) * 100
      );
      if (diffPct > 0) {
        comparisonText = `+${diffPct}% from last week`;
        comparisonType = "positive";
      } else if (diffPct < 0) {
        comparisonText = `${diffPct}% from last week`;
        comparisonType = "negative";
      } else {
        comparisonText = "Same as last week";
        comparisonType = "neutral";
      }
    }

    return {
      totalSeconds,
      formattedTotal: formatSecondsToDuration(totalSeconds),
      thisWeekSeconds,
      formattedThisWeek: formatSecondsToDuration(thisWeekSeconds),
      lastWeekSeconds,
      formattedLastWeek: formatSecondsToDuration(lastWeekSeconds),
      comparisonText,
      comparisonType,
    };
  }, [safeSessions]);

  // ---------------------------------------------------------------------------
  // KPI 2: Cards Studied & Mastered
  // ---------------------------------------------------------------------------
  const cardsMetrics = useMemo(() => {
    let totalReviewed = 0;
    safeSessions.forEach((s) => {
      const reviewed = Number(s.cardsReviewed ?? s.totalCardsReviewed ?? 0);
      if (Number.isFinite(reviewed) && reviewed > 0) {
        totalReviewed += reviewed;
      }
    });

    const mastered =
      stats?.masteredCards !== undefined && stats?.masteredCards !== null
        ? Number(stats.masteredCards)
        : 0;

    return {
      totalReviewed,
      masteredCount: mastered,
    };
  }, [safeSessions, stats]);

  // ---------------------------------------------------------------------------
  // 4. Study Activity — Last 7 Days (Mon - Sun, Real Data Only)
  // ---------------------------------------------------------------------------
  const studyActivityDays = useMemo(() => {
    const thisWeekRange = getCalendarWeekBoundaries(0);
    const monday = thisWeekRange.start;
    const now = new Date();

    const dayLabels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    const dayNames = [
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
      "Sunday",
    ];

    const days = [];
    for (let i = 0; i < 7; i++) {
      const dateObj = new Date(
        monday.getFullYear(),
        monday.getMonth(),
        monday.getDate() + i
      );
      const isToday =
        dateObj.getDate() === now.getDate() &&
        dateObj.getMonth() === now.getMonth() &&
        dateObj.getFullYear() === now.getFullYear();

      days.push({
        id: dayLabels[i],
        label: dayLabels[i],
        fullName: dayNames[i],
        dateFormatted: dateObj.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        }),
        dateObj,
        isToday,
        studySeconds: 0,
        cardsStudied: 0,
      });
    }

    safeSessions.forEach((s) => {
      const rawDate = s.sessionDate || s.startTime || s.createdAt;
      const sDate = parseDateSafe(rawDate);
      if (!sDate) return;

      const dur = getSessionDurationSeconds(s);
      const cards = Number(s.cardsReviewed ?? s.totalCardsReviewed ?? 0);

      days.forEach((dayItem) => {
        if (
          sDate.getDate() === dayItem.dateObj.getDate() &&
          sDate.getMonth() === dayItem.dateObj.getMonth() &&
          sDate.getFullYear() === dayItem.dateObj.getFullYear()
        ) {
          dayItem.studySeconds += dur;
          dayItem.cardsStudied += cards;
        }
      });
    });

    const maxSeconds = Math.max(...days.map((d) => d.studySeconds), 1);

    return days.map((d) => {
      const heightPct =
        d.studySeconds > 0
          ? Math.min(100, Math.max(12, Math.round((d.studySeconds / maxSeconds) * 100)))
          : 0;

      return {
        ...d,
        heightPct,
        formattedTime: formatSecondsToDuration(d.studySeconds),
      };
    });
  }, [safeSessions]);

  // ---------------------------------------------------------------------------
  // 5. Weekly / Monthly Learning Trend
  // ---------------------------------------------------------------------------
  const trendData = useMemo(() => {
    if (trendView === "weekly") {
      const thisW = studyTimeMetrics.thisWeekSeconds;
      const lastW = studyTimeMetrics.lastWeekSeconds;

      let improvementValue = 0;
      let statusLabel = "";
      let isPositive = true;

      if (lastW === 0) {
        if (thisW > 0) {
          statusLabel = "New this week";
          improvementValue = 100;
          isPositive = true;
        } else {
          statusLabel = "No study activity recorded";
          improvementValue = 0;
          isPositive = false;
        }
      } else {
        improvementValue = Math.round(((thisW - lastW) / lastW) * 100);
        if (improvementValue > 0) {
          statusLabel = `+${improvementValue}% improvement`;
          isPositive = true;
        } else if (improvementValue < 0) {
          statusLabel = `${improvementValue}% change`;
          isPositive = false;
        } else {
          statusLabel = "Same as last week";
          isPositive = true;
        }
      }

      return {
        periodA: "This Week",
        valueA: studyTimeMetrics.formattedThisWeek,
        periodB: "Last Week",
        valueB: studyTimeMetrics.formattedLastWeek,
        improvementValue,
        statusLabel,
        isPositive,
        hasData: thisW > 0 || lastW > 0,
      };
    }

    // Monthly View
    const thisMonthRange = getCalendarMonthBoundaries(0);
    const lastMonthRange = getCalendarMonthBoundaries(-1);

    let thisMonthSeconds = 0;
    let lastMonthSeconds = 0;

    safeSessions.forEach((s) => {
      const rawDate = s.sessionDate || s.startTime || s.createdAt;
      const sDate = parseDateSafe(rawDate);
      if (!sDate) return;

      const dur = getSessionDurationSeconds(s);
      if (sDate >= thisMonthRange.start && sDate <= thisMonthRange.end) {
        thisMonthSeconds += dur;
      } else if (sDate >= lastMonthRange.start && sDate <= lastMonthRange.end) {
        lastMonthSeconds += dur;
      }
    });

    let improvementValue = 0;
    let statusLabel = "";
    let isPositive = true;

    if (lastMonthSeconds === 0) {
      if (thisMonthSeconds > 0) {
        statusLabel = "New this month";
        improvementValue = 100;
        isPositive = true;
      } else {
        statusLabel = "No study activity recorded";
        improvementValue = 0;
        isPositive = false;
      }
    } else {
      improvementValue = Math.round(
        ((thisMonthSeconds - lastMonthSeconds) / lastMonthSeconds) * 100
      );
      if (improvementValue > 0) {
        statusLabel = `+${improvementValue}% improvement`;
        isPositive = true;
      } else if (improvementValue < 0) {
        statusLabel = `${improvementValue}% change`;
        isPositive = false;
      } else {
        statusLabel = "Same as last month";
        isPositive = true;
      }
    }

    return {
      periodA: "This Month",
      valueA: formatSecondsToDuration(thisMonthSeconds),
      periodB: "Last Month",
      valueB: formatSecondsToDuration(lastMonthSeconds),
      improvementValue,
      statusLabel,
      isPositive,
      hasData: thisMonthSeconds > 0 || lastMonthSeconds > 0,
    };
  }, [trendView, studyTimeMetrics, safeSessions]);

  // ---------------------------------------------------------------------------
  // 6. Skill Performance (Vocabulary, Grammar, Phrases, Conversation)
  // ---------------------------------------------------------------------------
  const skillPerformanceList = useMemo(() => {
    const skills = [
      {
        id: "vocabulary",
        title: isTamil ? "சொற்களஞ்சியம்" : "Vocabulary",
        regex: /(vocab|word|term|noun|adjective|beginner|basics|hiragana|katakana|alphabet|letters|kanji)/i,
        icon: "📖",
      },
      {
        id: "grammar",
        title: isTamil ? "இலக்கணம்" : "Grammar",
        regex: /(grammar|verb|tense|conjugat|particle|syntax|rule|preposition|structure)/i,
        icon: "📐",
      },
      {
        id: "phrases",
        title: isTamil ? "சொற்றொடர்கள்" : "Phrases",
        regex: /(phrase|idiom|expression|greeting|common|daily|essential|sentence)/i,
        icon: "💬",
      },
      {
        id: "conversation",
        title: isTamil ? "உரையாடல்" : "Conversation",
        regex: /(conversation|dialogue|chat|speaking|travel|interview|situation|roleplay|audio)/i,
        icon: "🎙️",
      },
    ];

    // Build deck lookup
    const deckLookup = new Map();
    safeDecks.forEach((d) => {
      if (d?.id) deckLookup.set(d.id, d);
    });

    return skills.map((skill) => {
      let matchingReviewed = 0;
      let matchingCorrect = 0;

      safeSessions.forEach((s) => {
        const deckObj = s.deck || deckLookup.get(s.deckId);
        const deckText = `${deckObj?.title || ""} ${deckObj?.description || ""}`;

        if (skill.regex.test(deckText)) {
          const rev = Number(s.cardsReviewed ?? s.totalCardsReviewed ?? 0);
          const cor = Number(s.correctAnswers ?? 0);

          if (Number.isFinite(rev) && rev > 0) {
            matchingReviewed += rev;
            if (Number.isFinite(cor) && cor >= 0) {
              matchingCorrect += Math.min(cor, rev);
            }
          }
        }
      });

      if (matchingReviewed > 0) {
        const pct = Math.min(
          100,
          Math.max(0, Math.round((matchingCorrect / matchingReviewed) * 100))
        );
        return {
          id: skill.id,
          title: skill.title,
          icon: skill.icon,
          percentage: pct,
          displayPct: `${pct}%`,
          hasData: true,
          detail: `${matchingCorrect} / ${matchingReviewed} correct cards`,
        };
      }

      return {
        id: skill.id,
        title: skill.title,
        icon: skill.icon,
        percentage: 0,
        displayPct: "Not enough data",
        hasData: false,
        detail: "No study activity recorded for this skill yet",
      };
    });
  }, [safeSessions, safeDecks, isTamil]);

  // ---------------------------------------------------------------------------
  // Check if learner has zero recorded study history
  const hasStudyHistory = useMemo(() => {
    return (
      studyTimeMetrics.totalSeconds > 0 ||
      cardsMetrics.totalReviewed > 0 ||
      safeSessions.length > 0 ||
      (stats?.completedSessions && stats.completedSessions > 0)
    );
  }, [studyTimeMetrics, cardsMetrics, safeSessions, stats]);

  return (
    <div
      className="dashboard-layout cinematic-glass-dashboard user-analytics-layout"
    >
      {/* Admin ambient background glow orbs */}
      <div className="admin-ambient-glow" aria-hidden="true">
        <div className="admin-glow-orb admin-glow-1" />
        <div className="admin-glow-orb admin-glow-2" />
        <div className="admin-glow-orb admin-glow-3" />
      </div>

      <div className="dashboard-cinematic-overlay" aria-hidden="true" />

      <main className="dashboard-main-content user-analytics-main" id="user-analytics-page">
        <section className="user-analytics-section" aria-label="Learner Analytics">
          {/* =================================================================
              PAGE HEADER
              Title: Analytics
              Subtitle: Your learning activity and performance at a glance
              Refresh button
          ================================================================= */}
          <div className="user-analytics-header">
            <div className="user-analytics-title-group">
              <span className="user-analytics-badge-tag">
                <span className="user-analytics-badge-dot" aria-hidden="true" />
                {isTamil ? "கற்றல் பகுப்பாய்வு" : "LEARNER ANALYTICS"}
              </span>
              <h1 className="user-analytics-page-title">
                {isTamil ? "பகுப்பாய்வு" : "Analytics"}
              </h1>
              <p className="user-analytics-page-subtitle">
                {isTamil
                  ? "உங்கள் கற்றல் செயல்பாடு மற்றும் செயல்திறன் ஒரு பார்வையில்"
                  : "Your learning activity and performance at a glance"}
              </p>
            </div>

            <div className="user-analytics-header-actions">
              <button
                type="button"
                className={`user-analytics-action-btn ${refreshing ? "spinning" : ""}`}
                onClick={() => loadAnalyticsData(true)}
                disabled={loading || refreshing}
                aria-label="Refresh Analytics Data"
                title="Refresh Analytics Data"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <polyline points="23 4 23 10 17 10" />
                  <polyline points="1 20 1 14 7 14" />
                  <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
                </svg>
                <span>{isTamil ? "புதுப்பி" : "Refresh"}</span>
              </button>
            </div>
          </div>

          {/* =================================================================
              PAGE-LEVEL LOADING SKELETON (NO FLICKER / NO BLINKING)
          ================================================================= */}
          {loading ? (
            <div className="user-analytics-skeleton-wrapper" aria-busy="true" aria-label="Loading analytics">
              <div className="skeleton-kpi-row">
                <div className="user-analytics-skeleton-card" />
                <div className="user-analytics-skeleton-card" />
              </div>
              <div className="user-analytics-skeleton-card skeleton-activity-card" />
              <div className="skeleton-two-col-row">
                <div className="user-analytics-skeleton-card skeleton-subcard" />
                <div className="user-analytics-skeleton-card skeleton-subcard" />
              </div>
            </div>
          ) : error ? (
            /* =================================================================
               ERROR STATE WITH WORKING RETRY BUTTON
            ================================================================= */
            <div className="user-analytics-glass-panel user-analytics-error-card" role="alert">
              <div className="error-icon-glow" aria-hidden="true">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#f87171" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="8" x2="12" y2="12" />
                  <line x1="12" y1="16" x2="12.01" y2="16" />
                </svg>
              </div>
              <h2 className="user-analytics-error-title">
                {isTamil ? "பகுப்பாய்வை ஏற்ற முடியவில்லை" : "Unable to load analytics"}
              </h2>
              <p className="user-analytics-error-desc">
                {isTamil ? "தயவுசெய்து மீண்டும் முயற்சிக்கவும்." : "Please try again."}
              </p>
              <button
                type="button"
                className="user-analytics-retry-btn"
                onClick={() => loadAnalyticsData(false)}
              >
                {isTamil ? "மீண்டும் முயற்சிக்கவும்" : "Retry"}
              </button>
            </div>
          ) : !hasStudyHistory ? (
            /* =================================================================
               EMPTY STATE (WHEN LEARNER HAS NO STUDY HISTORY YET)
            ================================================================= */
            <div className="user-analytics-glass-panel user-analytics-empty-card" role="region" aria-label="No Activity">
              <div className="empty-spark-icon" aria-hidden="true">
                <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="#818cf8" strokeWidth="2">
                  <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
                </svg>
              </div>
              <h2 className="user-analytics-empty-title">
                {isTamil ? "படிப்பு செயல்பாடு எதுவும் இல்லை" : "No study activity yet"}
              </h2>
              <p className="user-analytics-empty-desc">
                {isTamil
                  ? "உங்கள் உண்மையான படிப்பு செயல்பாடு மற்றும் கற்றல் தரவை இங்கே காண கற்கத் தொடங்குங்கள்."
                  : "Start learning to see your real study activity and learning data here."}
              </p>
              <button
                type="button"
                className="user-analytics-primary-cta"
                onClick={() => navigate("/study")}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polygon points="5 3 19 12 5 21 5 3" />
                </svg>
                <span>{isTamil ? "கற்றலைத் தொடங்குங்கள்" : "Start Learning"}</span>
              </button>
            </div>
          ) : (
            /* =================================================================
               REAL DATA-DRIVEN USER ANALYTICS CONTENT
            ================================================================= */
            <div className="user-analytics-content-flow">
              {/* ===============================================================
                  1. TOP 2 KPI SUMMARY CARDS
                  Card 1: Study Time
                  Card 2: Cards Studied (with Mastered)
              =============================================================== */}
              <div className="user-analytics-kpi-grid">
                {/* CARD 1: STUDY TIME */}
                <article
                  className="user-analytics-glass-panel user-analytics-kpi-card"
                  aria-label="Study Time Card"
                >
                  <div className="kpi-top-bar">
                    <div className="kpi-icon-wrap kpi-icon-purple" aria-hidden="true">
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="12" cy="12" r="10" />
                        <polyline points="12 6 12 12 16 14" />
                      </svg>
                    </div>
                    <span className="kpi-meta-badge" title="Total recorded study time">
                      {isTamil ? "பதிவான நேரம்" : "Total Time"}
                    </span>
                  </div>

                  <div className="kpi-body">
                    <span className="kpi-title">{isTamil ? "படிப்பு நேரம்" : "Study Time"}</span>
                    <div className="kpi-main-value" title="Total study duration across all sessions">
                      {studyTimeMetrics.formattedTotal}
                    </div>
                  </div>

                  <div className="kpi-footer">
                    <div className="kpi-sub-metric">
                      <span className="kpi-sub-label">{isTamil ? "இந்த வாரம்:" : "This Week:"}</span>
                      <strong className="kpi-sub-val">{studyTimeMetrics.formattedThisWeek}</strong>
                    </div>

                    <span
                      className={`kpi-comparison-tag ${studyTimeMetrics.comparisonType}`}
                      title={studyTimeMetrics.comparisonText}
                    >
                      {studyTimeMetrics.comparisonType === "positive" && "↑ "}
                      {studyTimeMetrics.comparisonType === "negative" && "↓ "}
                      {studyTimeMetrics.comparisonText}
                    </span>
                  </div>
                </article>

                {/* CARD 2: CARDS STUDIED */}
                <article
                  className="user-analytics-glass-panel user-analytics-kpi-card"
                  aria-label="Cards Studied Card"
                >
                  <div className="kpi-top-bar">
                    <div className="kpi-icon-wrap kpi-icon-blue" aria-hidden="true">
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <polygon points="12 2 2 7 12 12 22 7 12 2" />
                        <polyline points="2 17 12 22 22 17" />
                        <polyline points="2 12 12 17 22 12" />
                      </svg>
                    </div>
                    <span className="kpi-meta-badge" title="Total cards reviewed across all sessions">
                      {isTamil ? "அட்டைகள்" : "Flashcards"}
                    </span>
                  </div>

                  <div className="kpi-body">
                    <span className="kpi-title">{isTamil ? "கற்ற அட்டைகள்" : "Cards Studied"}</span>
                    <div className="kpi-main-value" title="Cards reviewed count">
                      {cardsMetrics.totalReviewed}
                    </div>
                  </div>

                  <div className="kpi-footer">
                    <div className="kpi-sub-metric">
                      <span className="kpi-sub-label">{isTamil ? "தேர்ச்சி பெற்றவை:" : "Cards Mastered:"}</span>
                      <strong className="kpi-sub-val text-emerald">
                        {cardsMetrics.masteredCount}
                      </strong>
                    </div>

                    <span
                      className="kpi-pill-badge"
                      title="Cards consistently answered correctly enough to reach mastered status"
                    >
                      {isTamil ? "தேர்ச்சி நிலை" : "Mastered"}
                    </span>
                  </div>
                </article>

              </div>

              {/* ===============================================================
                  2. STUDY ACTIVITY — LAST 7 DAYS (MON - SUN)
                  Clean, real-data-driven bar chart with interactive tooltips
              =============================================================== */}
              <div className="user-analytics-glass-panel user-activity-chart-panel" role="region" aria-label="Study Activity Last 7 Days">
                <div className="activity-chart-header">
                  <div className="activity-title-group">
                    <h2 className="activity-title">{isTamil ? "படிப்பு செயல்பாடு" : "Study Activity"}</h2>
                    <span className="activity-subtitle">{isTamil ? "கடந்த 7 நாட்கள் (திங்கள் - ஞாயிறு)" : "Last 7 Days (Mon - Sun)"}</span>
                  </div>

                  <div className="activity-legend">
                    <div className="legend-item">
                      <span className="legend-dot active-dot" aria-hidden="true" />
                      <span>{isTamil ? "படிப்பு நேரம்" : "Study Time"}</span>
                    </div>
                    <div className="legend-item">
                      <span className="legend-dot today-dot" aria-hidden="true" />
                      <span>{isTamil ? "இன்று" : "Today"}</span>
                    </div>
                  </div>
                </div>

                <div className="activity-bars-container">
                  {studyActivityDays.map((day) => {
                    const isHovered = activeTooltipDay === day.id;

                    return (
                      <div
                        key={day.id}
                        className={`activity-bar-col ${day.isToday ? "is-today" : ""}`}
                        onMouseEnter={() => setActiveTooltipDay(day.id)}
                        onMouseLeave={() => setActiveTooltipDay(null)}
                        onFocus={() => setActiveTooltipDay(day.id)}
                        onBlur={() => setActiveTooltipDay(null)}
                        tabIndex={0}
                        role="graphics-symbol"
                        aria-label={`${day.fullName}: ${day.formattedTime}, ${day.cardsStudied} cards`}
                      >
                        {/* Interactive Floating Tooltip */}
                        {isHovered && (
                          <div className="activity-bar-tooltip" role="tooltip">
                            <div className="tooltip-heading">
                              <span>{day.fullName}</span>
                              <span className="tooltip-date">{day.dateFormatted}</span>
                            </div>
                            <div className="tooltip-row">
                              <span className="tooltip-metric-label">{isTamil ? "நேரம்:" : "Time:"}</span>
                              <strong className="tooltip-metric-val">{day.formattedTime}</strong>
                            </div>
                            <div className="tooltip-row">
                              <span className="tooltip-metric-label">{isTamil ? "அட்டைகள்:" : "Cards:"}</span>
                              <strong className="tooltip-metric-val">{day.cardsStudied} cards</strong>
                            </div>
                          </div>
                        )}

                        {/* Bar Track & Fill */}
                        <div className="activity-bar-track">
                          <div
                            className={`activity-bar-fill ${day.studySeconds > 0 ? "has-data" : "zero-data"}`}
                            style={{ height: `${day.heightPct}%` }}
                          />
                        </div>

                        {/* Day Label */}
                        <div className="activity-day-label-group">
                          <span className={`activity-day-name ${day.isToday ? "today-name" : ""}`}>
                            {day.label}
                          </span>
                          <span className="activity-day-date">{day.dateFormatted}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* ===============================================================
                  3. TWO-COLUMN GRID:
                     Left Column: Skill Performance
                     Right Column: Learning Trend
              =============================================================== */}
              <div className="user-analytics-two-col-grid">
                {/* LEFT: SKILL PERFORMANCE */}
                <div className="user-analytics-glass-panel skill-performance-card" role="region" aria-label="Skill Performance">
                  <div className="skill-header">
                    <div className="skill-title-group">
                      <h2 className="skill-title">{isTamil ? "திறன் செயல்திறன்" : "Skill Performance"}</h2>
                      <p className="skill-subtitle">
                        {isTamil
                          ? "கற்றல் வகைகளின்படி உங்கள் துல்லியம் மற்றும் செயல்திறன்"
                          : "Performance across learning categories based on your completed sessions"}
                      </p>
                    </div>
                  </div>

                  <div className="skill-bars-list">
                    {skillPerformanceList.map((skill) => (
                      <div key={skill.id} className="skill-item">
                        <div className="skill-item-header">
                          <div className="skill-identity">
                            <span className="skill-icon" aria-hidden="true">{skill.icon}</span>
                            <span className="skill-name">{skill.title}</span>
                          </div>

                          <span
                            className={`skill-pct-badge ${skill.hasData ? "has-data" : "no-data"}`}
                            title={skill.detail}
                          >
                            {skill.displayPct}
                          </span>
                        </div>

                        {/* Horizontal Progress Bar */}
                        <div className="skill-progress-track">
                          <div
                            className={`skill-progress-fill ${skill.id}`}
                            style={{ width: `${skill.percentage}%` }}
                          />
                        </div>

                        <span className="skill-item-footnote">{skill.detail}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* RIGHT: TREND & SUPPORTING METRICS */}
                <div className="user-analytics-right-col">
                  {/* LEARNING TREND (WEEKLY / MONTHLY TOGGLE) */}
                  <div className="user-analytics-glass-panel learning-trend-card" role="region" aria-label="Learning Trend">
                    <div className="trend-card-top">
                      <div className="trend-title-group">
                        <h2 className="trend-title">{isTamil ? "கற்றல் போக்கு" : "Learning Trend"}</h2>
                        <span className="trend-subtitle">
                          {trendView === "weekly"
                            ? isTamil ? "வாரம் வாரியாக ஒப்பீடு" : "Week-over-week comparison"
                            : isTamil ? "மாதம் வாரியாக ஒப்பீடு" : "Month-over-month comparison"}
                        </span>
                      </div>

                      {/* Trend Toggle */}
                      <div className="trend-toggle-group" role="tablist" aria-label="Trend Timeframe">
                        <button
                          type="button"
                          className={`trend-toggle-btn ${trendView === "weekly" ? "active" : ""}`}
                          onClick={() => setTrendView("weekly")}
                          role="tab"
                          aria-selected={trendView === "weekly"}
                        >
                          {isTamil ? "வாராந்திர" : "Weekly"}
                        </button>
                        <button
                          type="button"
                          className={`trend-toggle-btn ${trendView === "monthly" ? "active" : ""}`}
                          onClick={() => setTrendView("monthly")}
                          role="tab"
                          aria-selected={trendView === "monthly"}
                        >
                          {isTamil ? "மாதாந்திர" : "Monthly"}
                        </button>
                      </div>
                    </div>

                    {!trendData.hasData ? (
                      <div className="trend-empty-box">
                        <p className="trend-empty-main">
                          {isTamil ? "போதுமான படிப்பு வரலாறு இன்னும் இல்லை." : "Not enough study history yet."}
                        </p>
                        <p className="trend-empty-sub">
                          {isTamil ? "உங்கள் போக்கை உருவாக்க தொடர்ந்து படியுங்கள்." : "Keep learning to build your trend."}
                        </p>
                      </div>
                    ) : (
                      <div className="trend-metrics-row">
                        <div className="trend-stat-box">
                          <span className="trend-stat-label">{trendData.periodA}</span>
                          <div className="trend-stat-value">{trendData.valueA}</div>
                        </div>

                        <div className="trend-divider" aria-hidden="true" />

                        <div className="trend-stat-box">
                          <span className="trend-stat-label">{trendData.periodB}</span>
                          <div className="trend-stat-value">{trendData.valueB}</div>
                        </div>

                        <div className="trend-divider" aria-hidden="true" />

                        <div className="trend-stat-box">
                          <span className="trend-stat-label">{isTamil ? "மேம்பாடு" : "Improvement"}</span>
                          <div
                            className={`trend-stat-badge ${trendData.isPositive ? "is-pos" : "is-neg"}`}
                          >
                            {trendData.statusLabel}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                </div>
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

