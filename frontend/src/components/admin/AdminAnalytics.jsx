// import React, { useState, useEffect, useMemo, useRef } from "react";
// import api from "../../services/api";
// import { useLanguage } from "../../utils/translations";
// import "./AdminAnalytics.css";

// // Flag emoji lookup matching other admin components
// const ISO_FLAG_MAP = {
//   en: "🇬🇧",
//   es: "🇪🇸",
//   fr: "🇫🇷",
//   de: "🇩🇪",
//   it: "🇮🇹",
//   ja: "🇯🇵",
//   ta: "🇮🇳",
//   zh: "🇨🇳",
//   ru: "🇷🇺",
//   pt: "🇵🇹",
//   hi: "🇮🇳",
//   ko: "🇰🇷",
//   ar: "🇸🇦",
//   nl: "🇳🇱",
//   tr: "🇹🇷",
//   el: "🇬🇷",
//   sv: "🇸🇪",
//   pl: "🇵🇱",
//   vi: "🇻🇳",
//   th: "🇹🇭",
//   id: "🇮🇩",
//   cs: "🇨🇿",
//   da: "🇩🇰",
//   fi: "🇫🇮",
//   he: "🇮🇱",
//   no: "🇳🇴",
//   ro: "🇷🇴",
//   uk: "🇺🇦",
// };

// function getLanguageFlag(isoCode = "", name = "") {
//   const code = (isoCode || "").toLowerCase().trim();
//   if (ISO_FLAG_MAP[code]) return ISO_FLAG_MAP[code];

//   const n = (name || "").toLowerCase();
//   if (n.includes("english")) return "🇬🇧";
//   if (n.includes("french") || n.includes("français")) return "🇫🇷";
//   if (n.includes("spanish") || n.includes("español")) return "🇪🇸";
//   if (n.includes("german") || n.includes("deutsch")) return "🇩🇪";
//   if (n.includes("italian") || n.includes("italiano")) return "🇮🇹";
//   if (n.includes("japanese")) return "🇯🇵";
//   if (n.includes("tamil")) return "🇮🇳";
//   if (n.includes("chinese")) return "🇨🇳";
//   if (n.includes("russian")) return "🇷🇺";
//   if (n.includes("portuguese")) return "🇵🇹";
//   if (n.includes("hindi")) return "🇮🇳";
//   if (n.includes("korean")) return "🇰🇷";
//   if (n.includes("arabic")) return "🇸🇦";
//   return "🌐";
// }

// function parseRawDate(rawDate) {
//   if (!rawDate) return null;
//   try {
//     if (Array.isArray(rawDate)) {
//       return new Date(rawDate[0], (rawDate[1] || 1) - 1, rawDate[2] || 1, rawDate[3] || 0, rawDate[4] || 0);
//     }
//     const d = new Date(rawDate);
//     return isNaN(d.getTime()) ? null : d;
//   } catch (e) {
//     return null;
//   }
// }

// function formatDisplayDate(rawDate, isTamil = false) {
//   const dateObj = parseRawDate(rawDate);
//   if (!dateObj) return isTamil ? "சமீபத்திய" : "Recent";
//   return dateObj.toLocaleDateString(isTamil ? "ta-IN" : "en-US", {
//     month: "short",
//     day: "numeric",
//     year: "numeric",
//   });
// }

// function formatRelativeTime(rawDate, isTamil = false) {
//   const dateObj = parseRawDate(rawDate);
//   if (!dateObj) return isTamil ? "சமீபத்தில்" : "Recently";
//   const now = new Date();
//   const diffMs = now.getTime() - dateObj.getTime();
//   const diffMins = Math.floor(diffMs / 60000);
//   const diffHours = Math.floor(diffMins / 60);
//   const diffDays = Math.floor(diffHours / 24);

//   if (diffMins < 2) return isTamil ? "சற்று முன்" : "Just now";
//   if (diffMins < 60) return isTamil ? `${diffMins} நிமிடம் முன்` : `${diffMins}m ago`;
//   if (diffHours < 24) return isTamil ? `${diffHours} மணி நேரம் முன்` : `${diffHours}h ago`;
//   if (diffDays === 1) return isTamil ? "நேற்று" : "Yesterday";
//   if (diffDays < 7) return isTamil ? `${diffDays} நாட்கள் முன்` : `${diffDays}d ago`;
//   return dateObj.toLocaleDateString(isTamil ? "ta-IN" : "en-US", { month: "short", day: "numeric" });
// }

// function formatDifficulty(level = "", isTamil = false) {
//   const l = (level || "").toLowerCase().trim();
//   if (isTamil) {
//     if (l.includes("beginner") || l.includes("தொடக்க")) return "தொடக்கநிலை";
//     if (l.includes("intermediate") || l.includes("இடை")) return "இடைநிலை";
//     if (l.includes("advanced") || l.includes("மேம்பட்ட")) return "மேம்பட்ட நிலை";
//   }
//   if (l.includes("beginner")) return "Beginner";
//   if (l.includes("intermediate")) return "Intermediate";
//   if (l.includes("advanced")) return "Advanced";
//   return level || (isTamil ? "தொடக்கநிலை" : "Beginner");
// }

// function getUserInitials(name = "") {
//   const clean = (name || "U").trim();
//   const parts = clean.split(/\s+/).filter(Boolean);
//   if (parts.length >= 2) {
//     return (parts[0][0] + parts[1][0]).toUpperCase();
//   }
//   return clean.slice(0, 2).toUpperCase();
// }

// const DATE_RANGES = [
//   { id: "today", label: "Today", ta: "இன்று" },
//   { id: "7d", label: "Last 7 Days", ta: "கடந்த 7 நாட்கள்" },
//   { id: "30d", label: "Last 30 Days", ta: "கடந்த 30 நாட்கள்" },
//   { id: "3m", label: "Last 3 Months", ta: "கடந்த 3 மாதங்கள்" },
//   { id: "all", label: "All Time", ta: "எல்லா காலமும்" },
// ];

// export default function AdminAnalytics({
//   systemUsers: propUsers = null,
//   languages: propLanguages = null,
//   decks: propDecks = null,
//   sessions: propSessions = null,
//   linguistStats: propLinguistStats = null,
//   progressStats: propProgressStats = null,
//   onRefreshParent = null,
// }) {
//   const { t, isTamil } = useLanguage();

//   // Loading & error states
//   const [loading, setLoading] = useState(!propProgressStats && !propLinguistStats);
//   const [refreshing, setRefreshing] = useState(false);
//   const [progressError, setProgressError] = useState("");
//   const [linguistError, setLinguistError] = useState("");

//   // Data states
//   const [rawLanguages, setRawLanguages] = useState(propLanguages || []);
//   const [rawDecks, setRawDecks] = useState(propDecks || []);
//   const [rawSessions, setRawSessions] = useState(propSessions || []);
//   const [rawRetentionMetrics, setRawRetentionMetrics] = useState([]);
//   const [progressData, setProgressData] = useState(propProgressStats || null);
//   const [linguistData, setLinguistData] = useState(propLinguistStats || null);

//   // Filter & interaction states
//   const [dateRange, setDateRange] = useState("7d");
//   const [dropdownOpen, setDropdownOpen] = useState(false);
//   const [exportToast, setExportToast] = useState("");
//   const [hoveredProgressPoint, setHoveredProgressPoint] = useState(null);
//   const [hoveredActivityBar, setHoveredActivityBar] = useState(null);

//   const dropdownRef = useRef(null);

//   // Sync with incoming parent props
//   useEffect(() => {
//     if (propLanguages) setRawLanguages(propLanguages);
//     if (propDecks) setRawDecks(propDecks);
//     if (propSessions) setRawSessions(propSessions);
//     if (propProgressStats) setProgressData(propProgressStats);
//     if (propLinguistStats) setLinguistData(propLinguistStats);
//   }, [propLanguages, propDecks, propSessions, propProgressStats, propLinguistStats]);

//   // Click outside listener for date filter dropdown
//   useEffect(() => {
//     const handleClickOutside = (e) => {
//       if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
//         setDropdownOpen(false);
//       }
//     };
//     document.addEventListener("mousedown", handleClickOutside);
//     return () => document.removeEventListener("mousedown", handleClickOutside);
//   }, []);

//   // Fetch / Refresh real data from APIs
//   const fetchAnalyticsData = async (isManualRefresh = false) => {
//     if (isManualRefresh) setRefreshing(true);
//     else setLoading(true);

//     setProgressError("");
//     setLinguistError("");

//     try {
//       // 1. Progress endpoint
//       const pRes = await api.get("/analytics/progress").catch((err) => {
//         console.warn("Learner analytics progress fetch failed:", err);
//         setProgressError(isTamil ? "கற்பவர் பகுப்பாய்வை ஏற்றுவதில் தோல்வி." : "Unable to load learner analytics.");
//         return { data: null };
//       });
//       if (pRes.data) setProgressData(pRes.data);

//       // 2. Linguist endpoint
//       const lRes = await api.get("/analytics/linguist").catch((err) => {
//         console.warn("Linguist analytics fetch failed:", err);
//         setLinguistError(isTamil ? "மொழி ஆசிரியர் பகுப்பாய்வை ஏற்றுவதில் தோல்வி." : "Unable to load linguist analytics.");
//         return { data: null };
//       });
//       if (lRes.data) setLinguistData(lRes.data);

//       // 3. Decks, Languages, Study Sessions, Retention Metrics in parallel
//       const [deckRes, langRes, sessRes, retRes] = await Promise.all([
//         api.get("/decks").catch(() => ({ data: [] })),
//         api.get("/languages").catch(() => ({ data: [] })),
//         api.get("/study").catch(() => api.get("/study/sessions").catch(() => ({ data: [] }))),
//         api.get("/retention").catch(() => ({ data: [] })),
//       ]);

//       const deckList = Array.isArray(deckRes.data) ? deckRes.data : deckRes.data?.decks || [];
//       const langList = Array.isArray(langRes.data) ? langRes.data : langRes.data?.languages || [];
//       const sessList = Array.isArray(sessRes.data) ? sessRes.data : sessRes.data?.sessions || [];
//       const retList = Array.isArray(retRes.data) ? retRes.data : [];

//       setRawDecks(deckList);
//       setRawLanguages(langList);
//       setRawSessions(sessList);
//       setRawRetentionMetrics(retList);

//       if (onRefreshParent) {
//         onRefreshParent();
//       }
//     } catch (globalErr) {
//       console.warn("Global analytics data fetch error:", globalErr);
//     } finally {
//       setLoading(false);
//       setRefreshing(false);
//     }
//   };

//   useEffect(() => {
//     fetchAnalyticsData();
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, []);

//   // System Users aggregation (combining props, sessions, decks, tracks, auth)
//   const consolidatedUsers = useMemo(() => {
//     if (propUsers && propUsers.length > 0) return propUsers;

//     const usersMap = new Map();
//     let stored = null;
//     try {
//       const raw = localStorage.getItem("user");
//       if (raw) stored = JSON.parse(raw);
//     } catch (e) {}

//     const authUsername = stored?.username || localStorage.getItem("username") || "admin";
//     usersMap.set(authUsername, {
//       id: stored?.id || 1,
//       username: authUsername,
//       fullName: stored?.fullName || stored?.name || authUsername,
//       role: (stored?.role || localStorage.getItem("role") || "ADMIN").toUpperCase(),
//       createdAt: stored?.createdAt || null,
//     });

