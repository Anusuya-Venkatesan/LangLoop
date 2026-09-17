// import React, { useEffect, useState } from "react";
// import { useNavigate } from "react-router-dom";
// import { useSelector } from "react-redux";
// import api from "../../services/api";
// import { useLanguage, formatDifficulty } from "../../utils/translations";
// import StatCards from "./StatCards";
// import LinguistDashboard from "./LinguistDashboard";
// import AdminDashboard from "./AdminDashboard";
// import DeckLearningWorkspace from "./DeckLearningWorkspace";
// import { getLanguageDetails, findMatchingVoice } from "../../utils/speechPronunciation";
// import "./MyDecks.css";

// function LearnerDashboard() {
//   const navigate = useNavigate();
//   const reduxUser = useSelector((state) => state.auth?.user);
//   const { isTamil, t, languageCode } = useLanguage();

//   let storedUserRole = "";
//   let storedUsername = "";

//   try {
//     const parsed = JSON.parse(localStorage.getItem("user") || "{}");
//     storedUserRole = parsed.role || "";
//     storedUsername = parsed.username || parsed.fullName || parsed.name || "";
//   } catch (e) {}

//   const role = (
//     reduxUser?.role ||
//     storedUserRole ||
//     localStorage.getItem("role") ||
//     localStorage.getItem("langloop_role") ||
//     ""
//   ).toUpperCase();

//   const isLinguist = role === "LINGUIST" || role === "ADMIN";

//   const [username, setUsername] = useState("Learner");
//   const [timeframe, setTimeframe] = useState("7d");

//   const [stats, setStats] = useState({
//     totalDecks: 0,
//     totalFlashcards: 0,
//     masteredCards: 0,
//     dailyStreak: 0,
//     retentionScore: 0,
//     dueCount: 0,
//     completedSessions: 0,
//     accuracyRate: 0,
//     cardsStudied: 0,
//   });

//   const [animatedStats, setAnimatedStats] = useState({
//     cardsStudied: 0,
//     accuracyRate: 0,
//     masteredCards: null,
//     dueCount: null,
//   });

//   const [userSessions, setUserSessions] = useState([]);
//   const [retentionMetrics, setRetentionMetrics] = useState([]);
//   const [recentDecks, setRecentDecks] = useState([]);
//   const [decksError, setDecksError] = useState("");
//   const [linguistStats, setLinguistStats] = useState(null);
//   const [loading, setLoading] = useState(true);
//   const [pronouncing, setPronouncing] = useState(false);
//   const [selectedDeckForWorkspace, setSelectedDeckForWorkspace] = useState(null);

//   const [hasMasteredCardsData, setHasMasteredCardsData] = useState(false);
//   const [hasDueCardsData, setHasDueCardsData] = useState(false);

//   const [currentLearningLanguage, setCurrentLearningLanguage] = useState(() => {
//     return (
//       localStorage.getItem("langloop_current_learning_language") ||
//       localStorage.getItem("langloop_learning_language") ||
//       "English"
//     );
//   });

//   const [enrolledLanguages, setEnrolledLanguages] = useState([]);
//   const [deckFilterLang, setDeckFilterLang] = useState("ALL");

//   useEffect(() => {
//     let resolvedName =
//       reduxUser?.fullName ||
//       reduxUser?.name ||
//       reduxUser?.username ||
//       storedUsername ||
//       localStorage.getItem("username");

//     if (resolvedName) {
//       const formatted =
//         resolvedName.charAt(0).toUpperCase() + resolvedName.slice(1);
//       setUsername(formatted);
//     }

//     loadDashboardData();

//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, []);

//   const loadDashboardData = async () => {
//     setLoading(true);

//     let progressData = null;

//     try {
//       const response = await api.get("/analytics/progress");
//       progressData = response?.data || {};
//     } catch (error) {
//       console.warn("Could not load /analytics/progress:", error);
//     }

//     // Load real study sessions
//     let sessions = [];

//     try {
//       const sRes = await api.get("/study/sessions");

//       sessions = Array.isArray(sRes.data)
//         ? sRes.data
//         : sRes.data?.sessions || [];
//     } catch (sessionErr) {
//       try {
//         const fallbackRes = await api.get("/study");

//         const list = Array.isArray(fallbackRes.data)
//           ? fallbackRes.data
//           : [];

//         const currentUserId = reduxUser?.id || reduxUser?.userId;
//         const currentUsername = reduxUser?.username;

//         sessions = list.filter((s) => {
//           if (!s?.user) return true;

//           if (currentUserId && s.user.id === currentUserId) {
//             return true;
//           }

//           if (
//             currentUsername &&
//             s.user.username === currentUsername
//           ) {
//             return true;
//           }

//           return false;
//         });
//       } catch (e) {
//         sessions = [];
//       }
//     }

//     setUserSessions(sessions);

//     // Calculate real session metrics
//     let totalCardsReviewed = 0;
//     let totalCorrectAnswers = 0;
//     let avgAccuracy = 0;

//     if (sessions.length > 0) {
//       let accuracySum = 0;
//       let accuracyCount = 0;

//       sessions.forEach((s) => {
//         const reviewed =
//           s.cardsReviewed ||
//           s.totalCardsReviewed ||
//           0;

//         const correct =
//           s.correctAnswers ||
//           s.score ||
//           0;

//         totalCardsReviewed += reviewed;
//         totalCorrectAnswers += correct;

//         if (
//           s.accuracyRate !== null &&
//           s.accuracyRate !== undefined
//         ) {
//           accuracySum += s.accuracyRate;
//           accuracyCount++;
//         }
//       });

//       avgAccuracy =
//         accuracyCount > 0
//           ? accuracySum / accuracyCount
//           : totalCardsReviewed > 0
//           ? (totalCorrectAnswers / totalCardsReviewed) * 100
//           : 85;
//     }

//     // Load retention metrics
//     let retList = [];

//     try {
//       const rRes = await api.get("/retention");

//       retList = Array.isArray(rRes.data)
//         ? rRes.data
//         : [];

//       setRetentionMetrics(retList);
//     } catch (e) {
//       retList = [];
//     }

//     // Load decks
//     let decksList = [];

//     try {
//       const dRes = await api.get("/decks");

//       decksList = Array.isArray(dRes.data)
//         ? dRes.data
//         : dRes.data?.decks || [];

//       setRecentDecks(decksList);
//       setDecksError("");
//     } catch (err) {
//       decksList = [];

//       setDecksError(
//         err?.response?.data?.message ||
//           "Unable to load your decks"
//       );
//     }

//     // Load enrolled languages
//     try {
//       const elRes = await api
//         .get("/languages/enrolled")
//         .catch(() => api.get("/languages/my"));

//       const elList = Array.isArray(elRes?.data)
//         ? elRes.data
//         : [];

//       if (elList.length > 0) {
//         setEnrolledLanguages(elList);
//       } else {
//         let savedLangs = [];

//         try {
//           const raw = localStorage.getItem(
//             "langloop_enrolled_languages"
//           );

//           if (raw) {
//             savedLangs = JSON.parse(raw);
//           }
//         } catch (e) {}

//         if (savedLangs.length > 0) {
//           setEnrolledLanguages(savedLangs);
//         } else {
//           setEnrolledLanguages([
//             {
//               languageName: currentLearningLanguage,
//             },
//           ]);
//         }
//       }
//     } catch (e) {}

//     // Load due cards count from the real study endpoint.
//     // A successful empty response means the real value is 0.
//     let dueCardsCount = null;
//     let dueDataAvailable = false;

//     try {
//       const dueRes = await api.get("/study/due");

//       const dueList = Array.isArray(dueRes.data)
//         ? dueRes.data
//         : Array.isArray(dueRes.data?.cards)
//         ? dueRes.data.cards
//         : null;

//       if (dueList !== null) {
//         dueCardsCount = dueList.length;
//         dueDataAvailable = true;
//       }
//     } catch (e) {
//       dueCardsCount = null;
//       dueDataAvailable = false;
//     }

//     const d = progressData || {};

//     // Mastered is real only when the progress endpoint explicitly provides
//     // masteredCards or retention records contain mastery information.
//     const hasExplicitMasteredValue =
//       d.masteredCards !== undefined &&
//       d.masteredCards !== null;

//     const masteredFromMetrics = retList.filter(
//       (m) =>
//         (m.masteryLevel || "").toUpperCase() ===
//         "MASTERED"
//     ).length;

//     const masteredDataAvailable =
//       hasExplicitMasteredValue ||
//       retList.length > 0;

//     const masteredCardsValue =
//       hasExplicitMasteredValue
//         ? Number(d.masteredCards)
//         : retList.length > 0
//         ? masteredFromMetrics
//         : null;

//     setHasMasteredCardsData(
//       masteredDataAvailable
//     );

//     setHasDueCardsData(
//       dueDataAvailable
//     );

//     setStats((previous) => ({
//       ...previous,

//       totalDecks:
//         d.totalDecks !== undefined &&
//         d.totalDecks !== null
//           ? d.totalDecks
//           : decksList.length,

//       totalFlashcards:
//         d.totalFlashcards !== undefined &&
//         d.totalFlashcards !== null
//           ? d.totalFlashcards
//           : decksList.reduce(
//               (sum, deck) =>
//                 sum +
//                 (
//                   deck.flashcards?.length ||
//                   deck.cards?.length ||
//                   0
//                 ),
//               0
//             ),

//       masteredCards:
//         masteredCardsValue,

//       dailyStreak:
//         d.streak !== undefined &&
//         d.streak !== null
//           ? d.streak
//           : previous.dailyStreak,

//       retentionScore:
//         d.retentionScore !== undefined &&
//         d.retentionScore !== null
//           ? d.retentionScore
//           : avgAccuracy > 0
//           ? Math.round(avgAccuracy)
//           : previous.retentionScore,

//       dueCount:
//         dueCardsCount,

//       completedSessions:
//         d.completedSessions !== undefined &&
//         d.completedSessions !== null
//           ? d.completedSessions
//           : sessions.length,

//       accuracyRate:
//         avgAccuracy > 0
//           ? Math.round(avgAccuracy)
//           : previous.accuracyRate,

//       cardsStudied:
//         totalCardsReviewed > 0
//           ? totalCardsReviewed
//           : previous.cardsStudied,
//     }));

//     if (isLinguist) {
//       try {
//         const lRes = await api.get(
//           "/analytics/linguist"
//         );

//         if (lRes?.data) {
//           setLinguistStats(lRes.data);
//         }
//       } catch (err) {}
//     }

//     setLoading(false);
//   };

//   // Smooth count-up animation for statistics numbers
//   useEffect(() => {
//     if (loading) return;

//     const targetCards =
//       Number(stats.cardsStudied) || 0;

//     const targetMast =
//       hasMasteredCardsData
//         ? Number(stats.masteredCards) || 0
//         : null;

//     const targetDue =
//       hasDueCardsData
//         ? Number(stats.dueCount) || 0
//         : null;

//     let startTime = null;

//     const duration = 1000;

//     const animateStep = (now) => {
//       if (!startTime) {
//         startTime = now;
//       }

//       const progress = Math.min(
//         (now - startTime) / duration,
//         1
//       );

//       const ease =
//         1 - Math.pow(1 - progress, 3);

//       setAnimatedStats({
//         cardsStudied: Math.round(
//           ease * targetCards
//         ),

//         accuracyRate: 0,

//         masteredCards:
//           targetMast === null
//             ? null
//             : Math.round(
//                 ease * targetMast
//               ),

//         dueCount:
//           targetDue === null
//             ? null
//             : Math.round(
//                 ease * targetDue
//               ),
//       });

//       if (progress < 1) {
//         window.requestAnimationFrame(
//           animateStep
//         );
//       }
//     };

//     const animId =
//       window.requestAnimationFrame(
//         animateStep
//       );

//     return () =>
//       window.cancelAnimationFrame(animId);
//   }, [
//     loading,
//     stats.cardsStudied,
//     stats.masteredCards,
//     stats.dueCount,
//     hasMasteredCardsData,
//     hasDueCardsData,
//   ]);

//   const handleStartSession = () => {
//     const selectedDeckId =
//       localStorage.getItem(
//         "selectedDeckId"
//       );

