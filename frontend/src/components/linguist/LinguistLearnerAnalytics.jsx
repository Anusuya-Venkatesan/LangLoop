import React, { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import "./LinguistLearnerAnalytics.css";

// SVG Line Icons
const Icons = {
  Users: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  ),
  ActiveUser: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <polyline points="16 11 18 13 22 9" />
    </svg>
  ),
  CheckCircle: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  ),
  Target: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <circle cx="12" cy="12" r="6" />
      <circle cx="12" cy="12" r="2" />
    </svg>
  ),
  Clock: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  ),
  Activity: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
    </svg>
  ),
  Search: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  ),
  Close: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  ),
  Edit: () => (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" />
    </svg>
  ),
  AlertTriangle: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
      <line x1="12" y1="9" x2="12" y2="13" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  ),
  Refresh: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="23 4 23 10 17 10" />
      <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
    </svg>
  ),
  TrendingDown: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="23 18 13.5 8.5 8.5 13.5 1 6" />
      <polyline points="17 18 23 18 23 12" />
    </svg>
  ),
  TrendingUp: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
      <polyline points="17 6 23 6 23 12" />
    </svg>
  ),
  BookOpen: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
      <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
    </svg>
  ),
  Lightbulb: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="9" y1="18" x2="15" y2="18" />
      <line x1="10" y1="22" x2="14" y2="22" />
      <path d="M15.09 14c.18-.98.65-1.74 1.41-2.5A4.65 4.65 0 0 0 18 8 6 6 0 0 0 6 8c0 1 .23 2.23 1.5 3.5.76.76 1.23 1.52 1.41 2.5" />
    </svg>
  ),
};

const getLanguageFlag = (name = "") => {
  const n = String(name).toLowerCase();
  if (n.includes("tamil") || n.includes("ta")) return "🇮🇳";
  if (n.includes("french") || n.includes("français") || n.includes("fr")) return "🇫🇷";
  if (n.includes("spanish") || n.includes("español") || n.includes("es")) return "🇪🇸";
  if (n.includes("german") || n.includes("deutsch") || n.includes("de")) return "🇩🇪";
  if (n.includes("italian") || n.includes("it")) return "🇮🇹";
  if (n.includes("japanese") || n.includes("ja")) return "🇯🇵";
  if (n.includes("chinese") || n.includes("zh")) return "🇨🇳";
  return "🌐";
};