//     rawDecks.forEach((d) => {
//       if (d.user?.username && !usersMap.has(d.user.username)) {
//         usersMap.set(d.user.username, {
//           id: d.user.id || `u-${d.user.username}`,
//           username: d.user.username,
//           fullName: d.user.fullName || d.user.username,
//           role: (d.user.role || "LEARNER").toUpperCase(),
//           createdAt: d.user.createdAt || null,
//         });
//       }
//     });

//     rawLanguages.forEach((t) => {
//       const ling = t.user || t.linguist;
//       if (ling?.username && !usersMap.has(ling.username)) {
//         usersMap.set(ling.username, {
//           id: ling.id || `l-${ling.username}`,
//           username: ling.username,
//           fullName: ling.fullName || ling.username,
//           role: "LINGUIST",
//           createdAt: ling.createdAt || null,
//         });
//       }
//     });

//     rawSessions.forEach((s) => {
//       if (s.user?.username && !usersMap.has(s.user.username)) {
//         usersMap.set(s.user.username, {
//           id: s.user.id || `s-${s.user.username}`,
//           username: s.user.username,
//           fullName: s.user.fullName || s.user.username,
//           role: (s.user.role || "LEARNER").toUpperCase(),
//           createdAt: s.user.createdAt || null,
//         });
//       }
//     });

//     return Array.from(usersMap.values());
//   }, [propUsers, rawDecks, rawLanguages, rawSessions]);

//   // Date range cutoff calculation
//   const dateRangeBounds = useMemo(() => {
//     const now = new Date();
//     let cutoff = null;
//     let prevCutoff = null;

//     if (dateRange === "today") {
//       cutoff = new Date(now.getFullYear(), now.getMonth(), now.getDate());
//       prevCutoff = new Date(cutoff.getTime() - 24 * 60 * 60 * 1000);
//     } else if (dateRange === "7d") {
//       cutoff = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
//       prevCutoff = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);
//     } else if (dateRange === "30d") {
//       cutoff = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
//       prevCutoff = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);
//     } else if (dateRange === "3m") {
//       cutoff = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
//       prevCutoff = new Date(now.getTime() - 180 * 24 * 60 * 60 * 1000);
//     } else {
//       cutoff = null;
//       prevCutoff = null;
//     }

//     return { cutoff, prevCutoff, now };
//   }, [dateRange]);

//   // Filtered Sessions by selected date range
//   const { filteredSessions, prevPeriodSessions } = useMemo(() => {
//     const { cutoff, prevCutoff } = dateRangeBounds;
//     if (!cutoff) {
//       return { filteredSessions: rawSessions, prevPeriodSessions: [] };
//     }

//     const filtered = [];
//     const prev = [];

//     rawSessions.forEach((s) => {
//       const d = parseRawDate(s.sessionDate || s.startTime || s.createdAt);
//       if (d) {
//         if (d >= cutoff) {
//           filtered.push(s);
//         } else if (prevCutoff && d >= prevCutoff && d < cutoff) {
//           prev.push(s);
//         }
//       } else {
//         // Include non-dated sessions only if all time is selected
//         if (dateRange === "all") filtered.push(s);
//       }
//     });

//     return { filteredSessions: filtered, prevPeriodSessions: prev };
//   }, [rawSessions, dateRangeBounds, dateRange]);

//   // Total Flashcards Count from Decks & Analytics
//   const computedTotalFlashcards = useMemo(() => {
//     const fromDecks = rawDecks.reduce((acc, d) => {
//       return acc + (Array.isArray(d.flashcards) ? d.flashcards.length : (d.flashcardCount || 0));
//     }, 0);
//     return fromDecks > 0
//       ? fromDecks
//       : (linguistData?.totalFlashcards || progressData?.totalFlashcards || 0);
//   }, [rawDecks, linguistData, progressData]);

//   // Real KPI Metrics Calculation
//   const kpiData = useMemo(() => {
//     const totalLearners = consolidatedUsers.filter((u) => u.role.includes("LEARNER")).length;

//     // Active learners: Unique learners who completed study sessions in the filtered period
//     const activeLearnerUsernames = new Set();
//     filteredSessions.forEach((s) => {
//       if (s.user?.username) activeLearnerUsernames.add(s.user.username);
//     });
//     const activeLearnersCount = activeLearnerUsernames.size > 0 ? activeLearnerUsernames.size : (totalLearners > 0 ? totalLearners : 0);

//     // Study sessions in range
//     const studySessionsCount =
//       dateRange === "all"
//         ? (progressData?.completedSessions || linguistData?.completedSessions || rawSessions.length || 0)
//         : filteredSessions.length;

//     // Cards reviewed in range
//     const cardsReviewedCount = filteredSessions.reduce((sum, s) => {
//       return sum + (Number(s.cardsReviewed || s.totalCardsReviewed) || 0);
//     }, 0);

//     // Trend comparisons: ONLY calculate if actual previous period data exists
//     let sessionsTrend = null;
//     if (prevPeriodSessions.length > 0 && filteredSessions.length > 0) {
//       const diff = filteredSessions.length - prevPeriodSessions.length;
//       const pct = Math.round((diff / prevPeriodSessions.length) * 100);
//       sessionsTrend = pct;
//     }

//     return {
//       totalLearners,
//       activeLearners: activeLearnersCount,
//       studySessions: studySessionsCount,
//       cardsReviewed: cardsReviewedCount,
//       sessionsTrend,
//     };
//   }, [consolidatedUsers, filteredSessions, prevPeriodSessions, dateRange, progressData, linguistData, rawSessions]);

//   // Learner Progress Aggregate Numbers
//   const progressMetrics = useMemo(() => {
//     // Calculate real average accuracy from filtered sessions if available
//     let avgAcc = null;
//     const sessionsWithAcc = filteredSessions.filter((s) => s.accuracyRate !== undefined && s.accuracyRate !== null);
//     if (sessionsWithAcc.length > 0) {
//       const sum = sessionsWithAcc.reduce((acc, s) => acc + Number(s.accuracyRate), 0);
//       avgAcc = Math.round((sum / sessionsWithAcc.length) * 10) / 10;
//     } else if (linguistData?.averageAccuracy !== undefined && linguistData?.averageAccuracy !== null) {
//       avgAcc = Math.round(Number(linguistData.averageAccuracy) * 10) / 10;
//     } else if (progressData?.retentionScore !== undefined && progressData?.retentionScore !== null) {
//       avgAcc = Math.round(Number(progressData.retentionScore) * 10) / 10;
//     }

//     const cardsReviewed = kpiData.cardsReviewed;
//     const completedSessions = kpiData.studySessions;

//     // Mastery progression: percentage of flashcards mastered
//     const masteredCardsCount = progressData?.masteredCards || 0;
//     const totalCards = computedTotalFlashcards;
//     const masteryProgressionPct = totalCards > 0 ? Math.round((masteredCardsCount / totalCards) * 100) : null;

//     return {
//       averageAccuracy: avgAcc,
//       cardsReviewed,
//       completedSessions,
//       masteryProgressionPct,
//       masteredCardsCount,
//     };
//   }, [filteredSessions, linguistData, progressData, kpiData, computedTotalFlashcards]);

//   // Real Time-Series Data Points for Learner Progress Line Chart
//   const progressTimeSeries = useMemo(() => {
//     // Group sessions by day string (e.g. "Sep 5")
//     const dayMap = new Map();

//     filteredSessions.forEach((s) => {
//       const d = parseRawDate(s.sessionDate || s.startTime || s.createdAt);
//       if (!d) return;
//       const key = d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
//       const acc = s.accuracyRate !== null && s.accuracyRate !== undefined ? Number(s.accuracyRate) : null;
//       const cards = Number(s.cardsReviewed || s.totalCardsReviewed) || 0;

//       if (!dayMap.has(key)) {
//         dayMap.set(key, { dateStr: key, timestamp: d.getTime(), totalAcc: acc || 0, countWithAcc: acc !== null ? 1 : 0, cards, sessionCount: 1 });
//       } else {
//         const item = dayMap.get(key);
//         item.sessionCount += 1;
//         item.cards += cards;
//         if (acc !== null) {
//           item.totalAcc += acc;
//           item.countWithAcc += 1;
//         }
//       }
//     });

//     if (dayMap.size < 2) {
//       // Prompt Rule: If the backend does not return time-series data, do NOT generate a fake chart.
//       return null;
//     }

//     // Sort by timestamp
//     const sorted = Array.from(dayMap.values()).sort((a, b) => a.timestamp - b.timestamp);
//     return sorted.map((item) => ({
//       label: item.dateStr,
//       accuracy: item.countWithAcc > 0 ? Math.round((item.totalAcc / item.countWithAcc) * 10) / 10 : null,
//       cards: item.cards,
//       sessions: item.sessionCount,
//     }));
//   }, [filteredSessions]);

//   // Mastery Distribution (SRS Donut Chart)
//   const masteryData = useMemo(() => {
//     let mastered = 0;
//     let learning = 0;
//     let newCards = 0;

//     if (rawRetentionMetrics.length > 0) {
//       rawRetentionMetrics.forEach((m) => {
//         const lvl = (m.masteryLevel || "").toUpperCase();
//         if (lvl === "MASTERED" || (m.retentionScore || 0) >= 80) mastered++;
//         else if (lvl === "LEARNING" || lvl === "REVIEW") learning++;
//         else newCards++;
//       });
//     } else if (progressData) {
//       mastered = progressData.masteredCards || 0;
//       newCards = progressData.dueCount || 0;
//       learning = Math.max(0, (progressData.totalFlashcards || computedTotalFlashcards) - mastered - newCards);
//     }

//     const total = mastered + learning + newCards;
//     if (total === 0) return null;

//     const masteredPct = Math.round((mastered / total) * 100);
//     const learningPct = Math.round((learning / total) * 100);
//     const newPct = Math.max(0, 100 - masteredPct - learningPct);

//     // SVG Donut Circle Math: r = 44, circumference = 2 * PI * 44 = 276.46
//     const circumference = 276.46;
//     const masteredDash = (masteredPct / 100) * circumference;
//     const learningDash = (learningPct / 100) * circumference;
//     const newDash = (newPct / 100) * circumference;

//     return {
//       mastered,
//       learning,
//       newCards,
//       total,
//       masteredPct,
//       learningPct,
//       newPct,
//       circumference,
//       masteredDash,
//       learningDash,
//       newDash,
//     };
//   }, [rawRetentionMetrics, progressData, computedTotalFlashcards]);

//   // Spaced Repetition Overview
//   const srsOverview = useMemo(() => {
//     const dueToday = progressData?.dueCount !== undefined ? progressData.dueCount : 0;

//     // Count reviews done today from sessions or retention metrics
//     const now = new Date();
//     const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());

//     let reviewedToday = 0;
//     rawSessions.forEach((s) => {
//       const d = parseRawDate(s.sessionDate || s.startTime || s.createdAt);
//       if (d && d >= todayStart) {
//         reviewedToday += (s.cardsReviewed || s.totalCardsReviewed || 1);
//       }
//     });

//     const remaining = Math.max(0, dueToday - (reviewedToday > 0 ? Math.min(reviewedToday, dueToday) : 0));
//     const completionPct = dueToday > 0
//       ? Math.min(100, Math.round((reviewedToday / dueToday) * 100))
//       : (reviewedToday > 0 ? 100 : 0);

//     return {
//       dueToday,
//       reviewedToday,
//       remaining,
//       completionPct,
//     };
//   }, [progressData, rawSessions]);