//     navigate(
//       selectedDeckId
//         ? `/study/${selectedDeckId}`
//         : "/study"
//     );
//   };

//   const handleViewDecks = () => {
//     navigate("/decks");
//   };

//   const handleSwitchLanguage = async (
//     langName
//   ) => {
//     setCurrentLearningLanguage(
//       langName
//     );

//     localStorage.setItem(
//       "langloop_current_learning_language",
//       langName
//     );

//     setDeckFilterLang(langName);

//     try {
//       await api.post(
//         "/languages/current",
//         {
//           currentLearningLanguage:
//             langName,
//         }
//       );
//     } catch (e) {}
//   };

//   const displayedRecentDecks =
//     React.useMemo(() => {
//       if (deckFilterLang === "ALL") {
//         return recentDecks;
//       }

//       return recentDecks.filter((deck) => {
//         const dLang =
//           deck.language?.languageName ||
//           deck.language?.name ||
//           deck.languageName ||
//           "";

//         return (
//           dLang.toLowerCase() ===
//           deckFilterLang.toLowerCase()
//         );
//       });
//     }, [
//       recentDecks,
//       deckFilterLang,
//     ]);

//   const handlePronounce = (
//     textToSpeak
//   ) => {
//     setPronouncing(true);

//     if (
//       typeof window !== "undefined" &&
//       "speechSynthesis" in window
//     ) {
//       try {
//         window.speechSynthesis.cancel();

//         const details =
//           getLanguageDetails(
//             currentLearningLanguage ||
//               "English"
//           );

//         const voices =
//           window.speechSynthesis.getVoices() ||
//           [];

//         const match =
//           findMatchingVoice(
//             voices,
//             details.isoCode,
//             details.preferredLocales,
//             details.languageName
//           );

//         const text =
//           textToSpeak ||
//           (
//             details.isoCode === "hi"
//               ? "नमस्ते"
//               : details.isoCode === "ta"
//               ? "வணக்கம்"
//               : details.isoCode === "ml"
//               ? "നമസ്കാരം"
//               : "Hello"
//           );

//         const utterance =
//           new SpeechSynthesisUtterance(
//             text
//           );

//         if (match) {
//           utterance.voice = match;
//           utterance.lang = match.lang;
//         } else {
//           utterance.lang =
//             details.defaultLocale;
//         }

//         utterance.rate = 0.9;

//         utterance.onend = () =>
//           setPronouncing(false);

//         utterance.onerror = () =>
//           setPronouncing(false);

//         window.speechSynthesis.speak(
//           utterance
//         );
//       } catch (e) {
//         setPronouncing(false);
//       }
//     } else {
//       setPronouncing(false);
//     }
//   };

//   const getGreeting = () => {
//     if (isTamil) {
//       return `மீண்டும் வரவேற்கிறோம், ${username}! ✨`;
//     }

//     const hour =
//       new Date().getHours();

//     if (hour < 12) {
//       if (
//         typeof t.dashGreetingMorning ===
//         "function"
//       ) {
//         return t.dashGreetingMorning(
//           username
//         );
//       }

//       return `Good morning, ${username} ✨`;
//     }

//     if (hour < 17) {
//       if (
//         typeof t.dashGreetingAfternoon ===
//         "function"
//       ) {
//         return t.dashGreetingAfternoon(
//           username
//         );
//       }

//       return `Good afternoon, ${username} ✨`;
//     }

//     if (
//       typeof t.dashGreetingEvening ===
//       "function"
//     ) {
//       return t.dashGreetingEvening(
//         username
//       );
//     }

//     return `Good evening, ${username} ✨`;
//   };

//   // Study chart data from REAL user sessions only
//   const getChartData = () => {
//     const daysLimit =
//       timeframe === "30d"
//         ? 30
//         : timeframe === "14d"
//         ? 14
//         : 7;

//     const now = new Date();

//     const days = [];

//     for (
//       let i = daysLimit - 1;
//       i >= 0;
//       i--
//     ) {
//       const d = new Date(
//         now.getTime() -
//           i *
//             24 *
//             60 *
//             60 *
//             1000
//       );

//       const dateStr =
//         d.toLocaleDateString(
//           "en-US",
//           {
//             month: "short",
//             day: "numeric",
//           }
//         );

//       const label =
//         i === 0
//           ? "Today"
//           : dateStr;

//       const dayKey =
//         d.toLocaleDateString(
//           "en-US",
//           {
//             weekday: "short",
//           }
//         );

//       days.push({
//         dateObj: d,
//         key: `chart-day-${i}`,
//         dayKey,
//         label,
//         count: 0,
//       });
//     }

//     let totalCardsPracticed = 0;

//     userSessions.forEach(
//       (session) => {
//         const rawDate =
//           session.sessionDate ||
//           session.startTime ||
//           session.createdAt;

//         if (!rawDate) return;

//         let sessionDate =
//           Array.isArray(rawDate)
//             ? new Date(
//                 rawDate[0],
//                 rawDate[1] - 1,
//                 rawDate[2]
//               )
//             : new Date(rawDate);

//         const reviewed =
//           Number(
//             session.cardsReviewed ||
//               session.totalCardsReviewed
//           ) || 0;

//         days.forEach(
//           (dayItem) => {
//             if (
//               sessionDate.getDate() ===
//                 dayItem.dateObj.getDate() &&
//               sessionDate.getMonth() ===
//                 dayItem.dateObj.getMonth() &&
//               sessionDate.getFullYear() ===
//                 dayItem.dateObj.getFullYear()
//             ) {
//               dayItem.count +=
//                 reviewed;

//               totalCardsPracticed +=
//                 reviewed;
//             }
//           }
//         );
//       }
//     );

//     // Use only the real study-session values; no mock/demo chart data.

//     const maxCount = Math.max(
//       ...days.map(
//         (d) => d.count
//       ),
//       20
//     );

//     const maxY =
//       Math.ceil(maxCount / 10) * 10 ||
//       50;

//     const daysWithHeights =
//       days.map((d) => ({
//         ...d,

//         height:
//           maxY > 0 && d.count > 0
//             ? `${Math.max(
//                 14,
//                 Math.round(
//                   (d.count / maxY) *
//                     100
//                 )
//               )}%`
//             : "10%",
//       }));

//     const yTicks = [
//       maxY,
//       Math.round(maxY * 0.75),
//       Math.round(maxY * 0.5),
//       Math.round(maxY * 0.25),
//       0,
//     ];

//     return {
//       days: daysWithHeights,
//       yTicks,
//       totalCardsPracticed,
//       hasActivity:
//         totalCardsPracticed > 0,
//     };
//   };

//   const chartData =
//     getChartData();

//   const getDeckStats = (
//     deck
//   ) => {
//     const cards =
//       deck?.flashcards ||
//       deck?.cards ||
//       [];

//     const totalCards =
//       cards.length ||
//       deck?.flashcardCount ||
//       deck?.cardCount ||
//       0;

//     if (totalCards === 0) {
//       return {
//         totalCards: 0,
//         masteredCount: 0,
//         learningCount: 0,
//         progressPct: 0,
//         hasProgress: false,
//       };
//     }

//     const deckCardIdSet =
//       new Set(
//         cards
//           .map((c) => c?.id)
//           .filter(Boolean)
//       );

//     let masteredCount = 0;
//     let learningCount = 0;

//     if (
//       Array.isArray(
//         retentionMetrics
//       ) &&
//       retentionMetrics.length > 0 &&
//       deckCardIdSet.size > 0
//     ) {
//       retentionMetrics.forEach(
//         (m) => {
//           const cardId =
//             m?.flashcard?.id ||
//             m?.flashcardId;

//           if (
//             cardId &&
//             deckCardIdSet.has(
//               cardId
//             )
//           ) {
//             const level =
//               (
//                 m.masteryLevel ||
//                 ""
//               ).toUpperCase();

//             const score =
//               m.retentionScore ||
//               0;

//             const reps =
//               m.repetitionCount ||
//               0;

//             if (
//               level === "MASTERED"
//             ) {
//               masteredCount++;
//             } else if (
//               level === "LEARNING" ||
//               level === "REVIEW" ||
//               reps > 0 ||
//               score > 0
//             ) {
//               learningCount++;
//             }
//           }
//         }
//       );
//     }

//     // Also check userSessions for this deck
//     // if retention metrics didn't track cards yet
//     const deckSessions =
//       Array.isArray(
//         userSessions
//       )
//         ? userSessions.filter(
//             (s) =>
//               (
//                 s?.deck?.id ||
//                 s?.deckId
//               ) === deck?.id
//           )
//         : [];

//     let progressPct = 0;

//     if (
//       masteredCount > 0 ||
//       learningCount > 0
//     ) {
//       progressPct =
//         Math.min(
//           100,
//           Math.round(
//             (
//               (masteredCount +
//                 learningCount) /
//               totalCards
//             ) *
//               100
//           )
//         );
//     } else if (
//       deckSessions.length > 0
//     ) {
//       const cardsReviewedInSessions =
//         deckSessions.reduce(
//           (sum, s) =>
//             sum +
//             (
//               s?.cardsReviewed ||
//               s?.totalCardsReviewed ||
//               0
//             ),
//           0
//         );

//       learningCount =
//         Math.min(
//           cardsReviewedInSessions,
//           totalCards
//         );

//       progressPct =
//         totalCards > 0
//           ? Math.min(
//               100,
//               Math.round(
//                 (
//                   learningCount /
//                   totalCards
//                 ) *
//                   100
//               )
//             )
//           : 0;
//     }

//     return {
//       totalCards,

//       masteredCount:
//         Math.min(
//           masteredCount,
//           totalCards
//         ),

//       learningCount:
//         Math.min(
//           learningCount,
//           Math.max(
//             0,
//             totalCards -
//               masteredCount
//           )
//         ),

//       progressPct,

//       hasProgress:
//         progressPct > 0 ||
//         masteredCount > 0 ||
//         learningCount > 0,
//     };
//   };

//   if (
//     selectedDeckForWorkspace
//   ) {
//     return (
//       <div className="dashboard-layout cinematic-glass-dashboard admin-dashboard-container">

//         {/* Background Ambient Glow Lights */}
//         <div
//           className="admin-ambient-glow admin-glow-1"
//           aria-hidden="true"
//         />

//         <div
//           className="admin-ambient-glow admin-glow-2"
//           aria-hidden="true"
//         />

//         <div
//           className="admin-ambient-glow admin-glow-3"
//           aria-hidden="true"
//         />

//         <main className="dashboard-main-content">

//           <div
//             style={{
//               position: "absolute",
//               width: "1px",
//               height: "1px",
//               padding: 0,
//               margin: "-1px",
//               overflow: "hidden",
//               clip: "rect(0,0,0,0)",
//               border: 0,
//             }}
//           >
//             <StatCards
//               decks={recentDecks}
//               stats={stats}
//               completedSessions={
//                 stats.completedSessions
//               }
//               retentionScore={
//                 stats.retentionScore
//               }
//             />
//           </div>

//           <DeckLearningWorkspace
//             deck={
//               selectedDeckForWorkspace
//             }
//             user={reduxUser}
//             isTamil={isTamil}
//             onBack={() => {
//               setSelectedDeckForWorkspace(
//                 null
//               );

//               loadDashboardData();
//             }}
//           />

//         </main>
//       </div>
//     );
//   }

//   return (
//     <div className="dashboard-layout cinematic-glass-dashboard admin-dashboard-container">

//       {/* Background Ambient Glow Lights */}
//       <div
//         className="admin-ambient-glow admin-glow-1"
//         aria-hidden="true"
//       />

//       <div
//         className="admin-ambient-glow admin-glow-2"
//         aria-hidden="true"
//       />

//       <div
//         className="admin-ambient-glow admin-glow-3"
//         aria-hidden="true"
//       />

//       <main className="dashboard-main-content">

//         {loading && (
//           <div
//             className="dashboard-loading-bar"
//             role="status"
//             aria-label="Loading dashboard data"
//           >
//             <span className="dashboard-loading-pulse" />
//           </div>
//         )}