export default function LinguistLearnerAnalytics() {
  const navigate = useNavigate();

  // Theme support
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem("langloop_theme") || "dark";
  });

  useEffect(() => {
    const current = document.documentElement.getAttribute("data-theme") || "dark";
    setTheme(current);
  }, []);

  // Main analytics state
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Activity timeframe toggle: "daily" (default), "weekly", "monthly"
  const [timeframe, setTimeframe] = useState("daily");
  // Activity metric toggle: "sessions" (default), "activeLearners", "cardsPracticed"
  const [activityMetric, setActivityMetric] = useState("sessions");

  // Deck sorting: "highestCompletion", "lowestCompletion", "highestAccuracy", "lowestAccuracy"
  const [deckSort, setDeckSort] = useState("highestCompletion");

  // Learners list search & filters
  const [learnerSearch, setLearnerSearch] = useState("");
  const [learnerLangFilter, setLearnerLangFilter] = useState("all");
  const [learnerLevelFilter, setLearnerLevelFilter] = useState("all");
  const [learnerSort, setLearnerSort] = useState("progress");

  // Learner Detail Profile Modal
  const [selectedLearner, setSelectedLearner] = useState(null);
  const [showLearnerModal, setShowLearnerModal] = useState(false);

  // Initial Load
  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    setLoading(true);
    setError("");

    try {
      const res = await api.get("/analytics/linguist");
      if (res && res.data) {
        setAnalytics(res.data);
      } else {
        throw new Error("No data returned");
      }
    } catch (err) {
      console.error("Linguist learner analytics fetch error:", err);
      setError("Unable to load learner analytics. Please check your connection and retry.");
    } finally {
      setLoading(false);
    }
  };

  // --------------------------------------------------------------------------
  // 1. OVERVIEW STATS (4–5 KPI Cards)
  // --------------------------------------------------------------------------
  const overview = analytics?.overview || {};
  const totalLearners = overview.totalLearners ?? 0;
  const activeLearners = overview.activeLearners ?? 0;
  const completedLearners = overview.completedLearners;
  const averageAccuracy = overview.averageAccuracy != null ? `${overview.averageAccuracy}%` : "0%";
  const avgStudyTimeHours = overview.averageStudyTimeHours;
  const avgStudyTimeMinutes = overview.averageStudyTimeMinutes;

  const formattedStudyTime = useMemo(() => {
    if (avgStudyTimeHours != null && avgStudyTimeHours > 0) {
      return `${avgStudyTimeHours} hrs`;
    }
    if (avgStudyTimeMinutes != null && avgStudyTimeMinutes > 0) {
      return `${Math.round(avgStudyTimeMinutes)} mins`;
    }
    return "Not enough data";
  }, [avgStudyTimeHours, avgStudyTimeMinutes]);

  // --------------------------------------------------------------------------
  // 2. LEARNER ACTIVITY (Daily, Weekly, Monthly)
  // --------------------------------------------------------------------------
  const getMetricVal = (item, metric) => {
    if (!item) return 0;
    if (metric === "sessions" || metric === "studySessions") {
      return Number(item.sessions ?? item.studySessions ?? 0);
    }
    if (metric === "activeLearners") {
      return Number(item.activeLearners ?? 0);
    }
    if (metric === "cardsPracticed") {
      return Number(item.cardsPracticed ?? 0);
    }
    return Number(item[metric] ?? 0);
  };

  const activityData = useMemo(() => {
    if (!analytics?.activity) return [];
    return analytics.activity[timeframe] || [];
  }, [analytics, timeframe]);

  const hasActivityData = useMemo(() => {
    if (!activityData || !activityData.length) return false;
    return activityData.some((point) => {
      const s = getMetricVal(point, "sessions");
      const l = getMetricVal(point, "activeLearners");
      const c = getMetricVal(point, "cardsPracticed");
      return s > 0 || l > 0 || c > 0;
    });
  }, [activityData]);

  const maxActivityValue = useMemo(() => {
    if (!activityData || !activityData.length) return 10;
    const vals = activityData.map((d) => getMetricVal(d, activityMetric));
    const maxVal = Math.max(...vals, 0);
    if (maxVal === 0) return 10;
    if (maxVal <= 5) return 5;
    if (maxVal <= 10) return 10;
    if (maxVal <= 20) return 20;
    if (maxVal <= 50) return 50;
    return Math.ceil(maxVal / 10) * 10;
  }, [activityData, activityMetric]);

  const totalSessionsInPeriod = useMemo(() => {
    return activityData.reduce((acc, d) => acc + getMetricVal(d, "sessions"), 0);
  }, [activityData]);

  const maxActiveLearnersInPeriod = useMemo(() => {
    return Math.max(0, ...activityData.map((d) => getMetricVal(d, "activeLearners")));
  }, [activityData]);

  const totalCardsPracticedInPeriod = useMemo(() => {
    return activityData.reduce((acc, d) => acc + getMetricVal(d, "cardsPracticed"), 0);
  }, [activityData]);

  // --------------------------------------------------------------------------
  // 3. LEARNING PERFORMANCE & DYNAMIC INSIGHT
  // --------------------------------------------------------------------------
  const learningPerformance = analytics?.learningPerformance || {};
  const categories = learningPerformance.categories || [];
  const dynamicInsight = learningPerformance.insight || "Not enough category data recorded yet.";

  // --------------------------------------------------------------------------
  // 4. DECK PERFORMANCE & SORTING
  // --------------------------------------------------------------------------
  const sortedDecks = useMemo(() => {
    const rawDecks = analytics?.deckPerformance || [];
    const list = [...rawDecks];
    switch (deckSort) {
      case "highestCompletion":
        return list.sort((a, b) => (b.completionRate || 0) - (a.completionRate || 0));
      case "lowestCompletion":
        return list.sort((a, b) => (a.completionRate || 0) - (b.completionRate || 0));
      case "highestAccuracy":
        return list.sort((a, b) => (b.averageAccuracy || 0) - (a.averageAccuracy || 0));
      case "lowestAccuracy":
        return list.sort((a, b) => (a.averageAccuracy || 0) - (b.averageAccuracy || 0));
      default:
        return list;
    }
  }, [analytics?.deckPerformance, deckSort]);

  // --------------------------------------------------------------------------
  // 5. FLASHCARD PERFORMANCE (Difficult & Successful)
  // --------------------------------------------------------------------------
  const flashcardPerformance = analytics?.flashcardPerformance || {};
  const difficultCards = flashcardPerformance.difficultCards || [];
  const successfulCards = flashcardPerformance.successfulCards || [];

  const handleEditCard = (cardId) => {
    if (cardId) {
      navigate(`/flashcards?edit=${cardId}`);
    } else {
      navigate("/flashcards");
    }
  };

  // --------------------------------------------------------------------------
  // 6. LEARNERS LIST & FILTERING
  // --------------------------------------------------------------------------
  const rawLearners = useMemo(() => analytics?.learners || [], [analytics?.learners]);

  const availableLanguages = useMemo(() => {
    const set = new Set();
    rawLearners.forEach((l) => {
      if (l.learningLanguage) set.add(l.learningLanguage);
    });
    return Array.from(set);
  }, [rawLearners]);

  const filteredLearners = useMemo(() => {
    return rawLearners
      .filter((l) => {
        // Search query
        if (learnerSearch.trim()) {
          const q = learnerSearch.toLowerCase().trim();
          const matchName = (l.fullName || "").toLowerCase().includes(q);
          const matchUser = (l.username || "").toLowerCase().includes(q);
          const matchEmail = (l.email || "").toLowerCase().includes(q);
          const matchLang = (l.learningLanguage || "").toLowerCase().includes(q);
          if (!matchName && !matchUser && !matchEmail && !matchLang) return false;
        }

        // Language filter
        if (learnerLangFilter !== "all") {
          if (String(l.learningLanguage).toLowerCase() !== learnerLangFilter.toLowerCase()) {
            return false;
          }
        }

        // Level filter
        if (learnerLevelFilter !== "all") {
          if (String(l.level).toUpperCase() !== learnerLevelFilter.toUpperCase()) {
            return false;
          }
        }

        return true;
      })
      .sort((a, b) => {
        if (learnerSort === "progress") {
          return (b.progress || 0) - (a.progress || 0);
        }
        if (learnerSort === "accuracy") {
          return (b.accuracy || 0) - (a.accuracy || 0);
        }
        if (learnerSort === "recent") {
          const dateA = a.lastActive ? new Date(a.lastActive).getTime() : 0;
          const dateB = b.lastActive ? new Date(b.lastActive).getTime() : 0;
          return dateB - dateA;
        }
        return 0;
      });
  }, [rawLearners, learnerSearch, learnerLangFilter, learnerLevelFilter, learnerSort]);

  // --------------------------------------------------------------------------
  // 7. LEARNER DETAIL PROFILE HANDLER
  // --------------------------------------------------------------------------
  const handleOpenLearnerModal = (learner) => {
    setSelectedLearner(learner);
    setShowLearnerModal(true);
  };

  // --------------------------------------------------------------------------
  // 8. NEEDS ATTENTION
  // --------------------------------------------------------------------------
  const attention = analytics?.attention || {};
  const inactiveLearners = attention.inactiveLearners || [];
  const lowAccuracyLearners = attention.lowAccuracyLearners || [];
  const stuckLearners = attention.stuckLearners || [];

  const totalNeedsAttentionCount =
    inactiveLearners.length + lowAccuracyLearners.length + stuckLearners.length;

  return (
    <main className="deck-list-page linguist-analytics-page" data-theme={theme}>
      {/* Background Glows */}
      <div className="analytics-ambient-glow" aria-hidden="true">
        <div className="ambient-blob blob-1" />
        <div className="ambient-blob blob-2" />
        <div className="ambient-blob blob-3" />
      </div>

      <div className="analytics-container">
        {/* ===================================================================
            HEADER
        =================================================================== */}
        <header className="analytics-top-header">
          <div className="header-info-group">
            <div className="header-breadcrumbs">
              <span className="breadcrumb-pill">Linguist Workspace</span>
              <span className="breadcrumb-sep">/</span>
              <span className="breadcrumb-current">Learner Analytics</span>
            </div>
            <h1 className="header-title">Learner Analytics</h1>
            <p className="header-subtitle">
              Understand learner progress, content performance, and areas that need improvement.
            </p>
          </div>

          <div className="header-actions-group">
            <button
              type="button"
              className="btn-refresh-analytics"
              onClick={loadAnalytics}
              disabled={loading}
              title="Refresh real-time analytics"
            >
              <Icons.Refresh />
              <span>{loading ? "Refreshing..." : "Refresh"}</span>
            </button>
          </div>
        </header>

        {/* Loading / Error States */}
        {loading && !analytics ? (
          <div className="analytics-loading-wrap" aria-live="polite">
            <div className="loading-spinner-ring" />
            <p className="loading-text">Computing learner analytics from real database records...</p>
          </div>
        ) : error ? (
          <div className="analytics-error-state" role="alert">
            <div className="error-icon-box">⚠️</div>
            <h3 className="error-title">Unable to Load Learner Analytics</h3>
            <p className="error-desc">{error}</p>
            <button type="button" className="btn-retry-load" onClick={loadAnalytics}>
              <Icons.Refresh />
              <span>Retry</span>
            </button>
          </div>
        ) : (
          <>
            {/* ===============================================================
                1. OVERVIEW STATS (5 KPI CARDS)
            =============================================================== */}
            <section className="analytics-kpi-grid" aria-label="Key Performance Indicators">
              {/* Card 1: Total Learners */}
              <div className="kpi-glass-card card-total">
                <div className="kpi-icon-wrap icon-purple">
                  <Icons.Users />
                </div>
                <div className="kpi-content">
                  <span className="kpi-label">Total Learners</span>
                  <span className="kpi-value">{totalLearners.toLocaleString()}</span>
                  <span className="kpi-note">Enrolled in platform</span>
                </div>
              </div>

              {/* Card 2: Active Learners */}
              <div className="kpi-glass-card card-active">
                <div className="kpi-icon-wrap icon-cyan">
                  <Icons.ActiveUser />
                </div>
                <div className="kpi-content">
                  <span className="kpi-label">Active Learners</span>
                  <span className="kpi-value text-cyan">{activeLearners.toLocaleString()}</span>
                  <span className="kpi-note">Studied in last 30 days</span>
                </div>
              </div>

              {/* Card 3: Completed Learners */}
              <div className="kpi-glass-card card-completed">
                <div className="kpi-icon-wrap icon-emerald">
                  <Icons.CheckCircle />
                </div>
                <div className="kpi-content">
                  <span className="kpi-label">Completed Learners</span>
                  <span className="kpi-value text-emerald">
                    {completedLearners != null && completedLearners > 0
                      ? completedLearners.toLocaleString()
                      : "0"}
                  </span>
                  <span className="kpi-note">
                    {completedLearners != null && completedLearners > 0
                      ? "Mastered >= 80% content"
                      : "Not enough data"}
                  </span>
                </div>
              </div>

              {/* Card 4: Average Accuracy */}
              <div className="kpi-glass-card card-accuracy">
                <div className="kpi-icon-wrap icon-amber">
                  <Icons.Target />
                </div>
                <div className="kpi-content">
                  <span className="kpi-label">Avg. Accuracy</span>
                  <span className="kpi-value text-amber">{averageAccuracy}</span>
                  <span className="kpi-note">Across study sessions</span>
                </div>
              </div>

              {/* Card 5: Average Study Time */}
              <div className="kpi-glass-card card-time">
                <div className="kpi-icon-wrap icon-indigo">
                  <Icons.Clock />
                </div>
                <div className="kpi-content">
                  <span className="kpi-label">Avg. Study Time</span>
                  <span className="kpi-value">{formattedStudyTime}</span>
                  <span className="kpi-note">Per learning session</span>
                </div>
              </div>
            </section>

            {/* ===============================================================
                2. LEARNER ACTIVITY CHART
            =============================================================== */}
            <section className="analytics-panel-glass activity-section">
              <div className="panel-header-row">
                <div className="panel-title-group">
                  <h2 className="panel-title">Learner Activity</h2>
                  <p className="panel-subtitle">
                    Study engagement and cards practiced over time
                  </p>
                </div>

                <div className="chart-controls-group">
                  {/* Metric Toggle */}
                  <div className="chart-metric-pills">
                    <button
                      type="button"
                      className={`chart-metric-btn ${activityMetric === "sessions" || activityMetric === "studySessions" ? "active active-purple" : ""}`}
                      onClick={() => setActivityMetric("sessions")}
                    >
                      Sessions
                    </button>
                    <button
                      type="button"
                      className={`chart-metric-btn ${activityMetric === "activeLearners" ? "active active-cyan" : ""}`}
                      onClick={() => setActivityMetric("activeLearners")}
                    >
                      Active Learners
                    </button>
                    <button
                      type="button"
                      className={`chart-metric-btn ${activityMetric === "cardsPracticed" ? "active active-emerald" : ""}`}
                      onClick={() => setActivityMetric("cardsPracticed")}
                    >
                      Cards Practiced
                    </button>
                  </div>

                  {/* Timeframe Selector */}
                  <div className="chart-timeframe-pills">
                    <button
                      type="button"
                      className={`timeframe-btn ${timeframe === "daily" ? "active" : ""}`}
                      onClick={() => setTimeframe("daily")}
                    >
                      Daily
                    </button>
                    <button
                      type="button"
                      className={`timeframe-btn ${timeframe === "weekly" ? "active" : ""}`}
                      onClick={() => setTimeframe("weekly")}
                    >
                      Weekly
                    </button>
                    <button
                      type="button"
                      className={`timeframe-btn ${timeframe === "monthly" ? "active" : ""}`}
                      onClick={() => setTimeframe("monthly")}
                    >
                      Monthly
                    </button>
                  </div>
                </div>
              </div>

              {/* Chart Visual Area */}
              {!activityData || !activityData.length ? (
                <div className="chart-empty-state">
                  <Icons.Activity />
                  <p className="chart-empty-text">No learner activity available for this period.</p>
                </div>
              ) : (
                <div className="activity-chart-wrapper">
                  <div className="chart-main-body">
                    {/* Y-Axis scale */}
                    <div className="chart-y-axis" aria-hidden="true">
                      <span>{maxActivityValue}</span>
                      <span>{Math.round(maxActivityValue / 2)}</span>
                      <span>0</span>
                    </div>

                    <div className="chart-bars-area">
                      {/* Horizontal Grid lines */}
                      <div className="chart-grid-lines" aria-hidden="true">
                        <div className="grid-line line-top" />
                        <div className="grid-line line-mid" />
                        <div className="grid-line line-bottom" />
                      </div>

                      <div className="chart-bars-container">
                        {activityData.map((pt, idx) => {
                          const val = getMetricVal(pt, activityMetric);
                          const heightPct = val > 0 ? Math.max(6, Math.round((val / maxActivityValue) * 100)) : 0;
                          const sVal = getMetricVal(pt, "sessions");
                          const lVal = getMetricVal(pt, "activeLearners");
                          const cVal = getMetricVal(pt, "cardsPracticed");

                          const dateLabel = pt.label || pt.date;
                          const displayLabel = pt.shortLabel || pt.label || pt.date;
                          const activeClass =
                            activityMetric === "activeLearners"
                              ? "fill-active-learners"
                              : activityMetric === "cardsPracticed"
                              ? "fill-cards-practiced"
                              : "fill-sessions";

                          return (
                            <div key={pt.date || idx} className="chart-bar-column">
                              <div className="bar-tooltip">
                                <span className="tooltip-date">{dateLabel}</span>
                                <div className="tooltip-row">
                                  <span className="tooltip-dot dot-purple" />
                                  <span className="tooltip-metric-name">Sessions:</span>
                                  <span className="tooltip-metric-val">{sVal.toLocaleString()}</span>
                                </div>
                                <div className="tooltip-row">
                                  <span className="tooltip-dot dot-cyan" />
                                  <span className="tooltip-metric-name">Active Learners:</span>
                                  <span className="tooltip-metric-val">{lVal.toLocaleString()}</span>
                                </div>
                                <div className="tooltip-row">
                                  <span className="tooltip-dot dot-emerald" />
                                  <span className="tooltip-metric-name">Cards Practiced:</span>
                                  <span className="tooltip-metric-val">{cVal.toLocaleString()}</span>
                                </div>
                              </div>
                              <div className="bar-track">
                                <div
                                  className={`bar-fill ${activeClass}`}
                                  style={{ height: `${heightPct}%` }}
                                />
                              </div>
                              <span className="bar-label" title={dateLabel}>{displayLabel}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Chart Legend */}
                  <div className="chart-legend-row" aria-label="Chart series legend">
                    <button
                      type="button"
                      className={`chart-legend-pill ${activityMetric === "sessions" || activityMetric === "studySessions" ? "active pill-purple" : ""}`}
                      onClick={() => setActivityMetric("sessions")}
                    >
                      <span className="legend-indicator dot-purple" />
                      <span className="legend-name">Sessions</span>
                      <span className="legend-badge">{totalSessionsInPeriod}</span>
                    </button>
                    <button
                      type="button"
                      className={`chart-legend-pill ${activityMetric === "activeLearners" ? "active pill-cyan" : ""}`}
                      onClick={() => setActivityMetric("activeLearners")}
                    >
                      <span className="legend-indicator dot-cyan" />
                      <span className="legend-name">Active Learners</span>
                      <span className="legend-badge">{maxActiveLearnersInPeriod}</span>
                    </button>
                    <button
                      type="button"
                      className={`chart-legend-pill ${activityMetric === "cardsPracticed" ? "active pill-emerald" : ""}`}
                      onClick={() => setActivityMetric("cardsPracticed")}
                    >
                      <span className="legend-indicator dot-emerald" />
                      <span className="legend-name">Cards Practiced</span>
                      <span className="legend-badge">{totalCardsPracticedInPeriod}</span>
                    </button>
                  </div>
                </div>
              )}
            </section>

            {/* ===============================================================
                3. & 4. LEARNING PERFORMANCE + DECK PERFORMANCE
            =============================================================== */}
            <div className="analytics-two-col-grid">
              {/* 3. Learning Performance */}
              <section className="analytics-panel-glass learning-perf-panel">
                <div className="panel-header-row">
                  <div>
                    <h2 className="panel-title">Learning Performance</h2>
                    <p className="panel-subtitle">Accuracy aggregated across content types</p>
                  </div>
                </div>

                <div className="category-bars-list">
                  {categories.map((cat, idx) => {
                    const acc = cat.accuracy;
                    const isSupported = cat.isSupported && acc != null;

                    return (
                      <div key={idx} className="category-bar-row">
                        <div className="category-bar-labels">
                          <span className="category-name">{cat.name}</span>
                          <span className={`category-accuracy ${isSupported ? "supported" : "unsupported"}`}>
                            {isSupported ? `${acc}%` : "Not enough data"}
                          </span>
                        </div>
                        <div className="category-progress-track">
                          <div
                            className={`category-progress-fill ${
                              isSupported && acc < 60 ? "low" : isSupported && acc >= 80 ? "high" : "normal"
                            }`}
                            style={{ width: isSupported ? `${Math.min(100, Math.max(6, acc))}%` : "0%" }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Dynamic Insight Box */}
                <div className="category-insight-box">
                  <span className="insight-icon">
                    <Icons.Lightbulb />
                  </span>
                  <div className="insight-content">
                    <span className="insight-heading">Performance Insight</span>
                    <p className="insight-text">{dynamicInsight}</p>
                  </div>
                </div>
              </section>

              {/* 4. Deck Performance */}
              <section className="analytics-panel-glass deck-perf-panel">
                <div className="panel-header-row">
                  <div>
                    <h2 className="panel-title">Deck Performance</h2>
                    <p className="panel-subtitle">Completion and learner metrics per study deck</p>
                  </div>

                  <div className="deck-sort-select-wrap">
                    <select
                      className="deck-sort-select"
                      value={deckSort}
                      onChange={(e) => setDeckSort(e.target.value)}
                      aria-label="Sort decks"
                    >
                      <option value="highestCompletion">Highest Completion</option>
                      <option value="lowestCompletion">Lowest Completion</option>
                      <option value="highestAccuracy">Highest Accuracy</option>
                      <option value="lowestAccuracy">Lowest Accuracy</option>
                    </select>
                  </div>
                </div>

                {sortedDecks.length === 0 ? (
                  <div className="panel-empty-placeholder">
                    <Icons.BookOpen />
                    <p>No deck performance data recorded yet.</p>
                  </div>
                ) : (
                  <div className="deck-perf-list">
                    {sortedDecks.slice(0, 5).map((deck) => (
                      <div key={deck.deckId} className="deck-perf-card">
                        <div className="deck-perf-header">
                          <div className="deck-title-group">
                            <span className="deck-title-text">{deck.title}</span>
                            <span className="deck-lang-pill">
                              {getLanguageFlag(deck.languageName)} {deck.languageName || "General"}
                            </span>
                          </div>
                          <span className="deck-level-tag">{deck.level || "BEGINNER"}</span>
                        </div>

                        <div className="deck-perf-metrics-row">
                          <div className="deck-metric-cell">
                            <span className="dm-lbl">Completion</span>
                            <span className="dm-val">{deck.completionRate}%</span>
                          </div>
                          <div className="deck-metric-cell">
                            <span className="dm-lbl">Avg. Accuracy</span>
                            <span className="dm-val text-emerald">{deck.averageAccuracy}%</span>
                          </div>
                          <div className="deck-metric-cell">
                            <span className="dm-lbl">Learners</span>
                            <span className="dm-val">{deck.learnersCount}</span>
                          </div>
                          <div className="deck-metric-cell">
                            <span className="dm-lbl">Sessions</span>
                            <span className="dm-val">{deck.sessionsCount}</span>
                          </div>
                        </div>

                        {/* Visual Completion Bar */}
                        <div className="deck-completion-track">
                          <div
                            className="deck-completion-fill"
                            style={{ width: `${Math.min(100, deck.completionRate || 0)}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>

            {/* ===============================================================
                5. FLASHCARD PERFORMANCE (Difficult vs Successful)
            =============================================================== */}
            <section className="analytics-panel-glass flashcard-perf-section">
              <div className="panel-header-row">
                <div>
                  <h2 className="panel-title">Flashcard Performance</h2>
                  <p className="panel-subtitle">
                    Cards that require content refinement versus high-mastery cards
                  </p>
                </div>
              </div>

              <div className="flashcard-perf-grid">
                {/* Most Difficult Cards */}
                <div className="card-perf-subpanel difficult-panel">
                  <div className="subpanel-header-row">
                    <div className="subpanel-title-wrap">
                      <span className="subpanel-icon-wrap icon-rose">
                        <Icons.TrendingDown />
                      </span>
                      <h3 className="subpanel-title">Most Difficult Cards</h3>
                    </div>
                    <span className="subpanel-count-badge">{difficultCards.length} Cards</span>
                  </div>

                  {difficultCards.length === 0 ? (
                    <div className="subpanel-empty-box">
                      <p>Not enough learner data yet.</p>
                    </div>
                  ) : (
                    <div className="perf-card-items-list">
                      {difficultCards.map((card, idx) => (
                        <div key={card.id || idx} className="perf-card-row">
                          <div className="perf-card-rank-badge rank-difficult">
                            #{idx + 1}
                          </div>
                          <div className="perf-card-details">
                            <span className="perf-card-question">{card.question}</span>
                            <span className="perf-card-answer">{card.answer}</span>
                            <span className="perf-card-deck-name">📚 {card.deckTitle}</span>
                          </div>
                          <div className="perf-card-actions-col">
                            <span className="perf-accuracy-badge badge-rose">
                              {card.accuracy}% correct
                            </span>
                            <span className="perf-review-count">
                              {card.reviewsCount} {card.reviewsCount === 1 ? "review" : "reviews"}
                            </span>
                            <button
                              type="button"
                              className="btn-edit-difficult-card"
                              onClick={() => handleEditCard(card.id)}
                              title="Edit and refine content in Flashcard Manager"
                            >
                              <Icons.Edit />
                              <span>Edit</span>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Most Successful Cards */}
                <div className="card-perf-subpanel successful-panel">
                  <div className="subpanel-header-row">
                    <div className="subpanel-title-wrap">
                      <span className="subpanel-icon-wrap icon-emerald">
                        <Icons.TrendingUp />
                      </span>
                      <h3 className="subpanel-title">Most Successful Cards</h3>
                    </div>
                    <span className="subpanel-count-badge">{successfulCards.length} Cards</span>
                  </div>

                  {successfulCards.length === 0 ? (
                    <div className="subpanel-empty-box">
                      <p>Not enough learner data yet.</p>
                    </div>
                  ) : (
                    <div className="perf-card-items-list">
                      {successfulCards.map((card, idx) => (
                        <div key={card.id || idx} className="perf-card-row">
                          <div className="perf-card-rank-badge rank-successful">
                            #{idx + 1}
                          </div>
                          <div className="perf-card-details">
                            <span className="perf-card-question">{card.question}</span>
                            <span className="perf-card-answer">{card.answer}</span>
                            <span className="perf-card-deck-name">📚 {card.deckTitle}</span>
                          </div>
                          <div className="perf-card-actions-col">
                            <span className="perf-accuracy-badge badge-emerald">
                              {card.accuracy}% correct
                            </span>
                            <span className="perf-review-count">
                              {card.reviewsCount} {card.reviewsCount === 1 ? "review" : "reviews"}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </section>

            {/* ===============================================================
                6. & 7. LEARNERS LIST & DETAIL PROFILE
            =============================================================== */}
            <section className="analytics-panel-glass learners-section">
              <div className="panel-header-row flex-wrap">
                <div>
                  <h2 className="panel-title">Learners</h2>
                  <p className="panel-subtitle">Individual learner progress and mastery tracking</p>
                </div>

                <div className="learners-controls-row">
                  {/* Search */}
                  <div className="learner-search-wrapper">
                    <span className="search-icon-span">
                      <Icons.Search />
                    </span>
                    <input
                      type="text"
                      className="learner-search-input"
                      placeholder="Search learners..."
                      value={learnerSearch}
                      onChange={(e) => setLearnerSearch(e.target.value)}
                      aria-label="Search learners"
                    />
                    {learnerSearch && (
                      <button
                        type="button"
                        className="search-clear-mini"
                        onClick={() => setLearnerSearch("")}
                      >
                        ×
                      </button>
                    )}
                  </div>

                  {/* Language Filter */}
                  <select
                    className="learner-filter-select"
                    value={learnerLangFilter}
                    onChange={(e) => setLearnerLangFilter(e.target.value)}
                    aria-label="Filter learners by language"
                  >
                    <option value="all">🌐 All Languages</option>
                    {availableLanguages.map((lang, i) => (
                      <option key={i} value={lang}>
                        {getLanguageFlag(lang)} {lang}
                      </option>
                    ))}
                  </select>

                  {/* Level Filter */}
                  <select
                    className="learner-filter-select"
                    value={learnerLevelFilter}
                    onChange={(e) => setLearnerLevelFilter(e.target.value)}
                    aria-label="Filter learners by level"
                  >
                    <option value="all">All Levels</option>
                    <option value="BEGINNER">Beginner</option>
                    <option value="INTERMEDIATE">Intermediate</option>
                    <option value="ADVANCED">Advanced</option>
                  </select>

                  {/* Sort Filter */}
                  <select
                    className="learner-filter-select"
                    value={learnerSort}
                    onChange={(e) => setLearnerSort(e.target.value)}
                    aria-label="Sort learners"
                  >
                    <option value="progress">Sort: Highest Progress</option>
                    <option value="accuracy">Sort: Highest Accuracy</option>
                    <option value="recent">Sort: Recent Activity</option>
                  </select>
                </div>
              </div>

              {filteredLearners.length === 0 ? (
                <div className="panel-empty-placeholder">
                  <Icons.Users />
                  <p>No learners found matching your filter criteria.</p>
                </div>
              ) : (
                <div className="learners-table-responsive-wrap">
                  <table className="learners-modern-table">
                    <thead>
                      <tr>
                        <th>Learner</th>
                        <th>Learning Language</th>
                        <th>Level</th>
                        <th>Progress</th>
                        <th>Accuracy</th>
                        <th>Last Active</th>
                        <th className="th-action">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredLearners.map((learner) => (
                        <tr
                          key={learner.id}
                          className="learner-table-row"
                          onClick={() => handleOpenLearnerModal(learner)}
                        >
                          <td className="td-learner-profile">
                            <div className="learner-avatar-circle">
                              {(learner.fullName || learner.username || "L")[0].toUpperCase()}
                            </div>
                            <div className="learner-names-box">
                              <span className="learner-full-name">
                                {learner.fullName || learner.username}
                              </span>
                              <span className="learner-username">@{learner.username}</span>
                            </div>
                          </td>

                          <td>
                            <span className="table-lang-pill">
                              <span className="lang-flag">{getLanguageFlag(learner.learningLanguage)}</span>
                              <span>{learner.learningLanguage || "English"}</span>
                            </span>
                          </td>

                          <td>
                            <span className={`table-level-badge level-${String(learner.level).toLowerCase()}`}>
                              {learner.level || "BEGINNER"}
                            </span>
                          </td>

                          <td>
                            <div className="table-progress-cell">
                              <div className="table-progress-bar">
                                <div
                                  className="table-progress-fill"
                                  style={{ width: `${Math.min(100, learner.progress || 0)}%` }}
                                />
                              </div>
                              <span className="table-progress-val">{learner.progress || 0}%</span>
                            </div>
                          </td>

                          <td>
                            <span className={`table-acc-pill ${learner.accuracy >= 75 ? "good" : learner.accuracy < 50 ? "low" : "mid"}`}>
                              {learner.accuracy || 0}%
                            </span>
                          </td>

                          <td>
                            <span className="table-last-active">{learner.lastActiveFormatted || "Never"}</span>
                          </td>

                          <td className="td-action">
                            <button
                              type="button"
                              className="btn-view-learner-profile"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleOpenLearnerModal(learner);
                              }}
                            >
                              View Profile
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            {/* ===============================================================
                8. NEEDS ATTENTION
            =============================================================== */}
            <section className="analytics-panel-glass needs-attention-section">
              <div className="panel-header-row">
                <div className="attention-header-title-wrap">
                  <span className="attention-icon-glow">
                    <Icons.AlertTriangle />
                  </span>
                  <div>
                    <h2 className="panel-title">Needs Attention</h2>
                    <p className="panel-subtitle">Learners who may benefit from instructor intervention</p>
                  </div>
                </div>

                <span className={`attention-status-tag ${totalNeedsAttentionCount > 0 ? "active" : "clean"}`}>
                  {totalNeedsAttentionCount > 0
                    ? `${totalNeedsAttentionCount} Attention Items`
                    : "✓ All Learners On Track"}
                </span>
              </div>

              {totalNeedsAttentionCount === 0 ? (
                <div className="attention-clean-state">
                  <span className="clean-check-icon">✓</span>
                  <p className="clean-text">All enrolled learners are active and maintaining steady progress.</p>
                </div>
              ) : (
                <div className="attention-items-grid">
                  {/* Inactive Learners */}
                  {inactiveLearners.length > 0 && (
                    <div className="attention-category-card card-inactive">
                      <div className="attention-card-header">
                        <span className="att-indicator-dot dot-amber" />
                        <h3 className="att-title">Inactive for 7+ Days</h3>
                        <span className="att-badge">{inactiveLearners.length}</span>
                      </div>
                      <div className="att-learners-list">
                        {inactiveLearners.slice(0, 4).map((l) => (
                          <div key={l.id} className="att-learner-row">
                            <div className="att-learner-info">
                              <span className="att-learner-name">{l.fullName || l.username}</span>
                              <span className="att-learner-reason">{l.reason}</span>
                            </div>
                            <button
                              type="button"
                              className="btn-att-view"
                              onClick={() => handleOpenLearnerModal(l)}
                            >
                              View Learner
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Low Accuracy Learners */}
                  {lowAccuracyLearners.length > 0 && (
                    <div className="attention-category-card card-low-acc">
                      <div className="attention-card-header">
                        <span className="att-indicator-dot dot-rose" />
                        <h3 className="att-title">Accuracy Below 50%</h3>
                        <span className="att-badge">{lowAccuracyLearners.length}</span>
                      </div>
                      <div className="att-learners-list">
                        {lowAccuracyLearners.slice(0, 4).map((l) => (
                          <div key={l.id} className="att-learner-row">
                            <div className="att-learner-info">
                              <span className="att-learner-name">{l.fullName || l.username}</span>
                              <span className="att-learner-reason">{l.reason}</span>
                            </div>
                            <button
                              type="button"
                              className="btn-att-view"
                              onClick={() => handleOpenLearnerModal(l)}
                            >
                              View Learner
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Stuck Learners */}
                  {stuckLearners.length > 0 && (
                    <div className="attention-category-card card-stuck">
                      <div className="attention-card-header">
                        <span className="att-indicator-dot dot-purple" />
                        <h3 className="att-title">Stuck at Current Lesson</h3>
                        <span className="att-badge">{stuckLearners.length}</span>
                      </div>
                      <div className="att-learners-list">
                        {stuckLearners.slice(0, 4).map((l) => (
                          <div key={l.id} className="att-learner-row">
                            <div className="att-learner-info">
                              <span className="att-learner-name">{l.fullName || l.username}</span>
                              <span className="att-learner-reason">{l.reason}</span>
                            </div>
                            <button
                              type="button"
                              className="btn-att-view"
                              onClick={() => handleOpenLearnerModal(l)}
                            >
                              View Learner
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </section>
          </>
        )}
      </div>

      {/* =====================================================================
          7. LEARNER DETAIL PROFILE MODAL
      ===================================================================== */}
      {showLearnerModal && selectedLearner && (
        <div className="learner-modal-backdrop" role="dialog" aria-modal="true">
          <div className="learner-modal-window">
            {/* Modal Header */}
            <div className="learner-modal-top-row">
              <div className="modal-profile-header">
                <div className="modal-avatar-large">
                  {(selectedLearner.fullName || selectedLearner.username || "L")[0].toUpperCase()}
                </div>
                <div className="modal-profile-names">
                  <h2 className="modal-full-name">{selectedLearner.fullName || selectedLearner.username}</h2>
                  <span className="modal-user-handle">@{selectedLearner.username} • {selectedLearner.email}</span>
                  <div className="modal-lang-level-tags">
                    <span className="modal-lang-pill">
                      {getLanguageFlag(selectedLearner.learningLanguage)} Learning {selectedLearner.learningLanguage || "English"}
                    </span>
                    <span className={`table-level-badge level-${String(selectedLearner.level).toLowerCase()}`}>
                      {selectedLearner.level || "BEGINNER"}
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setShowLearnerModal(false)}
                aria-label="Close learner detail dialog"
              >
                <Icons.Close />
              </button>
            </div>

            {/* Learner Metrics KPI Grid */}
            <div className="modal-kpi-grid">
              <div className="modal-kpi-box">
                <span className="mkpi-label">Progress</span>
                <span className="mkpi-val text-cyan">{selectedLearner.progress ?? 0}%</span>
                <span className="mkpi-sub">Of track content</span>
              </div>

              <div className="modal-kpi-box">
                <span className="mkpi-label">Accuracy</span>
                <span className="mkpi-val text-emerald">{selectedLearner.accuracy ?? 0}%</span>
                <span className="mkpi-sub">Answer accuracy</span>
              </div>

              <div className="modal-kpi-box">
                <span className="mkpi-label">Cards Learned</span>
                <span className="mkpi-val">{selectedLearner.cardsLearned ?? "Not enough data"}</span>
                <span className="mkpi-sub">Practiced in SRS</span>
              </div>

              <div className="modal-kpi-box">
                <span className="mkpi-label">Cards Mastered</span>
                <span className="mkpi-val text-amber">{selectedLearner.cardsMastered ?? "Not enough data"}</span>
                <span className="mkpi-sub">Retained score >= 80%</span>
              </div>

              <div className="modal-kpi-box">
                <span className="mkpi-label">Study Time</span>
                <span className="mkpi-val">{selectedLearner.studyTimeFormatted || "Not enough data"}</span>
                <span className="mkpi-sub">Recorded time</span>
              </div>

              <div className="modal-kpi-box">
                <span className="mkpi-label">Current Streak</span>
                <span className="mkpi-val">{selectedLearner.streak ? `${selectedLearner.streak} days` : "0 days"}</span>
                <span className="mkpi-sub">Consistent study</span>
              </div>
            </div>

            {/* Performance Strengths & Weaknesses */}
            <div className="modal-areas-grid">
              {/* Strong Areas */}
              <div className="modal-area-card card-strong">
                <h4 className="area-title text-emerald">
                  <span>✓</span> Strong Areas
                </h4>
                {selectedLearner.strongAreas && selectedLearner.strongAreas.length > 0 ? (
                  <ul className="area-items-list">
                    {selectedLearner.strongAreas.map((area, i) => (
                      <li key={i} className="area-item-pill strong-pill">
                        {area}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="area-empty-text">Not enough data to determine strengths yet.</p>
                )}
              </div>

              {/* Weak Areas */}
              <div className="modal-area-card card-weak">
                <h4 className="area-title text-rose">
                  <span>⚠</span> Weak Areas
                </h4>
                {selectedLearner.weakAreas && selectedLearner.weakAreas.length > 0 ? (
                  <ul className="area-items-list">
                    {selectedLearner.weakAreas.map((area, i) => (
                      <li key={i} className="area-item-pill weak-pill">
                        {area}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="area-empty-text">No significant weak areas identified.</p>
                )}
              </div>
            </div>

            {/* Modal Actions */}
            <div className="modal-footer-row">
              <button
                type="button"
                className="btn-modal-close-action"
                onClick={() => setShowLearnerModal(false)}
              >
                Close Profile
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