//   // Language Performance Table & Highlights
//   const languagePerformance = useMemo(() => {
//     if (rawLanguages.length === 0) return [];

//     return rawLanguages.map((track) => {
//       const trackId = track.id;
//       const trackName = track.languageName || track.name || "";
//       const trackIso = track.isoCode || "";

//       // Decks in this language
//       const trackDecks = rawDecks.filter(
//         (d) => d.languageTrack?.id === trackId || d.languageId === trackId || (d.languageTrack?.name && d.languageTrack.name === trackName)
//       );
//       const decksCount = trackDecks.length;

//       // Cards in this track's decks
//       const cardsInTrack = trackDecks.reduce((sum, d) => {
//         return sum + (Array.isArray(d.flashcards) ? d.flashcards.length : (d.flashcardCount || 0));
//       }, 0);

//       // Sessions completed in this language
//       const trackDeckIds = new Set(trackDecks.map((d) => d.id));
//       const trackSessions = rawSessions.filter((s) => {
//         if (s.deck?.languageTrack?.id === trackId) return true;
//         if (s.deck?.id && trackDeckIds.has(s.deck.id)) return true;
//         return false;
//       });

//       // Unique learners who studied this track
//       const learnersSet = new Set();
//       trackSessions.forEach((s) => {
//         if (s.user?.username) learnersSet.add(s.user.username);
//       });
//       // Also check users learningLanguage
//       consolidatedUsers.forEach((u) => {
//         if (u.learningLanguage && u.learningLanguage.toLowerCase() === trackName.toLowerCase()) {
//           learnersSet.add(u.username);
//         }
//       });
//       const learnersCount = learnersSet.size;

//       // Accuracy for this language
//       let trackAccuracy = null;
//       const sessionsWithAcc = trackSessions.filter((s) => s.accuracyRate !== null && s.accuracyRate !== undefined);
//       if (sessionsWithAcc.length > 0) {
//         const sum = sessionsWithAcc.reduce((acc, s) => acc + Number(s.accuracyRate), 0);
//         trackAccuracy = Math.round((sum / sessionsWithAcc.length) * 10) / 10;
//       }

//       // Cards reviewed for this track
//       const cardsReviewed = trackSessions.reduce((sum, s) => sum + (s.cardsReviewed || s.totalCardsReviewed || 0), 0);

//       return {
//         id: trackId,
//         name: trackName,
//         isoCode: trackIso,
//         proficiencyLevel: track.proficiencyLevel || "Beginner",
//         decksCount,
//         cardsCount: cardsInTrack,
//         sessionsCount: trackSessions.length,
//         learnersCount,
//         accuracy: trackAccuracy,
//         cardsReviewed,
//       };
//     });
//   }, [rawLanguages, rawDecks, rawSessions, consolidatedUsers]);

//   // Optional summary cards for Language Performance
//   const languageHighlights = useMemo(() => {
//     if (languagePerformance.length === 0) return null;

//     // Most popular by learners
//     const sortedByLearners = [...languagePerformance].filter((l) => l.learnersCount > 0).sort((a, b) => b.learnersCount - a.learnersCount);
//     const mostPopular = sortedByLearners.length > 0 ? sortedByLearners[0] : null;

//     // Highest accuracy (only from tracks with accuracy)
//     const sortedByAcc = [...languagePerformance].filter((l) => l.accuracy !== null).sort((a, b) => b.accuracy - a.accuracy);
//     const highestAcc = sortedByAcc.length > 0 ? sortedByAcc[0] : null;

//     if (!mostPopular && !highestAcc) return null;
//     return { mostPopular, highestAcc };
//   }, [languagePerformance]);

//   // Top Performing Decks (Calculated from Real Sessions Data)
//   const deckPerformance = useMemo(() => {
//     // Map sessions to decks
//     const deckMap = new Map();

//     rawSessions.forEach((s) => {
//       const deck = s.deck;
//       if (!deck || !deck.id) return;

//       const deckId = deck.id;
//       const acc = s.accuracyRate !== null && s.accuracyRate !== undefined ? Number(s.accuracyRate) : null;
//       const cards = Number(s.cardsReviewed || s.totalCardsReviewed) || 0;

//       if (!deckMap.has(deckId)) {
//         deckMap.set(deckId, {
//           deckId,
//           title: deck.title || `Deck #${deckId}`,
//           languageName: deck.languageTrack?.languageName || deck.languageTrack?.name || "General",
//           isoCode: deck.languageTrack?.isoCode || "",
//           creator: deck.user?.fullName || deck.user?.username || "Linguist",
//           flashcardCount: Array.isArray(deck.flashcards) ? deck.flashcards.length : (deck.flashcardCount || 0),
//           totalReviews: cards,
//           sessionCount: 1,
//           accSum: acc || 0,
//           accCount: acc !== null ? 1 : 0,
//         });
//       } else {
//         const item = deckMap.get(deckId);
//         item.totalReviews += cards;
//         item.sessionCount += 1;
//         if (acc !== null) {
//           item.accSum += acc;
//           item.accCount += 1;
//         }
//       }
//     });

//     if (deckMap.size === 0) return [];

//     return Array.from(deckMap.values())
//       .map((item) => ({
//         ...item,
//         accuracy: item.accCount > 0 ? Math.round((item.accSum / item.accCount) * 10) / 10 : null,
//       }))
//       .sort((a, b) => b.totalReviews - a.totalReviews);
//   }, [rawSessions]);

//   // Linguist Performance (Derived from existing Linguist Analytics + Tracks + Decks)
//   const linguistPerformance = useMemo(() => {
//     // Find all linguists across tracks, decks, users
//     const lingMap = new Map();

//     const registerLinguist = (u) => {
//       if (!u || !u.username) return;
//       if (!lingMap.has(u.username)) {
//         lingMap.set(u.username, {
//           id: u.id || `l-${u.username}`,
//           username: u.username,
//           fullName: u.fullName || u.username,
//           assignedLanguages: new Set(),
//           decksCreated: 0,
//           flashcardsCreated: 0,
//         });
//       }
//     };

//     consolidatedUsers.filter((u) => u.role.includes("LINGUIST")).forEach(registerLinguist);

//     rawLanguages.forEach((t) => {
//       const ling = t.user || t.linguist;
//       if (ling?.username) {
//         registerLinguist(ling);
//         const lItem = lingMap.get(ling.username);
//         if (lItem && (t.languageName || t.name)) {
//           lItem.assignedLanguages.add(t.languageName || t.name);
//         }
//       }
//     });

//     rawDecks.forEach((d) => {
//       if (d.user?.username && lingMap.has(d.user.username)) {
//         const lItem = lingMap.get(d.user.username);
//         lItem.decksCreated += 1;
//         lItem.flashcardsCreated += (Array.isArray(d.flashcards) ? d.flashcards.length : (d.flashcardCount || 0));
//       }
//     });

//     return Array.from(lingMap.values()).map((l) => ({
//       ...l,
//       assignedLanguagesStr: Array.from(l.assignedLanguages).join(", ") || "General",
//     }));
//   }, [consolidatedUsers, rawLanguages, rawDecks]);

//   // Historical User Growth Data (Safely Checking for Real Historical Dates)
//   const userGrowthData = useMemo(() => {
//     const monthMap = new Map();

//     consolidatedUsers.forEach((u) => {
//       const d = parseRawDate(u.createdAt);
//       if (!d) return;
//       const key = d.toLocaleDateString("en-US", { month: "short", year: "numeric" });
//       const current = monthMap.get(key) || 0;
//       monthMap.set(key, current + 1);
//     });

//     // Requirement: If historical data is unavailable, do NOT generate fake Apr/May/Jun numbers!
//     // Must show: "Historical user growth data is not available."
//     if (monthMap.size < 2) {
//       return null;
//     }

//     return Array.from(monthMap.entries()).map(([month, count]) => ({
//       month,
//       count,
//     }));
//   }, [consolidatedUsers]);

//   // Engagement Overview Metrics (Real Data Only)
//   const engagementData = useMemo(() => {
//     if (rawSessions.length === 0) return null;

//     const now = new Date();
//     const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
//     const weekStart = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

//     const dailyLearners = new Set();
//     const weeklyLearners = new Set();
//     let totalDurationMinutes = 0;
//     let durationSessionsCount = 0;

//     rawSessions.forEach((s) => {
//       const d = parseRawDate(s.sessionDate || s.startTime || s.createdAt);
//       if (d) {
//         if (d >= todayStart && s.user?.username) dailyLearners.add(s.user.username);
//         if (d >= weekStart && s.user?.username) weeklyLearners.add(s.user.username);
//       }

//       // Check for duration from startTime and endTime
//       const start = parseRawDate(s.startTime);
//       const end = parseRawDate(s.endTime);
//       if (start && end && end > start) {
//         const mins = (end.getTime() - start.getTime()) / 60000;
//         if (mins > 0 && mins < 240) {
//           totalDurationMinutes += mins;
//           durationSessionsCount += 1;
//         }
//       }
//     });

//     const avgCardsPerSession = kpiData.studySessions > 0
//       ? Math.round(kpiData.cardsReviewed / kpiData.studySessions)
//       : null;

//     const avgDuration = durationSessionsCount > 0
//       ? `${Math.round(totalDurationMinutes / durationSessionsCount)} mins`
//       : "Data unavailable";

//     return {
//       dailyActiveLearners: dailyLearners.size,
//       weeklyActiveLearners: weeklyLearners.size,
//       avgCardsPerSession,
//       avgDuration,
//     };
//   }, [rawSessions, kpiData]);

//   // Recent Platform Activity Feed (Built from Real Sessions, Decks, Tracks)
//   const recentActivities = useMemo(() => {
//     const activities = [];

//     rawSessions.forEach((s) => {
//       const d = parseRawDate(s.sessionDate || s.startTime || s.createdAt);
//       if (s.user?.username) {
//         activities.push({
//           id: `session-${s.id || Math.random()}`,
//           type: "session",
//           text: isTamil
//             ? `கற்பவர் @${s.user.username} "${s.deck?.title || "சொற்களஞ்சிய அடுக்கு"}" அடுக்கில் படிப்பு அமர்வை நிறைவு செய்தார்${s.accuracyRate !== null && s.accuracyRate !== undefined ? ` (${Math.round(s.accuracyRate)}% துல்லியம்)` : ""}`
//             : `Learner @${s.user.username} completed study session on "${s.deck?.title || "Vocabulary Deck"}"${s.accuracyRate !== null && s.accuracyRate !== undefined ? ` (${Math.round(s.accuracyRate)}% accuracy)` : ""}`,
//           date: d || new Date(),
//           formattedTime: formatRelativeTime(d, isTamil),
//         });
//       }
//     });

//     rawDecks.forEach((d) => {
//       const date = parseRawDate(d.createdAt);
//       if (d.user?.username) {
//         activities.push({
//           id: `deck-${d.id || Math.random()}`,
//           type: "deck",
//           text: isTamil
//             ? `மொழி ஆசிரியர் @${d.user.username} "${d.title}" படிப்பு அடுக்கை வெளியிட்டார்`
//             : `Linguist @${d.user.username} published study deck "${d.title}"`,
//           date: date || new Date(0),
//           formattedTime: formatRelativeTime(date, isTamil),
//         });
//       }
//     });