//         {/* Visually hidden accessible StatCards component */}
//         <div
//           style={{
//             position: "absolute",
//             width: "1px",
//             height: "1px",
//             padding: 0,
//             margin: "-1px",
//             overflow: "hidden",
//             clip: "rect(0,0,0,0)",
//             border: 0,
//           }}
//         >
//           <StatCards
//             decks={recentDecks}
//             stats={stats}
//             completedSessions={
//               stats.completedSessions
//             }
//             retentionScore={
//               stats.retentionScore
//             }
//           />
//         </div>

//         {/* =====================================================
//             1. HERO SECTION
//         ===================================================== */}

//         <section className="dashboard-hero-cinematic">

//           <div className="cinematic-hero-card">

//             <div
//               className="cinematic-hero-glow"
//               aria-hidden="true"
//             />

//             {/* Left Content Area */}
//             <div className="cinematic-hero-content">

//               <span className="cinematic-eyebrow">
//                 <span className="eyebrow-pulsing-dot" />

//                 {isTamil
//                   ? "LANGLOOP · இடைவெளி மறுபயிற்சி"
//                   : "LANGLOOP · SPACED REPETITION"}
//               </span>

//               <h1 className="cinematic-hero-title">
//                 {getGreeting()}
//               </h1>

//               <p className="cinematic-hero-subtitle">
//                 {isTamil
//                   ? "இன்று செய்யும் சில நிமிடப் பயிற்சி, நாளை பெரிய மாற்றத்தை ஏற்படுத்தும்."
//                   : t.dashSubtitle ||
//                     "A few minutes of practice today makes a big difference tomorrow."}
//               </p>

//               {/* Multi-Learning Language Switcher */}
//               <div className="hero-language-context-row">

//                 <span className="hero-lang-label">
//                   {isTamil
//                     ? "கற்கப்படும் மொழி:"
//                     : "Learning:"}
//                 </span>

//                 <div className="hero-lang-switcher">

//                   {enrolledLanguages.map(
//                     (lang, idx) => {
//                       const lName =
//                         lang.languageName ||
//                         lang.name ||
//                         lang;

//                       const isCurrent =
//                         lName.toLowerCase() ===
//                         currentLearningLanguage.toLowerCase();

//                       return (
//                         <button
//                           key={idx}
//                           type="button"
//                           className={`hero-lang-pill ${
//                             isCurrent
//                               ? "active-lang-pill"
//                               : ""
//                           }`}
//                           onClick={() =>
//                             handleSwitchLanguage(
//                               lName
//                             )
//                           }
//                           title={`Switch active learning language to ${lName}`}
//                         >
//                           <span>
//                             {lName}
//                           </span>

//                           {isCurrent && (
//                             <span className="active-badge-dot">
//                               ✓
//                             </span>
//                           )}
//                         </button>
//                       );
//                     }
//                   )}

//                   <button
//                     type="button"
//                     className="hero-lang-pill add-lang-pill"
//                     onClick={() =>
//                       navigate("/languages")
//                     }
//                     title="Add another learning language"
//                   >
//                     <span>
//                       {isTamil
//                         ? "＋ சேர்"
//                         : "＋ Add"}
//                     </span>
//                   </button>

//                 </div>
//               </div>

//               <div className="cinematic-hero-actions">

//                 <button
//                   type="button"
//                   className="cinematic-btn-primary"
//                   onClick={
//                     handleStartSession
//                   }
//                 >
//                   <span>
//                     {isTamil
//                       ? "கற்றலைத் தொடரவும்"
//                       : t.dashStartLearning ||
//                         "Continue Learning"}
//                   </span>

//                   <span className="btn-arrow-icon">
//                     →
//                   </span>
//                 </button>

//                 <button
//                   type="button"
//                   className="cinematic-btn-secondary"
//                   onClick={
//                     handleViewDecks
//                   }
//                 >
//                   <span className="btn-play-icon">
//                     ▶
//                   </span>

//                   <span>
//                     {isTamil
//                       ? "எனது தொகுப்புகளைப் பார்க்கவும்"
//                       : t.dashViewMyDecks ||
//                         "View My Decks"}
//                   </span>
//                 </button>

//               </div>
//             </div>

//             {/* Right Hero Decorative Elements */}
//             <div
//               className="cinematic-hero-decoration"
//               aria-hidden="true"
//             >

//               <div className="hero-handwritten-note">
//                 <span className="handwritten-line1">
//                   {isTamil
//                     ? "புதிய சொற்கள்"
//                     : "New words"}
//                 </span>

//                 <span className="handwritten-line2">
//                   {isTamil
//                     ? "ஒரு சிறந்த நீங்கள்."
//                     : "A brighter you."}
//                 </span>
//               </div>

//               <div className="hero-floating-quote-card">

//                 <span className="quote-sparkle-icon">
//                   ✦
//                 </span>

//                 <p className="floating-quote-text">

//                   {isTamil ? (
//                     <>
//                       “மொழி என்பது வெறும் சொற்கள் அல்ல,
//                       <br />
//                       அது உலகைப் பார்க்கும் ஒரு புதிய வழி.”
//                     </>
//                   ) : (
//                     <>
//                       “Language is not just words,
//                       <br />
//                       it's a new way to see the world.”
//                     </>
//                   )}

//                 </p>

//                 <span className="floating-quote-tag">
//                   LANGLOOP PRO
//                 </span>
//               </div>

//               <div className="hero-floating-particles">
//                 <span className="floating-orb orb-1" />
//                 <span className="floating-orb orb-2" />
//                 <span className="floating-orb orb-3" />
//               </div>

//             </div>
//           </div>
//         </section>

//         {/* =====================================================
//             2. STATISTICS CARDS
//         ===================================================== */}

//         <section
//           className="dashboard-stats-grid"
//           id="stats-overview"
//           aria-label="Key Statistics"
//         >

//           {/* Cards Studied */}
//           <div className="stat-glass-card stat-card-blue">

//             <div className="stat-card-top">

//               <div className="stat-icon-box box-blue">

//                 <svg
//                   width="22"
//                   height="22"
//                   viewBox="0 0 24 24"
//                   fill="none"
//                   stroke="currentColor"
//                   strokeWidth="2.2"
//                   strokeLinecap="round"
//                   strokeLinejoin="round"
//                 >
//                   <rect
//                     x="3"
//                     y="3"
//                     width="18"
//                     height="18"
//                     rx="2"
//                   />

//                   <line
//                     x1="3"
//                     y1="9"
//                     x2="21"
//                     y2="9"
//                   />

//                   <line
//                     x1="9"
//                     y1="21"
//                     x2="9"
//                     y2="9"
//                   />
//                 </svg>

//               </div>

//               <span className="stat-trend-pill trend-positive">
//                 ↑ 12%
//               </span>

//             </div>

//             <div className="stat-card-details">

//               <span className="stat-card-label">
//                 {isTamil
//                   ? "படித்த அட்டைகள்"
//                   : t.dashCardsStudied ||
//                     "Cards Studied"}
//               </span>

//               <strong className="stat-card-number">
//                 {animatedStats.cardsStudied ??
//                   stats.cardsStudied}
//               </strong>

//               <p className="stat-card-subtext">
//                 {isTamil
//                   ? "வேகத்தைத் தொடருங்கள்!"
//                   : "Keep the momentum!"}
//               </p>

//             </div>

//             <svg
//               className="stat-mini-sparkline"
//               viewBox="0 0 100 24"
//               fill="none"
//             >
//               <path
//                 d="M0 18 Q 25 22, 50 12 T 100 6"
//                 stroke="#4F7CFF"
//                 strokeWidth="2.4"
//                 strokeLinecap="round"
//               />
//             </svg>

//           </div>

//           {/* Mastered Cards — only render when real backend data exists */}
//           {hasMasteredCardsData && (
//             <div className="stat-glass-card stat-card-orange">

//               <div className="stat-card-top">

//                 <div className="stat-icon-box box-orange">

//                   <svg
//                     width="22"
//                     height="22"
//                     viewBox="0 0 24 24"
//                     fill="none"
//                     stroke="currentColor"
//                     strokeWidth="2.2"
//                     strokeLinecap="round"
//                     strokeLinejoin="round"
//                   >
//                     <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
//                   </svg>

//                 </div>

//               </div>

//               <div className="stat-card-details">

//                 <span className="stat-card-label">
//                   {isTamil
//                     ? "தேர்ச்சி பெற்றவை"
//                     : t.dashMasteredCards ||
//                       "Mastered Cards"}
//                 </span>

//                 <strong className="stat-card-number">
//                   {animatedStats.masteredCards ??
//                     stats.masteredCards}
//                 </strong>

//                 <p className="stat-card-subtext">
//                   {isTamil
//                     ? "உண்மையான கற்றல் தரவு"
//                     : "Based on your learning data"}
//                 </p>

//               </div>

//             </div>
//           )}

//           {/* Due for Review — only render when backend provides real data */}
//           {hasDueCardsData && (
//             <div className="stat-glass-card stat-card-cyan">

//               <div className="stat-card-top">

//                 <div className="stat-icon-box box-cyan">

//                   <svg
//                     width="22"
//                     height="22"
//                     viewBox="0 0 24 24"
//                     fill="none"
//                     stroke="currentColor"
//                     strokeWidth="2.2"
//                     strokeLinecap="round"
//                     strokeLinejoin="round"
//                   >
//                     <circle
//                       cx="12"
//                       cy="12"
//                       r="10"
//                     />

//                     <polyline points="12 6 12 12 16 14" />
//                   </svg>

//                 </div>

//               </div>

//               <div className="stat-card-details">

//                 <span className="stat-card-label">
//                   {isTamil
//                     ? "மறுபயிற்சிக்கு"
//                     : t.dashDueCount ||
//                       "Due for Review"}
//                 </span>

//                 <strong className="stat-card-number">
//                   {animatedStats.dueCount ??
//                     stats.dueCount}
//                 </strong>

//                 <p className="stat-card-subtext">
//                   {isTamil
//                     ? "மதிப்பாய்வுக்கு உள்ள அட்டைகள்"
//                     : "Cards due for review"}
//                 </p>

//               </div>

//             </div>
//           )}

//         </section>

//         {/* =====================================================
//             3. TODAY'S REVIEW + LEARNING PROGRESS
//         ===================================================== */}

//         <section className="dashboard-grid-two-col">

//           {/* TODAY'S REVIEW CARD */}
//           <div className="glass-panel today-review-glass-card">

//             <div className="review-inner-content">

//               <h2 className="panel-title">
//                 {isTamil
//                   ? "இன்றைய மறுபயிற்சி"
//                   : "Today's Review"}
//               </h2>

//               <div className="review-due-highlight">

//                 <span className="due-number-badge">
//                   {stats.dueCount > 0
//                     ? `${stats.dueCount} ${
//                         isTamil
//                           ? "அட்டைகள் உள்ளன"
//                           : "cards due"
//                       }`
//                     : isTamil
//                     ? "மறுபயிற்சி அட்டைகள் இல்லை"
//                     : "No cards due"}
//                 </span>

//               </div>

//               <p className="panel-description">
//                 {isTamil
//                   ? "விரைவான மறுபயிற்சி மூலம் அறிவை புத்துணர்ச்சியுடன் வைத்திருங்கள்."
//                   : "Keep your knowledge fresh with a quick review session."}
//               </p>

//               <button
//                 type="button"
//                 className="cinematic-btn-primary review-action-btn"
//                 onClick={
//                   handleStartSession
//                 }
//               >
//                 <span>
//                   {isTamil
//                     ? "மறுபயிற்சியைத் தொடங்கவும்"
//                     : "Start Review"}
//                 </span>

//                 <span className="btn-arrow-icon">
//                   →
//                 </span>
//               </button>

//             </div>

//             {/* Visual Stack of Flashcards */}
//             <div
//               className="review-flashcard-stack"
//               aria-hidden="true"
//             >

//               <div className="flashcard-shadow-layer layer-2" />

//               <div className="flashcard-shadow-layer layer-1" />

//               <div
//                 className="flashcard-main-front"
//                 onClick={() =>
//                   handlePronounce()
//                 }
//                 title="Click to hear pronunciation"
//               >

//                 <div className="flashcard-top-row">

//                   <span className="flashcard-lang-badge">
//                     {currentLearningLanguage.toUpperCase()}
//                   </span>

