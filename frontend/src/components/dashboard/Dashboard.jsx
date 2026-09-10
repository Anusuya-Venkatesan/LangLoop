import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import api from "../../services/api";
import { useLanguage } from "../../utils/translations";

function Dashboard() {
  const navigate = useNavigate();
  const reduxUser = useSelector((state) => state.auth?.user);
  const { isTamil, t } = useLanguage();
  const role = reduxUser?.role || localStorage.getItem("role") || "";
  const isLinguist = role === "LINGUIST" || role === "ADMIN";

  const [username, setUsername] = useState("User");
  const [timeframe, setTimeframe] = useState("7d");
  const [stats, setStats] = useState({
    totalDecks: 0,
    totalFlashcards: 0,
    masteredCards: 0,
    dailyStreak: 0,
    retentionScore: 0,
    dueCount: 0,
    completedSessions: 0,
    accuracyRate: 0,
  });
  const [userSessions, setUserSessions] = useState([]);
  const [linguistStats, setLinguistStats] = useState(null);
  const [recentDecks, setRecentDecks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let resolvedName = reduxUser?.fullName || reduxUser?.name || reduxUser?.username;

    if (!resolvedName) {
      const storedUser = localStorage.getItem("user");
      if (storedUser) {
        try {
          const user = JSON.parse(storedUser);
          resolvedName = user.username || user.fullName || user.name;
        } catch (error) {
          console.error("Could not read stored user:", error);
        }
      }
    }

    if (!resolvedName) {
      const storedUsername = localStorage.getItem("username");
      if (storedUsername) {
        resolvedName = storedUsername;
      }
    }

    if (resolvedName) {
      const formatted = resolvedName.charAt(0).toUpperCase() + resolvedName.slice(1);
      setUsername(formatted);
    }

    loadDashboardData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadDashboardData = async () => {
    setLoading(true);
    let progressData = null;

    try {
      const response = await api.get("/analytics/progress");
      progressData = response?.data || {};
    } catch (error) {
      console.warn("Could not load /analytics/progress:", error);
    }

    // Load real study sessions for chart and accuracy stats
    let sessions = [];
    try {
      const sRes = await api.get("/study/sessions");
      sessions = Array.isArray(sRes.data)
        ? sRes.data
        : (sRes.data?.sessions || []);
    } catch (sessionErr) {
      try {
        const fallbackRes = await api.get("/study");
        const list = Array.isArray(fallbackRes.data) ? fallbackRes.data : [];
        const currentUserId = reduxUser?.id || reduxUser?.userId;
        const currentUsername = reduxUser?.username;
        sessions = list.filter((s) => {
          if (!s?.user) return true;
          if (currentUserId && s.user.id === currentUserId) return true;
          if (currentUsername && s.user.username === currentUsername) return true;
          return false;
        });
      } catch (e) {
        sessions = [];
      }
    }
    setUserSessions(sessions);

    // Calculate accuracy from real sessions
    let totalCardsReviewed = 0;
    let totalCorrectAnswers = 0;
    let avgAccuracy = 0;

    if (sessions.length > 0) {
      let accuracySum = 0;
      let accuracyCount = 0;
      sessions.forEach((s) => {
        totalCardsReviewed += (s.cardsReviewed || 0);
        totalCorrectAnswers += (s.correctAnswers || 0);
        if (s.accuracyRate !== null && s.accuracyRate !== undefined) {
          accuracySum += s.accuracyRate;
          accuracyCount++;
        }
      });
      avgAccuracy = accuracyCount > 0
        ? accuracySum / accuracyCount
        : (totalCardsReviewed > 0 ? (totalCorrectAnswers / totalCardsReviewed) * 100 : 0);
    }

    // Load decks
    let decksList = [];
    try {
      const dRes = await api.get("/decks");
      decksList = Array.isArray(dRes.data) ? dRes.data : dRes.data?.decks || [];
      setRecentDecks(decksList.slice(0, 4));
    } catch (err) {
      decksList = [];
    }

    const d = progressData || {};
    const decks = Array.isArray(d) ? d : d.decks || [];

    setStats((previous) => ({
      ...previous,
      totalDecks:
        d.totalDecks !== undefined
          ? d.totalDecks
          : (decksList.length || decks.length || 0),
      totalFlashcards:
        d.totalFlashcards !== undefined
          ? d.totalFlashcards
          : decksList.reduce((sum, deck) => sum + (deck.flashcards?.length || deck.cards?.length || 0), 0),
      masteredCards:
        d.masteredCards !== undefined
          ? d.masteredCards
          : (sessions.filter((s) => (s.accuracyRate || 0) >= 80).length || 0),
      dailyStreak:
        d.streak !== undefined
          ? d.streak
          : 0,
      retentionScore:
        d.retentionScore !== undefined
          ? d.retentionScore
          : (avgAccuracy > 0 ? avgAccuracy : 0),
      dueCount:
        d.dueCount !== undefined
          ? d.dueCount
          : 0,
      completedSessions:
        d.completedSessions !== undefined
          ? d.completedSessions
          : sessions.length,
      accuracyRate: Math.round(avgAccuracy),
    }));

    if (isLinguist) {
      try {
        const lRes = await api.get("/analytics/linguist");
        if (lRes?.data) {
          setLinguistStats(lRes.data);
        }
      } catch (err) {}
    }

    setLoading(false);
  };

  const handleStartSession = () => {
    const selectedDeckId = localStorage.getItem("selectedDeckId");
    navigate(selectedDeckId ? `/study/${selectedDeckId}` : "/study");
  };

  const handleViewDecks = () => {
    navigate("/decks");
  };

  const getChartData = () => {
    const dayMap = {
      1: { key: "Mon", label: "Mon", color: "purple", count: 0 },
      2: { key: "Tue", label: "Tue", color: "blue", count: 0 },
      3: { key: "Wed", label: "Wed", color: "purple", count: 0 },
      4: { key: "Thu", label: "Thu", color: "orange", count: 0 },
      5: { key: "Fri", label: "Fri", color: "purple", count: 0 },
      6: { key: "Sat", label: "Sat", color: "orange", count: 0 },
      0: { key: "Sun", label: "Sun", color: "blue", count: 0 },
    };

    const daysLimit = timeframe === "30d" ? 30 : (timeframe === "14d" ? 14 : 7);
    const now = new Date();
    const cutoff = new Date(now.getTime() - daysLimit * 24 * 60 * 60 * 1000);

    let totalCardsPracticed = 0;

    userSessions.forEach((session) => {
      const rawDate = session.sessionDate || session.startTime || session.createdAt;
      if (!rawDate) return;

      let sessionDate;
      if (Array.isArray(rawDate)) {
        sessionDate = new Date(rawDate[0], rawDate[1] - 1, rawDate[2]);
      } else {
        sessionDate = new Date(rawDate);
      }

      if (sessionDate >= cutoff) {
        const dayOfWeek = sessionDate.getDay();
        const reviewed = Number(session.cardsReviewed) || 0;
        if (dayMap[dayOfWeek]) {
          dayMap[dayOfWeek].count += reviewed;
          totalCardsPracticed += reviewed;
        }
      }
    });

    const orderedDays = [
      dayMap[1], // Mon
      dayMap[2], // Tue
      dayMap[3], // Wed
      dayMap[4], // Thu
      dayMap[5], // Fri
      dayMap[6], // Sat
      dayMap[0], // Sun
    ];

    const maxCount = Math.max(...orderedDays.map((d) => d.count), 0);
    const maxY = maxCount <= 10 ? 10 : Math.ceil(maxCount / 5) * 5;

    const daysWithHeights = orderedDays.map((d) => ({
      ...d,
      height: d.count > 0 && maxY > 0 ? `${Math.max(8, Math.round((d.count / maxY) * 100))}%` : "0%",
    }));

    const yTicks = [
      maxY,
      Math.round(maxY * 0.8),
      Math.round(maxY * 0.6),
      Math.round(maxY * 0.4),
      Math.round(maxY * 0.2),
      0,
    ];

    return {
      days: daysWithHeights,
      yTicks,
      totalCardsPracticed,
      hasActivity: totalCardsPracticed > 0,
    };
  };

  const chartData = getChartData();

  const retentionScore = Math.round(stats.retentionScore || 0);
  const cardMastery = stats.totalFlashcards > 0
    ? Math.min(100, Math.round((stats.masteredCards / stats.totalFlashcards) * 100))
    : (stats.masteredCards > 0 ? 100 : 0);
  const studyAccuracy = Math.round(stats.accuracyRate || 0);

  const progressCategories = [
    {
      name: isTamil ? "நினைவாற்றல் விகிதம்" : "Retention Rate",
      value: retentionScore,
      color: "purple",
    },
    {
      name: isTamil ? "அட்டை தேர்ச்சி" : "Card Mastery",
      value: cardMastery,
      color: "blue",
    },
    {
      name: isTamil ? "படிப்பு துல்லியம்" : "Study Accuracy",
      value: studyAccuracy,
      color: "orange",
    },
  ];

  return (
    <div className="dashboard-layout">
      {/* =====================================================
          2. LEFT SIDEBAR (180-200px)
      ===================================================== */}
      <aside className="dashboard-sidebar" aria-label="Sidebar navigation">
        <div className="sidebar-nav">
          <button
            type="button"
            className="sidebar-item active"
            onClick={() => navigate("/dashboard")}
          >
            <span className="sidebar-icon">📊</span>
            <span className="sidebar-text">{t.navDashboard}</span>
          </button>

          <button
            type="button"
            className="sidebar-item"
            onClick={handleViewDecks}
          >
            <span className="sidebar-icon">📚</span>
            <span className="sidebar-text">{t.navDecks}</span>
          </button>

          <button
            type="button"
            className="sidebar-item"
            onClick={handleStartSession}
          >
            <span className="sidebar-icon">⚡</span>
            <span className="sidebar-text">{t.navStudy}</span>
          </button>

          <button
            type="button"
            className="sidebar-item"
            onClick={() => navigate("/languages")}
          >
            <span className="sidebar-icon">🌐</span>
            <span className="sidebar-text">{isTamil ? "பாதைகள்" : "Tracks"}</span>
          </button>
        </div>

        <div className="sidebar-bottom">
          <div className="sidebar-quote-card">
            <span className="quote-star star-left">✨</span>
            <span className="quote-star star-right">⭐</span>
            <p className="sidebar-quote-text">
              {isTamil ? (
                <>
                  சிறு முயற்சிகள்
                  <br />
                  பெரும் வெற்றி
                </>
              ) : (
                <>
                  Small steps
                  <br />
                  build big fluency
                </>
              )}
            </p>
          </div>

          <div className="sidebar-wave-decor" aria-hidden="true">
            <svg
              viewBox="0 0 200 42"
              preserveAspectRatio="none"
              className="sidebar-wave-svg"
            >
              <defs>
                <linearGradient id="sbWaveGrad1" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#c084fc" stopOpacity="0.8" />
                  <stop offset="100%" stopColor="#f472b6" stopOpacity="0.8" />
                </linearGradient>
                <linearGradient id="sbWaveGrad2" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#a855f7" stopOpacity="0.5" />
                  <stop offset="100%" stopColor="#818cf8" stopOpacity="0.5" />
                </linearGradient>
              </defs>
              <path
                d="M0,22 C45,36 90,8 140,26 C170,36 190,16 200,18 L200,42 L0,42 Z"
                fill="url(#sbWaveGrad1)"
              />
              <path
                d="M0,30 C60,12 110,38 165,22 C185,16 195,24 200,24 L200,42 L0,42 Z"
                fill="url(#sbWaveGrad2)"
              />
            </svg>
          </div>
        </div>
      </aside>

      {/* =====================================================
          3. MAIN CONTENT AREA
      ===================================================== */}
      <main className="dashboard-main-content">
        {loading && (
          <div className="dashboard-loading-bar" role="status" aria-label="Loading dashboard data">
            <span className="dashboard-loading-pulse" />
          </div>
        )}

        {/* WELCOME GREETING BANNER */}
        <div className="dashboard-welcome-banner" style={{ marginBottom: "20px" }}>
          <h1 style={{ fontSize: "1.75rem", fontWeight: "700", color: "#111827", margin: "0 0 6px" }}>
            {t.dashWelcome(username)}
          </h1>
          <p style={{ color: "#4b5563", margin: 0, fontSize: "1rem" }}>
            {t.dashSubtitle}
          </p>
        </div>

        {/* =====================================================
            ROW 1: HERO CARD (~60%) + PROGRESS STATISTICS (~40%)
        ===================================================== */}
        <section className="dashboard-hero">
          {/* 5 & 6. HERO CARD WITH 3D SAAS ILLUSTRATION */}
          <div className="dashboard-hero-card">
            <div className="dashboard-hero-content">
              <span className="dashboard-eyebrow">
                <span className="eyebrow-pulse" />
                LANGLOOP · AI-POWERED PLATFORM
              </span>

              <h2 style={{ fontSize: "1.85rem", fontWeight: 800, lineHeight: 1.25, margin: "14px 0 16px" }}>
                {isTamil ? (
                  <>
                    புதிய மொழியைக் கற்று <br />
                    உங்கள் <span className="hero-gradient-text">எதிர்காலத்தை வளப்படுத்துங்கள்.</span>
                  </>
                ) : (
                  <>
                    Empower your future.
                    <br />
                    with a <span className="hero-gradient-text">new language.</span>
                  </>
                )}
              </h2>

              <p>
                {isTamil
                  ? "உங்கள் சொற்களஞ்சியத்தை வளர்த்து, தொடர்ந்து பயிற்சி செய்து, தனிப்பயனாக்கப்பட்ட படிப்புத் தொகுப்புகள் மூலம் உங்கள் முன்னேற்றத்தைக் கண்காணிக்கவும்."
                  : "Build your vocabulary, practice regularly, and track your progress with personalized language learning decks."}
              </p>

              <div className="dashboard-hero-actions">
                <button
                  type="button"
                  className="dashboard-primary-button"
                  onClick={handleStartSession}
                >
                  <span>{t.dashStartLearning}</span>
                  <span className="button-arrow">→</span>
                </button>

                <button
                  type="button"
                  className="dashboard-demo-button"
                  onClick={handleViewDecks}
                >
                  <span className="dashboard-play-icon">▶</span>
                  <span>{t.dashViewMyDecks}</span>
                </button>
              </div>
            </div>

            {/* 3D Stacked Books with Growing Plant Illustration */}
            <div className="hero-illustration-area" aria-hidden="true">
              <div className="hero-floating-particle particle-1">✨</div>
              <div className="hero-floating-particle particle-2">✦</div>
              <div className="hero-floating-particle particle-3">⭐</div>
              <div className="hero-floating-particle particle-4">●</div>

              <svg
                className="hero-3d-illustration"
                viewBox="0 0 280 260"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <defs>
                  {/* Book 1 (Bottom) Gradient */}
                  <linearGradient id="bookBottomGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#4f46e5" />
                    <stop offset="100%" stopColor="#3730a3" />
                  </linearGradient>
                  <linearGradient id="bookBottomPage" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#f8fafc" />
                    <stop offset="100%" stopColor="#e2e8f0" />
                  </linearGradient>

                  {/* Book 2 (Middle) Gradient */}
                  <linearGradient id="bookMidGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#8b5cf6" />
                    <stop offset="100%" stopColor="#6d28d9" />
                  </linearGradient>
                  <linearGradient id="bookMidPage" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#ffffff" />
                    <stop offset="100%" stopColor="#ede9fe" />
                  </linearGradient>

                  {/* Book 3 (Top Open Book) Gradient */}
                  <linearGradient id="bookTopCover" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#c084fc" />
                    <stop offset="100%" stopColor="#7c3aed" />
                  </linearGradient>
                  <linearGradient id="bookPageLeft" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#f8fafc" />
                    <stop offset="100%" stopColor="#ffffff" />
                  </linearGradient>
                  <linearGradient id="bookPageRight" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#ffffff" />
                    <stop offset="100%" stopColor="#f1f5f9" />
                  </linearGradient>

                  {/* Sprout & Plant Gradients */}
                  <linearGradient id="stemGrad" x1="0%" y1="100%" x2="0%" y2="0%">
                    <stop offset="0%" stopColor="#059669" />
                    <stop offset="100%" stopColor="#10b981" />
                  </linearGradient>
                  <linearGradient id="leafGrad1" x1="0%" y1="100%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#059669" />
                    <stop offset="50%" stopColor="#10b981" />
                    <stop offset="100%" stopColor="#34d399" />
                  </linearGradient>
                  <linearGradient id="leafGrad2" x1="100%" y1="100%" x2="0%" y2="0%">
                    <stop offset="0%" stopColor="#047857" />
                    <stop offset="50%" stopColor="#059669" />
                    <stop offset="100%" stopColor="#6ee7b7" />
                  </linearGradient>

                  {/* Floating Card Gradient */}
                  <linearGradient id="cardGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#ffffff" />
                    <stop offset="100%" stopColor="#f3e8ff" />
                  </linearGradient>

                  {/* Shadow Filter */}
                  <filter id="glowShadow" x="-20%" y="-20%" width="140%" height="140%">
                    <feDropShadow dx="0" dy="10" stdDeviation="12" floodColor="#7c3aed" floodOpacity="0.25" />
                  </filter>
                  <filter id="softShadow" x="-10%" y="-10%" width="120%" height="120%">
                    <feDropShadow dx="0" dy="8" stdDeviation="8" floodColor="#0f172a" floodOpacity="0.12" />
                  </filter>
                </defs>

                {/* Ground Glow */}
                <ellipse cx="140" cy="225" rx="100" ry="22" fill="#7c3aed" opacity="0.1" filter="url(#glowShadow)" />

                {/* ===== BOTTOM BOOK (Isometric SaaS Book) ===== */}
                <g filter="url(#softShadow)">
                  {/* Book spine & bottom cover */}
                  <path d="M45,188 L140,225 L235,188 L235,174 L140,211 L45,174 Z" fill="url(#bookBottomGrad)" />
                  {/* Pages edge */}
                  <path d="M48,172 L140,208 L232,172 L232,164 L140,200 L48,164 Z" fill="url(#bookBottomPage)" stroke="#cbd5e1" strokeWidth="0.5" />
                  {/* Top cover */}
                  <path d="M45,164 L140,201 L235,164 L140,128 Z" fill="url(#bookBottomGrad)" opacity="0.95" />
                </g>

                {/* ===== MIDDLE BOOK (Slightly rotated / offset) ===== */}
                <g filter="url(#softShadow)">
                  {/* Spine & cover */}
                  <path d="M55,160 L145,195 L225,158 L225,146 L145,183 L55,148 Z" fill="url(#bookMidGrad)" />
                  {/* Pages edge */}
                  <path d="M57,146 L145,181 L223,146 L223,138 L145,173 L57,138 Z" fill="url(#bookMidPage)" stroke="#ddd6fe" strokeWidth="0.5" />
                  {/* Top cover */}
                  <path d="M55,138 L145,173 L225,138 L135,105 Z" fill="url(#bookMidGrad)" />
                  {/* Bookmark ribbon */}
                  <path d="M195,147 L204,166 L197,162 L190,166 L195,147 Z" fill="#ec4899" />
                </g>

                {/* ===== TOP OPEN BOOK ===== */}
                <g filter="url(#softShadow)">
                  {/* Spine base */}
                  <path d="M70,132 Q135,146 200,132 L200,126 Q135,140 70,126 Z" fill="url(#bookTopCover)" />
                  {/* Left Page (Curved open page) */}
                  <path d="M70,126 Q102,118 135,134 L135,138 Q102,122 70,130 Z" fill="url(#bookPageLeft)" stroke="#e2e8f0" strokeWidth="0.5" />
                  <path d="M72,124 C98,114 116,118 135,133 C116,128 98,124 72,128 Z" fill="#f8fafc" />
                  {/* Right Page (Curved open page) */}
                  <path d="M135,134 Q168,118 200,126 L200,130 Q168,122 135,138 Z" fill="url(#bookPageRight)" stroke="#e2e8f0" strokeWidth="0.5" />
                  <path d="M135,133 C154,118 172,114 198,124 C172,124 154,128 135,133 Z" fill="#f8fafc" />
                  {/* Center spine shadow */}
                  <line x1="135" y1="133" x2="135" y2="140" stroke="#7c3aed" strokeWidth="2" strokeLinecap="round" />
                </g>

                {/* ===== SPROUTING GROWING PLANT (EMERGING FROM CENTER) ===== */}
                <g filter="url(#glowShadow)">
                  {/* Sprout Stem */}
                  <path
                    d="M135,133 Q133,105 137,80 Q139,65 142,52"
                    stroke="url(#stemGrad)"
                    strokeWidth="4"
                    strokeLinecap="round"
                    fill="none"
                  />
                  {/* Secondary small stem */}
                  <path
                    d="M136,102 Q125,92 116,88"
                    stroke="url(#stemGrad)"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    fill="none"
                  />
                  <path
                    d="M138,82 Q148,74 158,70"
                    stroke="url(#stemGrad)"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    fill="none"
                  />

                  {/* Left Leaf */}
                  <path
                    d="M116,88 C102,86 94,74 98,62 C110,64 122,76 116,88 Z"
                    fill="url(#leafGrad1)"
                    filter="url(#softShadow)"
                  />
                  <path d="M116,88 Q108,76 100,67" stroke="#34d399" strokeWidth="1" fill="none" opacity="0.7" />

                  {/* Right Leaf */}
                  <path
                    d="M158,70 C172,66 180,54 176,42 C164,44 152,56 158,70 Z"
                    fill="url(#leafGrad2)"
                    filter="url(#softShadow)"
                  />
                  <path d="M158,70 Q166,58 174,49" stroke="#6ee7b7" strokeWidth="1" fill="none" opacity="0.7" />

                  {/* Top Fresh Bud */}
                  <path
                    d="M142,52 C136,40 144,30 142,24 C140,30 148,40 142,52 Z"
                    fill="url(#leafGrad1)"
                  />
                  <circle cx="142" cy="24" r="3" fill="#6ee7b7" />
                </g>

                {/* ===== FLOATING FLASHCARD 1 (Aa Card) ===== */}
                <g filter="url(#glowShadow)" transform="translate(190, 65) rotate(12)">
                  <rect x="0" y="0" width="46" height="58" rx="8" fill="url(#cardGrad)" stroke="#c084fc" strokeWidth="1.5" />
                  <text x="23" y="32" fontFamily="sans-serif" fontSize="18" fontWeight="800" fill="#7c3aed" textAnchor="middle">Aa</text>
                  <circle cx="34" cy="46" r="3" fill="#ec4899" />
                  <circle cx="12" cy="14" r="2" fill="#38bdf8" />
                </g>

                {/* ===== FLOATING FLASHCARD 2 (Language Card) ===== */}
                <g filter="url(#softShadow)" transform="translate(35, 95) rotate(-14)">
                  <rect x="0" y="0" width="42" height="52" rx="7" fill="#ffffff" stroke="#93c5fd" strokeWidth="1.5" />
                  <text x="21" y="28" fontFamily="sans-serif" fontSize="15" fontWeight="700" fill="#2563eb" textAnchor="middle">文</text>
                  <circle cx="21" cy="40" r="2.5" fill="#10b981" />
                </g>
              </svg>
            </div>
          </div>

          {/* =====================================================
              7. PROGRESS STATISTICS CARD (EQUAL VERTICAL HEIGHT)
          ===================================================== */}
          <div className="dashboard-progress-card">
            <div className="dashboard-progress-header">
              <div>
                <span className="dashboard-card-label">PROGRESS STATISTICS</span>
                <h2 className="progress-big-number">
                  {retentionScore > 0 ? `${retentionScore}%` : "0%"}
                </h2>
              </div>

              <span className="dashboard-progress-small">
                {isTamil ? (
                  <>
                    நினைவாற்றல்
                    <br />
                    மதிப்பெண்
                  </>
                ) : (
                  <>
                    Retention
                    <br />
                    Score
                  </>
                )}
              </span>
            </div>

            {/* Meaningful project categories */}
            <div className="dashboard-progress-bars-section">
              {progressCategories.map((item) => (
                <div className="progress-bar-row" key={item.name}>
                  <div className="progress-bar-label-group">
                    <span className="progress-category-name">
                      {item.name} — {item.value}%
                    </span>
                    <span className="progress-percent-tag">{item.value}%</span>
                  </div>
                  <div className="dashboard-progress-bar">
                    <span
                      className={`dashboard-progress-fill ${item.color}`}
                      style={{ width: `${item.value}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="progress-card-divider" />

            {/* Three mini cards horizontally */}
            <div className="dashboard-mini-stats">
              <div className="dashboard-mini-stat">
                <div className="dashboard-mini-icon purple">✓</div>
                <strong>{stats.totalDecks}</strong>
                <span>{isTamil ? "தொகுப்புகள்" : "Decks"}</span>
                <small>{isTamil ? "மொத்தம்" : "total"}</small>
              </div>

              <div className="dashboard-mini-stat">
                <div className="dashboard-mini-icon blue">✓</div>
                <strong>{stats.masteredCards}</strong>
                <span>{isTamil ? "அட்டைகள்" : "Cards"}</span>
                <small>{isTamil ? "தேர்ச்சி" : "mastered"}</small>
              </div>

              <div className="dashboard-mini-stat">
                <div className="dashboard-mini-icon orange">★</div>
                <strong>{stats.dailyStreak}</strong>
                <span>{isTamil ? "நாட்கள்" : "Days"}</span>
                <small>{isTamil ? "தொடர்" : "streak"}</small>
              </div>
            </div>
          </div>
        </section>

        {/* =====================================================
            8. SECOND ROW — STATISTICS (3 EQUAL-WIDTH CARDS)
        ===================================================== */}
        <section className="dashboard-stats">
          {/* 9. TOTAL DECKS CARD */}
          <div
            className="dashboard-stat-card purple-accent"
            onClick={handleViewDecks}
            role="button"
            tabIndex={0}
          >
            <div className="stat-card-left">
              <div className="dashboard-stat-icon purple">
                <svg
                  width="26"
                  height="26"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                  <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                </svg>
              </div>

              <div className="stat-card-text">
                <span className="stat-label">{t.dashTotalDecks}</span>
                <strong className="stat-value">{stats.totalDecks}</strong>
                <p className="stat-support-text">
                  {isTamil ? "கற்றல் தொகுப்புகளை உருவாக்கி நிர்வகிக்கவும்" : "Create and manage your learning decks"}
                </p>
              </div>
            </div>

            <button
              type="button"
              className="stat-circle-arrow"
              aria-label="View Total Decks"
            >
              →
            </button>

            <div className="stat-card-wave wave-purple" aria-hidden="true" />
          </div>

          {/* 10. MASTERED CARDS CARD */}
          <div
            className="dashboard-stat-card blue-accent"
            onClick={handleStartSession}
            role="button"
            tabIndex={0}
          >
            <div className="stat-card-left">
              <div className="dashboard-stat-icon blue">
                <svg
                  width="26"
                  height="26"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              </div>

              <div className="stat-card-text">
                <span className="stat-label">{t.dashMasteredCards}</span>
                <strong className="stat-value">{stats.masteredCards}</strong>
                <p className="stat-support-text">
                  {isTamil ? "சிறந்த முன்னேற்றம்!" : "Keep up the great work!"}
                </p>
              </div>
            </div>

            <button
              type="button"
              className="stat-circle-arrow"
              aria-label="View Mastered Cards"
            >
              →
            </button>

            <div className="stat-card-wave wave-blue" aria-hidden="true" />
          </div>

          {/* 11. DAILY STREAK CARD */}
          <div
            className="dashboard-stat-card orange-accent"
            onClick={handleStartSession}
            role="button"
            tabIndex={0}
          >
            <div className="stat-card-left">
              <div className="dashboard-stat-icon orange">
                <svg
                  width="26"
                  height="26"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 3.5z" />
                </svg>
              </div>

              <div className="stat-card-text">
                <span className="stat-label">{t.dashDailyStreak}</span>
                <div className="stat-value-with-unit">
                  <strong className="stat-value">{stats.dailyStreak}</strong>
                  <span className="stat-unit">{isTamil ? "நாட்கள்" : "Days"}</span>
                </div>
                <p className="stat-support-text">
                  {isTamil ? "தொடர்ந்து பயிற்சி செய்யுங்கள்!" : "Stay consistent, build your streak!"}
                </p>
              </div>
            </div>

            <button
              type="button"
              className="stat-circle-arrow"
              aria-label="View Daily Streak"
            >
              →
            </button>

            <div className="stat-card-wave wave-orange" aria-hidden="true" />
          </div>
        </section>

        {/* =====================================================
            12. THIRD ROW (LEARNING PROGRESS 50% + 2 ACTION CARDS 25% EACH)
        ===================================================== */}
        <section className="dashboard-lower-grid">
          {/* 13. LEARNING PROGRESS CARD (50%) */}
          <div className="dashboard-workload-card">
            <div className="dashboard-section-header">
              <div>
                <div className="chart-header-title-row">
                  <h2>{isTamil ? "கற்றல் முன்னேற்றம்" : "Learning Progress"}</h2>
                  <span className="chart-metric-pill">Cards Practiced</span>
                </div>
                <p>
                  Cards Practiced •{" "}
                  {isTamil
                    ? "சமீபத்திய கற்றல் செயல்பாடு"
                    : "Your recent learning activity"}
                </p>
              </div>

              <div className="dashboard-timeframe-wrapper">
                <select
                  className="dashboard-timeframe-selector"
                  value={timeframe}
                  onChange={(e) => setTimeframe(e.target.value)}
                  aria-label="Select timeframe"
                >
                  <option value="7d">
                    {isTamil ? "கடந்த 7 நாட்கள்" : "Last 7 days"}
                  </option>
                  <option value="14d">
                    {isTamil ? "கடந்த 14 நாட்கள்" : "Last 14 days"}
                  </option>
                  <option value="30d">
                    {isTamil ? "கடந்த 30 நாட்கள்" : "Last 30 days"}
                  </option>
                </select>
              </div>
            </div>

            <div className="dashboard-chart">
              <div className="dashboard-chart-y">
                <span className="chart-y-metric-title">Cards</span>
                <span>{chartData.yTicks[0]}</span>
                <span>{chartData.yTicks[1]}</span>
                <span>{chartData.yTicks[2]}</span>
                <span>{chartData.yTicks[3]}</span>
                <span>{chartData.yTicks[4]}</span>
                <span>0</span>
              </div>

              <div className="dashboard-chart-area">
                <div className="dashboard-chart-lines" aria-hidden="true">
                  <span />
                  <span />
                  <span />
                  <span />
                  <span />
                </div>

                {!chartData.hasActivity && (
                  <div className="dashboard-chart-empty-overlay">
                    <span className="chart-empty-icon">📊</span>
                    <p className="chart-empty-text">No study activity yet</p>
                    <button
                      type="button"
                      className="chart-empty-action-btn"
                      onClick={handleStartSession}
                    >
                      {isTamil ? "பயிலத் தொடங்கு" : "Start Studying"}
                    </button>
                  </div>
                )}

                {/* Days strictly: Mon, Tue, Wed, Thu, Fri, Sat, Sun */}
                <div
                  className={`dashboard-bars ${
                    !chartData.hasActivity ? "faded" : ""
                  }`}
                >
                  {chartData.days.map((day) => (
                    <div className="dashboard-bar-column" key={day.key}>
                      <div
                        className={`dashboard-bar ${day.color} bar-${day.key.toLowerCase()}`}
                        style={{ height: day.height }}
                        data-value={`${day.count} cards`}
                        title={`${day.label}: ${day.count} cards practiced`}
                      />
                      <span>{day.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* 14. BUILD YOUR VOCABULARY CARD (25%) */}
          <div className="dashboard-learning-card">
            <div className="action-card-top">
              <span className="dashboard-learning-time">START LEARNING</span>
              <h3>
                Build your
                <br />
                vocabulary
              </h3>
              <p className="action-card-desc">
                Learn new words, expand your knowledge, and improve your
                language skills.
              </p>
            </div>

            {/* Floating Flashcard / Aa Illustration */}
            <div className="action-card-illustration" aria-hidden="true">
              <div className="floating-vocab-card">
                <span className="vocab-card-letter">Aa</span>
                <span className="vocab-sparkle vs-1">✨</span>
                <span className="vocab-sparkle vs-2">★</span>
              </div>
            </div>

            <div className="dashboard-learning-footer">
              <button
                type="button"
                className="dashboard-quick-button"
                onClick={handleViewDecks}
                aria-label="Start building vocabulary"
              >
                →
              </button>
            </div>
          </div>

          {/* 15. PRACTICE YOUR CARDS CARD (25%) */}
          <div className="dashboard-quick-card">
            <div className="action-card-top">
              <span className="dashboard-learning-time">QUICK STUDY</span>
              <h3>
                Practice
                <br />
                your cards
              </h3>
              <p className="action-card-desc">
                Review your flashcards and strengthen your memory with smart
                repetition.
              </p>
              <span className="dashboard-level blue">
                {stats.totalDecks} DECKS
              </span>
            </div>

            {/* Floating Flashcard Illustration */}
            <div className="action-card-illustration" aria-hidden="true">
              <div className="floating-practice-card card-back" />
              <div className="floating-practice-card card-front">
                <span className="practice-card-icon">⚡</span>
              </div>
            </div>

            <div className="dashboard-quick-footer">
              <button
                type="button"
                className="dashboard-quick-button"
                onClick={handleStartSession}
                aria-label="Start quick study session"
              >
                →
              </button>
            </div>
          </div>
        </section>

        {/* LINGUIST OVERVIEW (IF LINGUIST/ADMIN) */}
        {isLinguist && linguistStats && (
          <section className="dashboard-stats" style={{ marginBottom: "28px" }}>
            <div className="dashboard-stat-card purple-accent" onClick={() => navigate("/languages")}>
              <div className="stat-card-left">
                <div className="dashboard-stat-icon purple">🌐</div>
                <div className="stat-card-text">
                  <span className="stat-label">{t.dashTracksManaged}</span>
                  <strong className="stat-value">{linguistStats.tracksCount || 0}</strong>
                  <p className="stat-support-text">
                    {isTamil ? "தேர்ந்தெடுக்கப்பட்ட மொழிக் கற்றல் பாதைகள்" : "Curated language learning pathways"}
                  </p>
                </div>
              </div>
            </div>

            <div className="dashboard-stat-card blue-accent" onClick={handleViewDecks}>
              <div className="stat-card-left">
                <div className="dashboard-stat-icon blue">📚</div>
                <div className="stat-card-text">
                  <span className="stat-label">{t.dashTotalDecks}</span>
                  <strong className="stat-value">{linguistStats.totalDecks || 0}</strong>
                  <p className="stat-support-text">
                    {isTamil ? "அனைத்துப் பாதைகளிலும் உருவாக்கப்பட்டவை" : "Created across all tracks"}
                  </p>
                </div>
              </div>
            </div>

            <div className="dashboard-stat-card orange-accent">
              <div className="stat-card-left">
                <div className="dashboard-stat-icon orange">🎯</div>
                <div className="stat-card-text">
                  <span className="stat-label">{t.dashAvgAccuracy}</span>
                  <strong className="stat-value">{linguistStats.averageAccuracy || 0}%</strong>
                  <p className="stat-support-text">
                    {isTamil ? "கற்பவர்களின் நிறைவு விகிதம்" : "Learner completion rate"}
                  </p>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* DECK PROGRESS SECTION */}
        <section className="dashboard-workload-card" style={{ marginBottom: "28px" }}>
          <div className="dashboard-section-header">
            <div>
              <h2>{t.dashStudyProgress}</h2>
              <p>{t.dashContinueWhere}</p>
            </div>
            <button
              type="button"
              className="study-nav-button"
              onClick={handleViewDecks}
              style={{ fontSize: "0.85rem", padding: "6px 12px" }}
            >
              {t.dashViewAllDecks}
            </button>
          </div>

          {recentDecks.length === 0 && stats.totalDecks === 0 ? (
            <div style={{ textAlign: "center", padding: "30px 20px" }}>
              <p className="deck-empty-text" style={{ color: "#6b7280", fontSize: "0.95rem" }}>
                Start studying a deck to see your progress here.
              </p>
              <button
                type="button"
                className="dashboard-primary-button"
                style={{ marginTop: "12px", display: "inline-block" }}
                onClick={handleViewDecks}
              >
                Browse Decks
              </button>
            </div>
          ) : (
            <div className="study-available-decks-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: "16px", marginTop: "16px" }}>
              {recentDecks.map((d) => (
                <div key={d.id} className="study-deck-choice-card" style={{ padding: "16px", borderRadius: "10px", border: "1px solid #e5e7eb", background: "#fafafa" }}>
                  <h4 style={{ margin: "0 0 6px 0", fontSize: "1rem" }}>{d.title}</h4>
                  <p style={{ margin: "0 0 12px 0", fontSize: "0.85rem", color: "#6b7280" }}>
                    {d.flashcards?.length || d.cards?.length || 0} cards
                  </p>
                  <button
                    type="button"
                    className="study-deck-button"
                    onClick={() => navigate(`/study/${d.id}`)}
                    style={{ width: "100%", padding: "8px", fontSize: "0.85rem" }}
                  >
                    ▶ Study Now
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* =====================================================
            16. BOTTOM DECORATION
        ===================================================== */}
        <section className="dashboard-bottom-banner">
          <div className="bottom-banner-left">
            <span className="banner-sparkle">✨</span>
            <span className="banner-slogan">
              Better skills. Brighter opportunities. —{" "}
              <strong>LangLoop</strong>
            </span>
          </div>

          <div className="bottom-banner-right">
            <span className="keep-going-text">Keep going!</span>
            <span className="banner-star">⭐</span>
          </div>
        </section>
      </main>
    </div>
  );
}

export default Dashboard;