//     rawLanguages.forEach((t) => {
//       const date = parseRawDate(t.createdAt);
//       const ling = t.user || t.linguist;
//       activities.push({
//         id: `lang-${t.id || Math.random()}`,
//         type: "language",
//         text: isTamil
//           ? `"${t.languageName || t.name}" மொழித் தடம் சேர்க்கப்பட்டது${ling?.username ? ` (@${ling.username} மூலம்)` : ""}`
//           : `Language track "${t.languageName || t.name}" added${ling?.username ? ` by @${ling.username}` : ""}`,
//         date: date || new Date(0),
//         formattedTime: formatRelativeTime(date, isTamil),
//       });
//     });

//     if (activities.length === 0) return [];
//     return activities.sort((a, b) => b.date.getTime() - a.date.getTime()).slice(0, 8);
//   }, [rawSessions, rawDecks, rawLanguages, isTamil]);

//   // Export Client-Side CSV Report Handler
//   const handleExportReport = () => {
//     try {
//       const fileDate = new Date().toISOString().split("T")[0];
//       const todayStr = formatDisplayDate(new Date());
//       const selectedRangeLabel = DATE_RANGES.find((r) => r.id === dateRange)?.label || "Last 7 Days";

//       let csv = "LANGLOOP ADMIN ANALYTICS REPORT\n";
//       csv += `Generated Date,${todayStr}\n`;
//       csv += `Selected Date Range,${selectedRangeLabel}\n\n`;

//       csv += "--- PLATFORM SUMMARY METRICS ---\n";
//       csv += "Metric,Value\n";
//       csv += `Total Learners,${kpiData.totalLearners}\n`;
//       csv += `Active Learners,${kpiData.activeLearners}\n`;
//       csv += `Study Sessions,${kpiData.studySessions}\n`;
//       csv += `Cards Reviewed,${kpiData.cardsReviewed}\n`;
//       csv += `Average Accuracy,${progressMetrics.averageAccuracy !== null ? progressMetrics.averageAccuracy + "%" : "Data unavailable"}\n\n`;

//       csv += "--- SPACED REPETITION OVERVIEW ---\n";
//       csv += "Metric,Value\n";
//       csv += `Due Today,${srsOverview.dueToday}\n`;
//       csv += `Reviewed Today,${srsOverview.reviewedToday}\n`;
//       csv += `Remaining,${srsOverview.remaining}\n`;
//       csv += `Review Completion,${srsOverview.completionPct}%\n\n`;

//       if (masteryData) {
//         csv += "--- MASTERY DISTRIBUTION ---\n";
//         csv += "Level,Count,Percentage\n";
//         csv += `New,${masteryData.newCards},${masteryData.newPct}%\n`;
//         csv += `Learning,${masteryData.learning},${masteryData.learningPct}%\n`;
//         csv += `Mastered,${masteryData.mastered},${masteryData.masteredPct}%\n\n`;
//       }

//       csv += "--- LANGUAGE TRACK PERFORMANCE ---\n";
//       csv += "Language,ISO Code,Proficiency Level,Learners,Decks,Sessions,Accuracy\n";
//       languagePerformance.forEach((l) => {
//         csv += `"${l.name}",${l.isoCode},"${l.proficiencyLevel}",${l.learnersCount},${l.decksCount},${l.sessionsCount},${l.accuracy !== null ? l.accuracy + "%" : "Analytics unavailable"}\n`;
//       });
//       csv += "\n";

//       if (deckPerformance.length > 0) {
//         csv += "--- DECK PERFORMANCE ---\n";
//         csv += "Deck Title,Language,Flashcards,Total Reviews,Accuracy\n";
//         deckPerformance.forEach((d) => {
//           csv += `"${d.title}","${d.languageName}",${d.flashcardCount},${d.totalReviews},${d.accuracy !== null ? d.accuracy + "%" : "Analytics unavailable"}\n`;
//         });
//         csv += "\n";
//       }

//       if (linguistPerformance.length > 0) {
//         csv += "--- LINGUIST PERFORMANCE ---\n";
//         csv += "Linguist,Assigned Languages,Decks Created,Flashcards Created\n";
//         linguistPerformance.forEach((l) => {
//           csv += `"${l.fullName} (@${l.username})","${l.assignedLanguagesStr}",${l.decksCreated},${l.flashcardsCreated}\n`;
//         });
//         csv += "\n";
//       }

//       const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
//       const url = URL.createObjectURL(blob);
//       const link = document.createElement("a");
//       link.setAttribute("href", url);
//       link.setAttribute("download", `langloop-admin-analytics-${fileDate}.csv`);
//       document.body.appendChild(link);
//       link.click();
//       document.body.removeChild(link);
//       URL.revokeObjectURL(url);

//       setExportToast(isTamil ? "பகுப்பாய்வு அறிக்கை வெற்றிகரமாக ஏற்றுமதி செய்யப்பட்டது!" : "Analytics report exported successfully!");
//       setTimeout(() => setExportToast(""), 3500);
//     } catch (err) {
//       console.error("Export report failed:", err);
//     }
//   };

//   return (
//     <div className="admin-analytics-view" aria-label="Admin Analytics Dashboard">
//       {/* Toast Notification */}
//       {exportToast && (
//         <div className="analytics-toast" role="alert">
//           <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
//             <polyline points="20 6 9 17 4 12" />
//           </svg>
//           <span>{exportToast}</span>
//         </div>
//       )}

//       {/* ====================================================================
//           1. HEADER WITH CONTROLS
//           ==================================================================== */}
//       <section className="analytics-header-card">
//         <div className="analytics-title-group">
//           <span className="analytics-badge-tag">
//             <span className="admin-status-dot-active" /> {isTamil ? "தள அளவீடுகள்" : "Platform Telemetry"}
//           </span>
//           <h1 className="analytics-page-title">
//             <span className="title-gradient">{isTamil ? "பகுப்பாய்வு" : "Analytics"}</span>
//           </h1>
//           <p className="analytics-page-subtitle">
//             {isTamil
//               ? "கற்பவர் முன்னேற்றம், படிப்பு செயல்பாடு, உள்ளடக்க செயல்பாடு மற்றும் தள வளர்ச்சியைப் புரிந்து கொள்ளுங்கள்."
//               : "Understand learner progress, study activity, content performance, and platform growth."}
//           </p>
//         </div>

//         <div className="analytics-header-actions">
//           {/* Date Filter Dropdown */}
//           <div className="analytics-dropdown-container" ref={dropdownRef}>
//             <button
//               type="button"
//               className="analytics-filter-btn"
//               onClick={() => setDropdownOpen(!dropdownOpen)}
//               aria-label={isTamil ? "தேதி வரம்பை வடிகட்டவும்" : "Filter Date Range"}
//               aria-expanded={dropdownOpen}
//             >
//               <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
//                 <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
//                 <line x1="16" y1="2" x2="16" y2="6" />
//                 <line x1="8" y1="2" x2="8" y2="6" />
//                 <line x1="3" y1="10" x2="21" y2="10" />
//               </svg>
//               <span>{(() => {
//                 const current = DATE_RANGES.find((r) => r.id === dateRange);
//                 return current ? (isTamil ? current.ta : current.label) : (isTamil ? "கடந்த 7 நாட்கள்" : "Last 7 Days");
//               })()}</span>
//               <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
//                 <polyline points="6 9 12 15 18 9" />
//               </svg>
//             </button>

//             {dropdownOpen && (
//               <div className="analytics-dropdown-menu" role="menu">
//                 {DATE_RANGES.map((r) => (
//                   <button
//                     key={r.id}
//                     type="button"
//                     className={`analytics-dropdown-item ${dateRange === r.id ? "active" : ""}`}
//                     onClick={() => {
//                       setDateRange(r.id);
//                       setDropdownOpen(false);
//                     }}
//                     role="menuitem"
//                   >
//                     <span>{isTamil ? r.ta : r.label}</span>
//                     {dateRange === r.id && (
//                       <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
//                         <polyline points="20 6 9 17 4 12" />
//                       </svg>
//                     )}
//                   </button>
//                 ))}
//               </div>
//             )}
//           </div>

//           {/* Export Report Button */}
//           <button
//             type="button"
//             className="analytics-export-btn"
//             onClick={handleExportReport}
//             title={isTamil ? "CSV பகுப்பாய்வு அறிக்கையைப் பதிவிறக்கவும்" : "Download CSV Analytics Report"}
//             aria-label={isTamil ? "அறிக்கையை ஏற்றுமதி செய்" : "Export Report"}
//           >
//             <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
//               <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
//               <polyline points="7 10 12 15 17 10" />
//               <line x1="12" y1="15" x2="12" y2="3" />
//             </svg>
//             <span>{isTamil ? "அறிக்கையை ஏற்றுமதி செய்" : "Export Report"}</span>
//           </button>

//           {/* Manual Refresh Button */}
//           <button
//             type="button"
//             className={`analytics-refresh-btn ${refreshing ? "spinning" : ""}`}
//             onClick={() => fetchAnalyticsData(true)}
//             title={isTamil ? "பகுப்பாய்வு அளவீடுகளைப் புதுப்பிக்கவும்" : "Refresh Analytics Telemetry"}
//             aria-label={isTamil ? "தரவைப் புதுப்பிக்கவும்" : "Refresh Data"}
//           >
//             <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
//               <polyline points="23 4 23 10 17 10" />
//               <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
//             </svg>
//           </button>
//         </div>
//       </section>

//       {/* ====================================================================
//           ERROR STATES (If specific endpoints fail)
//           ==================================================================== */}
//       {progressError && (
//         <div className="analytics-error-banner" role="alert">
//           <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
//             <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
//               <circle cx="12" cy="12" r="10" />
//               <line x1="12" y1="8" x2="12" y2="12" />
//               <line x1="12" y1="16" x2="12.01" y2="16" />
//             </svg>
//             <span>{progressError}</span>
//           </div>
//           <button
//             type="button"
//             className="analytics-retry-btn"
//             onClick={() => fetchAnalyticsData(true)}
//           >
//             {isTamil ? "மீண்டும் முயற்சி செய்" : "Retry"}
//           </button>
//         </div>
//       )}

//       {linguistError && (
//         <div className="analytics-error-banner" role="alert">
//           <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
//             <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
//               <circle cx="12" cy="12" r="10" />
//               <line x1="12" y1="8" x2="12" y2="12" />
//               <line x1="12" y1="16" x2="12.01" y2="16" />
//             </svg>
//             <span>{linguistError}</span>
//           </div>
//           <button
//             type="button"
//             className="analytics-retry-btn"
//             onClick={() => fetchAnalyticsData(true)}
//           >
//             {isTamil ? "மீண்டும் முயற்சி செய்" : "Retry"}
//           </button>
//         </div>
//       )}

//       {/* ====================================================================
//           2. KPI ROW (Total Learners, Active Learners, Sessions, Cards Reviewed)
//           ==================================================================== */}
//       <section className="analytics-kpi-grid" aria-label="Key Performance Indicators">
//         {loading ? (
//           <>
//             <div className="analytics-skeleton skeleton-kpi-card" />
//             <div className="analytics-skeleton skeleton-kpi-card" />
//             <div className="analytics-skeleton skeleton-kpi-card" />
//             <div className="analytics-skeleton skeleton-kpi-card" />
//           </>
//         ) : (
//           <>
//             {/* Card 1: Total Learners */}
//             <div className="analytics-kpi-card learners">
//               <div className="kpi-top-row">
//                 <span className="kpi-label">{isTamil ? "மொத்த கற்பவர்கள்" : "Total Learners"}</span>
//                 <div className="kpi-icon-pill learners" aria-hidden="true">
//                   <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
//                     <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
//                     <circle cx="9" cy="7" r="4" />
//                     <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
//                     <path d="M16 3.13a4 4 0 0 1 0 7.75" />
//                   </svg>
//                 </div>
//               </div>
//               <div className="kpi-value-row">
//                 <span className="kpi-big-number">{kpiData.totalLearners.toLocaleString()}</span>
//               </div>
//               <div className="kpi-subtext">
//                 {isTamil ? "பதிவுசெய்யப்பட்ட கற்பவர் கணக்குகள்" : "Registered learner accounts"}
//               </div>
//             </div>