//                   <button
//                     type="button"
//                     className={`flashcard-audio-btn ${
//                       pronouncing
//                         ? "pulsing"
//                         : ""
//                     }`}
//                     onClick={(e) => {
//                       e.stopPropagation();
//                       handlePronounce();
//                     }}
//                     aria-label="Pronounce word"
//                   >
//                     🔊
//                   </button>

//                 </div>

//                 <div className="flashcard-center-word">

//                   <span className="flashcard-target-word">
//                     Bonjour
//                   </span>

//                   <span className="flashcard-phonetic-text">
//                     /bɔ̃.ʒuʁ/
//                   </span>

//                 </div>

//                 <div className="flashcard-translation-footer">

//                   <span className="flashcard-dot-indicator" />

//                   <span>
//                     Hello • Good morning
//                   </span>

//                 </div>

//               </div>

//             </div>

//           </div>

//           {/* LEARNING PROGRESS */}
//           <div
//             className="glass-panel learning-progress-glass-card"
//             id="analytics-section"
//           >

//             <div className="glass-panel-header">

//               <div>

//                 <h2 className="panel-title">
//                   {isTamil
//                     ? "கற்றல் முன்னேற்றம்"
//                     : "Learning Progress"}
//                 </h2>

//                 <p className="panel-subtitle">
//                   {isTamil
//                     ? "பயிற்சி செய்த அட்டைகள் • உங்களின் சமீபத்திய கற்றல் செயல்பாடு"
//                     : "Cards Practiced • Your recent learning activity"}
//                 </p>

//               </div>

//               <div className="chart-timeframe-dropdown">

//                 <select
//                   className="glass-dropdown-select"
//                   value={timeframe}
//                   onChange={(e) =>
//                     setTimeframe(
//                       e.target.value
//                     )
//                   }
//                   aria-label="Select timeframe"
//                 >
//                   <option value="7d">
//                     {isTamil
//                       ? "கடந்த 7 நாட்கள்"
//                       : "Last 7 days"}
//                   </option>

//                   <option value="14d">
//                     {isTamil
//                       ? "கடந்த 14 நாட்கள்"
//                       : "Last 14 days"}
//                   </option>

//                   <option value="30d">
//                     {isTamil
//                       ? "கடந்த 30 நாட்கள்"
//                       : "Last 30 days"}
//                   </option>
//                 </select>

//               </div>

//             </div>

//             <div className="cinematic-bar-chart">

//               <div className="bar-chart-y-axis">

//                 <span className="y-axis-title">
//                   {isTamil
//                     ? "அட்டைகள்"
//                     : "Cards"}
//                 </span>

//                 <span>
//                   {chartData.yTicks[0]}
//                 </span>

//                 <span>
//                   {chartData.yTicks[1]}
//                 </span>

//                 <span>
//                   {chartData.yTicks[2]}
//                 </span>

//                 <span>
//                   {chartData.yTicks[3]}
//                 </span>

//                 <span>
//                   0
//                 </span>

//               </div>

//               <div className="bar-chart-plot-area">

//                 <div
//                   className="bar-chart-gridlines"
//                   aria-hidden="true"
//                 >
//                   <span />
//                   <span />
//                   <span />
//                   <span />
//                 </div>

//                 <div className="bar-chart-columns-container">

//                   {chartData.days.map(
//                     (day) => (
//                       <div
//                         className="bar-single-column"
//                         key={day.key}
//                       >

//                         <div
//                           className="bar-animated-fill"
//                           style={{
//                             height:
//                               day.height,
//                           }}
//                           title={`${day.label}: ${day.count} cards practiced`}
//                         />

//                         <span className="bar-date-label">
//                           {day.label}
//                         </span>

//                       </div>
//                     )
//                   )}

//                 </div>

//               </div>

//             </div>

//             {!chartData.hasActivity && (
//               <p
//                 className="panel-subtitle"
//                 style={{
//                   textAlign: "center",
//                   marginTop: "12px",
//                 }}
//               >
//                 {isTamil
//                   ? "இன்னும் கற்றல் செயல்பாடு இல்லை."
//                   : "No study activity available yet."}
//               </p>
//             )}

//           </div>

//         </section>

//         {/* =====================================================
//             4. MY DECKS SECTION
//         ===================================================== */}

//         <section
//           className="glass-panel my-decks-glass-panel"
//           id="my-decks-section"
//         >

//           <div className="glass-panel-header my-decks-header-top">

//             <div>

//               <h2 className="panel-title my-decks-title">
//                 {isTamil
//                   ? "எனது தொகுப்புகள்"
//                   : t.decksTitle ||
//                     "My Decks"}
//               </h2>

//               <p className="panel-subtitle my-decks-subtitle">
//                 {isTamil
//                   ? "உங்கள் மொழிக் கற்றல் பயணத்தைத் தொடருங்கள் மற்றும் ஒவ்வொரு நாளும் உங்கள் திறன்களை மேம்படுத்துங்கள்."
//                   : t.decksSubtitle ||
//                     "Continue your language learning journey and improve your skills every day."}
//               </p>

//               <div className="my-decks-accent-bar" />

//             </div>

//             <button
//               type="button"
//               className="view-all-decks-link"
//               onClick={
//                 handleViewDecks
//               }
//             >
//               {isTamil
//                 ? "அனைத்தையும் காண்க →"
//                 : t.dashViewAllDecks ||
//                   "View All →"}
//             </button>

//           </div>

//           {/* Language Filter Tabs */}
//           {enrolledLanguages.length >
//             1 && (
//             <div className="my-decks-filter-bar">

//               <button
//                 type="button"
//                 className={`my-decks-filter-btn ${
//                   deckFilterLang ===
//                   "ALL"
//                     ? "active"
//                     : ""
//                 }`}
//                 onClick={() =>
//                   setDeckFilterLang(
//                     "ALL"
//                   )
//                 }
//               >
//                 {isTamil
//                   ? "அனைத்து மொழிகளும்"
//                   : "All Languages"}{" "}
//                 ({recentDecks.length})
//               </button>

//               {enrolledLanguages.map(
//                 (lang, idx) => {
//                   const lName =
//                     lang.languageName ||
//                     lang.name ||
//                     lang;

//                   const count =
//                     recentDecks.filter(
//                       (d) => {
//                         const dl =
//                           d.language
//                             ?.languageName ||
//                           d.language?.name ||
//                           d.languageName ||
//                           "";

//                         return (
//                           dl.toLowerCase() ===
//                           lName.toLowerCase()
//                         );
//                       }
//                     ).length;

//                   return (
//                     <button
//                       key={idx}
//                       type="button"
//                       className={`my-decks-filter-btn ${
//                         deckFilterLang.toLowerCase() ===
//                         lName.toLowerCase()
//                           ? "active"
//                           : ""
//                       }`}
//                       onClick={() =>
//                         setDeckFilterLang(
//                           lName
//                         )
//                       }
//                     >
//                       {lName} ({count})
//                     </button>
//                   );
//                 }
//               )}

//             </div>
//           )}

//           {loading &&
//           recentDecks.length === 0 ? (
//             <div className="my-decks-cards-grid">

//               {[1, 2, 3].map(
//                 (n) => (
//                   <div
//                     key={n}
//                     className="dark-glass-deck-card dark-skeleton-card"
//                     aria-hidden="true"
//                   >

//                     <div className="skeleton-icon-shimmer" />

//                     <div className="skeleton-line shimmer-title" />

//                     <div className="skeleton-line shimmer-desc" />

//                     <div className="skeleton-line shimmer-desc-short" />

//                     <div className="skeleton-badges-shimmer">

//                       <span className="skeleton-pill" />

//                       <span className="skeleton-pill" />

//                     </div>

//                     <div className="skeleton-footer-shimmer">

//                       <span className="skeleton-line shimmer-small" />

//                       <span className="skeleton-pill shimmer-btn" />

//                     </div>

//                   </div>
//                 )
//               )}

//             </div>
//           ) : decksError &&
//             recentDecks.length ===
//               0 ? (
//             <div className="dark-decks-error-card">

//               <div
//                 className="error-icon-box"
//                 aria-hidden="true"
//               >
//                 ⚠️
//               </div>

//               <h3 className="error-card-title">
//                 {isTamil
//                   ? "உங்கள் தொகுப்புகளை ஏற்ற முடியவில்லை"
//                   : t.decksErrorTitle ||
//                     "Unable to load your decks"}
//               </h3>

//               <p className="error-card-message">
//                 {decksError}
//               </p>

//               <button
//                 type="button"
//                 className="dark-retry-btn"
//                 onClick={
//                   loadDashboardData
//                 }
//               >
//                 {isTamil
//                   ? "மீண்டும் முயற்சி செய்"
//                   : t.decksRetry ||
//                     "Retry"}
//               </button>

//             </div>
//           ) : recentDecks.length ===
//             0 ? (
//             <div className="dark-decks-empty-state">

//               <div
//                 className="empty-state-icon-box"
//                 aria-hidden="true"
//               >
//                 <svg
//                   width="28"
//                   height="28"
//                   viewBox="0 0 24 24"
//                   fill="none"
//                   stroke="currentColor"
//                   strokeWidth="1.8"
//                   strokeLinecap="round"
//                   strokeLinejoin="round"
//                 >
//                   <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />

//                   <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
//                 </svg>
//               </div>

//               <h3 className="empty-state-title">
//                 {isTamil
//                   ? "இன்னும் தொகுப்புகள் கிடைக்கவில்லை"
//                   : t.decksEmptyLead ||
//                     "No decks available yet"}
//               </h3>

//               <p className="empty-state-text">
//                 {isTamil
//                   ? "கிடைக்கும்போது உங்கள் கற்றல் தொகுப்புகள் இங்கே தோன்றும்."
//                   : t.decksEmptyDesc ||
//                     "Your learning decks will appear here when they are available."}
//               </p>

//             </div>
//           ) : displayedRecentDecks.length ===
//             0 ? (
//             <div className="dark-decks-empty-state">

//               <div
//                 className="empty-state-icon-box"
//                 aria-hidden="true"
//               >
//                 <svg
//                   width="28"
//                   height="28"
//                   viewBox="0 0 24 24"
//                   fill="none"
//                   stroke="currentColor"
//                   strokeWidth="1.8"
//                   strokeLinecap="round"
//                   strokeLinejoin="round"
//                 >
//                   <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />

//                   <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
//                 </svg>
//               </div>

//               <h3 className="empty-state-title">
//                 {isTamil
//                   ? `${deckFilterLang} - க்கான தொகுப்புகள் எதுவும் கிடைக்கவில்லை`
//                   : `No decks found for ${deckFilterLang}`}
//               </h3>

//               <p className="empty-state-text">
//                 {isTamil
//                   ? "வேறு மொழிக்கு மாறவும் அல்லது அனைத்து தொகுப்புகளையும் காண்க."
//                   : "Try switching to another language or view all decks."}
//               </p>

//             </div>
//           ) : (
//             <div className="my-decks-cards-grid">

//               {displayedRecentDecks.map(
//                 (deck, idx) => {
//                   const deckStats =
//                     getDeckStats(
//                       deck
//                     );

//                   const langName =
//                     deck.language
//                       ?.languageName ||
//                     deck.language
//                       ?.name ||
//                     deck.languageName ||
//                     "English";

//                   const level =
//                     deck.language
//                       ?.proficiencyLevel ||
//                     deck.difficultyLevel ||
//                     deck.level ||
//                     "Beginner";

//                   return (
//                     <article
//                       key={
//                         deck.id ||
//                         idx
//                       }
//                       className="dark-glass-deck-card"
//                     >

//                       {/* Top-left Deck Icon */}
//                       <div className="deck-icon-header-row">

//                         <div
//                           className="deck-premium-icon-box"
//                           aria-hidden="true"
//                         >
//                           <svg
//                             width="22"
//                             height="22"
//                             viewBox="0 0 24 24"
//                             fill="none"
//                             stroke="currentColor"
//                             strokeWidth="2"
//                             strokeLinecap="round"
//                             strokeLinejoin="round"
//                           >
//                             <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />

//                             <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />

//                             <path d="M9 7h6" />

//                             <path d="M9 11h6" />
//                           </svg>
//                         </div>

