import React, { useState, useEffect, useMemo, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import api from "../../services/api";
import { useLanguage } from "../../utils/translations";
import mountainLakeBg from "../../assets/images/mountain_lake_study.jpg";
import "./Languages.css";

// Flag mapping for ISO codes and language names
const ISO_FLAG_MAP = {
  en: "🇬🇧",
  ja: "🇯🇵",
  ko: "🇰🇷",
  fr: "🇫🇷",
  de: "🇩🇪",
  es: "🇪🇸",
  it: "🇮🇹",
  ta: "🇮🇳",
  zh: "🇨🇳",
  ru: "🇷🇺",
  pt: "🇵🇹",
  hi: "🇮🇳",
  ar: "🇸🇦",
  nl: "🇳🇱",
  tr: "🇹🇷",
  el: "🇬🇷",
  sv: "🇸🇪",
  pl: "🇵🇱",
  vi: "🇻🇳",
  th: "🇹🇭",
};

export const getLanguageFlag = (isoCode = "", name = "") => {
  const code = (isoCode || "").toLowerCase().trim();
  if (ISO_FLAG_MAP[code]) return ISO_FLAG_MAP[code];

  const n = (name || "").toLowerCase();
  if (n.includes("english")) return "🇬🇧";
  if (n.includes("japan")) return "🇯🇵";
  if (n.includes("korean")) return "🇰🇷";
  if (n.includes("french") || n.includes("français")) return "🇫🇷";
  if (n.includes("german") || n.includes("deutsch")) return "🇩🇪";
  if (n.includes("spanish") || n.includes("español")) return "🇪🇸";
  if (n.includes("italian")) return "🇮🇹";
  if (n.includes("tamil")) return "🇮🇳";
  if (n.includes("chinese")) return "🇨🇳";
  if (n.includes("russian")) return "🇷🇺";
  if (n.includes("portuguese")) return "🇵🇹";
  if (n.includes("hindi")) return "🇮🇳";
  if (n.includes("arabic")) return "🇸🇦";
  return "🌐";
};

export const formatLevelDisplay = (rawLevel) => {
  if (!rawLevel) return "Beginner";
  const s = String(rawLevel).toUpperCase();
  if (s.includes("ADVANCE")) return "Advanced";
  if (s.includes("INTERMED")) return "Intermediate";
  if (s.includes("ELEMENT")) return "Elementary";
  if (s.includes("BEGIN") || s.includes("BASIC")) return "Beginner";
  return rawLevel.charAt(0).toUpperCase() + rawLevel.slice(1).toLowerCase();
};

export const mapLevelToBackend = (level) => {
  const s = String(level || "").toUpperCase();
  if (s === "ADVANCED") return "ADVANCED";
  if (s === "INTERMEDIATE") return "INTERMEDIATE";
  if (s === "ELEMENTARY") return "BEGINNER";
  return "BEGINNER";
};

/**
 * Languages: Dedicated User Languages Management Page
 * Focuses exclusively on the user's LEARNING LANGUAGES.
 * Strictly separates Native Language from Learning Languages.
 */
export default function Languages({ onSwitchToTracks }) {
  const navigate = useNavigate();
  const reduxUser = useSelector((state) => state.auth?.user);
  const { isTamil, language: uiNativeLanguage } = useLanguage();

  // Authentication & Role Detection
  let storedUser = null;
  try {
    const raw = localStorage.getItem("user");
    if (raw) storedUser = JSON.parse(raw);
  } catch (e) {
    storedUser = null;
  }

  const role = (
    reduxUser?.role ||
    storedUser?.role ||
    localStorage.getItem("role") ||
    localStorage.getItem("langloop_role") ||
    "LEARNER"
  ).toUpperCase();

  const isLinguist = role.includes("LINGUIST");
  const isAdmin = role.includes("ADMIN");

  const rawUsername =
    reduxUser?.username ||
    storedUser?.username ||
    localStorage.getItem("username") ||
    "learner";

  // Native Language Determination (The language the user already knows, e.g. Tamil)
  const nativeLanguage = (
    uiNativeLanguage ||
    reduxUser?.nativeLanguage ||
    storedUser?.nativeLanguage ||
    localStorage.getItem("langloop_native_language") ||
    "Tamil"
  ).trim();

  // Data State
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [tracks, setTracks] = useState([]);
  const [decks, setDecks] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [retentionMetrics, setRetentionMetrics] = useState([]);
  const [enrolledList, setEnrolledList] = useState([]);
  const [currentLangName, setCurrentLangName] = useState("");

  // Linguist Tab Switch State (if linguist visits /languages)
  const [linguistViewMode, setLinguistViewMode] = useState("learning"); // "learning" | "tracks"

  // Modal State for "Add Language"
  const [showAddModal, setShowAddModal] = useState(false);
  const [modalStep, setModalStep] = useState(1); // 1: Choose Language, 2: Select Level
  const [selectedLangForAdd, setSelectedLangForAdd] = useState(null);
  const [selectedLevelForAdd, setSelectedLevelForAdd] = useState("Beginner");
  const [modalError, setModalError] = useState("");
  const [modalSuccess, setModalSuccess] = useState("");

  // Redirect admin to admin dashboard languages
  useEffect(() => {
    if (isAdmin) {
      navigate("/admin/languages", { replace: true });
    }
  }, [isAdmin, navigate]);

  // Load All Relevant Backend Data
  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [langRes, deckRes, sessionRes, retRes] = await Promise.all([
        api.get("/languages").catch(() => ({ data: [] })),
        api.get("/decks").catch(() => ({ data: [] })),
        api.get("/study/sessions").catch(() => api.get("/study").catch(() => ({ data: [] }))),
        api.get("/retention").catch(() => ({ data: [] })),
      ]);

      const backendTracks = Array.isArray(langRes.data)
        ? langRes.data
        : langRes.data?.languages || langRes.data?.tracks || [];
      const backendDecks = Array.isArray(deckRes.data)
        ? deckRes.data
        : deckRes.data?.decks || [];
      const backendSessions = Array.isArray(sessionRes.data)
        ? sessionRes.data
        : sessionRes.data?.sessions || [];
      const backendRetention = Array.isArray(retRes.data)
        ? retRes.data
        : [];

      setTracks(backendTracks);
      setDecks(backendDecks);
      setSessions(backendSessions);
      setRetentionMetrics(backendRetention);

      // Determine Enrolled Learning Languages
      const nativeNorm = nativeLanguage.toLowerCase();
      const userKey = rawUsername ? `langloop_enrolled_languages_${rawUsername}` : null;
      let saved = [];
      try {
        const rawSaved = (userKey && localStorage.getItem(userKey)) ||
          localStorage.getItem("langloop_enrolled_languages");
        if (rawSaved) saved = JSON.parse(rawSaved);
      } catch (e) {
        saved = [];
      }
      if (!Array.isArray(saved)) saved = [];

      const enrolledMap = new Map();

      // Helper to add learning language candidate (excludes native language!)
      const addCandidate = (candidate) => {
        if (!candidate) return;
        const name = (candidate.languageName || candidate.name || "").trim();
        if (!name) return;
        if (name.toLowerCase() === nativeNorm) return; // STRICT EXCLUSION OF NATIVE LANGUAGE

        const key = name.toLowerCase();
        if (!enrolledMap.has(key)) {
          enrolledMap.set(key, {
            languageName: name,
            isoCode: candidate.isoCode || "en",
            level: candidate.level || candidate.proficiencyLevel || candidate.difficultyLevel || "Beginner",
          });
        } else {
          const existing = enrolledMap.get(key);
          if (candidate.level && !existing.level) {
            existing.level = candidate.level;
          }
          if (candidate.isoCode && !existing.isoCode) {
            existing.isoCode = candidate.isoCode;
          }
        }
      };

      // 1. Add saved languages from localStorage
      saved.forEach(addCandidate);

      // 2. Add profile learningLanguage from user data
      const profileLearning =
        reduxUser?.learningLanguage ||
        storedUser?.learningLanguage ||
        localStorage.getItem("langloop_learning_language") ||
        localStorage.getItem("learningLanguage");

      if (profileLearning && profileLearning.toLowerCase() !== nativeNorm) {
        const matchingTrack = backendTracks.find(
          (t) => (t.languageName || t.name || "").toLowerCase() === profileLearning.toLowerCase()
        );
        addCandidate({
          languageName: profileLearning,
          isoCode: matchingTrack?.isoCode || (profileLearning.toLowerCase() === "english" ? "en" : ""),
          level: matchingTrack?.proficiencyLevel || "Beginner",
        });
      }

      // 3. Add learning languages from decks the user has or studied
      backendDecks.forEach((d) => {
        const dLangName = d.language?.languageName || d.language?.name || d.languageName;
        if (dLangName && dLangName.toLowerCase() !== nativeNorm) {
          addCandidate({
            languageName: dLangName,
            isoCode: d.language?.isoCode || "",
            level: d.language?.proficiencyLevel || d.difficultyLevel || "Beginner",
          });
        }
      });

      const list = Array.from(enrolledMap.values());
      setEnrolledList(list);

      // Determine Current Learning Language
      const explicitCurrent =
        localStorage.getItem("langloop_current_learning_language") ||
        localStorage.getItem("langloop_learning_language") ||
        reduxUser?.learningLanguage ||
        storedUser?.learningLanguage;

      if (explicitCurrent && list.some((l) => l.languageName.toLowerCase() === explicitCurrent.toLowerCase())) {
        const matched = list.find((l) => l.languageName.toLowerCase() === explicitCurrent.toLowerCase());
        setCurrentLangName(matched.languageName);
      } else if (list.length > 0) {
        setCurrentLangName(list[0].languageName);
        localStorage.setItem("langloop_current_learning_language", list[0].languageName);
      } else {
        setCurrentLangName("");
      }
    } catch (err) {
      console.error("Failed to load user languages data:", err);
      setError("Unable to load your languages.");
    } finally {
      setLoading(false);
    }
  }, [nativeLanguage, rawUsername, reduxUser, storedUser]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Compute Real Metrics for a Given Language
  const getLanguageMetrics = useCallback(
    (langItem) => {
      const langKey = langItem.languageName.toLowerCase();

      // Decks belonging to this language
      const matchingDecks = decks.filter((d) => {
        const dName = d.language?.languageName || d.language?.name || d.languageName || "";
        return dName.toLowerCase() === langKey;
      });

      const totalLessons = matchingDecks.length;
      const totalCards = matchingDecks.reduce(
        (sum, d) => sum + (d.flashcards?.length || d.cards?.length || d.flashcardCount || 0),
        0
      );

      const deckIdSet = new Set(matchingDecks.map((d) => d.id).filter(Boolean));

      // User sessions for these decks
      const matchingSessions = sessions.filter((s) => {
        const dId = s.deck?.id || s.deckId;
        if (dId && deckIdSet.has(dId)) return true;
        const sLangName = s.deck?.language?.languageName || s.deck?.languageName || "";
        return sLangName.toLowerCase() === langKey;
      });

      const completedLessons = new Set(
        matchingSessions.map((s) => s.deck?.id || s.deckId).filter(Boolean)
      ).size;

      const totalCardsReviewed = matchingSessions.reduce(
        (sum, s) => sum + (s.cardsReviewed || s.totalCardsReviewed || 0),
        0
      );

      // Retention metrics for cards in this language
      const cardIdSet = new Set(
        matchingDecks
          .flatMap((d) => (d.flashcards || d.cards || []).map((c) => c.id))
          .filter(Boolean)
      );

      const matchingRetention = retentionMetrics.filter((m) => {
        const cid = m.flashcard?.id || m.flashcardId;
        return cid && cardIdSet.has(cid);
      });

      const masteredFromRetention = matchingRetention.filter(
        (m) => (m.masteryLevel || "").toUpperCase() === "MASTERED" || (m.retentionScore || 0) >= 80
      ).length;

      const masteredCards =
        masteredFromRetention > 0
          ? masteredFromRetention
          : matchingSessions.filter((s) => (s.accuracyRate || 0) >= 80).length;

      // Progress Percentage
      let progressPct = 0;
      if (totalCards > 0) {
        if (masteredCards > 0 || matchingRetention.length > 0) {
          progressPct = Math.min(
            100,
            Math.round(((masteredCards + matchingRetention.length) / (totalCards * 2)) * 100)
          );
        } else if (totalCardsReviewed > 0) {
          progressPct = Math.min(100, Math.round((totalCardsReviewed / totalCards) * 100));
        }
      } else if (totalLessons > 0) {
        progressPct = Math.min(100, Math.round((completedLessons / totalLessons) * 100));
      }

      // Lessons or Cards text (real data only)
      let lessonsOrCardsText = null;
      if (totalLessons > 0) {
        lessonsOrCardsText = `${completedLessons} / ${totalLessons} lessons`;
      } else if (totalCards > 0) {
        lessonsOrCardsText = `${Math.min(totalCardsReviewed, totalCards)} / ${totalCards} cards`;
      }

      // Mastered cards line (ONLY if real data is available, otherwise omitted)
      let masteredText = null;
      if (masteredCards > 0) {
        masteredText = `${masteredCards} cards mastered`;
      }

      return {
        matchingDecks,
        totalLessons,
        totalCards,
        completedLessons,
        masteredCards,
        progressPct,
        lessonsOrCardsText,
        masteredText,
      };
    },
    [decks, sessions, retentionMetrics]
  );

  // Current Learning Language Object
  const currentLearningLanguage = useMemo(() => {
    if (!currentLangName || enrolledList.length === 0) return null;
    const found = enrolledList.find(
      (l) => l.languageName.toLowerCase() === currentLangName.toLowerCase()
    );
    if (!found) return null;
    const metrics = getLanguageMetrics(found);
    return {
      ...found,
      ...metrics,
    };
  }, [currentLangName, enrolledList, getLanguageMetrics]);

  // Available Languages from Backend for the Add Language Modal
  const availableLanguagesFromBackend = useMemo(() => {
    const nativeNorm = nativeLanguage.toLowerCase();
    const map = new Map();

    tracks.forEach((t) => {
      const name = (t.languageName || t.name || "").trim();
      if (!name || name.toLowerCase() === nativeNorm) return; // Exclude Native Language
      const key = name.toLowerCase();
      if (!map.has(key)) {
        map.set(key, {
          languageName: name,
          isoCode: t.isoCode || "",
          levels: [t.proficiencyLevel || t.difficultyLevel || "BEGINNER"],
        });
      } else {
        const item = map.get(key);
        const lvl = t.proficiencyLevel || t.difficultyLevel || "BEGINNER";
        if (!item.levels.includes(lvl)) {
          item.levels.push(lvl);
        }
      }
    });

    // If backend tracks list is empty or minimal, provide English if not native
    if (!map.has("english") && "english" !== nativeNorm) {
      map.set("english", {
        languageName: "English",
        isoCode: "en",
        levels: ["BEGINNER", "INTERMEDIATE", "ADVANCED"],
      });
    }

    return Array.from(map.values());
  }, [tracks, nativeLanguage]);

  // Handle "Continue Learning" Navigation
  const handleContinueLearning = (langItem) => {
    const metrics = getLanguageMetrics(langItem);
    localStorage.setItem("langloop_current_learning_language", langItem.languageName);
    setCurrentLangName(langItem.languageName);

    if (metrics.matchingDecks && metrics.matchingDecks.length > 0) {
      const targetDeck = metrics.matchingDecks[0];
      localStorage.setItem("selectedDeckId", String(targetDeck.id));
      navigate(`/study/${targetDeck.id}`);
    } else {
      navigate("/decks");
    }
  };

  // Handle Setting a Language as Current
  const handleSetCurrent = (langName, e) => {
    if (e) e.stopPropagation();
    localStorage.setItem("langloop_current_learning_language", langName);
    setCurrentLangName(langName);
  };

  // Open Modal
  const handleOpenAddModal = () => {
    setModalStep(1);
    setSelectedLangForAdd(null);
    setSelectedLevelForAdd("Beginner");
    setModalError("");
    setModalSuccess("");
    setShowAddModal(true);
  };

  // Confirm Enrollment Flow
  const handleConfirmAddLanguage = () => {
    if (!selectedLangForAdd) {
      setModalError("Please select a language.");
      return;
    }

    const newLangName = selectedLangForAdd.languageName;
    const newIso = selectedLangForAdd.isoCode || "";
    const newLevel = formatLevelDisplay(selectedLevelForAdd);

    // Persist to user's enrolled languages list
    const userKey = rawUsername ? `langloop_enrolled_languages_${rawUsername}` : null;
    const existing = [...enrolledList];
    const idx = existing.findIndex(
      (l) => l.languageName.toLowerCase() === newLangName.toLowerCase()
    );

    let updatedList;
    if (idx !== -1) {
      existing[idx] = {
        ...existing[idx],
        level: newLevel,
        isoCode: newIso || existing[idx].isoCode,
      };
      updatedList = existing;
    } else {
      updatedList = [
        ...existing,
        {
          languageName: newLangName,
          isoCode: newIso,
          level: newLevel,
          enrolledAt: new Date().toISOString(),
        },
      ];
    }

    setEnrolledList(updatedList);
    if (userKey) {
      localStorage.setItem(userKey, JSON.stringify(updatedList));
    }
    localStorage.setItem("langloop_enrolled_languages", JSON.stringify(updatedList));
    localStorage.setItem("langloop_current_learning_language", newLangName);
    localStorage.setItem("langloop_learning_language", newLangName);
    setCurrentLangName(newLangName);

    setModalSuccess(`Successfully added ${newLangName}!`);
    setTimeout(() => {
      setShowAddModal(false);
      setModalSuccess("");
    }, 600);
  };

  return (
    <div
      className="dashboard-layout cinematic-glass-dashboard user-languages-page"
      style={{ backgroundImage: `url(${mountainLakeBg})` }}
    >
      <div className="dashboard-cinematic-overlay user-languages-overlay" aria-hidden="true" />

      <main className="dashboard-main-content user-languages-main">
        {/* ====================================================================
            LINGUIST CURATION TOOLS TOGGLE (ONLY IF USER HAS LINGUIST ROLE)
            Preserves 100% of existing linguist capabilities without cluttering learner
            ==================================================================== */}
        {isLinguist && (
          <div style={{ display: "flex", gap: "10px", marginBottom: "-8px" }}>
            <button
              type="button"
              className={linguistViewMode === "learning" ? "user-lang-btn-add" : "user-lang-btn-secondary"}
              style={{ fontSize: "13px", padding: "8px 16px" }}
              onClick={() => setLinguistViewMode("learning")}
            >
              My Learning Languages
            </button>
            <button
              type="button"
              className={linguistViewMode === "tracks" ? "user-lang-btn-add" : "user-lang-btn-secondary"}
              style={{ fontSize: "13px", padding: "8px 16px" }}
              onClick={() => setLinguistViewMode("tracks")}
            >
              Curriculum Tracks (Linguist)
            </button>
          </div>
        )}

        {/* ====================================================================
            1. PAGE HEADER
            Title: My Languages
            Subtitle: "Manage the languages you're learning and continue your learning journey."
            ==================================================================== */}
        <header className="user-lang-header">
          <div className="user-lang-header-left">
            <div className="user-lang-eyebrow">
              <span className="user-lang-eyebrow-dot" />
              <span>{isTamil ? "எனது மொழிகள்" : "MY LANGUAGES"}</span>
            </div>
            <h1 className="user-lang-page-title">
              {isTamil ? "எனது மொழிகள்" : "My Languages"}
            </h1>
            <p className="user-lang-page-subtitle">
              {isTamil
                ? "நீங்கள் கற்கும் மொழிகளை நிர்வகிக்கவும், உங்கள் கற்றல் பயணத்தைத் தொடரவும்."
                : "Manage the languages you're learning and continue your learning journey."}
            </p>
          </div>

          <div className="user-lang-header-actions">
            <button
              type="button"
              className="user-lang-btn-add"
              onClick={handleOpenAddModal}
              aria-label="Add Language"
            >
              <span aria-hidden="true">＋</span>
              <span>{isTamil ? "மொழியைச் சேர்க்க" : "Add Language"}</span>
            </button>
          </div>
        </header>

        {/* ====================================================================
            12. ERROR STATE
            ==================================================================== */}
        {error && !loading && (
          <div className="user-lang-error-state" role="alert">
            <div className="user-lang-error-icon" aria-hidden="true">⚠️</div>
            <h2 className="user-lang-error-title">
              {isTamil ? "உங்கள் மொழிகளை ஏற்றுவதில் தோல்வி" : "Unable to load your languages."}
            </h2>
            <p className="user-lang-error-message">
              {isTamil ? "பிணைய இணைப்பைச் சரிபார்த்து மீண்டும் முயற்சிக்கவும்." : "Please check your connection and try again."}
            </p>
            <button
              type="button"
              className="user-lang-retry-btn"
              onClick={loadData}
            >
              {isTamil ? "மீண்டும் முயற்சி செய்" : "Retry"}
            </button>
          </div>
        )}

        {/* ====================================================================
            11. LOADING STATE (DARK SKELETON LOADERS - NO WHITE FLASHES)
            ==================================================================== */}
        {loading && (
          <div style={{ display: "flex", flexDirection: "column", gap: "24px" }} aria-label="Loading languages">
            {/* Skeleton for Current Learning Language */}
            <div className="user-lang-skeleton-card user-lang-skeleton-current">
              <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
                <div className="user-lang-skeleton-circle user-lang-skeleton-shimmer" />
                <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                  <div className="user-lang-skeleton-title user-lang-skeleton-shimmer" />
                  <div className="user-lang-skeleton-sub user-lang-skeleton-shimmer" />
                </div>
              </div>
            </div>

            {/* Skeletons for My Languages Grid */}
            <div className="user-lang-cards-grid">
              {[1, 2].map((n) => (
                <div key={n} className="user-lang-skeleton-card">
                  <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
                    <div className="user-lang-skeleton-circle user-lang-skeleton-shimmer" />
                    <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                      <div className="user-lang-skeleton-title user-lang-skeleton-shimmer" />
                      <div className="user-lang-skeleton-sub user-lang-skeleton-shimmer" />
                    </div>
                  </div>
                  <div className="user-lang-skeleton-bar user-lang-skeleton-shimmer" />
                  <div className="user-lang-skeleton-btn user-lang-skeleton-shimmer" />
                </div>
              ))}
            </div>
          </div>
        )}

        {!loading && !error && (
          <>
            {/* ====================================================================
                4. CURRENT LEARNING LANGUAGE (VISUALLY HIGHLIGHTED SECTION)
                ==================================================================== */}
            <section className="current-learning-section" aria-label="Current Learning Language">
              <div className="current-lang-card">
                <div className="current-lang-glow" aria-hidden="true" />

                <div className="current-lang-header-row">
                  <h2 className="current-lang-section-title">
                    <span className="current-lang-pulse-indicator" aria-hidden="true" />
                    <span>{isTamil ? "தற்போதைய கற்றல் மொழி" : "Current Learning Language"}</span>
                  </h2>

                  {currentLearningLanguage && (
                    <span className="current-lang-tag">
                      {isTamil ? "செயலில் உள்ளது" : "Active"}
                    </span>
                  )}
                </div>

                {currentLearningLanguage ? (
                  <div className="current-lang-body">
                    {/* Left: Flag, Name, Subtext */}
                    <div className="current-lang-info">
                      <div className="current-lang-flag-box" aria-hidden="true">
                        {getLanguageFlag(currentLearningLanguage.isoCode, currentLearningLanguage.languageName)}
                      </div>

                      <div className="current-lang-details">
                        <div className="current-lang-name-row">
                          <h3 className="current-lang-name">{currentLearningLanguage.languageName}</h3>
                          <span className="current-lang-level-badge">
                            {formatLevelDisplay(currentLearningLanguage.level)}
                          </span>
                        </div>
                        <p className="current-lang-subtext">
                          {isTamil
                            ? `நீங்கள் தற்போது ${currentLearningLanguage.languageName} மொழியைக் கற்கிறீர்கள்`
                            : `You're currently learning ${currentLearningLanguage.languageName}`}
                        </p>
                      </div>
                    </div>

                    {/* Middle: Progress Bar & Percentage */}
                    <div className="current-lang-progress-col">
                      <div className="current-lang-progress-header">
                        <span className="current-lang-pct-label">
                          {isTamil ? "முன்னேற்றம்" : "Progress"}
                        </span>
                        <span className="current-lang-pct-number">
                          {currentLearningLanguage.progressPct}% {isTamil ? "நிறைவுற்றது" : "completed"}
                        </span>
                      </div>
                      <div className="current-lang-progress-track">
                        <div
                          className="current-lang-progress-fill"
                          style={{ width: `${currentLearningLanguage.progressPct}%` }}
                        />
                      </div>
                    </div>

                    {/* Right: Continue Learning Button */}
                    <div className="current-lang-action-col">
                      <button
                        type="button"
                        className="current-lang-continue-btn"
                        onClick={() => handleContinueLearning(currentLearningLanguage)}
                        aria-label={`Continue learning ${currentLearningLanguage.languageName}`}
                      >
                        <span>{isTamil ? "கற்றலைத் தொடர்க" : "Continue Learning"}</span>
                        <span className="btn-arrow" aria-hidden="true">→</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  /* No Current Language Selected */
                  <div className="current-lang-empty-box">
                    <div className="current-lang-empty-left">
                      <div className="current-lang-empty-icon" aria-hidden="true">🌐</div>
                      <p className="current-lang-empty-text">
                        {isTamil
                          ? "தற்போதைய கற்றல் மொழி எதுவும் தேர்ந்தெடுக்கப்படவில்லை."
                          : "No current learning language selected."}
                      </p>
                    </div>

                    <button
                      type="button"
                      className="user-lang-btn-add"
                      onClick={handleOpenAddModal}
                    >
                      <span>＋ {isTamil ? "மொழியைச் சேர்க்க" : "Add Language"}</span>
                    </button>
                  </div>
                )}
              </div>
            </section>

            {/* ====================================================================
                2. & 3. MY LANGUAGES SECTION & 2-COLUMN CARDS GRID
                ==================================================================== */}
            <section className="my-languages-section" aria-label="My Languages List">
              <div className="my-languages-section-header">
                <h2 className="my-languages-section-title">
                  <span>{isTamil ? "எனது மொழிகள்" : "MY LANGUAGES"}</span>
                  {enrolledList.length > 0 && (
                    <span className="my-languages-count-pill">
                      {enrolledList.length}
                    </span>
                  )}
                </h2>
              </div>

              {/* 10. EMPTY STATE */}
              {enrolledList.length === 0 ? (
                <div className="user-lang-empty-state">
                  <div className="user-lang-empty-globe" aria-hidden="true">🌐</div>
                  <h3 className="user-lang-empty-title">
                    {isTamil ? "கற்றல் மொழிகள் எதுவும் இன்னும் இல்லை." : "No learning languages yet."}
                  </h3>
                  <p className="user-lang-empty-desc">
                    {isTamil
                      ? "உங்கள் கற்றல் பயணத்தைத் தொடங்க ஒரு மொழியைச் சேர்க்கவும்."
                      : "Add a language to start your learning journey."}
                  </p>
                  <button
                    type="button"
                    className="user-lang-btn-add"
                    onClick={handleOpenAddModal}
                  >
                    <span>＋ {isTamil ? "மொழியைச் சேர்க்க" : "Add Language"}</span>
                  </button>
                </div>
              ) : (
                /* Language Cards Grid (Desktop: 2-column, Mobile: 1-column) */
                <div className="user-lang-cards-grid">
                  {enrolledList.map((langItem) => {
                    const metrics = getLanguageMetrics(langItem);
                    const isCurrent =
                      currentLangName.toLowerCase() === langItem.languageName.toLowerCase();

                    return (
                      <article
                        key={langItem.languageName}
                        className={`user-lang-card ${isCurrent ? "is-current" : ""}`}
                      >
                        {/* Top: Flag, Name, Level Badge */}
                        <div className="user-lang-card-top">
                          <div className="user-lang-card-identity">
                            <div className="user-lang-card-flag" aria-hidden="true">
                              {getLanguageFlag(langItem.isoCode, langItem.languageName)}
                            </div>
                            <div className="user-lang-card-name-group">
                              <h3 className="user-lang-card-title">{langItem.languageName}</h3>
                              {isCurrent && (
                                <span className="user-lang-card-status-label">
                                  {isTamil ? "தற்போதைய மொழி" : "Current Language"}
                                </span>
                              )}
                            </div>
                          </div>

                          <span className="user-lang-level-pill">
                            <span className="user-lang-level-dot" aria-hidden="true" />
                            <span>{formatLevelDisplay(langItem.level)}</span>
                          </span>
                        </div>

                        {/* Middle: Progress Bar */}
                        <div className="user-lang-progress-block">
                          <div className="user-lang-progress-meta">
                            <span className="user-lang-progress-label">
                              {isTamil ? "முன்னேற்றம்" : "Progress"}
                            </span>
                            <span className="user-lang-progress-pct">
                              {metrics.progressPct}%
                            </span>
                          </div>

                          <div className="user-lang-progress-track">
                            <div
                              className="user-lang-progress-bar"
                              style={{ width: `${metrics.progressPct}%` }}
                            />
                          </div>
                        </div>

                        {/* Real Metrics List: Lessons/Cards & Mastered Cards */}
                        <div className="user-lang-metrics-list">
                          {metrics.lessonsOrCardsText && (
                            <div className="user-lang-metric-item">
                              <span className="user-lang-metric-icon" aria-hidden="true">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                  <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                                  <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                                </svg>
                              </span>
                              <span>{metrics.lessonsOrCardsText}</span>
                            </div>
                          )}

                          {/* Mastered cards line: ONLY displayed if real data is available */}
                          {metrics.masteredText && (
                            <div className="user-lang-metric-item">
                              <span className="user-lang-metric-icon mastered-icon" aria-hidden="true">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                                </svg>
                              </span>
                              <span>{metrics.masteredText}</span>
                            </div>
                          )}
                        </div>

                        {/* Footer: Set Current & Continue Learning Button */}
                        <div className="user-lang-card-footer">
                          {!isCurrent && (
                            <button
                              type="button"
                              className="user-lang-set-current-btn"
                              onClick={(e) => handleSetCurrent(langItem.languageName, e)}
                              aria-label={`Set ${langItem.languageName} as current learning language`}
                            >
                              {isTamil ? "தற்போதையதாக அமைக்க" : "Set as Current"}
                            </button>
                          )}

                          <button
                            type="button"
                            className="user-lang-card-continue-btn"
                            onClick={() => handleContinueLearning(langItem)}
                            aria-label={`Continue learning ${langItem.languageName}`}
                          >
                            <span>{isTamil ? "கற்றலைத் தொடர்க" : "Continue Learning"}</span>
                            <span aria-hidden="true">→</span>
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}

              {/* Bottom Centered "＋ Add Language" Button */}
              {enrolledList.length > 0 && (
                <div className="user-lang-bottom-action">
                  <button
                    type="button"
                    className="user-lang-bottom-add-btn"
                    onClick={handleOpenAddModal}
                  >
                    <span aria-hidden="true">＋</span>
                    <span>{isTamil ? "புதிய மொழியைச் சேர்க்க" : "Add Language"}</span>
                  </button>
                </div>
              )}
            </section>
          </>
        )}

        {/* ====================================================================
            5. & 6. & 7. ADD LANGUAGE MODAL (STEP 1: CHOOSE LANGUAGE, STEP 2: SELECT LEVEL)
            ==================================================================== */}
        {showAddModal && (
          <div
            className="user-lang-modal-backdrop"
            onClick={() => setShowAddModal(false)}
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-language-modal-title"
          >
            <div
              className="user-lang-modal-box"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="user-lang-modal-header">
                <div className="user-lang-modal-title-wrap">
                  <h2 id="add-language-modal-title" className="user-lang-modal-title">
                    {modalStep === 1
                      ? isTamil ? "ஒரு மொழியைத் தேர்வுசெய்க" : "Choose a language"
                      : isTamil ? "உங்கள் நிலை என்ன?" : "What's your level?"}
                  </h2>
                  <p className="user-lang-modal-subtitle">
                    {modalStep === 1
                      ? isTamil ? "நீங்கள் கற்க விரும்பும் மொழியைத் தேர்ந்தெடுக்கவும்." : "Select the language you want to start learning."
                      : isTamil ? `${selectedLangForAdd?.languageName} மொழிக்கான உங்கள் கற்றல் நிலையைத் தேர்வுசெய்க.` : `Select your learning level for ${selectedLangForAdd?.languageName}.`}
                  </p>
                </div>

                <button
                  type="button"
                  className="user-lang-modal-close-btn"
                  onClick={() => setShowAddModal(false)}
                  aria-label="Close modal"
                >
                  ✕
                </button>
              </div>

              {/* Modal Body */}
              <div className="user-lang-modal-body">
                {/* Steps Indicator */}
                <div className="user-lang-modal-steps">
                  <span className={`user-lang-step-dot ${modalStep >= 1 ? "active" : ""}`} />
                  <span className={`user-lang-step-dot ${modalStep >= 2 ? "active" : ""}`} />
                </div>

                {modalError && (
                  <div style={{ color: "#f87171", fontSize: "13.5px", padding: "8px 12px", background: "rgba(239, 68, 68, 0.12)", borderRadius: "8px", border: "1px solid rgba(239, 68, 68, 0.25)" }}>
                    {modalError}
                  </div>
                )}

                {modalSuccess && (
                  <div style={{ color: "#34d399", fontSize: "13.5px", padding: "8px 12px", background: "rgba(16, 185, 129, 0.12)", borderRadius: "8px", border: "1px solid rgba(16, 185, 129, 0.25)" }}>
                    ✓ {modalSuccess}
                  </div>
                )}

                {/* STEP 1: CHOOSE A LANGUAGE */}
                {modalStep === 1 && (
                  <div className="user-lang-choices-grid">
                    {availableLanguagesFromBackend.map((item) => {
                      const isSelected =
                        selectedLangForAdd?.languageName.toLowerCase() === item.languageName.toLowerCase();
                      const isEnrolled = enrolledList.some(
                        (l) => l.languageName.toLowerCase() === item.languageName.toLowerCase()
                      );

                      return (
                        <div
                          key={item.languageName}
                          className={`user-lang-choice-card ${isSelected ? "selected" : ""}`}
                          onClick={() => {
                            setSelectedLangForAdd(item);
                            setModalError("");
                          }}
                          role="button"
                          tabIndex={0}
                          aria-pressed={isSelected}
                        >
                          <span className="user-lang-choice-flag" aria-hidden="true">
                            {getLanguageFlag(item.isoCode, item.languageName)}
                          </span>
                          <div className="user-lang-choice-info">
                            <span className="user-lang-choice-name">{item.languageName}</span>
                            <span className="user-lang-choice-meta">
                              {isEnrolled
                                ? (isTamil ? "ஏற்கனவே கற்கப்படுகிறது" : "Enrolled")
                                : (isTamil ? "கிடைக்கக்கூடியது" : "Available")}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* STEP 2: SELECT LEVEL */}
                {modalStep === 2 && (
                  <div className="user-lang-levels-stack">
                    {[
                      {
                        key: "Beginner",
                        label: isTamil ? "தொடக்கநிலை (Beginner)" : "Beginner",
                        desc: isTamil ? "அடிப்படை சொற்களஞ்சியம் மற்றும் பழக்கமான சொற்றொடர்கள்" : "Starting from scratch with foundational vocabulary and essentials",
                      },
                      {
                        key: "Elementary",
                        label: isTamil ? "அடிப்படை நிலை (Elementary)" : "Elementary",
                        desc: isTamil ? "எளிய வாக்கியங்கள் மற்றும் அன்றாட தகவல் பரிமாற்றம்" : "Basic sentence structures and practical communication",
                      },
                      {
                        key: "Intermediate",
                        label: isTamil ? "இடைநிலை (Intermediate)" : "Intermediate",
                        desc: isTamil ? "உரையாடல் சரளமும் பொதுவான இலக்கண வடிவங்களும்" : "Conversational fluency and common grammatical patterns",
                      },
                      {
                        key: "Advanced",
                        label: isTamil ? "மேம்பட்ட நிலை (Advanced)" : "Advanced",
                        desc: isTamil ? "நுணுக்கமான வெளிப்பாடு மற்றும் ஆழமான சரளம்" : "Nuanced expression, complex texts, and deep fluency",
                      },
                    ].map((lvl) => {
                      const isSelected = selectedLevelForAdd === lvl.key;

                      return (
                        <div
                          key={lvl.key}
                          className={`user-lang-level-option ${isSelected ? "selected" : ""}`}
                          onClick={() => setSelectedLevelForAdd(lvl.key)}
                          role="radio"
                          aria-checked={isSelected}
                          tabIndex={0}
                        >
                          <div className="user-lang-level-left">
                            <span className="user-lang-radio-circle" aria-hidden="true">
                              {isSelected && <span className="user-lang-radio-inner" />}
                            </span>
                            <div className="user-lang-level-text-group">
                              <span className="user-lang-level-title">{lvl.label}</span>
                              <span className="user-lang-level-desc">{lvl.desc}</span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Modal Footer */}
              <div className="user-lang-modal-footer">
                {modalStep === 2 && (
                  <button
                    type="button"
                    className="user-lang-btn-cancel"
                    onClick={() => setModalStep(1)}
                  >
                    ← {isTamil ? "பின்செல்" : "Back"}
                  </button>
                )}

                <div className="user-lang-modal-footer-right">
                  <button
                    type="button"
                    className="user-lang-btn-cancel"
                    onClick={() => setShowAddModal(false)}
                  >
                    {isTamil ? "ரத்து செய்" : "Cancel"}
                  </button>

                  {modalStep === 1 ? (
                    <button
                      type="button"
                      className="user-lang-btn-confirm"
                      disabled={!selectedLangForAdd}
                      onClick={() => setModalStep(2)}
                    >
                      {isTamil ? "அடுத்து" : "Next"} →
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="user-lang-btn-confirm"
                      onClick={handleConfirmAddLanguage}
                    >
                      {isTamil ? "உறுதி செய்" : "Confirm"}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