//             {/* Card 2: Active Learners */}
//             <div className="analytics-kpi-card active-users">
//               <div className="kpi-top-row">
//                 <span className="kpi-label">{isTamil ? "செயலில் உள்ள கற்பவர்கள்" : "Active Learners"}</span>
//                 <div className="kpi-icon-pill active-users" aria-hidden="true">
//                   <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
//                     <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
//                   </svg>
//                 </div>
//               </div>
//               <div className="kpi-value-row">
//                 <span className="kpi-big-number">{kpiData.activeLearners.toLocaleString()}</span>
//               </div>
//               <div className="kpi-subtext">
//                 {isTamil ? "தேர்ந்தெடுக்கப்பட்ட காலத்தில் படித்தவர்கள்" : "Studied in selected timeframe"}
//               </div>
//             </div>

//             {/* Card 3: Study Sessions */}
//             <div className="analytics-kpi-card sessions">
//               <div className="kpi-top-row">
//                 <span className="kpi-label">{isTamil ? "படிப்பு அமர்வுகள்" : "Study Sessions"}</span>
//                 <div className="kpi-icon-pill sessions" aria-hidden="true">
//                   <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
//                     <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
//                     <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
//                   </svg>
//                 </div>
//               </div>
//               <div className="kpi-value-row">
//                 <span className="kpi-big-number">{kpiData.studySessions.toLocaleString()}</span>
//                 {kpiData.sessionsTrend !== null && (
//                   <span className={`kpi-trend-pill ${kpiData.sessionsTrend >= 0 ? "positive" : "negative"}`}>
//                     {kpiData.sessionsTrend >= 0 ? `+${kpiData.sessionsTrend}%` : `${kpiData.sessionsTrend}%`}
//                   </span>
//                 )}
//               </div>
//               <div className="kpi-subtext">
//                 {isTamil ? "நிறைவு செய்யப்பட்ட இடைவெளி மறுபயிற்சி அமர்வுகள்" : "Completed spaced review sessions"}
//               </div>
//             </div>

//             {/* Card 4: Cards Reviewed */}
//             <div className="analytics-kpi-card cards">
//               <div className="kpi-top-row">
//                 <span className="kpi-label">{isTamil ? "மதிப்பாய்வு செய்யப்பட்ட அட்டைகள்" : "Cards Reviewed"}</span>
//                 <div className="kpi-icon-pill cards" aria-hidden="true">
//                   <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
//                     <polygon points="12 2 2 7 12 12 22 7 12 2" />
//                     <polyline points="2 17 12 22 22 17" />
//                     <polyline points="2 12 12 17 22 12" />
//                   </svg>
//                 </div>
//               </div>
//               <div className="kpi-value-row">
//                 <span className="kpi-big-number">{kpiData.cardsReviewed.toLocaleString()}</span>
//               </div>
//               <div className="kpi-subtext">
//                 {isTamil ? "மொத்த நினைவூட்டல் அட்டை மறுபயிற்சிகள்" : "Total flashcard recall repetitions"}
//               </div>
//             </div>
//           </>
//         )}
//       </section>

//       {/* ====================================================================
//           3. ROW 2: LEARNER PROGRESS & MASTERY DISTRIBUTION
//           ==================================================================== */}
//       <div className="analytics-two-col-grid">
//         {/* Left: Learner Progress */}
//         <div className="analytics-glass-panel" aria-label="Learner Progress">
//           <div className="panel-header-row">
//             <div className="panel-title-container">
//               <h2 className="panel-title">
//                 <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#8b5cf6" strokeWidth="2">
//                   <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
//                 </svg>
//                 <span>{isTamil ? "கற்பவர் முன்னேற்றம்" : "Learner Progress"}</span>
//               </h2>
//               <p className="panel-subtitle">
//                 {isTamil
//                   ? "கற்பவர் துல்லியம், நிறைவு செய்த அமர்வுகள் மற்றும் தேர்ச்சி நிலைகளைக் கண்காணிக்கவும்."
//                   : "Track learner accuracy, completed sessions, and mastery progression."}
//               </p>
//             </div>
//             <span className="panel-badge-pill">GET /api/analytics/progress</span>
//           </div>

//           {/* Metric Tiles inside Learner Progress */}
//           <div className="progress-metric-tiles-row">
//             <div className="progress-mini-tile">
//               <span className="progress-mini-label">{isTamil ? "சராசரி துல்லியம்" : "Avg Accuracy"}</span>
//               <span className="progress-mini-value">
//                 {progressMetrics.averageAccuracy !== null ? `${progressMetrics.averageAccuracy}%` : (isTamil ? "தரவு கிடைக்கவில்லை" : "Data unavailable")}
//               </span>
//             </div>
//             <div className="progress-mini-tile">
//               <span className="progress-mini-label">{isTamil ? "மதிப்பாய்வு செய்யப்பட்ட அட்டைகள்" : "Cards Reviewed"}</span>
//               <span className="progress-mini-value">
//                 {progressMetrics.cardsReviewed.toLocaleString()}
//               </span>
//             </div>
//             <div className="progress-mini-tile">
//               <span className="progress-mini-label">{isTamil ? "நிறைவு செய்யப்பட்ட அமர்வுகள்" : "Sessions Completed"}</span>
//               <span className="progress-mini-value">
//                 {progressMetrics.completedSessions.toLocaleString()}
//               </span>
//             </div>
//             <div className="progress-mini-tile">
//               <span className="progress-mini-label">{isTamil ? "தேர்ச்சி விகிதம்" : "Mastery Rate"}</span>
//               <span className="progress-mini-value">
//                 {progressMetrics.masteryProgressionPct !== null ? `${progressMetrics.masteryProgressionPct}%` : (progressMetrics.masteredCardsCount > 0 ? `${progressMetrics.masteredCardsCount} ${isTamil ? "அட்டைகள்" : "cards"}` : (isTamil ? "தரவு கிடைக்கவில்லை" : "Data unavailable"))}
//               </span>
//             </div>
//           </div>

//           {/* Progress Chart Area: Only render real points, or show empty state */}
//           <div className="analytics-chart-container">
//             {progressTimeSeries && progressTimeSeries.length >= 2 ? (
//               <svg className="analytics-svg-chart" viewBox="0 0 500 200" preserveAspectRatio="none">
//                 <defs>
//                   <linearGradient id="progressGradient" x1="0" y1="0" x2="0" y2="1">
//                     <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.35" />
//                     <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0.0" />
//                   </linearGradient>
//                 </defs>

//                 {/* Horizontal Grid lines */}
//                 <line x1="40" y1="30" x2="480" y2="30" className="chart-grid-line" />
//                 <line x1="40" y1="80" x2="480" y2="80" className="chart-grid-line" />
//                 <line x1="40" y1="130" x2="480" y2="130" className="chart-grid-line" />
//                 <line x1="40" y1="170" x2="480" y2="170" className="chart-grid-line" />

//                 {/* Y-axis labels */}
//                 <text x="10" y="34" className="chart-axis-text">100%</text>
//                 <text x="10" y="84" className="chart-axis-text">75%</text>
//                 <text x="10" y="134" className="chart-axis-text">50%</text>
//                 <text x="10" y="174" className="chart-axis-text">0%</text>

//                 {(() => {
//                   const paddingX = 50;
//                   const usableWidth = 430;
//                   const stepX = usableWidth / (progressTimeSeries.length - 1);
//                   const minY = 30;
//                   const maxY = 170;
//                   const usableHeight = maxY - minY;

//                   const points = progressTimeSeries.map((p, idx) => {
//                     const acc = p.accuracy !== null ? p.accuracy : 50;
//                     const x = paddingX + idx * stepX;
//                     const y = maxY - (acc / 100) * usableHeight;
//                     return { ...p, x, y };
//                   });

//                   const polylinePoints = points.map((p) => `${p.x},${p.y}`).join(" ");
//                   const areaPoints = `${points[0].x},${maxY} ${polylinePoints} ${points[points.length - 1].x},${maxY}`;

//                   return (
//                     <>
//                       {/* Gradient Fill under line */}
//                       <polygon points={areaPoints} fill="url(#progressGradient)" />

//                       {/* Stroke Line */}
//                       <polyline
//                         points={polylinePoints}
//                         fill="none"
//                         stroke="#8b5cf6"
//                         strokeWidth="3"
//                         strokeLinecap="round"
//                         strokeLinejoin="round"
//                       />

//                       {/* Data Point Circles */}
//                       {points.map((p, idx) => (
//                         <g key={idx}>
//                           <circle
//                             cx={p.x}
//                             cy={p.y}
//                             r="4.5"
//                             className="chart-data-point"
//                             onMouseEnter={() => setHoveredProgressPoint(p)}
//                             onMouseLeave={() => setHoveredProgressPoint(null)}
//                           />
//                           <text x={p.x} y="192" textAnchor="middle" className="chart-axis-text">
//                             {p.label}
//                           </text>
//                         </g>
//                       ))}
//                     </>
//                   );
//                 })()}
//               </svg>
//             ) : (
//               <div className="analytics-empty-panel">
//                 <div className="analytics-empty-icon">
//                   <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
//                     <line x1="18" y1="20" x2="18" y2="10" />
//                     <line x1="12" y1="20" x2="12" y2="4" />
//                     <line x1="6" y1="20" x2="6" y2="14" />
//                   </svg>
//                 </div>
//                 <p className="analytics-empty-title">{isTamil ? "வரலாற்று முன்னேற்றத் தரவு கிடைக்கவில்லை." : "Historical progress data is not available."}</p>
//                 <p className="analytics-empty-desc">
//                   {isTamil ? "உண்மையான அமர்வு அளவீடுகளிலிருந்து கற்பவர் தரவுகள் மேலே காட்டப்படுகின்றன." : "Aggregate learner metrics are displayed above from real session telemetry."}
//                 </p>
//               </div>
//             )}

//             {/* Hover Tooltip */}
//             {hoveredProgressPoint && (
//               <div
//                 className="chart-tooltip"
//                 style={{
//                   left: `${(hoveredProgressPoint.x / 500) * 100}%`,
//                   top: `${(hoveredProgressPoint.y / 200) * 100}%`,
//                 }}
//               >
//                 <div><strong>{hoveredProgressPoint.label}</strong></div>
//                 <div>{isTamil ? "துல்லியம்:" : "Accuracy:"} {hoveredProgressPoint.accuracy !== null ? `${hoveredProgressPoint.accuracy}%` : "N/A"}</div>
//                 <div>{isTamil ? "அட்டைகள்:" : "Cards:"} {hoveredProgressPoint.cards}</div>
//                 <div>{isTamil ? "அமர்வுகள்:" : "Sessions:"} {hoveredProgressPoint.sessions}</div>
//               </div>
//             )}
//           </div>
//         </div>