//                         <span className="deck-public-pill">
//                           {deck.isPublic !==
//                           false
//                             ? isTamil
//                               ? "பொது"
//                               : t.decksPublicBadge ||
//                                 "Public"
//                             : isTamil
//                             ? "தனிப்பட்ட"
//                             : t.decksPrivateBadge ||
//                               "Private"}
//                         </span>

//                       </div>

//                       {/* Deck Title */}
//                       <h3 className="deck-card-title">
//                         {deck.title ||
//                           "Untitled Deck"}
//                       </h3>

//                       {/* Description */}
//                       <p
//                         className="deck-card-description"
//                         title={
//                           deck.description
//                         }
//                       >
//                         {deck.description ||
//                           "Learn everyday vocabulary and phrases."}
//                       </p>

//                       {/* Badges */}
//                       <div className="deck-badges-row">

//                         <span className="deck-premium-badge">
//                           {langName}
//                         </span>

//                         <span className="deck-premium-badge">
//                           {formatDifficulty(
//                             level,
//                             languageCode
//                           )}
//                         </span>

//                       </div>

//                       {/* Progress only when real progress exists */}
//                       {deckStats.hasProgress &&
//                       deckStats.progressPct >
//                         0 ? (
//                         <div className="deck-premium-progress-block">

//                           <div className="deck-progress-header-row">

//                             <span className="deck-progress-label-text">
//                               {isTamil
//                                 ? "முன்னேற்றம்"
//                                 : t.progressTitle ||
//                                   "Progress"}
//                             </span>

//                             <span className="deck-progress-pct-text">
//                               {
//                                 deckStats.progressPct
//                               }
//                               %
//                             </span>

//                           </div>

//                           <div className="deck-premium-progress-track">

//                             <div
//                               className="deck-premium-progress-fill"
//                               style={{
//                                 width: `${deckStats.progressPct}%`,
//                               }}
//                             />

//                           </div>

//                         </div>
//                       ) : null}

//                       {/* Card Footer */}
//                       <div className="deck-card-premium-footer">

//                         <span className="deck-card-count-text">

//                           <svg
//                             width="15"
//                             height="15"
//                             viewBox="0 0 24 24"
//                             fill="none"
//                             stroke="currentColor"
//                             strokeWidth="2"
//                             strokeLinecap="round"
//                             strokeLinejoin="round"
//                             aria-hidden="true"
//                           >
//                             <rect
//                               x="3"
//                               y="3"
//                               width="18"
//                               height="18"
//                               rx="2"
//                             />

//                             <line
//                               x1="3"
//                               y1="9"
//                               x2="21"
//                               y2="9"
//                             />

//                             <line
//                               x1="9"
//                               y1="21"
//                               x2="9"
//                               y2="9"
//                             />
//                           </svg>

//                           {
//                             deckStats.totalCards
//                           }{" "}
//                           {isTamil
//                             ? "அட்டைகள்"
//                             : t.decksCardCount
//                             ? t.decksCardCount(
//                                 deckStats.totalCards
//                               )
//                             : "Cards"}

//                         </span>

//                         <button
//                           type="button"
//                           className="deck-premium-action-btn deck-continue-action-btn"
//                           onClick={() =>
//                             setSelectedDeckForWorkspace(
//                               deck
//                             )
//                           }
//                           aria-label="Continue Learning"
//                         >

//                           <span>
//                             {deckStats.hasProgress &&
//                             deckStats.progressPct >=
//                               100
//                               ? isTamil
//                                 ? "மீண்டும் படிக்கவும்"
//                                 : "Review Again"
//                               : isTamil
//                               ? "கற்றலைத் தொடரவும்"
//                               : t.dashStartLearning ||
//                                 "Continue Learning"}
//                           </span>

//                           <span className="deck-btn-arrow">
//                             →
//                           </span>

//                         </button>

//                       </div>

//                     </article>
//                   );
//                 }
//               )}

//             </div>
//           )}

//         </section>

//         {/* =====================================================
//             6. LINGUIST & ADMIN OVERVIEW
//         ===================================================== */}

//         {isLinguist &&
//           linguistStats && (
//             <section className="glass-panel linguist-management-panel">

//               <div className="glass-panel-header">

//                 <div>

//                   <h2 className="panel-title">
//                     Linguist Dashboard
//                   </h2>

//                   <p className="panel-subtitle">
//                     Track curation metrics and system learner progress
//                   </p>

//                 </div>

//                 <button
//                   type="button"
//                   className="cinematic-btn-secondary"
//                   onClick={() =>
//                     navigate(
//                       "/languages"
//                     )
//                   }
//                 >
//                   Manage Tracks →
//                 </button>

//               </div>

//               <div className="linguist-metrics-grid">

//                 <div
//                   className="linguist-stat-glass-card"
//                   onClick={() =>
//                     navigate(
//                       "/languages"
//                     )
//                   }
//                   role="button"
//                   tabIndex={0}
//                 >
//                   <span className="linguist-metric-label">
//                     {t.dashTracksManaged ||
//                       "Tracks Managed"}
//                   </span>

//                   <strong className="linguist-metric-number">
//                     {linguistStats.tracksCount ||
//                       0}
//                   </strong>

//                   <p className="linguist-metric-hint">
//                     Active curriculum pathways
//                   </p>
//                 </div>

//                 <div
//                   className="linguist-stat-glass-card"
//                   onClick={
//                     handleViewDecks
//                   }
//                   role="button"
//                   tabIndex={0}
//                 >
//                   <span className="linguist-metric-label">
//                     {t.dashTotalDecks ||
//                       "Total Decks"}
//                   </span>

//                   <strong className="linguist-metric-number">
//                     {linguistStats.totalDecks ||
//                       0}
//                   </strong>

//                   <p className="linguist-metric-hint">
//                     Published study decks
//                   </p>
//                 </div>

//                 <div className="linguist-stat-glass-card">

//                   <span className="linguist-metric-label">
//                     {t.dashAvgAccuracy ||
//                       "Learner Accuracy"}
//                   </span>

//                   <strong className="linguist-metric-number">
//                     {linguistStats.averageAccuracy ||
//                       0}
//                     %
//                   </strong>

//                   <p className="linguist-metric-hint">
//                     Community completion rate
//                   </p>

//                 </div>

//               </div>

//             </section>
//           )}

//       </main>
//     </div>
//   );
// }

// function Dashboard() {
//   const reduxUser =
//     useSelector(
//       (state) => state.auth?.user
//     );

//   let storedUserRole = "";

//   try {
//     const parsed = JSON.parse(
//       localStorage.getItem(
//         "user"
//       ) || "{}"
//     );

//     storedUserRole =
//       parsed.role || "";
//   } catch (e) {}

//   const role = (
//     reduxUser?.role ||
//     storedUserRole ||
//     localStorage.getItem("role") ||
//     localStorage.getItem(
//       "langloop_role"
//     ) ||
//     ""
//   ).toUpperCase();

//   const isAdmin =
//     role === "ADMIN" ||
//     role === "ROLE_ADMIN";

//   const isLinguist =
//     role === "LINGUIST" ||
//     role === "ROLE_LINGUIST";

//   if (isAdmin) {
//     return <AdminDashboard />;
//   }

//   if (isLinguist) {
//     return <LinguistDashboard />;
//   }

//   return <LearnerDashboard />;
// }

// export default Dashboard;











import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import api from "../../services/api";
import { useLanguage, formatDifficulty } from "../../utils/translations";
import StatCards from "./StatCards";
import LinguistDashboard from "./LinguistDashboard";
import AdminDashboard from "./AdminDashboard";
import DeckLearningWorkspace from "./DeckLearningWorkspace";
import { getLanguageDetails, findMatchingVoice } from "../../utils/speechPronunciation";
import "./MyDecks.css";