//         {/* Right: Mastery Distribution (SRS Donut Chart) */}
//         <div className="analytics-glass-panel" aria-label="Mastery Distribution">
//           <div className="panel-header-row">
//             <div className="panel-title-container">
//               <h2 className="panel-title">
//                 <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" strokeWidth="2">
//                   <circle cx="12" cy="12" r="10" />
//                   <path d="M12 2a10 10 0 0 1 10 10" />
//                 </svg>
//                 <span>{isTamil ? "தேர்ச்சி பகிர்வு" : "Mastery Distribution"}</span>
//               </h2>
//               <p className="panel-subtitle">{isTamil ? "SRS தக்கவைப்பு தேர்ச்சி முன்னேற்றம்" : "SRS retention mastery progression"}</p>
//             </div>
//             <span className="panel-badge-pill">SRS Retention</span>
//           </div>

//           {masteryData ? (
//             <div className="mastery-donut-layout">
//               {/* Donut SVG */}
//               <div className="donut-svg-wrapper">
//                 <svg width="150" height="150" viewBox="0 0 100 100">
//                   {/* Background track circle */}
//                   <circle
//                     cx="50"
//                     cy="50"
//                     r="40"
//                     fill="transparent"
//                     stroke="rgba(255, 255, 255, 0.05)"
//                     strokeWidth="10"
//                   />

//                   {/* MASTERED Arc (Emerald) */}
//                   <circle
//                     cx="50"
//                     cy="50"
//                     r="40"
//                     fill="transparent"
//                     stroke="#10b981"
//                     strokeWidth="10"
//                     strokeDasharray={`${(masteryData.masteredPct / 100) * 251.2} 251.2`}
//                     strokeDashoffset="0"
//                     strokeLinecap="round"
//                     transform="rotate(-90 50 50)"
//                     style={{ transition: "stroke-dasharray 0.6s ease" }}
//                   />

//                   {/* LEARNING Arc (Purple) */}
//                   <circle
//                     cx="50"
//                     cy="50"
//                     r="40"
//                     fill="transparent"
//                     stroke="#a855f7"
//                     strokeWidth="10"
//                     strokeDasharray={`${(masteryData.learningPct / 100) * 251.2} 251.2`}
//                     strokeDashoffset={`-${(masteryData.masteredPct / 100) * 251.2}`}
//                     strokeLinecap="round"
//                     transform="rotate(-90 50 50)"
//                     style={{ transition: "stroke-dasharray 0.6s ease" }}
//                   />

//                   {/* NEW Arc (Blue/Cyan) */}
//                   <circle
//                     cx="50"
//                     cy="50"
//                     r="40"
//                     fill="transparent"
//                     stroke="#38bdf8"
//                     strokeWidth="10"
//                     strokeDasharray={`${(masteryData.newPct / 100) * 251.2} 251.2`}
//                     strokeDashoffset={`-${((masteryData.masteredPct + masteryData.learningPct) / 100) * 251.2}`}
//                     strokeLinecap="round"
//                     transform="rotate(-90 50 50)"
//                     style={{ transition: "stroke-dasharray 0.6s ease" }}
//                   />
//                 </svg>

//                 <div className="donut-center-content">
//                   <span className="donut-center-label">{isTamil ? "மொத்த அட்டைகள்" : "Total Cards"}</span>
//                   <span className="donut-center-val">{masteryData.total.toLocaleString()}</span>
//                 </div>
//               </div>

//               {/* Clean Legend */}
//               <div className="mastery-legend-list">
//                 <div className="mastery-legend-row">
//                   <div className="mastery-legend-left">
//                     <span className="mastery-color-indicator new" />
//                     <span className="mastery-legend-title">{isTamil ? "புதியவை" : "NEW"}</span>
//                   </div>
//                   <div className="mastery-legend-right">
//                     <span className="mastery-legend-count">{masteryData.newCards}</span>
//                     <span className="mastery-legend-pct">({masteryData.newPct}%)</span>
//                   </div>
//                 </div>

//                 <div className="mastery-legend-row">
//                   <div className="mastery-legend-left">
//                     <span className="mastery-color-indicator learning" />
//                     <span className="mastery-legend-title">{isTamil ? "கற்கிறது" : "LEARNING"}</span>
//                   </div>
//                   <div className="mastery-legend-right">
//                     <span className="mastery-legend-count">{masteryData.learning}</span>
//                     <span className="mastery-legend-pct">({masteryData.learningPct}%)</span>
//                   </div>
//                 </div>

//                 <div className="mastery-legend-row">
//                   <div className="mastery-legend-left">
//                     <span className="mastery-color-indicator mastered" />
//                     <span className="mastery-legend-title">{isTamil ? "தேர்ச்சி பெற்றது" : "MASTERED"}</span>
//                   </div>
//                   <div className="mastery-legend-right">
//                     <span className="mastery-legend-count">{masteryData.mastered}</span>
//                     <span className="mastery-legend-pct">({masteryData.masteredPct}%)</span>
//                   </div>
//                 </div>
//               </div>
//             </div>
//           ) : (
//             <div className="analytics-empty-panel">
//               <div className="analytics-empty-icon">
//                 <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
//                   <circle cx="12" cy="12" r="10" />
//                   <line x1="12" y1="8" x2="12" y2="12" />
//                   <line x1="12" y1="16" x2="12.01" y2="16" />
//                 </svg>
//               </div>
//               <p className="analytics-empty-title">{isTamil ? "தேர்ச்சித் தரவு எதுவும் கிடைக்கவில்லை." : "No mastery data available."}</p>
//               <p className="analytics-empty-desc">{isTamil ? "அட்டைகள் மதிப்பாய்வு செய்யப்படும்போது தேர்ச்சிப் பகிர்வு நிரப்பப்படும்." : "Mastery distribution will populate as cards are reviewed."}</p>
//             </div>
//           )}
//         </div>
//       </div>

//       {/* ====================================================================
//           4. ROW 3: STUDY ACTIVITY & SPACED REPETITION OVERVIEW
//           ==================================================================== */}
//       <div className="analytics-two-col-equal">
//         {/* Left: Study Activity */}
//         <div className="analytics-glass-panel" aria-label="Study Activity">
//           <div className="panel-header-row">
//             <div className="panel-title-container">
//               <h2 className="panel-title">
//                 <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2">
//                   <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
//                   <line x1="8" y1="21" x2="16" y2="21" />
//                   <line x1="12" y1="17" x2="12" y2="21" />
//                 </svg>
//                 <span>{isTamil ? "படிப்பு செயல்பாடு" : "Study Activity"}</span>
//               </h2>
//               <p className="panel-subtitle">
//                 {isTamil ? "கற்பவர்கள் லாங்லூப்பை எவ்வளவு சுறுசுறுப்பாகப் பயன்படுத்துகிறார்கள் என்பதைக் காட்டுகிறது" : "Show how actively learners use LangLoop"}
//               </p>
//             </div>
//             <span className="panel-badge-pill">StudySession</span>
//           </div>

//           {/* Metric Tiles for Study Activity */}
//           <div className="progress-metric-tiles-row" style={{ gridTemplateColumns: "repeat(4, 1fr)" }}>
//             <div className="progress-mini-tile">
//               <span className="progress-mini-label">{isTamil ? "மொத்த அமர்வுகள்" : "Total Sessions"}</span>
//               <span className="progress-mini-value">{kpiData.studySessions}</span>
//             </div>
//             <div className="progress-mini-tile">
//               <span className="progress-mini-label">{isTamil ? "நிறைவு செய்யப்பட்டவை" : "Completed"}</span>
//               <span className="progress-mini-value">{kpiData.studySessions}</span>
//             </div>
//             <div className="progress-mini-tile">
//               <span className="progress-mini-label">{isTamil ? "மதிப்பாய்வு செய்யப்பட்ட அட்டைகள்" : "Cards Reviewed"}</span>
//               <span className="progress-mini-value">{kpiData.cardsReviewed}</span>
//             </div>
//             <div className="progress-mini-tile">
//               <span className="progress-mini-label">{isTamil ? "அமர்வு துல்லியம்" : "Session Accuracy"}</span>
//               <span className="progress-mini-value">
//                 {progressMetrics.averageAccuracy !== null ? `${progressMetrics.averageAccuracy}%` : "N/A"}
//               </span>
//             </div>
//           </div>

//           {/* Real Bar Chart or Meaningful Empty State */}
//           <div className="analytics-chart-container" style={{ height: "180px" }}>
//             {progressTimeSeries && progressTimeSeries.length > 0 ? (
//               <svg className="analytics-svg-chart" viewBox="0 0 500 160" preserveAspectRatio="none">
//                 {(() => {
//                   const maxVal = Math.max(1, ...progressTimeSeries.map((p) => p.sessions));
//                   const barWidth = Math.min(36, 400 / progressTimeSeries.length - 8);
//                   const stepX = 420 / progressTimeSeries.length;

//                   return progressTimeSeries.map((item, idx) => {
//                     const barHeight = Math.max(12, (item.sessions / maxVal) * 110);
//                     const x = 40 + idx * stepX + (stepX - barWidth) / 2;
//                     const y = 130 - barHeight;

//                     return (
//                       <g key={idx}>
//                         <rect
//                           x={x}
//                           y={y}
//                           width={barWidth}
//                           height={barHeight}
//                           rx="5"
//                           fill="url(#activityBarGrad)"
//                           style={{ cursor: "pointer", transition: "opacity 0.2s ease" }}
//                           onMouseEnter={() => setHoveredActivityBar({ ...item, x, y })}
//                           onMouseLeave={() => setHoveredActivityBar(null)}
//                         />
//                         <text x={x + barWidth / 2} y="148" textAnchor="middle" className="chart-axis-text">
//                           {item.label}
//                         </text>
//                       </g>
//                     );
//                   });
//                 })()}

//                 <defs>
//                   <linearGradient id="activityBarGrad" x1="0" y1="0" x2="0" y2="1">
//                     <stop offset="0%" stopColor="#10b981" />
//                     <stop offset="100%" stopColor="#059669" />
//                   </linearGradient>
//                 </defs>
//               </svg>
//             ) : (
//               <div className="analytics-empty-panel">
//                 <div className="analytics-empty-icon">
//                   <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
//                     <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
//                     <line x1="16" y1="2" x2="16" y2="6" />
//                     <line x1="8" y1="2" x2="8" y2="6" />
//                   </svg>
//                 </div>
//                 <p className="analytics-empty-title">{isTamil ? "இந்தக் காலத்தில் படிப்பு செயல்பாடு எதுவும் பதிவு செய்யப்படவில்லை." : "No study activity recorded in this period."}</p>
//                 <p className="analytics-empty-desc">{isTamil ? "கற்பவர்கள் நிறைவு செய்யும் அமர்வுகள் இங்கே தோன்றும்." : "Sessions completed by learners will appear here."}</p>
//               </div>
//             )}

//             {hoveredActivityBar && (
//               <div
//                 className="chart-tooltip"
//                 style={{
//                   left: `${(hoveredActivityBar.x / 500) * 100}%`,
//                   top: `${(hoveredActivityBar.y / 160) * 100}%`,
//                 }}
//               >
//                 <div><strong>{hoveredActivityBar.label}</strong></div>
//                 <div>{isTamil ? "அமர்வுகள்:" : "Sessions:"} {hoveredActivityBar.sessions}</div>
//                 <div>{isTamil ? "அட்டைகள்:" : "Cards:"} {hoveredActivityBar.cards}</div>
//               </div>
//             )}
//           </div>
//         </div>

//         {/* Right: Spaced Repetition Overview */}
//         <div className="analytics-glass-panel" aria-label="Spaced Repetition Overview">
//           <div className="panel-header-row">
//             <div className="panel-title-container">
//               <h2 className="panel-title">
//                 <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" strokeWidth="2">
//                   <path d="M12 8v4l3 3" />
//                   <circle cx="12" cy="12" r="9" />
//                 </svg>
//                 <span>{isTamil ? "இடைவெளி மறுபயிற்சி கண்ணோட்டம்" : "Spaced Repetition Overview"}</span>
//               </h2>
//               <p className="panel-subtitle">{isTamil ? "தினசரி மதிப்பாய்வு வரிசைகள் மற்றும் தக்கவைப்பு திட்டமிடல்" : "Daily review queues and retention scheduling"}</p>
//             </div>
//             <span className="panel-badge-pill">SRS Telemetry</span>
//           </div>

//           {/* 4 SRS Metrics Grid */}
//           <div className="srs-metrics-grid">
//             <div className="srs-metric-tile">
//               <span className="srs-tile-label">{isTamil ? "இன்று செய்ய வேண்டியவை" : "Due Today"}</span>
//               <span className="srs-tile-val">{srsOverview.dueToday}</span>
//             </div>
//             <div className="srs-metric-tile">
//               <span className="srs-tile-label">{isTamil ? "இன்று மதிப்பாய்வு செய்தவை" : "Reviewed Today"}</span>
//               <span className="srs-tile-val">{srsOverview.reviewedToday}</span>
//             </div>
//             <div className="srs-metric-tile">
//               <span className="srs-tile-label">{isTamil ? "மீதமுள்ளவை" : "Remaining"}</span>
//               <span className="srs-tile-val">{srsOverview.remaining}</span>
//             </div>
//             <div className="srs-metric-tile">
//               <span className="srs-tile-label">{isTamil ? "மறுபயிற்சி நிறைவு" : "Review Completion"}</span>
//               <span className="srs-tile-val">{srsOverview.completionPct}%</span>
//               <div className="srs-completion-bar">
//                 <div
//                   className="srs-completion-fill"
//                   style={{ width: `${srsOverview.completionPct}%` }}
//                 />
//               </div>
//             </div>
//           </div>

//           {/* Review Performance Section (Rule: Backend does not store Easy/Good/Hard/Again breakdown) */}
//           <div className="review-perf-container">
//             <div className="review-perf-title">{isTamil ? "மதிப்பாய்வு செயல்பாடு (எளிது / நன்று / கடினம் / மீண்டும்)" : "Review Performance (Easy / Good / Hard / Again)"}</div>
//             <p className="review-perf-message">{isTamil ? "மதிப்பாய்வு செயல்பாடு தரவு இன்னும் கிடைக்கவில்லை." : "Review performance data is not available yet."}</p>
//           </div>
//         </div>
//       </div>

//       {/* ====================================================================
//           5. ROW 4: LANGUAGE PERFORMANCE & TOP PERFORMING DECKS
//           ==================================================================== */}
//       <div className="analytics-two-col-grid">
//         {/* Left: Language Performance */}
//         <div className="analytics-glass-panel" aria-label="Language Performance">
//           <div className="panel-header-row">
//             <div className="panel-title-container">
//               <h2 className="panel-title">
//                 <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2">
//                   <circle cx="12" cy="12" r="10" />
//                   <line x1="2" y1="12" x2="22" y2="12" />
//                   <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
//                 </svg>
//                 <span>{isTamil ? "மொழித் தடங்கள் செயல்பாடு" : "Language Performance"}</span>
//               </h2>
//               <p className="panel-subtitle">{isTamil ? "பாடத்திட்ட அளவீடுகள் மற்றும் கற்பவர் பங்கேற்பு" : "Curriculum track metrics and learner participation"}</p>
//             </div>
//             <span className="panel-badge-pill">{languagePerformance.length} {isTamil ? "தடங்கள்" : "Tracks"}</span>
//           </div>

//           {/* Optional Highlights */}
//           {languageHighlights && (
//             <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px", marginBottom: "16px" }}>
//               {languageHighlights.mostPopular && (
//                 <div style={{ background: "rgba(59, 130, 246, 0.08)", border: "1px solid rgba(59, 130, 246, 0.2)", borderRadius: "10px", padding: "10px 14px" }}>
//                   <div style={{ fontSize: "0.7rem", color: "#60a5fa", textTransform: "uppercase", fontWeight: 700 }}>{isTamil ? "மிகவும் பிரபலமான தடம்" : "Most Popular Track"}</div>
//                   <div style={{ fontSize: "0.95rem", fontWeight: 700, color: "#ffffff", marginTop: "2px" }}>
//                     {getLanguageFlag(languageHighlights.mostPopular.isoCode, languageHighlights.mostPopular.name)} {languageHighlights.mostPopular.name}
//                   </div>
//                   <div style={{ fontSize: "0.72rem", color: "#94a3b8" }}>{languageHighlights.mostPopular.learnersCount} {isTamil ? "கற்பவர்கள் சேர்ந்துள்ளனர்" : "learners enrolled"}</div>
//                 </div>
//               )}
//               {languageHighlights.highestAcc && (
//                 <div style={{ background: "rgba(16, 185, 129, 0.08)", border: "1px solid rgba(16, 185, 129, 0.2)", borderRadius: "10px", padding: "10px 14px" }}>
//                   <div style={{ fontSize: "0.7rem", color: "#34d399", textTransform: "uppercase", fontWeight: 700 }}>{isTamil ? "அதிகபட்ச துல்லியம்" : "Highest Accuracy"}</div>
//                   <div style={{ fontSize: "0.95rem", fontWeight: 700, color: "#ffffff", marginTop: "2px" }}>
//                     {getLanguageFlag(languageHighlights.highestAcc.isoCode, languageHighlights.highestAcc.name)} {languageHighlights.highestAcc.name}
//                   </div>
//                   <div style={{ fontSize: "0.72rem", color: "#94a3b8" }}>{languageHighlights.highestAcc.accuracy}% {isTamil ? "சராசரி நினைவுகூர்தல்" : "average recall"}</div>
//                 </div>
//               )}
//             </div>
//           )}

//           {/* Language Table */}
//           {languagePerformance.length > 0 ? (
//             <div className="analytics-table-wrapper">
//               <table className="analytics-table">
//                 <thead>
//                   <tr>
//                     <th>{isTamil ? "மொழி" : "Language"}</th>
//                     <th>{isTamil ? "நிலை" : "Proficiency"}</th>
//                     <th>{isTamil ? "கற்பவர்கள்" : "Learners"}</th>
//                     <th>{isTamil ? "அடுக்குகள்" : "Decks"}</th>
//                     <th>{isTamil ? "மதிப்பாய்வு செய்யப்பட்ட அட்டைகள்" : "Cards Reviewed"}</th>
//                     <th>{isTamil ? "துல்லியம்" : "Accuracy"}</th>
//                   </tr>
//                 </thead>
//                 <tbody>
//                   {languagePerformance.map((lang) => (
//                     <tr key={lang.id}>
//                       <td>
//                         <div className="table-entity-cell">
//                           <span className="table-entity-flag">
//                             {getLanguageFlag(lang.isoCode, lang.name)}
//                           </span>
//                           <div className="table-entity-info">
//                             <span className="table-entity-name">{lang.name}</span>
//                             <span className="table-entity-meta">{lang.isoCode ? lang.isoCode.toUpperCase() : "ISO"}</span>
//                           </div>
//                         </div>
//                       </td>
//                       <td>
//                         <span className={`table-badge ${lang.proficiencyLevel.toLowerCase()}`}>
//                           {formatDifficulty(lang.proficiencyLevel, isTamil)}
//                         </span>
//                       </td>
//                       <td>{lang.learnersCount > 0 ? lang.learnersCount : "—"}</td>
//                       <td>{lang.decksCount}</td>
//                       <td>{lang.cardsReviewed > 0 ? lang.cardsReviewed.toLocaleString() : "—"}</td>
//                       <td>
//                         {lang.accuracy !== null ? (
//                           <div className="accuracy-cell-bar">
//                             <div className="accuracy-fill-track">
//                               <div
//                                 className="accuracy-fill"
//                                 style={{ width: `${Math.min(100, Math.max(0, lang.accuracy))}%` }}
//                               />
//                             </div>
//                             <span>{lang.accuracy}%</span>
//                           </div>
//                         ) : (
//                           <span style={{ color: "#64748b", fontSize: "0.76rem" }}>{isTamil ? "பகுப்பாய்வு கிடைக்கவில்லை" : "Analytics unavailable"}</span>
//                         )}
//                       </td>
//                     </tr>
//                   ))}
//                 </tbody>
//               </table>
//             </div>
//           ) : (
//             <div className="analytics-empty-panel">
//               <p className="analytics-empty-title">{isTamil ? "மொழித் தடங்கள் எதுவும் கிடைக்கவில்லை." : "No language tracks available."}</p>
//             </div>
//           )}
//         </div>

//         {/* Right: Top Performing Decks */}
//         <div className="analytics-glass-panel" aria-label="Deck Performance">
//           <div className="panel-header-row">
//             <div className="panel-title-container">
//               <h2 className="panel-title">
//                 <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#a855f7" strokeWidth="2">
//                   <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
//                   <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
//                 </svg>
//                 <span>{isTamil ? "சிறந்த செயல்திறன் கொண்ட அடுக்குகள்" : "Top Performing Decks"}</span>
//               </h2>
//               <p className="panel-subtitle">{isTamil ? "அடுக்கு மதிப்பாய்வு எண்ணிக்கை மற்றும் துல்லியம்" : "Deck review volume and accuracy ratings"}</p>
//             </div>
//             <span className="panel-badge-pill">StudyDeck</span>
//           </div>

//           {deckPerformance.length > 0 ? (
//             <div className="analytics-table-wrapper">
//               <table className="analytics-table">
//                 <thead>
//                   <tr>
//                     <th>{isTamil ? "அடுக்கு தலைப்பு" : "Deck Title"}</th>
//                     <th>{isTamil ? "மொழி" : "Language"}</th>
//                     <th>{isTamil ? "நினைவூட்டல் அட்டைகள்" : "Flashcards"}</th>
//                     <th>{isTamil ? "மதிப்பாய்வுகள்" : "Reviews"}</th>
//                     <th>{isTamil ? "துல்லியம்" : "Accuracy"}</th>
//                   </tr>
//                 </thead>
//                 <tbody>
//                   {deckPerformance.slice(0, 6).map((d) => (
//                     <tr key={d.deckId}>
//                       <td>
//                         <span className="table-entity-name">{d.title}</span>
//                       </td>
//                       <td>
//                         <span style={{ fontSize: "0.8rem", color: "#94a3b8" }}>
//                           {getLanguageFlag(d.isoCode, d.languageName)} {d.languageName}
//                         </span>
//                       </td>
//                       <td>{d.flashcardCount}</td>
//                       <td>{d.totalReviews}</td>
//                       <td>
//                         {d.accuracy !== null ? (
//                           <div className="accuracy-cell-bar">
//                             <div className="accuracy-fill-track">
//                               <div
//                                 className="accuracy-fill"
//                                 style={{ width: `${Math.min(100, Math.max(0, d.accuracy))}%` }}
//                               />
//                             </div>
//                             <span>{d.accuracy}%</span>
//                           </div>
//                         ) : (
//                           <span style={{ color: "#64748b" }}>—</span>
//                         )}
//                       </td>
//                     </tr>
//                   ))}
//                 </tbody>
//               </table>
//             </div>
//           ) : (
//             <div className="analytics-empty-panel">
//               <div className="analytics-empty-icon">
//                 <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
//                   <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
//                   <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
//                 </svg>
//               </div>
//               <p className="analytics-empty-title">
//                 {isTamil
//                   ? "அடுக்கு அளவிலான மதிப்பாய்வுத் தரவு கிடைக்கும்போது அடுக்கு செயல்திறன் பகுப்பாய்வு தோன்றும்."
//                   : "Deck performance analytics will appear when deck-level review data is available."}
//               </p>
//               <p className="analytics-empty-desc">
//                 {isTamil
//                   ? "கற்பவர்கள் படிப்பு முறையில் அடுக்குகளைப் படிக்கும்போது மதிப்பாய்வுத் தரவு தானாகவே பதிவு செய்யப்படும்."
//                   : "Review data is recorded automatically as learners study decks in Study Mode."}
//               </p>
//             </div>
//           )}
//         </div>
//       </div>