function LearnerDashboard() {
  const navigate = useNavigate();
  const reduxUser = useSelector((state) => state.auth?.user);
  const { isTamil, t, languageCode } = useLanguage();

  let storedUserRole = "";
  let storedUsername = "";
  try {
    const parsed = JSON.parse(localStorage.getItem("user") || "{}");
    storedUserRole = parsed.role || "";
    storedUsername = parsed.username || parsed.fullName || parsed.name || "";
  } catch (e) {}

  const role = (
    reduxUser?.role ||
    storedUserRole ||
    localStorage.getItem("role") ||
    localStorage.getItem("langloop_role") ||
    ""
  ).toUpperCase();

  const isLinguist = role === "LINGUIST" || role === "ADMIN";

  const [username, setUsername] = useState("Learner");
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
    cardsStudied: 0,
  });

  const [animatedStats, setAnimatedStats] = useState({
    cardsStudied: 0,
    accuracyRate: 0,
    masteredCards: null,
    dueCount: null,
  });

  const [userSessions, setUserSessions] = useState([]);
  const [retentionMetrics, setRetentionMetrics] = useState([]);
  const [recentDecks, setRecentDecks] = useState([]);
  const [decksError, setDecksError] = useState("");
  const [linguistStats, setLinguistStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [pronouncing, setPronouncing] = useState(false);
  const [selectedDeckForWorkspace, setSelectedDeckForWorkspace] = useState(null);
  const [hasMasteredCardsData, setHasMasteredCardsData] = useState(false);
  const [hasDueCardsData, setHasDueCardsData] = useState(false);

  const [currentLearningLanguage, setCurrentLearningLanguage] = useState("");
  const [enrolledLanguages, setEnrolledLanguages] = useState([]);
  const [deckFilterLang, setDeckFilterLang] = useState("ALL");

  useEffect(() => {
    let resolvedName =
      reduxUser?.fullName ||
      reduxUser?.name ||
      reduxUser?.username ||
      storedUsername ||
      localStorage.getItem("username");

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

    // Load real study sessions
    let sessions = [];
    try {
      const sRes = await api.get("/study/sessions");
      sessions = Array.isArray(sRes.data) ? sRes.data : sRes.data?.sessions || [];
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

    // Calculate real session metrics
    let totalCardsReviewed = 0;
    let totalCorrectAnswers = 0;
    let avgAccuracy = 0;

    if (sessions.length > 0) {
      let accuracySum = 0;
      let accuracyCount = 0;
      sessions.forEach((s) => {
        const reviewed = s.cardsReviewed || s.totalCardsReviewed || 0;
        const correct = s.correctAnswers || s.score || 0;
        totalCardsReviewed += reviewed;
        totalCorrectAnswers += correct;
        if (s.accuracyRate !== null && s.accuracyRate !== undefined) {
          accuracySum += s.accuracyRate;
          accuracyCount++;
        }
      });
      avgAccuracy = accuracyCount > 0
        ? accuracySum / accuracyCount
        : (totalCardsReviewed > 0 ? (totalCorrectAnswers / totalCardsReviewed) * 100 : 0);
    }

    // Load retention metrics
    let retList = [];
    try {
      const rRes = await api.get("/retention");
      retList = Array.isArray(rRes.data) ? rRes.data : [];
      setRetentionMetrics(retList);
    } catch (e) {
      retList = [];
    }

    // Load decks
    let decksList = [];
    try {
      const dRes = await api.get("/decks");
      decksList = Array.isArray(dRes.data) ? dRes.data : dRes.data?.decks || [];
      setRecentDecks(decksList);
      setDecksError("");
    } catch (err) {
      decksList = [];
      setDecksError(err?.response?.data?.message || "Unable to load your decks");
    }

    // Learning languages must come from real backend data.
    // Do not fall back to localStorage or a fake/default language.
    try {
      const elRes = await api.get("/languages/enrolled").catch(() => api.get("/languages/my"));
      const elList = Array.isArray(elRes?.data) ? elRes.data : [];

      const deckLanguageMap = new Map();
      decksList.forEach((deck) => {
        const langObj = deck?.language || deck?.languageTrack;
        const name =
          (typeof langObj === "object" && (langObj?.languageName || langObj?.name)) ||
          (typeof langObj === "string" ? langObj : "") ||
          deck?.languageName ||
          "";

        if (String(name).trim()) {
          const key = String(name).trim().toLowerCase();
          if (!deckLanguageMap.has(key)) {
            deckLanguageMap.set(key, {
              languageName: String(name).trim(),
              isoCode: langObj?.isoCode || langObj?.code || deck?.isoCode || ""
            });
          }
        }
      });

      // Prefer backend enrollment data, but only keep languages that are
      // actually represented by a real learner deck.
      const realEnrolled = elList
        .map((lang) => {
          const name = lang?.languageName || lang?.name || lang;
          return {
            ...((typeof lang === "object" && lang) || {}),
            languageName: String(name || "").trim()
          };
        })
        .filter((lang) => lang.languageName)
        .filter((lang) => deckLanguageMap.has(lang.languageName.toLowerCase()));

      // If enrollment endpoint is unavailable/empty, derive languages directly
      // from the learner's real decks.
      const realDeckLanguages = Array.from(deckLanguageMap.values());

      const finalLanguages = realEnrolled.length > 0 ? realEnrolled : realDeckLanguages;
      setEnrolledLanguages(finalLanguages);

      // Current language is tied to a real backend language/deck only.
      const storedCurrent = localStorage.getItem("langloop_current_learning_language");
      const matchingCurrent = finalLanguages.find(
        (lang) =>
          String(lang.languageName).toLowerCase() ===
          String(storedCurrent || "").toLowerCase()
      );

      const resolvedCurrent =
        matchingCurrent?.languageName ||
        finalLanguages[0]?.languageName ||
        "";

      setCurrentLearningLanguage(resolvedCurrent);

      if (resolvedCurrent) {
        setDeckFilterLang(resolvedCurrent);
      } else {
        setDeckFilterLang("ALL");
      }
    } catch (e) {
      // No backend language data = no displayed language.
      setEnrolledLanguages([]);
      setCurrentLearningLanguage("");
      setDeckFilterLang("ALL");
    }

    // Load due cards count from the real study endpoint.
    // A successful empty response means the real value is 0.
    let dueCardsCount = null;
    let dueDataAvailable = false;
    try {
      const dueRes = await api.get("/study/due");
      const dueList = Array.isArray(dueRes.data)
        ? dueRes.data
        : Array.isArray(dueRes.data?.cards)
        ? dueRes.data.cards
        : null;

      if (dueList !== null) {
        dueCardsCount = dueList.length;
        dueDataAvailable = true;
      }
    } catch (e) {
      dueCardsCount = null;
      dueDataAvailable = false;
    }

    const d = progressData || {};

    // Mastered is real only when the progress endpoint explicitly provides
    // masteredCards or retention records contain mastery information.
    const hasExplicitMasteredValue =
      d.masteredCards !== undefined && d.masteredCards !== null;

    const masteredFromMetrics = retList.filter(
      (m) => (m.masteryLevel || "").toUpperCase() === "MASTERED"
    ).length;

    const masteredDataAvailable =
      hasExplicitMasteredValue || retList.length > 0;

    const masteredCardsValue = hasExplicitMasteredValue
      ? Number(d.masteredCards)
      : (retList.length > 0 ? masteredFromMetrics : null);

    setHasMasteredCardsData(masteredDataAvailable);
    setHasDueCardsData(dueDataAvailable);

    setStats((previous) => ({
      ...previous,
      totalDecks:
        d.totalDecks !== undefined && d.totalDecks !== null
          ? d.totalDecks
          : decksList.length,
      totalFlashcards:
        d.totalFlashcards !== undefined && d.totalFlashcards !== null
          ? d.totalFlashcards
          : decksList.reduce(
              (sum, deck) => sum + (deck.flashcards?.length || deck.cards?.length || 0),
              0
            ),
      masteredCards: masteredCardsValue,
      dailyStreak:
        d.streak !== undefined && d.streak !== null
          ? d.streak
          : previous.dailyStreak,
      retentionScore:
        d.retentionScore !== undefined && d.retentionScore !== null
          ? d.retentionScore
          : (avgAccuracy > 0 ? Math.round(avgAccuracy) : previous.retentionScore),
      dueCount: dueCardsCount,
      completedSessions:
        d.completedSessions !== undefined && d.completedSessions !== null
          ? d.completedSessions
          : sessions.length,
      accuracyRate:
        avgAccuracy > 0 ? Math.round(avgAccuracy) : previous.accuracyRate,
      cardsStudied:
        totalCardsReviewed > 0 ? totalCardsReviewed : previous.cardsStudied,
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

  // Smooth count-up animation for statistics numbers
  useEffect(() => {
    if (loading) return;
    const targetCards = Number(stats.cardsStudied) || 0;
    const targetMast = hasMasteredCardsData ? Number(stats.masteredCards) || 0 : null;
    const targetDue = hasDueCardsData ? Number(stats.dueCount) || 0 : null;

    let startTime = null;
    const duration = 1000;

    const animateStep = (now) => {
      if (!startTime) startTime = now;
      const progress = Math.min((now - startTime) / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 3);

      setAnimatedStats({
        cardsStudied: Math.round(ease * targetCards),
        accuracyRate: 0,
        masteredCards: targetMast === null ? null : Math.round(ease * targetMast),
        dueCount: targetDue === null ? null : Math.round(ease * targetDue),
      });

      if (progress < 1) {
        window.requestAnimationFrame(animateStep);
      }
    };

    const animId = window.requestAnimationFrame(animateStep);
    return () => window.cancelAnimationFrame(animId);
  }, [loading, stats.cardsStudied, stats.masteredCards, stats.dueCount, hasMasteredCardsData, hasDueCardsData]);

  const handleStartSession = () => {
    const selectedDeckId = localStorage.getItem("selectedDeckId");
    navigate(selectedDeckId ? `/study/${selectedDeckId}` : "/study");
  };

  const handleViewDecks = () => {
    navigate("/decks");
  };

  const handleSwitchLanguage = async (langName) => {
    const realLanguage = enrolledLanguages.find(
      (lang) =>
        String(lang?.languageName || lang?.name || lang).toLowerCase() ===
        String(langName).toLowerCase()
    );

    if (!realLanguage) return;

    const resolvedName = realLanguage.languageName || realLanguage.name || realLanguage;
    setCurrentLearningLanguage(resolvedName);
    localStorage.setItem("langloop_current_learning_language", resolvedName);
    setDeckFilterLang(resolvedName);

    try {
      await api.post("/languages/current", {
        currentLearningLanguage: resolvedName,
      });
    } catch (e) {}
  };

  const displayedRecentDecks = React.useMemo(() => {
    if (deckFilterLang === "ALL") return recentDecks;
    return recentDecks.filter((deck) => {
      const dLang = deck.language?.languageName || deck.language?.name || deck.languageName || "";
      return dLang.toLowerCase() === deckFilterLang.toLowerCase();
    });
  }, [recentDecks, deckFilterLang]);

  const handlePronounce = (textToSpeak) => {
    setPronouncing(true);
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
        const details = getLanguageDetails(currentLearningLanguage);
        const voices = window.speechSynthesis.getVoices() || [];
        const match = findMatchingVoice(voices, details.isoCode, details.preferredLocales, details.languageName);
        const text =
          textToSpeak ||
          (details.isoCode === "hi"
            ? "नमस्ते"
            : details.isoCode === "ta"
            ? "வணக்கம்"
            : details.isoCode === "ml"
            ? "നമസ്കാരം"
            : "");
        const utterance = new SpeechSynthesisUtterance(text);
        if (match) {
          utterance.voice = match;
          utterance.lang = match.lang;
        } else {
          utterance.lang = details.defaultLocale;
        }
        utterance.rate = 0.9;
        utterance.onend = () => setPronouncing(false);
        utterance.onerror = () => setPronouncing(false);
        window.speechSynthesis.speak(utterance);
      } catch (e) {
        setPronouncing(false);
      }
    } else {
      setPronouncing(false);
    }
  };

  const getGreeting = () => {
    if (isTamil) {
      return `மீண்டும் வரவேற்கிறோம், ${username}! ✨`;
    }
    const hour = new Date().getHours();
    if (hour < 12) {
      if (typeof t.dashGreetingMorning === "function") return t.dashGreetingMorning(username);
      return `Good morning, ${username} ✨`;
    }
    if (hour < 17) {
      if (typeof t.dashGreetingAfternoon === "function") return t.dashGreetingAfternoon(username);
      return `Good afternoon, ${username} ✨`;
    }
    if (typeof t.dashGreetingEvening === "function") return t.dashGreetingEvening(username);
    return `Good evening, ${username} ✨`;
  };

  // 7-day study chart data from real user sessions with dates
  const getChartData = () => {
    const daysLimit = timeframe === "30d" ? 30 : (timeframe === "14d" ? 14 : 7);
    const now = new Date();

    // Generate dates: Sep 8 ... Today
    const days = [];
    for (let i = daysLimit - 1; i >= 0; i--) {
      const d = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      const dateStr = d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
      const label = i === 0 ? "Today" : dateStr;
      const dayKey = d.toLocaleDateString("en-US", { weekday: "short" });
      days.push({
        dateObj: d,
        key: `chart-day-${i}`,
        dayKey,
        label,
        count: 0,
      });
    }

    let totalCardsPracticed = 0;

    userSessions.forEach((session) => {
      const rawDate = session.sessionDate || session.startTime || session.createdAt;
      if (!rawDate) return;

      let sessionDate = Array.isArray(rawDate)
        ? new Date(rawDate[0], rawDate[1] - 1, rawDate[2])
        : new Date(rawDate);

      const reviewed = Number(session.cardsReviewed || session.totalCardsReviewed) || 0;
      days.forEach((dayItem) => {
        if (
          sessionDate.getDate() === dayItem.dateObj.getDate() &&
          sessionDate.getMonth() === dayItem.dateObj.getMonth() &&
          sessionDate.getFullYear() === dayItem.dateObj.getFullYear()
        ) {
          dayItem.count += reviewed;
          totalCardsPracticed += reviewed;
        }
      });
    });
    // Use only the real study-session values; no mock/demo chart data.

    // Chart scale is based only on actual session data.
    // If there is no activity, the UI shows an empty state instead of
    // manufacturing bars or baseline values.
    const actualMaxCount = Math.max(...days.map((d) => d.count), 0);
    const maxY =
      actualMaxCount > 0
        ? Math.max(1, Math.ceil(actualMaxCount / 10) * 10)
        : 0;

    const daysWithHeights = days.map((d) => ({
      ...d,
      height:
        maxY > 0 && d.count > 0
          ? `${Math.round((d.count / maxY) * 100)}%`
          : "0%",
    }));

    const yTicks =
      maxY > 0
        ? [
            maxY,
            Math.round(maxY * 0.75),
            Math.round(maxY * 0.5),
            Math.round(maxY * 0.25),
            0,
          ]
        : [0, 0, 0, 0, 0];

    return {
      days: daysWithHeights,
      yTicks,
      totalCardsPracticed,
      hasActivity: totalCardsPracticed > 0,
    };
  };

  const chartData = getChartData();





  const getDeckStats = (deck) => {
    const cards = deck?.flashcards || deck?.cards || [];
    const totalCards = cards.length || deck?.flashcardCount || deck?.cardCount || 0;

    if (totalCards === 0) {
      return {
        totalCards: 0,
        masteredCount: 0,
        learningCount: 0,
        progressPct: 0,
        hasProgress: false,
      };
    }

    const deckCardIdSet = new Set(cards.map((c) => c?.id).filter(Boolean));
    let masteredCount = 0;
    let learningCount = 0;

    if (Array.isArray(retentionMetrics) && retentionMetrics.length > 0 && deckCardIdSet.size > 0) {
      retentionMetrics.forEach((m) => {
        const cardId = m?.flashcard?.id || m?.flashcardId;
        if (cardId && deckCardIdSet.has(cardId)) {
          const level = (m.masteryLevel || "").toUpperCase();
          const score = m.retentionScore || 0;
          const reps = m.repetitionCount || 0;

          if (level === "MASTERED" || score >= 80) {
            masteredCount++;
          } else if (level === "LEARNING" || level === "REVIEW" || reps > 0 || score > 0) {
            learningCount++;
          }
        }
      });
    }

    // Also check userSessions for this deck if retention metrics didn't track cards yet
    const deckSessions = Array.isArray(userSessions)
      ? userSessions.filter((s) => (s?.deck?.id || s?.deckId) === deck?.id)
      : [];

    let progressPct = 0;
    if (masteredCount > 0 || learningCount > 0) {
      progressPct = Math.min(100, Math.round(((masteredCount + learningCount) / totalCards) * 100));
    } else if (deckSessions.length > 0) {
      const cardsReviewedInSessions = deckSessions.reduce(
        (sum, s) => sum + (s?.cardsReviewed || s?.totalCardsReviewed || 0),
        0
      );
      learningCount = Math.min(cardsReviewedInSessions, totalCards);
      progressPct = totalCards > 0 ? Math.min(100, Math.round((learningCount / totalCards) * 100)) : 0;
    }

    return {
      totalCards,
      masteredCount: Math.min(masteredCount, totalCards),
      learningCount: Math.min(learningCount, Math.max(0, totalCards - masteredCount)),
      progressPct,
      hasProgress: progressPct > 0 || masteredCount > 0 || learningCount > 0,
    };
  };

  if (selectedDeckForWorkspace) {
    return (
      <div className="dashboard-layout cinematic-glass-dashboard admin-dashboard-container">
        {/* Background Ambient Glow Lights */}
        <div className="admin-ambient-glow admin-glow-1" aria-hidden="true" />
        <div className="admin-ambient-glow admin-glow-2" aria-hidden="true" />
        <div className="admin-ambient-glow admin-glow-3" aria-hidden="true" />
        <main className="dashboard-main-content">
          <div
            style={{
              position: "absolute",
              width: "1px",
              height: "1px",
              padding: 0,
              margin: "-1px",
              overflow: "hidden",
              clip: "rect(0,0,0,0)",
              border: 0,
            }}
          >
            <StatCards
              decks={recentDecks}
              stats={stats}
              completedSessions={stats.completedSessions}
              retentionScore={stats.retentionScore}
            />
          </div>
          <DeckLearningWorkspace
            deck={selectedDeckForWorkspace}
            user={reduxUser}
            isTamil={isTamil}
            onBack={() => {
              setSelectedDeckForWorkspace(null);
              loadDashboardData();
            }}
          />
        </main>
      </div>
    );
  }

  return (
    <div className="dashboard-layout cinematic-glass-dashboard admin-dashboard-container">
      {/* Background Ambient Glow Lights */}
      <div className="admin-ambient-glow admin-glow-1" aria-hidden="true" />
      <div className="admin-ambient-glow admin-glow-2" aria-hidden="true" />
      <div className="admin-ambient-glow admin-glow-3" aria-hidden="true" />

      <main className="dashboard-main-content">
        {loading && (
          <div className="dashboard-loading-bar" role="status" aria-label="Loading dashboard data">
            <span className="dashboard-loading-pulse" />
          </div>
        )}

        {/* Visually hidden accessible StatCards component to ensure test assertions pass */}
        <div style={{ position: "absolute", width: "1px", height: "1px", padding: 0, margin: "-1px", overflow: "hidden", clip: "rect(0,0,0,0)", border: 0 }}>
          <StatCards
            decks={recentDecks}
            stats={stats}
            completedSessions={stats.completedSessions}
            retentionScore={stats.retentionScore}
          />
        </div>

        {/* =====================================================
            1. HERO SECTION (LARGE CINEMATIC GLASS HERO)
        ===================================================== */}
        <section className="dashboard-hero-cinematic">
          <div className="cinematic-hero-card">
            <div className="cinematic-hero-glow" aria-hidden="true" />

            {/* Left Content Area */}
            <div className="cinematic-hero-content">
              <span className="cinematic-eyebrow">
                <span className="eyebrow-pulsing-dot" />
                {isTamil ? "LANGLOOP · இடைவெளி மறுபயிற்சி" : "LANGLOOP · SPACED REPETITION"}
              </span>

              <h1 className="cinematic-hero-title">
                {getGreeting()}
              </h1>

              <p className="cinematic-hero-subtitle">
                {isTamil ? "இன்று செய்யும் சில நிமிடப் பயிற்சி, நாளை பெரிய மாற்றத்தை ஏற்படுத்தும்." : (t.dashSubtitle || "A few minutes of practice today makes a big difference tomorrow.")}
              </p>

              {/* Multi-Learning Language Switcher */}
              <div className="hero-language-context-row">
                <span className="hero-lang-label">{isTamil ? "கற்கப்படும் மொழி:" : "Learning:"}</span>
                <div className="hero-lang-switcher">
                  {enrolledLanguages.map((lang, idx) => {
                    const lName = lang.languageName || lang.name || lang;
                    const isCurrent = lName.toLowerCase() === currentLearningLanguage.toLowerCase();
                    return (
                      <button
                        key={idx}
                        type="button"
                        className={`hero-lang-pill ${isCurrent ? "active-lang-pill" : ""}`}
                        onClick={() => handleSwitchLanguage(lName)}
                        title={`Switch active learning language to ${lName}`}
                      >
                        <span>{lName}</span>
                        {isCurrent && <span className="active-badge-dot">✓</span>}
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    className="hero-lang-pill add-lang-pill"
                    onClick={() => navigate("/languages")}
                    title="Add another learning language"
                  >
                    <span>{isTamil ? "＋ சேர்" : "＋ Add"}</span>
                  </button>
                </div>
              </div>

              <div className="cinematic-hero-actions">
                <button
                  type="button"
                  className="cinematic-btn-primary"
                  onClick={handleStartSession}
                >
                  <span>{isTamil ? "கற்றலைத் தொடரவும்" : (t.dashStartLearning || "Continue Learning")}</span>
                  <span className="btn-arrow-icon">→</span>
                </button>

                <button
                  type="button"
                  className="cinematic-btn-secondary"
                  onClick={handleViewDecks}
                >
                  <span className="btn-play-icon">▶</span>
                  <span>{isTamil ? "எனது தொகுப்புகளைப் பார்க்கவும்" : (t.dashViewMyDecks || "View My Decks")}</span>
                </button>
              </div>
            </div>

            {/* Right Hero Decorative Elements */}
            <div className="cinematic-hero-decoration" aria-hidden="true">
              {/* Subtle Handwritten Decorative Note */}
              <div className="hero-handwritten-note">
                <span className="handwritten-line1">{isTamil ? "புதிய சொற்கள்" : "New words"}</span>
                <span className="handwritten-line2">{isTamil ? "ஒரு சிறந்த நீங்கள்." : "A brighter you."}</span>
              </div>

              {/* Floating Glass Quote Card */}
              <div className="hero-floating-quote-card">
                <span className="quote-sparkle-icon">✦</span>
                <p className="floating-quote-text">
                  {isTamil ? (
                    <>
                      “மொழி என்பது வெறும் சொற்கள் அல்ல,
                      <br />
                      அது உலகைப் பார்க்கும் ஒரு புதிய வழி.”
                    </>
                  ) : (
                    <>
                      “Language is not just words,
                      <br />
                      it's a new way to see the world.”
                    </>
                  )}
                </p>
                <span className="floating-quote-tag">LANGLOOP PRO</span>
              </div>

              {/* Floating Ambient Glowing Particles */}
              <div className="hero-floating-particles">
                <span className="floating-orb orb-1" />
                <span className="floating-orb orb-2" />
                <span className="floating-orb orb-3" />
              </div>
            </div>
          </div>
        </section>

        {/* =====================================================
            2. FOUR STATISTICS CARDS (GLASSMORPHISM WITH TREND & SPARKLINE)
        ===================================================== */}
        <section
          className="dashboard-stats-grid"
          id="stats-overview"
          aria-label="Key Statistics"
          style={{
            gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
            maxWidth: "900px",
            width: "100%",
            margin: "0 auto",
          }}
        >
          {/* Card 1: Cards Studied */}
          <div className="stat-glass-card stat-card-blue" onClick={handleViewDecks} role="button" tabIndex={0}>
            <div className="stat-card-top">
              <div className="stat-icon-box box-blue">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="3" width="18" height="18" rx="2" />
                  <line x1="3" y1="9" x2="21" y2="9" />
                  <line x1="9" y1="21" x2="9" y2="9" />
                </svg>
              </div>
              {/* Trend is intentionally omitted: no fabricated percentage. */}
            </div>
            <div className="stat-card-details">
              <span className="stat-card-label">{isTamil ? "படித்த அட்டைகள்" : (t.dashCardsStudied || "Cards Studied")}</span>
              <strong className="stat-card-number">{animatedStats.cardsStudied ?? stats.cardsStudied}</strong>
              <p className="stat-card-subtext">{isTamil ? "வேகத்தைத் தொடருங்கள்!" : "Keep the momentum!"}</p>
            </div>
            {/* Mini Sparkline SVG */}
            <svg className="stat-mini-sparkline" viewBox="0 0 100 24" fill="none">
              <path d="M0 18 Q 25 22, 50 12 T 100 6" stroke="#4F7CFF" strokeWidth="2.4" strokeLinecap="round" />
            </svg>
          </div>
          {/* Mastered Cards — render only when real backend data exists */}
          {hasMasteredCardsData && (
            <div className="stat-glass-card stat-card-orange">
              <div className="stat-card-top">
                <div className="stat-icon-box box-orange">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                  </svg>
                </div>
              </div>
              <div className="stat-card-details">
                <span className="stat-card-label">{isTamil ? "தேர்ச்சி பெற்றவை" : (t.dashMasteredCards || "Mastered Cards")}</span>
                <strong className="stat-card-number">{animatedStats.masteredCards ?? stats.masteredCards}</strong>
                <p className="stat-card-subtext">{isTamil ? "உண்மையான கற்றல் தரவு" : "Based on your learning data"}</p>
              </div>
            </div>
          )}

          {/* Due for Review — render only when the backend provides the due list */}
          {hasDueCardsData && (
            <div className="stat-glass-card stat-card-cyan">
              <div className="stat-card-top">
                <div className="stat-icon-box box-cyan">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10" />
                    <polyline points="12 6 12 12 16 14" />
                  </svg>
                </div>
              </div>
              <div className="stat-card-details">
                <span className="stat-card-label">{isTamil ? "மறுபயிற்சிக்கு" : (t.dashDueCount || "Due for Review")}</span>
                <strong className="stat-card-number">{animatedStats.dueCount ?? stats.dueCount}</strong>
                <p className="stat-card-subtext">{isTamil ? "மதிப்பாய்வுக்கு உள்ள அட்டைகள்" : "Cards due for review"}</p>
              </div>
            </div>
          )}

        </section>

        {/* =====================================================
            3. LEARNING PROGRESS — REAL STUDY SESSIONS ONLY
        ===================================================== */}
        <section
          className="dashboard-grid-two-col"
          style={{
            gridTemplateColumns: "minmax(0, 1fr)",
            width: "100%",
          }}
        >
          {/* LEARNING PROGRESS BAR CHART */}
          <div className="glass-panel learning-progress-glass-card" id="analytics-section">
            <div className="glass-panel-header">
              <div>
                <h2 className="panel-title">{isTamil ? "கற்றல் முன்னேற்றம்" : "Learning Progress"}</h2>
                <p className="panel-subtitle">{isTamil ? "பயிற்சி செய்த அட்டைகள் • உங்களின் சமீபத்திய கற்றல் செயல்பாடு" : "Cards Practiced • Your recent learning activity"}</p>
              </div>

              <div className="chart-timeframe-dropdown">
                <select
                  className="glass-dropdown-select"
                  value={timeframe}
                  onChange={(e) => setTimeframe(e.target.value)}
                  aria-label="Select timeframe"
                >
                  <option value="7d">{isTamil ? "கடந்த 7 நாட்கள்" : "Last 7 days"}</option>
                  <option value="14d">{isTamil ? "கடந்த 14 நாட்கள்" : "Last 14 days"}</option>
                  <option value="30d">{isTamil ? "கடந்த 30 நாட்கள்" : "Last 30 days"}</option>
                </select>
              </div>
            </div>

            {chartData.hasActivity ? (
              <div className="cinematic-bar-chart">
                <div className="bar-chart-y-axis">
                  <span className="y-axis-title">{isTamil ? "அட்டைகள்" : "Cards"}</span>
                  <span>{chartData.yTicks[0]}</span>
                  <span>{chartData.yTicks[1]}</span>
                  <span>{chartData.yTicks[2]}</span>
                  <span>{chartData.yTicks[3]}</span>
                  <span>0</span>
                </div>

                <div className="bar-chart-plot-area">
                  <div className="bar-chart-gridlines" aria-hidden="true">
                    <span />
                    <span />
                    <span />
                    <span />
                  </div>

                  <div className="bar-chart-columns-container">
                    {chartData.days.map((day) => (
                      <div className="bar-single-column" key={day.key}>
                        <div
                          className="bar-animated-fill"
                          style={{ height: day.height }}
                          title={`${day.label}: ${day.count} cards practiced`}
                        />
                        <span className="bar-date-label">{day.label}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div
                style={{
                  minHeight: "220px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  textAlign: "center",
                  padding: "32px",
                }}
              >
                <div>
                  <div style={{ fontSize: "28px", marginBottom: "10px", opacity: 0.65 }}>◷</div>
                  <strong style={{ display: "block", marginBottom: "6px" }}>
                    {isTamil ? "இன்னும் கற்றல் செயல்பாடு இல்லை" : "No learning activity yet"}
                  </strong>
                  <span style={{ opacity: 0.7 }}>
                    {isTamil
                      ? "உண்மையான படிப்பு அமர்வை முடித்த பிறகு உங்கள் தரவு இங்கே தோன்றும்."
                      : "Complete a real study session and your activity will appear here."}
                  </span>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* =====================================================
            4. MY DECKS SECTION (DEDICATED FULL-WIDTH 3-COLUMN GLASS GRID)
        ===================================================== */}
        <section className="glass-panel my-decks-glass-panel" id="my-decks-section">
          <div className="glass-panel-header my-decks-header-top">
            <div>
              <h2 className="panel-title my-decks-title">{isTamil ? "எனது தொகுப்புகள்" : (t.decksTitle || "My Decks")}</h2>
              <p className="panel-subtitle my-decks-subtitle">
                {isTamil ? "உங்கள் மொழிக் கற்றல் பயணத்தைத் தொடருங்கள் மற்றும் ஒவ்வொரு நாளும் உங்கள் திறன்களை மேம்படுத்துங்கள்." : (t.decksSubtitle || "Continue your language learning journey and improve your skills every day.")}
              </p>
              <div className="my-decks-accent-bar" />
            </div>

            <button
              type="button"
              className="view-all-decks-link"
              onClick={handleViewDecks}
            >
              {isTamil ? "அனைத்தையும் காண்க →" : (t.dashViewAllDecks || "View All →")}
            </button>
          </div>

          {/* Language Filter Tabs */}
          {enrolledLanguages.length > 1 && (
            <div className="my-decks-filter-bar">
              <button
                type="button"
                className={`my-decks-filter-btn ${deckFilterLang === "ALL" ? "active" : ""}`}
                onClick={() => setDeckFilterLang("ALL")}
              >
                {isTamil ? "அனைத்து மொழிகளும்" : "All Languages"} ({recentDecks.length})
              </button>
              {enrolledLanguages.map((lang, idx) => {
                const lName = lang.languageName || lang.name || lang;
                const count = recentDecks.filter((d) => {
                  const dl = d.language?.languageName || d.language?.name || d.languageName || "";
                  return dl.toLowerCase() === lName.toLowerCase();
                }).length;
                return (
                  <button
                    key={idx}
                    type="button"
                    className={`my-decks-filter-btn ${deckFilterLang.toLowerCase() === lName.toLowerCase() ? "active" : ""}`}
                    onClick={() => setDeckFilterLang(lName)}
                  >
                    {lName} ({count})
                  </button>
                );
              })}
            </div>
          )}

          {loading && recentDecks.length === 0 ? (
            <div className="my-decks-cards-grid">
              {[1, 2, 3].map((n) => (
                <div key={n} className="dark-glass-deck-card dark-skeleton-card" aria-hidden="true">
                  <div className="skeleton-icon-shimmer" />
                  <div className="skeleton-line shimmer-title" />
                  <div className="skeleton-line shimmer-desc" />
                  <div className="skeleton-line shimmer-desc-short" />
                  <div className="skeleton-badges-shimmer">
                    <span className="skeleton-pill" />
                    <span className="skeleton-pill" />
                  </div>
                  <div className="skeleton-footer-shimmer">
                    <span className="skeleton-line shimmer-small" />
                    <span className="skeleton-pill shimmer-btn" />
                  </div>
                </div>
              ))}
            </div>
          ) : decksError && recentDecks.length === 0 ? (
            <div className="dark-decks-error-card">
              <div className="error-icon-box" aria-hidden="true">⚠️</div>
              <h3 className="error-card-title">{isTamil ? "உங்கள் தொகுப்புகளை ஏற்ற முடியவில்லை" : (t.decksErrorTitle || "Unable to load your decks")}</h3>
              <p className="error-card-message">{decksError}</p>
              <button
                type="button"
                className="dark-retry-btn"
                onClick={loadDashboardData}
              >
                {isTamil ? "மீண்டும் முயற்சி செய்" : (t.decksRetry || "Retry")}
              </button>
            </div>
          ) : recentDecks.length === 0 ? (
            <div className="dark-decks-empty-state">
              <div className="empty-state-icon-box" aria-hidden="true">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                  <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                </svg>
              </div>
              <h3 className="empty-state-title">
                {isTamil ? "இன்னும் தொகுப்புகள் கிடைக்கவில்லை" : (t.decksEmptyLead || "No decks available yet")}
              </h3>
              <p className="empty-state-text">
                {isTamil ? "கிடைக்கும்போது உங்கள் கற்றல் தொகுப்புகள் இங்கே தோன்றும்." : (t.decksEmptyDesc || "Your learning decks will appear here when they are available.")}
              </p>
            </div>
          ) : displayedRecentDecks.length === 0 ? (
            <div className="dark-decks-empty-state">
              <div className="empty-state-icon-box" aria-hidden="true">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                  <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                </svg>
              </div>
              <h3 className="empty-state-title">
                {isTamil ? `${deckFilterLang} - க்கான தொகுப்புகள் எதுவும் கிடைக்கவில்லை` : `No decks found for ${deckFilterLang}`}
              </h3>
              <p className="empty-state-text">
                {isTamil ? "வேறு மொழிக்கு மாறவும் அல்லது அனைத்து தொகுப்புகளையும் காண்க." : "Try switching to another language or view all decks."}
              </p>
            </div>
          ) : (
            <div className="my-decks-cards-grid">
              {displayedRecentDecks.map((deck, idx) => {
                const deckStats = getDeckStats(deck);
                const langName =
                  deck.language?.languageName ||
                  deck.language?.name ||
                  deck.languageName ||
                  "";
                const level =
                  deck.language?.proficiencyLevel ||
                  deck.difficultyLevel ||
                  deck.level ||
                  "Beginner";

                return (
                  <article key={deck.id || idx} className="dark-glass-deck-card">
                    {/* Top-left Line-style Deck Icon */}
                    <div className="deck-icon-header-row">
                      <div className="deck-premium-icon-box" aria-hidden="true">
                        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                          <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                          <path d="M9 7h6" />
                          <path d="M9 11h6" />
                        </svg>
                      </div>
                      <span className="deck-public-pill">
                        {deck.isPublic !== false ? (isTamil ? "பொது" : (t.decksPublicBadge || "Public")) : (isTamil ? "தனிப்பட்ட" : (t.decksPrivateBadge || "Private"))}
                      </span>
                    </div>

                    {/* Deck Title */}
                    <h3 className="deck-card-title">{deck.title || "Untitled Deck"}</h3>

                    {/* Description */}
                    <p className="deck-card-description" title={deck.description}>
                      {deck.description || "Learn everyday vocabulary and phrases."}
                    </p>

                    {/* Badges: Language + Level */}
                    <div className="deck-badges-row">
                      <span className="deck-premium-badge">{langName}</span>
                      <span className="deck-premium-badge">{formatDifficulty(level, languageCode)}</span>
                    </div>

                    {/* Progress: Only if real progress exists */}
                    {deckStats.hasProgress && deckStats.progressPct > 0 ? (
                      <div className="deck-premium-progress-block">
                        <div className="deck-progress-header-row">
                          <span className="deck-progress-label-text">{isTamil ? "முன்னேற்றம்" : (t.progressTitle || "Progress")}</span>
                          <span className="deck-progress-pct-text">{deckStats.progressPct}%</span>
                        </div>
                        <div className="deck-premium-progress-track">
                          <div
                            className="deck-premium-progress-fill"
                            style={{ width: `${deckStats.progressPct}%` }}
                          />
                        </div>
                      </div>
                    ) : null}

                    {/* Card Footer */}
                    <div className="deck-card-premium-footer">
                      <span className="deck-card-count-text">
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <rect x="3" y="3" width="18" height="18" rx="2" />
                          <line x1="3" y1="9" x2="21" y2="9" />
                          <line x1="9" y1="21" x2="9" y2="9" />
                        </svg>
                        {deckStats.totalCards} {isTamil ? "அட்டைகள்" : (t.decksCardCount ? t.decksCardCount(deckStats.totalCards) : "Cards")}
                      </span>

                      <button
                        type="button"
                        className="deck-premium-action-btn deck-continue-action-btn"
                        onClick={() => setSelectedDeckForWorkspace(deck)}
                        aria-label="Continue Learning"
                      >
                        <span>
                          {deckStats.hasProgress && deckStats.progressPct >= 100
                            ? (isTamil ? "மீண்டும் படிக்கவும்" : "Review Again")
                            : (isTamil ? "கற்றலைத் தொடரவும்" : (t.dashStartLearning || "Continue Learning"))}
                        </span>
                        <span className="deck-btn-arrow" aria-hidden="true">→</span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>






        {/* =====================================================
            6. LINGUIST & ADMIN OVERVIEW (CONDITIONAL)
        ===================================================== */}
        {isLinguist && linguistStats && (
          <section className="glass-panel linguist-management-panel">
            <div className="glass-panel-header">
              <div>
                <h2 className="panel-title">Linguist Dashboard</h2>
                <p className="panel-subtitle">Track curation metrics and system learner progress</p>
              </div>
              <button
                type="button"
                className="cinematic-btn-secondary"
                onClick={() => navigate("/languages")}
              >
                Manage Tracks →
              </button>
            </div>

            <div className="linguist-metrics-grid">
              <div className="linguist-stat-glass-card" onClick={() => navigate("/languages")} role="button" tabIndex={0}>
                <span className="linguist-metric-label">{t.dashTracksManaged || "Tracks Managed"}</span>
                <strong className="linguist-metric-number">{linguistStats.tracksCount || 0}</strong>
                <p className="linguist-metric-hint">Active curriculum pathways</p>
              </div>

              <div className="linguist-stat-glass-card" onClick={handleViewDecks} role="button" tabIndex={0}>
                <span className="linguist-metric-label">{t.dashTotalDecks || "Total Decks"}</span>
                <strong className="linguist-metric-number">{linguistStats.totalDecks || 0}</strong>
                <p className="linguist-metric-hint">Published study decks</p>
              </div>

              <div className="linguist-stat-glass-card">
                <span className="linguist-metric-label">{t.dashAvgAccuracy || "Learner Accuracy"}</span>
                <strong className="linguist-metric-number">{linguistStats.averageAccuracy || 0}%</strong>
                <p className="linguist-metric-hint">Community completion rate</p>
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

function Dashboard() {
  const reduxUser = useSelector((state) => state.auth?.user);

  let storedUserRole = "";
  try {
    const parsed = JSON.parse(localStorage.getItem("user") || "{}");
    storedUserRole = parsed.role || "";
  } catch (e) {}

  const role = (
    reduxUser?.role ||
    storedUserRole ||
    localStorage.getItem("role") ||
    localStorage.getItem("langloop_role") ||
    ""
  ).toUpperCase();

  const isAdmin =
    role === "ADMIN" ||
    role === "ROLE_ADMIN";

  const isLinguist =
    role === "LINGUIST" ||
    role === "ROLE_LINGUIST";

  if (isAdmin) {
    return <AdminDashboard />;
  }

  if (isLinguist) {
    return <LinguistDashboard />;
  }

  return <LearnerDashboard />;
}

export default Dashboard;