//       {/* ====================================================================
//           6. ROW 5: LINGUIST PERFORMANCE & USER GROWTH
//           ==================================================================== */}
//       <div className="analytics-two-col-equal">
//         {/* Left: Linguist Performance */}
//         <div className="analytics-glass-panel" aria-label="Linguist Performance">
//           <div className="panel-header-row">
//             <div className="panel-title-container">
//               <h2 className="panel-title">
//                 <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#06b6d4" strokeWidth="2">
//                   <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
//                   <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
//                 </svg>
//                 <span>Linguist Performance</span>
//               </h2>
//               <p className="panel-subtitle">Content creation and curriculum contributions</p>
//             </div>
//             <span className="panel-badge-pill">GET /api/analytics/linguist</span>
//           </div>

//           {/* Linguist Analytics Summary Bar */}
//           {linguistData && (
//             <div className="progress-metric-tiles-row" style={{ gridTemplateColumns: "repeat(3, 1fr)" }}>
//               <div className="progress-mini-tile">
//                 <span className="progress-mini-label">Total Tracks</span>
//                 <span className="progress-mini-value">{linguistData.tracksCount ?? rawLanguages.length}</span>
//               </div>
//               <div className="progress-mini-tile">
//                 <span className="progress-mini-label">Total Decks</span>
//                 <span className="progress-mini-value">{linguistData.totalDecks ?? rawDecks.length}</span>
//               </div>
//               <div className="progress-mini-tile">
//                 <span className="progress-mini-label">Total Cards</span>
//                 <span className="progress-mini-value">{linguistData.totalFlashcards ?? computedTotalFlashcards}</span>
//               </div>
//             </div>
//           )}

//           {linguistPerformance.length > 0 ? (
//             <div className="analytics-table-wrapper">
//               <table className="analytics-table">
//                 <thead>
//                   <tr>
//                     <th>Linguist</th>
//                     <th>Assigned Languages</th>
//                     <th>Decks</th>
//                     <th>Flashcards</th>
//                   </tr>
//                 </thead>
//                 <tbody>
//                   {linguistPerformance.map((ling) => (
//                     <tr key={ling.username}>
//                       <td>
//                         <div className="table-entity-cell">
//                           <div className="table-avatar">{getUserInitials(ling.fullName || ling.username)}</div>
//                           <div className="table-entity-info">
//                             <span className="table-entity-name">{ling.fullName}</span>
//                             <span className="table-entity-meta">@{ling.username}</span>
//                           </div>
//                         </div>
//                       </td>
//                       <td>
//                         <span style={{ fontSize: "0.8rem", color: "#e2e8f0" }}>
//                           {ling.assignedLanguagesStr}
//                         </span>
//                       </td>
//                       <td>{ling.decksCreated}</td>
//                       <td>{ling.flashcardsCreated}</td>
//                     </tr>
//                   ))}
//                 </tbody>
//               </table>
//             </div>
//           ) : (
//             <div className="analytics-empty-panel">
//               <p className="analytics-empty-title">No linguists registered yet.</p>
//             </div>
//           )}
//         </div>

//         {/* Right: User Growth */}
//         <div className="analytics-glass-panel" aria-label="User Growth">
//           <div className="panel-header-row">
//             <div className="panel-title-container">
//               <h2 className="panel-title">
//                 <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#6366f1" strokeWidth="2">
//                   <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
//                   <circle cx="8.5" cy="7" r="4" />
//                   <polyline points="17 11 19 13 23 9" />
//                 </svg>
//                 <span>User Growth</span>
//               </h2>
//               <p className="panel-subtitle">Platform adoption and registered accounts</p>
//             </div>
//             <span className="panel-badge-pill">{consolidatedUsers.length} Users</span>
//           </div>

//           {/* Real Breakdown Tiles */}
//           <div className="progress-metric-tiles-row" style={{ gridTemplateColumns: "repeat(3, 1fr)" }}>
//             <div className="progress-mini-tile">
//               <span className="progress-mini-label">Learners</span>
//               <span className="progress-mini-value">
//                 {consolidatedUsers.filter((u) => u.role.includes("LEARNER")).length}
//               </span>
//             </div>
//             <div className="progress-mini-tile">
//               <span className="progress-mini-label">Linguists</span>
//               <span className="progress-mini-value">
//                 {consolidatedUsers.filter((u) => u.role.includes("LINGUIST")).length}
//               </span>
//             </div>
//             <div className="progress-mini-tile">
//               <span className="progress-mini-label">Admins</span>
//               <span className="progress-mini-value">
//                 {consolidatedUsers.filter((u) => u.role.includes("ADMIN")).length}
//               </span>
//             </div>
//           </div>

//           {/* User Growth Chart or Strict Empty State */}
//           <div className="analytics-chart-container" style={{ height: "180px" }}>
//             {userGrowthData ? (
//               <svg className="analytics-svg-chart" viewBox="0 0 500 160">
//                 {/* SVG rendering of real historical months */}
//               </svg>
//             ) : (
//               <div className="analytics-empty-panel">
//                 <div className="analytics-empty-icon">
//                   <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
//                     <line x1="18" y1="20" x2="18" y2="10" />
//                     <line x1="12" y1="20" x2="12" y2="4" />
//                     <line x1="6" y1="20" x2="6" y2="14" />
//                   </svg>
//                 </div>
//                 <p className="analytics-empty-title">Historical user growth data is not available.</p>
//                 <p className="analytics-empty-desc">
//                   Active role allocations are displayed above from real system user accounts.
//                 </p>
//               </div>
//             )}
//           </div>
//         </div>
//       </div>

//       {/* ====================================================================
//           7. ROW 6: ENGAGEMENT OVERVIEW & RECENT PLATFORM ACTIVITY
//           ==================================================================== */}
//       <div className="analytics-two-col-grid">
//         {/* Left: Engagement Overview (Optional Section) */}
//         {engagementData && (
//           <div className="analytics-glass-panel" aria-label="Engagement Overview">
//             <div className="panel-header-row">
//               <div className="panel-title-container">
//                 <h2 className="panel-title">
//                   <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#ec4899" strokeWidth="2">
//                     <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
//                   </svg>
//                   <span>Engagement Overview</span>
//                 </h2>
//                 <p className="panel-subtitle">Platform session frequency and study depth</p>
//               </div>
//               <span className="panel-badge-pill">Live Activity</span>
//             </div>

//             <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "14px" }}>
//               <div className="progress-mini-tile" style={{ padding: "16px" }}>
//                 <span className="progress-mini-label">Daily Active Learners</span>
//                 <span className="progress-mini-value" style={{ fontSize: "1.6rem" }}>
//                   {engagementData.dailyActiveLearners}
//                 </span>
//                 <span style={{ fontSize: "0.72rem", color: "#94a3b8", marginTop: "4px" }}>
//                   Unique learners active today
//                 </span>
//               </div>

//               <div className="progress-mini-tile" style={{ padding: "16px" }}>
//                 <span className="progress-mini-label">Weekly Active Learners</span>
//                 <span className="progress-mini-value" style={{ fontSize: "1.6rem" }}>
//                   {engagementData.weeklyActiveLearners}
//                 </span>
//                 <span style={{ fontSize: "0.72rem", color: "#94a3b8", marginTop: "4px" }}>
//                   Active over the past 7 days
//                 </span>
//               </div>

//               <div className="progress-mini-tile" style={{ padding: "16px" }}>
//                 <span className="progress-mini-label">Avg Cards / Session</span>
//                 <span className="progress-mini-value" style={{ fontSize: "1.6rem" }}>
//                   {engagementData.avgCardsPerSession !== null ? engagementData.avgCardsPerSession : "N/A"}
//                 </span>
//                 <span style={{ fontSize: "0.72rem", color: "#94a3b8", marginTop: "4px" }}>
//                   Flashcard depth per review
//                 </span>
//               </div>

//               <div className="progress-mini-tile" style={{ padding: "16px" }}>
//                 <span className="progress-mini-label">Avg Session Duration</span>
//                 <span className="progress-mini-value" style={{ fontSize: "1.25rem" }}>
//                   {engagementData.avgDuration}
//                 </span>
//                 <span style={{ fontSize: "0.72rem", color: "#94a3b8", marginTop: "4px" }}>
//                   Session duration telemetry
//                 </span>
//               </div>
//             </div>
//           </div>
//         )}

//         {/* Right: Recent Platform Activity */}
//         <div className="analytics-glass-panel" style={{ flex: 1 }} aria-label="Recent Platform Activity">
//           <div className="panel-header-row">
//             <div className="panel-title-container">
//               <h2 className="panel-title">
//                 <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" strokeWidth="2">
//                   <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
//                 </svg>
//                 <span>Recent Platform Activity</span>
//               </h2>
//               <p className="panel-subtitle">Real-time learning events and curriculum updates</p>
//             </div>
//             <span className="panel-badge-pill">Audit Stream</span>
//           </div>

//           {recentActivities.length > 0 ? (
//             <div className="recent-activity-list">
//               {recentActivities.map((act) => (
//                 <div key={act.id} className="recent-activity-item">
//                   <div className={`activity-icon-badge ${act.type}`}>
//                     {act.type === "session" && (
//                       <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
//                         <polygon points="5 3 19 12 5 21 5 3" />
//                       </svg>
//                     )}
//                     {act.type === "deck" && (
//                       <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
//                         <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
//                         <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
//                       </svg>
//                     )}
//                     {act.type === "language" && (
//                       <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
//                         <circle cx="12" cy="12" r="10" />
//                         <line x1="2" y1="12" x2="22" y2="12" />
//                       </svg>
//                     )}
//                   </div>
//                   <div className="activity-content">
//                     <div className="activity-text">{act.text}</div>
//                     <div className="activity-time">{act.formattedTime}</div>
//                   </div>
//                 </div>
//               ))}
//             </div>
//           ) : (
//             <div className="analytics-empty-panel">
//               <div className="analytics-empty-icon">
//                 <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
//                   <circle cx="12" cy="12" r="10" />
//                   <line x1="12" y1="8" x2="12" y2="12" />
//                   <line x1="12" y1="16" x2="12.01" y2="16" />
//                 </svg>
//               </div>
//               <p className="analytics-empty-title">No recent activity available.</p>
//               <p className="analytics-empty-desc">
//                 Activity events will stream here as users create decks and complete study sessions.
//               </p>
//             </div>
//           )}
//         </div>
//       </div>
//     </div>
//   );
// }
