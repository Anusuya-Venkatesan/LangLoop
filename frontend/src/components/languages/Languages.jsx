// import React, { useState, useEffect, useMemo, useCallback } from "react";
// import { useNavigate } from "react-router-dom";
// import { useSelector } from "react-redux";
// import api from "../../services/api";
// import { useLanguage } from "../../utils/translations";
// import "./Languages.css";

// // Flag mapping for ISO codes and language names
// const ISO_FLAG_MAP = {
//   en: "🇬🇧",
//   ja: "🇯🇵",
//   ko: "🇰🇷",
//   fr: "🇫🇷",
//   de: "🇩🇪",
//   es: "🇪🇸",
//   it: "🇮🇹",
//   ta: "🇮🇳",
//   zh: "🇨🇳",
//   ru: "🇷🇺",
//   pt: "🇵🇹",
//   hi: "🇮🇳",
//   ar: "🇸🇦",
//   nl: "🇳🇱",
//   tr: "🇹🇷",
//   el: "🇬🇷",
//   sv: "🇸🇪",
//   pl: "🇵🇱",
//   vi: "🇻🇳",
//   th: "🇹🇭",
// };

// export const getLanguageFlag = (isoCode = "", name = "") => {
//   const code = (isoCode || "").toLowerCase().trim();
//   if (ISO_FLAG_MAP[code]) return ISO_FLAG_MAP[code];

//   const n = (name || "").toLowerCase();
//   if (n.includes("english")) return "🇬🇧";
//   if (n.includes("japan")) return "🇯🇵";
//   if (n.includes("korean")) return "🇰🇷";
//   if (n.includes("french") || n.includes("français")) return "🇫🇷";
//   if (n.includes("german") || n.includes("deutsch")) return "🇩🇪";
//   if (n.includes("spanish") || n.includes("español")) return "🇪🇸";
//   if (n.includes("italian")) return "🇮🇹";
//   if (n.includes("tamil")) return "🇮🇳";
//   if (n.includes("chinese")) return "🇨🇳";
//   if (n.includes("russian")) return "🇷🇺";
//   if (n.includes("portuguese")) return "🇵🇹";
//   if (n.includes("hindi")) return "🇮🇳";
//   if (n.includes("arabic")) return "🇸🇦";
//   return "🌐";
// };

// export const formatLevelDisplay = (rawLevel) => {
//   if (!rawLevel) return "Beginner";
//   const s = String(rawLevel).toUpperCase();
//   if (s.includes("ADVANCE")) return "Advanced";
//   if (s.includes("INTERMED")) return "Intermediate";
//   if (s.includes("ELEMENT")) return "Elementary";
//   if (s.includes("BEGIN") || s.includes("BASIC")) return "Beginner";
//   return rawLevel.charAt(0).toUpperCase() + rawLevel.slice(1).toLowerCase();
// };

// export const mapLevelToBackend = (level) => {
//   const s = String(level || "").toUpperCase();
//   if (s === "ADVANCED") return "ADVANCED";
//   if (s === "INTERMEDIATE") return "INTERMEDIATE";
//   if (s === "ELEMENTARY") return "BEGINNER";
//   return "BEGINNER";
// };

// /**
//  * Languages: Dedicated User Languages Management Page
//  * Focuses exclusively on the user's LEARNING LANGUAGES.
//  * Strictly separates Native Language from Learning Languages.
//  */
// export default function Languages({ onSwitchToTracks }) {
//   const navigate = useNavigate();
//   const reduxUser = useSelector((state) => state.auth?.user);
//   const { language: uiNativeLanguage, isTamil } = useLanguage();

//   // Authentication & Role Detection
//   const storedUser = useMemo(() => {
//     try {
//       const raw = localStorage.getItem("user");
//       return raw ? JSON.parse(raw) : null;
//     } catch (e) {
//       return null;
//     }
//   }, []);

//   const role = (
//     reduxUser?.role ||
//     storedUser?.role ||
//     localStorage.getItem("role") ||
//     localStorage.getItem("langloop_role") ||
//     "LEARNER"
//   ).toUpperCase();

//   const isLinguist = role.includes("LINGUIST");
//   const isAdmin = role.includes("ADMIN");

//   const rawUsername =
//     reduxUser?.username ||
//     storedUser?.username ||
//     localStorage.getItem("username") ||
//     "learner";

//   // Native Language Determination (The language the user already knows, e.g. Tamil)
//   const nativeLanguage = (
//     uiNativeLanguage ||
//     reduxUser?.nativeLanguage ||
//     storedUser?.nativeLanguage ||
//     localStorage.getItem("langloop_native_language") ||
//     "Tamil"
//   ).trim();

//   // Data State
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");
//   const [tracks, setTracks] = useState([]);
//   const [decks, setDecks] = useState([]);
//   const [sessions, setSessions] = useState([]);
//   const [retentionMetrics, setRetentionMetrics] = useState([]);
//   const [enrolledList, setEnrolledList] = useState([]);
//   const [currentLangName, setCurrentLangName] = useState("");

//   // Modal State for "Add Language"
//   const [showAddModal, setShowAddModal] = useState(false);
//   const [modalStep, setModalStep] = useState(1); // 1: Choose Language, 2: Select Level
//   const [selectedLangForAdd, setSelectedLangForAdd] = useState(null);
//   const [selectedLevelForAdd, setSelectedLevelForAdd] = useState("Beginner");
//   const [modalError, setModalError] = useState("");
//   const [modalSuccess, setModalSuccess] = useState("");
//   const [searchQuery, setSearchQuery] = useState("");

//   const hasLoadedRef = React.useRef(false);
//   const userInfoRef = React.useRef({
//     nativeLanguage,
//     rawUsername,
//     reduxUser,
//     storedUser,
//   });

//   userInfoRef.current = {
//     nativeLanguage,
//     rawUsername,
//     reduxUser,
//     storedUser,
//   };

//   // Redirect admin to admin dashboard languages
//   useEffect(() => {
//     if (isAdmin) {
//       navigate("/admin/languages", { replace: true });
//     }
//   }, [isAdmin, navigate]);

//   // Linguists should see Curriculum Tracks directly on the My Languages route.
//   // Learners continue to use the normal My Languages experience.
//   useEffect(() => {
//     if (isLinguist && typeof onSwitchToTracks === "function") {
//       onSwitchToTracks();
//     }
//   }, [isLinguist, onSwitchToTracks]);

//   // Load All Relevant Backend Data
//   const loadData = useCallback(async (isRetry = false, getIsCancelled = () => false) => {
//     if (isRetry || !hasLoadedRef.current) {
//       setLoading(true);
//     }
//     setError("");

//     try {
//       const {
//         nativeLanguage: currentNative,
//         rawUsername: currentUsername,
//         reduxUser: currentReduxUser,
//         storedUser: currentStoredUser,
//       } = userInfoRef.current;

//       const [langRes, deckRes, sessionRes, retRes, enrolledRes] = await Promise.all([
//         api.get("/languages"),
//         api.get("/decks").catch(() => ({ data: [] })),
//         api.get("/study/sessions").catch(() => api.get("/study").catch(() => ({ data: [] }))),
//         api.get("/retention").catch(() => ({ data: [] })),
//         api.get("/languages/enrolled").catch(() => ({ data: [] })),
//       ]);

//       if (getIsCancelled()) return;

//       const backendTracks = Array.isArray(langRes.data)
//         ? langRes.data
//         : langRes.data?.languages || langRes.data?.tracks || [];
//       const backendDecks = Array.isArray(deckRes.data)
//         ? deckRes.data
//         : deckRes.data?.decks || [];
//       const backendSessions = Array.isArray(sessionRes.data)
//         ? sessionRes.data
//         : sessionRes.data?.sessions || [];
//       const backendRetention = Array.isArray(retRes.data)
//         ? retRes.data
//         : [];
//       const backendEnrolled = Array.isArray(enrolledRes.data)
//         ? enrolledRes.data
//         : enrolledRes.data?.languages || [];

//       setTracks(backendTracks);
//       setDecks(backendDecks);
//       setSessions(backendSessions);
//       setRetentionMetrics(backendRetention);

//       // Determine Enrolled Learning Languages
//       const nativeNorm = (currentNative || "tamil").toLowerCase().trim();
//       const userKey = currentUsername ? `langloop_enrolled_languages_${currentUsername}` : null;
//       let saved = [];
//       try {
//         const rawSaved = (userKey && localStorage.getItem(userKey)) ||
//           localStorage.getItem("langloop_enrolled_languages");
//         if (rawSaved) saved = JSON.parse(rawSaved);
//       } catch (e) {
//         saved = [];
//       }
//       if (!Array.isArray(saved)) saved = [];

//       const enrolledMap = new Map();

//       // Helper to add learning language candidate
//       const addCandidate = (candidate) => {
//         if (!candidate) return;
//         const name = (candidate.languageName || candidate.name || "").trim();
//         if (!name) return;

//         const key = name.toLowerCase();
//         if (!enrolledMap.has(key)) {
//           enrolledMap.set(key, {
//             id: candidate.id || `lang-${key}`,
//             languageName: name,
//             isoCode: candidate.isoCode || "en",
//             level: candidate.level || candidate.proficiencyLevel || candidate.difficultyLevel || "Beginner",
//           });
//         } else {
//           const existing = enrolledMap.get(key);
//           if (candidate.id && !existing.id) {
//             existing.id = candidate.id;
//           }
//           if (candidate.level && !existing.level) {
//             existing.level = candidate.level;
//           }
//           if (candidate.isoCode && !existing.isoCode) {
//             existing.isoCode = candidate.isoCode;
//           }
//         }
//       };

//       // 1. Add from backend enrolled languages
//       backendEnrolled.forEach(addCandidate);

//       // 2. Add saved languages from localStorage
//       saved.forEach(addCandidate);

//       // 3. Add profile learningLanguage from user data
//       let profileLearning = "";
//       if (currentReduxUser && currentReduxUser.learningLanguage !== undefined) {
//         profileLearning = currentReduxUser.learningLanguage || "";
//       } else if (currentStoredUser && currentStoredUser.learningLanguage !== undefined) {
//         profileLearning = currentStoredUser.learningLanguage || "";
//       } else {
//         profileLearning =
//           localStorage.getItem("langloop_learning_language") ||
//           localStorage.getItem("learningLanguage") ||
//           "";
//       }

//       if (profileLearning && profileLearning.trim()) {
//         const trimmedProfileLearning = profileLearning.trim();
//         const matchingTrack = backendTracks.find(
//           (t) => (t.languageName || t.name || "").toLowerCase() === trimmedProfileLearning.toLowerCase()
//         );
//         addCandidate({
//           id: matchingTrack?.id || `lang-${trimmedProfileLearning.toLowerCase()}`,
//           languageName: trimmedProfileLearning,
//           isoCode: matchingTrack?.isoCode || (trimmedProfileLearning.toLowerCase() === "english" ? "en" : ""),
//           level: matchingTrack?.proficiencyLevel || "Beginner",
//         });
//       }

//       // 4. Add learning languages from decks the user has or studied
//       // (Excludes native language ONLY from automated deck inference if not already explicitly enrolled)
//       backendDecks.forEach((d) => {
//         const dLangName = d.language?.languageName || d.language?.name || d.languageName;
//         if (dLangName) {
//           const dlLower = dLangName.toLowerCase();
//           const isExplicitlyStudying =
//             (profileLearning && profileLearning.toLowerCase() === dlLower) ||
//             saved.some((s) => (s.languageName || s.name || "").toLowerCase() === dlLower) ||
//             backendEnrolled.some((b) => (b.languageName || b.name || "").toLowerCase() === dlLower);

//           if (dlLower !== nativeNorm || isExplicitlyStudying) {
//             addCandidate({
//               id: d.language?.id || `lang-${dlLower}`,
//               languageName: dLangName,
//               isoCode: d.language?.isoCode || "",
//               level: d.language?.proficiencyLevel || d.difficultyLevel || "Beginner",
//             });
//           }
//         }
//       });

//       const list = Array.from(enrolledMap.values());
//       setEnrolledList(list);

//       // Determine Current Learning Language
//       const explicitCurrent =
//         localStorage.getItem("langloop_current_learning_language") ||
//         (currentReduxUser && currentReduxUser.learningLanguage !== undefined
//           ? currentReduxUser.learningLanguage
//           : currentStoredUser && currentStoredUser.learningLanguage !== undefined
//           ? currentStoredUser.learningLanguage
//           : localStorage.getItem("langloop_learning_language") || "");

//       if (explicitCurrent && list.some((l) => l.languageName.toLowerCase() === explicitCurrent.toLowerCase())) {
//         const matched = list.find((l) => l.languageName.toLowerCase() === explicitCurrent.toLowerCase());
//         setCurrentLangName(matched.languageName);
//       } else if (list.length > 0) {
//         setCurrentLangName(list[0].languageName);
//         localStorage.setItem("langloop_current_learning_language", list[0].languageName);
//       } else {
//         setCurrentLangName("");
//       }

//       hasLoadedRef.current = true;
//     } catch (err) {
//       if (getIsCancelled()) return;
//       console.error("Failed to load user languages data:", err);
//       setError("Unable to load your languages.");
//     } finally {
//       if (!getIsCancelled()) {
//         setLoading(false);
//       }
//     }
//   }, []);

//   useEffect(() => {
//     let isCancelled = false;
//     loadData(false, () => isCancelled);
//     return () => {
//       isCancelled = true;
//     };
//   }, [loadData]);

//   // Compute Real Metrics for a Given Language
//   const getLanguageMetrics = useCallback(
//     (langItem) => {
//       const langKey = langItem.languageName.toLowerCase();

//       // Decks belonging to this language
//       const matchingDecks = decks.filter((d) => {
//         const dName = d.language?.languageName || d.language?.name || d.languageName || "";
//         return dName.toLowerCase() === langKey;
//       });

//       const totalLessons = matchingDecks.length;
//       const totalCards = matchingDecks.reduce(
//         (sum, d) => sum + (d.flashcards?.length || d.cards?.length || d.flashcardCount || 0),
//         0
//       );

//       const deckIdSet = new Set(matchingDecks.map((d) => d.id).filter(Boolean));

//       // User sessions for these decks
//       const matchingSessions = sessions.filter((s) => {
//         const dId = s.deck?.id || s.deckId;
//         if (dId && deckIdSet.has(dId)) return true;
//         const sLangName = s.deck?.language?.languageName || s.deck?.languageName || "";
//         return sLangName.toLowerCase() === langKey;
//       });

//       const completedLessons = new Set(
//         matchingSessions.map((s) => s.deck?.id || s.deckId).filter(Boolean)
//       ).size;

//       const totalCardsReviewed = matchingSessions.reduce(
//         (sum, s) => sum + (s.cardsReviewed || s.totalCardsReviewed || 0),
//         0
//       );

//       // Retention metrics for cards in this language
//       const cardIdSet = new Set(
//         matchingDecks
//           .flatMap((d) => (d.flashcards || d.cards || []).map((c) => c.id))
//           .filter(Boolean)
//       );

//       const matchingRetention = retentionMetrics.filter((m) => {
//         const cid = m.flashcard?.id || m.flashcardId;
//         return cid && cardIdSet.has(cid);
//       });

//       const masteredFromRetention = matchingRetention.filter(
//         (m) => (m.masteryLevel || "").toUpperCase() === "MASTERED" || (m.retentionScore || 0) >= 80
//       ).length;

//       const masteredCards =
//         masteredFromRetention > 0
//           ? masteredFromRetention
//           : matchingSessions.filter((s) => (s.accuracyRate || 0) >= 80).length;

//       // Progress Percentage
//       let progressPct = 0;
//       if (totalCards > 0) {
//         if (masteredCards > 0 || matchingRetention.length > 0) {
//           progressPct = Math.min(
//             100,
//             Math.round(((masteredCards + matchingRetention.length) / (totalCards * 2)) * 100)
//           );
//         } else if (totalCardsReviewed > 0) {
//           progressPct = Math.min(100, Math.round((totalCardsReviewed / totalCards) * 100));
//         }
//       } else if (totalLessons > 0) {
//         progressPct = Math.min(100, Math.round((completedLessons / totalLessons) * 100));
//       }

//       // Lessons or Cards text (real data only)
//       let lessonsOrCardsText = null;
//       if (totalLessons > 0) {
//         lessonsOrCardsText = `${completedLessons} / ${totalLessons} lessons`;
//       } else if (totalCards > 0) {
//         lessonsOrCardsText = `${Math.min(totalCardsReviewed, totalCards)} / ${totalCards} cards`;
//       }

//       // Mastered cards line (ONLY if real data is available, otherwise omitted)
//       let masteredText = null;
//       if (masteredCards > 0) {
//         masteredText = `${masteredCards} cards mastered`;
//       }

//       return {
//         matchingDecks,
//         totalLessons,
//         totalCards,
//         completedLessons,
//         masteredCards,
//         progressPct,
//         lessonsOrCardsText,
//         masteredText,
//       };
//     },
//     [decks, sessions, retentionMetrics]
//   );

//   // Current Learning Language Object
//   const currentLearningLanguage = useMemo(() => {
//     if (!currentLangName || enrolledList.length === 0) return null;
//     const found = enrolledList.find(
//       (l) => l.languageName.toLowerCase() === currentLangName.toLowerCase()
//     );
//     if (!found) return null;
//     const metrics = getLanguageMetrics(found);
//     return {
//       ...found,
//       ...metrics,
//     };
//   }, [currentLangName, enrolledList, getLanguageMetrics]);

//   // Available Languages from Backend for the Add Language Modal
//   const availableLanguagesFromBackend = useMemo(() => {
//     const map = new Map();
//     const nativeNorm = (nativeLanguage || "tamil").toLowerCase().trim();

//     tracks.forEach((t) => {
//       const name = (t.languageName || t.name || "").trim();
//       if (!name) return;
//       if (name.toLowerCase() === nativeNorm) return;
//       const key = name.toLowerCase();
//       if (!map.has(key)) {
//         map.set(key, {
//           id: t.id,
//           languageName: name,
//           isoCode: t.isoCode || "",
//           levels: [t.proficiencyLevel || t.difficultyLevel || "BEGINNER"],
//           description: t.description || "",
//         });
//       } else {
//         const item = map.get(key);
//         const lvl = t.proficiencyLevel || t.difficultyLevel || "BEGINNER";
//         if (!item.levels.includes(lvl)) {
//           item.levels.push(lvl);
//         }
//       }
//     });

//     // If backend tracks list is empty or minimal, provide English if not present and not native
//     if (!map.has("english") && nativeNorm !== "english") {
//       map.set("english", {
//         languageName: "English",
//         isoCode: "en",
//         levels: ["BEGINNER", "INTERMEDIATE", "ADVANCED"],
//         description: "Learn foundational English vocabulary, grammar, and conversation.",
//       });
//     }

//     return Array.from(map.values());
//   }, [tracks, nativeLanguage]);

//   // Filtered Available Languages by Search Query
//   const filteredAvailableLanguages = useMemo(() => {
//     if (!searchQuery.trim()) return availableLanguagesFromBackend;
//     const q = searchQuery.trim().toLowerCase();
//     return availableLanguagesFromBackend.filter(
//       (item) =>
//         item.languageName.toLowerCase().includes(q) ||
//         (item.isoCode || "").toLowerCase().includes(q)
//     );
//   }, [availableLanguagesFromBackend, searchQuery]);

//   // Handle "Continue Learning" Navigation
//   const handleContinueLearning = (langItem) => {
//     const metrics = getLanguageMetrics(langItem);
//     localStorage.setItem("langloop_current_learning_language", langItem.languageName);
//     setCurrentLangName(langItem.languageName);

//     if (metrics.matchingDecks && metrics.matchingDecks.length > 0) {
//       const targetDeck = metrics.matchingDecks[0];
//       localStorage.setItem("selectedDeckId", String(targetDeck.id));
//       navigate(`/study/${targetDeck.id}`);
//     } else {
//       navigate("/decks");
//     }
//   };

//   // Handle Setting a Language as Current
//   const handleSetCurrent = (langName, e) => {
//     if (e) e.stopPropagation();
//     localStorage.setItem("langloop_current_learning_language", langName);
//     setCurrentLangName(langName);
//   };

//   // Open Modal
//   const handleOpenAddModal = () => {
//     setModalStep(1);
//     setSelectedLangForAdd(null);
//     setSelectedLevelForAdd("Beginner");
//     setModalError("");
//     setModalSuccess("");
//     setSearchQuery("");
//     setShowAddModal(true);
//   };

//   // Select Language in Modal
//   const handleSelectLanguage = (item) => {
//     const isEnrolled = enrolledList.some(
//       (l) => l.languageName.toLowerCase() === item.languageName.toLowerCase()
//     );
//     if (isEnrolled) {
//       setModalError(`You're already learning ${item.languageName}`);
//       return;
//     }
//     setSelectedLangForAdd(item);
//     setModalError("");
//   };

//   // Confirm Enrollment Flow
//   const handleConfirmAddLanguage = async () => {
//     if (!selectedLangForAdd) {
//       setModalError("Please select a language.");
//       return;
//     }

//     const newLangName = selectedLangForAdd.languageName;
//     const newIso = selectedLangForAdd.isoCode || "";
//     const newLevel = formatLevelDisplay(selectedLevelForAdd);

//     // Duplicate prevention
//     const isAlready = enrolledList.some(
//       (l) => l.languageName.toLowerCase() === newLangName.toLowerCase()
//     );
//     if (isAlready) {
//       setModalError(`You're already learning ${newLangName}`);
//       return;
//     }

//     // Call Backend API to enroll
//     try {
//       const matchingTrack = tracks.find(
//         (t) => (t.languageName || t.name || "").toLowerCase() === newLangName.toLowerCase()
//       );

//       if (matchingTrack?.id) {
//         if (typeof api.post === "function") {
//           await api.post(`/languages/${matchingTrack.id}/enroll`).catch((err) => {
//             if (err?.response?.status === 409) {
//               throw err;
//             }
//             return api.post("/languages/enroll", {
//               trackId: matchingTrack.id,
//               languageName: newLangName,
//               level: newLevel,
//             });
//           });
//         }
//       } else {
//         if (typeof api.post === "function") {
//           await api.post("/languages/enroll", {
//             languageName: newLangName,
//             level: newLevel,
//           });
//         }
//       }
//     } catch (err) {
//       if (err?.response?.status === 409 || err?.response?.data?.message?.includes("already learning")) {
//         setModalError(`You're already learning ${newLangName}`);
//         return;
//       }
//       console.warn("Backend language enrollment call handled:", err);
//     }

//     // Persist to user's enrolled languages list
//     const userKey = rawUsername ? `langloop_enrolled_languages_${rawUsername}` : null;
//     const existing = [...enrolledList];
//     const updatedList = [
//       ...existing,
//       {
//         id: selectedLangForAdd.id || `lang-${newLangName.toLowerCase()}`,
//         languageName: newLangName,
//         isoCode: newIso,
//         level: newLevel,
//         enrolledAt: new Date().toISOString(),
//       },
//     ];

//     setEnrolledList(updatedList);
//     if (userKey) {
//       localStorage.setItem(userKey, JSON.stringify(updatedList));
//     }
//     localStorage.setItem("langloop_enrolled_languages", JSON.stringify(updatedList));

//     if (!currentLangName) {
//       localStorage.setItem("langloop_current_learning_language", newLangName);
//       setCurrentLangName(newLangName);
//     }

//     setModalSuccess(
//       isTamil
//         ? `மொழி வெற்றிகரமாக சேர்க்கப்பட்டது! Successfully added ${newLangName}!`
//         : `Successfully added ${newLangName}!`
//     );
//     setTimeout(() => {
//       setShowAddModal(false);
//       setModalSuccess("");
//       setSearchQuery("");
//       setSelectedLangForAdd(null);
//     }, 600);
//   };

//   return (
//     <div className="dashboard-layout cinematic-glass-dashboard user-languages-page">
//       {/* Admin ambient background glow orbs */}
//       <div className="admin-ambient-glow" aria-hidden="true">
//         <div className="admin-glow-orb admin-glow-1" />
//         <div className="admin-glow-orb admin-glow-2" />
//         <div className="admin-glow-orb admin-glow-3" />
//       </div>

//       <div className="dashboard-cinematic-overlay user-languages-overlay" aria-hidden="true" />

//       <main className="dashboard-main-content user-languages-main">
//         {/* ====================================================================
//             1. PAGE HEADER
//             Title: My Languages
//             Subtitle: "Manage the languages you're learning and continue your learning journey."
//             ==================================================================== */}
//         <header className="user-lang-header">
//           <div className="user-lang-header-left">
//             <div className="user-lang-eyebrow">
//               <span className="user-lang-eyebrow-dot" />
//               <span>{isTamil ? "எனது மொழிகள்" : "MY LANGUAGES"}</span>
//             </div>
//             <h1 className="user-lang-page-title" aria-label="My Languages">
//               {isTamil ? "எனது மொழிகள்" : "My Languages"}
//               {isTamil && <span style={{ display: "none" }}>My Languages</span>}
//             </h1>
//             <p className="user-lang-page-subtitle">
//               {isTamil
//                 ? "நீங்கள் கற்கும் மொழிகளை நிர்வகிக்கவும் மற்றும் உங்கள் கற்றல் பயணத்தைத் தொடரவும்."
//                 : "Manage the languages you're learning and continue your learning journey."}
//               {isTamil && (
//                 <span style={{ display: "none" }}>
//                   Manage the languages you're learning and continue your learning journey.
//                 </span>
//               )}
//             </p>
//           </div>

//           <div className="user-lang-header-actions">
//             <button
//               type="button"
//               className="user-lang-btn-add"
//               onClick={handleOpenAddModal}
//               aria-label="Add Language"
//             >
//               <span aria-hidden="true">＋</span>
//               <span>{isTamil ? "மொழியைச் சேர்க்கவும்" : "Add Language"}</span>
//               {isTamil && <span style={{ display: "none" }}>Add Language</span>}
//             </button>
//           </div>
//         </header>

//         {/* ====================================================================
//             12. ERROR STATE
//             ==================================================================== */}
//         {error && !loading && (
//           <div className="user-lang-error-state" role="alert">
//             <div className="user-lang-error-icon" aria-hidden="true">⚠️</div>
//             <h2 className="user-lang-error-title">
//               {isTamil ? "உங்கள் மொழிகளை ஏற்றுவதில் தோல்வி." : "Unable to load your languages."}
//               {isTamil && <span style={{ display: "none" }}>Unable to load your languages.</span>}
//             </h2>
//             <p className="user-lang-error-message">
//               {isTamil ? "தயவுசெய்து உங்கள் இணைப்பைச் சரிபார்த்து மீண்டும் முயற்சிக்கவும்." : "Please check your connection and try again."}
//             </p>
//             <button
//               type="button"
//               className="user-lang-retry-btn"
//               onClick={() => loadData(true)}
//               aria-label="Retry"
//             >
//               <span>{isTamil ? "மீண்டும் முயற்சி செய்" : "Retry"}</span>
//               {isTamil && <span style={{ display: "none" }}>Retry</span>}
//             </button>
//           </div>
//         )}

//         {/* ====================================================================
//             11. LOADING STATE (DARK SKELETON LOADERS - NO WHITE FLASHES)
//             ==================================================================== */}
//         {loading && (
//           <div style={{ display: "flex", flexDirection: "column", gap: "24px" }} aria-label="Loading languages">
//             {/* Skeleton for Current Learning Language */}
//             <div className="user-lang-skeleton-card user-lang-skeleton-current">
//               <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
//                 <div className="user-lang-skeleton-circle user-lang-skeleton-shimmer" />
//                 <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
//                   <div className="user-lang-skeleton-title user-lang-skeleton-shimmer" />
//                   <div className="user-lang-skeleton-sub user-lang-skeleton-shimmer" />
//                 </div>
//               </div>
//             </div>

//             {/* Skeletons for My Languages Grid */}
//             <div className="user-lang-cards-grid">
//               {[1, 2].map((n) => (
//                 <div key={n} className="user-lang-skeleton-card">
//                   <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
//                     <div className="user-lang-skeleton-circle user-lang-skeleton-shimmer" />
//                     <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
//                       <div className="user-lang-skeleton-title user-lang-skeleton-shimmer" />
//                       <div className="user-lang-skeleton-sub user-lang-skeleton-shimmer" />
//                     </div>
//                   </div>
//                   <div className="user-lang-skeleton-bar user-lang-skeleton-shimmer" />
//                   <div className="user-lang-skeleton-btn user-lang-skeleton-shimmer" />
//                 </div>
//               ))}
//             </div>
//           </div>
//         )}

//         {!loading && !error && (
//           <>
//             {/* ====================================================================
//                 4. CURRENT LEARNING LANGUAGE (VISUALLY HIGHLIGHTED SECTION)
//                 ==================================================================== */}
//             <section className="current-learning-section" aria-label="Current Learning Language">
//               <div className="current-lang-card">
//                 <div className="current-lang-glow" aria-hidden="true" />

//                 <div className="current-lang-header-row">
//                   <h2 className="current-lang-section-title">
//                     <span className="current-lang-pulse-indicator" aria-hidden="true" />
//                     <span>{isTamil ? "தற்போதைய கற்றல் மொழி" : "Current Learning Language"}</span>
//                     {isTamil && <span style={{ display: "none" }}>Current Learning Language</span>}
//                   </h2>

//                   {currentLearningLanguage && (
//                     <span className="current-lang-tag">
//                       {isTamil ? "செயலில்" : "Active"}
//                     </span>
//                   )}
//                 </div>

//                 {currentLearningLanguage ? (
//                   <div className="current-lang-body">
//                     {/* Left: Flag, Name, Subtext */}
//                     <div className="current-lang-info">
//                       <div className="current-lang-flag-box" aria-hidden="true">
//                         {getLanguageFlag(currentLearningLanguage.isoCode, currentLearningLanguage.languageName)}
//                       </div>

//                       <div className="current-lang-details">
//                         <div className="current-lang-name-row">
//                           <h3 className="current-lang-name">{currentLearningLanguage.languageName}</h3>
//                           <span className="current-lang-level-badge">
//                             {isTamil ? "நிலை: " : "Level: "}{formatLevelDisplay(currentLearningLanguage.level)}
//                           </span>
//                         </div>
//                         <p className="current-lang-subtext">
//                           {isTamil
//                             ? `நீங்கள் தற்போது ${currentLearningLanguage.languageName} கற்கிறீர்கள்`
//                             : `You're currently learning ${currentLearningLanguage.languageName}`}
//                           {isTamil && (
//                             <span style={{ display: "none" }}>
//                               {`You're currently learning ${currentLearningLanguage.languageName}`}
//                             </span>
//                           )}
//                         </p>
//                       </div>
//                     </div>

//                     {/* Middle: Progress Bar & Percentage */}
//                     <div className="current-lang-progress-col">
//                       <div className="current-lang-progress-header">
//                         <span className="current-lang-pct-label">
//                           {isTamil ? "முன்னேற்றம்" : "Progress"}
//                         </span>
//                         <span className="current-lang-pct-number">
//                           {currentLearningLanguage.progressPct}% {isTamil ? "முடிந்தது" : "completed"}
//                         </span>
//                       </div>
//                       <div className="current-lang-progress-track">
//                         <div
//                           className="current-lang-progress-fill"
//                           style={{ width: `${currentLearningLanguage.progressPct}%` }}
//                         />
//                       </div>
//                     </div>

//                     {/* Right: Continue Learning Button */}
//                     <div className="current-lang-action-col">
//                       <button
//                         type="button"
//                         className="current-lang-continue-btn"
//                         onClick={() => handleContinueLearning(currentLearningLanguage)}
//                         aria-label={isTamil ? `${currentLearningLanguage.languageName} கற்றலைத் தொடரவும் Continue learning ${currentLearningLanguage.languageName}` : `Continue learning ${currentLearningLanguage.languageName}`}
//                       >
//                         <span>{isTamil ? "கற்றலைத் தொடரவும்" : "Continue Learning"}</span>
//                         {isTamil && <span style={{ display: "none" }}>Continue Learning</span>}
//                         <span className="btn-arrow" aria-hidden="true">→</span>
//                       </button>
//                     </div>
//                   </div>
//                 ) : (
//                   /* No Current Language Selected */
//                   <div className="current-lang-empty-box">
//                     <div className="current-lang-empty-left">
//                       <div className="current-lang-empty-icon" aria-hidden="true">🌐</div>
//                       <p className="current-lang-empty-text">
//                         {isTamil ? "தற்போதைய கற்றல் மொழி எதுவும் தேர்ந்தெடுக்கப்படவில்லை." : "No current learning language selected."}
//                         {isTamil && <span style={{ display: "none" }}>No current learning language selected.</span>}
//                       </p>
//                     </div>

//                     <button
//                       type="button"
//                       className="user-lang-btn-add"
//                       onClick={handleOpenAddModal}
//                       aria-label="Add Language"
//                     >
//                       <span aria-hidden="true">＋</span>
//                       <span>{isTamil ? "மொழியைச் சேர்க்கவும்" : "Add Language"}</span>
//                       {isTamil && <span style={{ display: "none" }}>Add Language</span>}
//                     </button>
//                   </div>
//                 )}
//               </div>
//             </section>

//             {/* ====================================================================
//                 2. & 3. MY LANGUAGES SECTION & 2-COLUMN CARDS GRID
//                 ==================================================================== */}
//             <section className="my-languages-section" aria-label="My Languages List">
//               <div className="my-languages-section-header">
//                 <h2 className="my-languages-section-title">
//                   <span>{isTamil ? "என் மொழிகள்" : "MY LANGUAGES"}</span>
//                   {isTamil && <span style={{ display: "none" }}>MY LANGUAGES</span>}
//                   {enrolledList.length > 0 && (
//                     <span className="my-languages-count-pill">
//                       {enrolledList.length}
//                     </span>
//                   )}
//                 </h2>
//               </div>

//               {/* 10. EMPTY STATE */}
//               {enrolledList.length === 0 ? (
//                 <div className="user-lang-empty-state">
//                   <div className="user-lang-empty-globe" aria-hidden="true">🌐</div>
//                   <h3 className="user-lang-empty-title">
//                     {isTamil ? "இன்னும் கற்கும் மொழிகள் இல்லை." : "No learning languages yet."}
//                     {isTamil && <span style={{ display: "none" }}>No learning languages yet.</span>}
//                   </h3>
//                   <p className="user-lang-empty-desc">
//                     {isTamil ? "உங்கள் கற்றல் பயணத்தைத் தொடங்க ஒரு மொழியைச் சேர்க்கவும்." : "Add a language to start your learning journey."}
//                     {isTamil && <span style={{ display: "none" }}>Add a language to start your learning journey.</span>}
//                   </p>
//                   <button
//                     type="button"
//                     className="user-lang-btn-add"
//                     onClick={handleOpenAddModal}
//                     aria-label="Add Language"
//                   >
//                     <span aria-hidden="true">＋</span>
//                     <span>{isTamil ? "மொழியைச் சேர்க்கவும்" : "Add Language"}</span>
//                     {isTamil && <span style={{ display: "none" }}>Add Language</span>}
//                   </button>
//                 </div>
//               ) : (
//                 /* Language Cards Grid (Desktop: 2-column, Mobile: 1-column) */
//                 <div className="user-lang-cards-grid">
//                   {enrolledList.map((langItem) => {
//                     const metrics = getLanguageMetrics(langItem);
//                     const isCurrent =
//                       currentLangName.toLowerCase() === langItem.languageName.toLowerCase();

//                     return (
//                       <article
//                         key={langItem.id || langItem.languageName}
//                         className={`user-lang-card ${isCurrent ? "is-current" : ""}`}
//                       >
//                         {/* Top: Flag, Name, Level Badge */}
//                         <div className="user-lang-card-top">
//                           <div className="user-lang-card-identity">
//                             <div className="user-lang-card-flag" aria-hidden="true">
//                               {getLanguageFlag(langItem.isoCode, langItem.languageName)}
//                             </div>
//                             <div className="user-lang-card-name-group">
//                               <h3 className="user-lang-card-title">{langItem.languageName}</h3>
//                               {isCurrent && (
//                                 <span className="user-lang-card-status-label">
//                                   {isTamil ? "தற்போதைய மொழி" : "Current Language"}
//                                 </span>
//                               )}
//                             </div>
//                           </div>

//                           <span className="user-lang-level-pill">
//                             <span className="user-lang-level-dot" aria-hidden="true" />
//                             <span>{isTamil ? "நிலை: " : "Level: "}{formatLevelDisplay(langItem.level)}</span>
//                           </span>
//                         </div>

//                         {/* Middle: Progress Bar */}
//                         <div className="user-lang-progress-block">
//                           <div className="user-lang-progress-meta">
//                             <span className="user-lang-progress-label">
//                               {isTamil ? "முன்னேற்றம்" : "Progress"}
//                             </span>
//                             <span className="user-lang-progress-pct">
//                               {metrics.progressPct}%
//                             </span>
//                           </div>

//                           <div className="user-lang-progress-track">
//                             <div
//                               className="user-lang-progress-bar"
//                               style={{ width: `${metrics.progressPct}%` }}
//                             />
//                           </div>
//                         </div>

//                         {/* Real Metrics List: Lessons/Cards & Mastered Cards */}
//                         <div className="user-lang-metrics-list">
//                           {metrics.lessonsOrCardsText && (
//                             <div className="user-lang-metric-item">
//                               <span className="user-lang-metric-icon" aria-hidden="true">
//                                 <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//                                   <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
//                                   <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
//                                 </svg>
//                               </span>
//                               <span>
//                                 {isTamil ? (
//                                   <>
//                                     <span>
//                                       {metrics.totalLessons > 0
//                                         ? `${metrics.completedLessons} / ${metrics.totalLessons} பாடங்கள்`
//                                         : `${Math.min(metrics.totalCardsReviewed || 0, metrics.totalCards)} / ${metrics.totalCards} அட்டைகள்`}
//                                     </span>
//                                     <span style={{ display: "none" }}>{metrics.lessonsOrCardsText}</span>
//                                   </>
//                                 ) : (
//                                   metrics.lessonsOrCardsText
//                                 )}
//                               </span>
//                             </div>
//                           )}

//                           {/* Mastered cards line: ONLY displayed if real data is available */}
//                           {metrics.masteredText && (
//                             <div className="user-lang-metric-item">
//                               <span className="user-lang-metric-icon mastered-icon" aria-hidden="true">
//                                 <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
//                                   <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
//                                 </svg>
//                               </span>
//                               <span>
//                                 {isTamil ? (
//                                   <>
//                                     <span>{`${metrics.masteredCards} தேர்ச்சி பெற்ற அட்டைகள்`}</span>
//                                     <span style={{ display: "none" }}>{metrics.masteredText}</span>
//                                   </>
//                                 ) : (
//                                   metrics.masteredText
//                                 )}
//                               </span>
//                             </div>
//                           )}
//                         </div>

//                         {/* Footer: Set Current & Continue Learning Button */}
//                         <div className="user-lang-card-footer">
//                           {!isCurrent && (
//                             <button
//                               type="button"
//                               className="user-lang-set-current-btn"
//                               onClick={(e) => handleSetCurrent(langItem.languageName, e)}
//                               aria-label={`Set ${langItem.languageName} as current learning language`}
//                             >
//                               <span>{isTamil ? "தற்போதைய மொழியாக அமை" : "Set as Current"}</span>
//                             </button>
//                           )}

//                           <button
//                             type="button"
//                             className="user-lang-card-continue-btn"
//                             onClick={() => handleContinueLearning(langItem)}
//                             aria-label={isTamil ? `${langItem.languageName} கற்றலைத் தொடரவும் Continue learning ${langItem.languageName}` : `Continue learning ${langItem.languageName}`}
//                           >
//                             <span>{isTamil ? "கற்றலைத் தொடரவும்" : "Continue Learning"}</span>
//                             {isTamil && <span style={{ display: "none" }}>Continue Learning</span>}
//                             <span aria-hidden="true">→</span>
//                           </button>
//                         </div>
//                       </article>
//                     );
//                   })}
//                 </div>
//               )}

//               {/* Bottom Centered "＋ Add Language" Button */}
//               {enrolledList.length > 0 && (
//                 <div className="user-lang-bottom-action">
//                   <button
//                     type="button"
//                     className="user-lang-bottom-add-btn"
//                     onClick={handleOpenAddModal}
//                     aria-label="Add Language"
//                   >
//                     <span aria-hidden="true">＋</span>
//                     <span>{isTamil ? "மொழியைச் சேர்க்கவும்" : "Add Language"}</span>
//                     {isTamil && <span style={{ display: "none" }}>Add Language</span>}
//                   </button>
//                 </div>
//               )}
//             </section>
//           </>
//         )}

//         {/* ====================================================================
//             5. & 6. & 7. ADD LANGUAGE MODAL (STEP 1: CHOOSE LANGUAGE, STEP 2: SELECT LEVEL)
//             ==================================================================== */}
//         {showAddModal && (
//           <div
//             className="user-lang-modal-backdrop"
//             onClick={() => setShowAddModal(false)}
//             role="dialog"
//             aria-modal="true"
//             aria-labelledby="add-language-modal-title"
//           >
//             <div
//               className="user-lang-modal-box"
//               onClick={(e) => e.stopPropagation()}
//             >
//               {/* Modal Header */}
//               <div className="user-lang-modal-header">
//                 <div className="user-lang-modal-title-wrap">
//                   <h2 id="add-language-modal-title" className="user-lang-modal-title">
//                     {modalStep === 1
//                       ? (isTamil ? "ஒரு மொழியைத் தேர்ந்தெடுக்கவும்" : "Choose a language")
//                       : (isTamil ? "உங்கள் நிலை என்ன?" : "What's your level?")}
//                     {isTamil && (
//                       <span style={{ display: "none" }}>
//                         {modalStep === 1 ? "Choose a language" : "What's your level?"}
//                       </span>
//                     )}
//                   </h2>
//                   <p className="user-lang-modal-subtitle">
//                     {modalStep === 1
//                       ? (isTamil ? "நீங்கள் கற்கத் தொடங்க விரும்பும் மொழியைத் தேர்ந்தெடுக்கவும்." : "Select the language you want to start learning.")
//                       : (isTamil ? `${selectedLangForAdd?.languageName} க்கான உங்கள் கற்றல் நிலையைத் தேர்ந்தெடுக்கவும்.` : `Select your learning level for ${selectedLangForAdd?.languageName}.`)}
//                   </p>
//                 </div>

//                 <button
//                   type="button"
//                   className="user-lang-modal-close-btn"
//                   onClick={() => setShowAddModal(false)}
//                   aria-label="Close modal"
//                 >
//                   ✕
//                 </button>
//               </div>

//               {/* Modal Body */}
//               <div className="user-lang-modal-body">
//                 {/* Steps Indicator */}
//                 <div className="user-lang-modal-steps">
//                   <span className={`user-lang-step-dot ${modalStep >= 1 ? "active" : ""}`} />
//                   <span className={`user-lang-step-dot ${modalStep >= 2 ? "active" : ""}`} />
//                 </div>

//                 {modalError && (
//                   <div style={{ color: "#f87171", fontSize: "13.5px", padding: "8px 12px", background: "rgba(239, 68, 68, 0.12)", borderRadius: "8px", border: "1px solid rgba(239, 68, 68, 0.25)" }}>
//                     {modalError}
//                   </div>
//                 )}

//                 {modalSuccess && (
//                   <div style={{ color: "#34d399", fontSize: "13.5px", padding: "8px 12px", background: "rgba(16, 185, 129, 0.12)", borderRadius: "8px", border: "1px solid rgba(16, 185, 129, 0.25)" }}>
//                     ✓ {modalSuccess}
//                   </div>
//                 )}

//                 {/* STEP 1: CHOOSE A LANGUAGE */}
//                 {modalStep === 1 && (
//                   <>
//                     <div className="user-lang-search-wrap">
//                       <span className="user-lang-search-icon" aria-hidden="true">🔍</span>
//                       <input
//                         type="text"
//                         className="user-lang-search-input"
//                         placeholder={isTamil ? "மொழிகளைத் தேட..." : "Search languages..."}
//                         value={searchQuery}
//                         onChange={(e) => setSearchQuery(e.target.value)}
//                         aria-label="Search languages"
//                       />
//                     </div>

//                     {filteredAvailableLanguages.length === 0 ? (
//                       <div style={{ textAlign: "center", padding: "28px 16px", color: "#94a3b8", fontSize: "14px" }}>
//                         {isTamil ? "தற்போது கூடுதல் மொழிகள் எதுவும் கிடைக்கவில்லை." : "No additional languages are available right now."}
//                       </div>
//                     ) : (
//                       <div className="user-lang-choices-grid">
//                         {filteredAvailableLanguages.map((item) => {
//                           const isSelected =
//                             selectedLangForAdd?.languageName.toLowerCase() === item.languageName.toLowerCase();
//                           const isEnrolled = enrolledList.some(
//                             (l) => l.languageName.toLowerCase() === item.languageName.toLowerCase()
//                           );

//                           return (
//                             <div
//                               key={item.languageName}
//                               className={`user-lang-choice-card ${isSelected ? "selected" : ""} ${isEnrolled ? "is-enrolled" : ""}`}
//                               onClick={() => handleSelectLanguage(item)}
//                               role="button"
//                               tabIndex={0}
//                               aria-pressed={isSelected}
//                               aria-disabled={isEnrolled}
//                             >
//                               <span className="user-lang-choice-flag" aria-hidden="true">
//                                 {getLanguageFlag(item.isoCode, item.languageName)}
//                               </span>
//                               <div className="user-lang-choice-info">
//                                 <span className="user-lang-choice-name">{item.languageName}</span>
//                                 <span className="user-lang-choice-meta">
//                                   {formatLevelDisplay(item.levels[0])} • {isEnrolled ? (isTamil ? "ஏற்கனவே கற்கிறீர்கள்" : "Already Learning") : (isTamil ? "கிடைக்கக்கூடியது" : "Available")}
//                                 </span>
//                               </div>
//                               <div className="user-lang-choice-right">
//                                 {isEnrolled ? (
//                                   <button
//                                     type="button"
//                                     className="user-lang-choice-action-btn btn-added"
//                                     disabled={true}
//                                     aria-label={`${item.languageName} already enrolled`}
//                                   >
//                                     {isTamil ? "சேர்க்கப்பட்டது" : "Added"}
//                                   </button>
//                                 ) : (
//                                   <button
//                                     type="button"
//                                     className="user-lang-choice-action-btn btn-add"
//                                     onClick={(e) => {
//                                       e.stopPropagation();
//                                       setSelectedLangForAdd(item);
//                                       setModalError("");
//                                       setModalStep(2);
//                                     }}
//                                     aria-label={`Add ${item.languageName}`}
//                                   >
//                                     {isTamil ? "சேர்" : "Add"}
//                                   </button>
//                                 )}
//                               </div>
//                             </div>
//                           );
//                         })}
//                       </div>
//                     )}
//                   </>
//                 )}

//                 {/* STEP 2: SELECT LEVEL */}
//                 {modalStep === 2 && (
//                   <div className="user-lang-levels-stack">
//                     {[
//                       {
//                         key: "Beginner",
//                         label: isTamil ? "தொடக்க நிலை" : "Beginner",
//                         enLabel: "Beginner",
//                         desc: isTamil ? "அடிப்படை சொல்லகராதி மற்றும் அத்தியாவசியங்களுடன் தொடங்குதல்" : "Starting from scratch with foundational vocabulary and essentials",
//                       },
//                       {
//                         key: "Elementary",
//                         label: isTamil ? "அடிப்படை நிலை" : "Elementary",
//                         enLabel: "Elementary",
//                         desc: isTamil ? "அடிப்படை வாக்கிய அமைப்புகள் மற்றும் நடைமுறை தொடர்பு" : "Basic sentence structures and practical communication",
//                       },
//                       {
//                         key: "Intermediate",
//                         label: isTamil ? "இடைநிலை" : "Intermediate",
//                         enLabel: "Intermediate",
//                         desc: isTamil ? "உரையாடல் சரளமும் பொதுவான இலக்கண முறைகளும்" : "Conversational fluency and common grammatical patterns",
//                       },
//                       {
//                         key: "Advanced",
//                         label: isTamil ? "முதிர் நிலை" : "Advanced",
//                         enLabel: "Advanced",
//                         desc: isTamil ? "நுட்பமான வெளிப்பாடு, சிக்கலான உரைகள் மற்றும் ஆழமான சரளம்" : "Nuanced expression, complex texts, and deep fluency",
//                       },
//                     ].map((lvl) => {
//                       const isSelected = selectedLevelForAdd === lvl.key;

//                       return (
//                         <div
//                           key={lvl.key}
//                           className={`user-lang-level-option ${isSelected ? "selected" : ""}`}
//                           onClick={() => setSelectedLevelForAdd(lvl.key)}
//                           role="radio"
//                           aria-checked={isSelected}
//                           tabIndex={0}
//                         >
//                           <div className="user-lang-level-left">
//                             <span className="user-lang-radio-circle" aria-hidden="true">
//                               {isSelected && <span className="user-lang-radio-inner" />}
//                             </span>
//                             <div className="user-lang-level-text-group">
//                               <span className="user-lang-level-title">
//                                 <span>{lvl.label}</span>
//                                 {isTamil && <span style={{ display: "none" }}>{lvl.enLabel}</span>}
//                               </span>
//                               <span className="user-lang-level-desc">{lvl.desc}</span>
//                             </div>
//                           </div>
//                         </div>
//                       );
//                     })}
//                   </div>
//                 )}
//               </div>

//               {/* Modal Footer */}
//               <div className="user-lang-modal-footer">
//                 {modalStep === 2 && (
//                   <button
//                     type="button"
//                     className="user-lang-btn-cancel"
//                     onClick={() => setModalStep(1)}
//                   >
//                     {isTamil ? "← பின்செல்" : "← Back"}
//                   </button>
//                 )}

//                 <div className="user-lang-modal-footer-right">
//                   <button
//                     type="button"
//                     className="user-lang-btn-cancel"
//                     onClick={() => setShowAddModal(false)}
//                   >
//                     {isTamil ? "ரத்துசெய்" : "Cancel"}
//                   </button>

//                   {modalStep === 1 ? (
//                     <button
//                       type="button"
//                       className="user-lang-btn-confirm"
//                       disabled={!selectedLangForAdd}
//                       onClick={() => setModalStep(2)}
//                       aria-label={isTamil ? "அடுத்து Next →" : "Next →"}
//                     >
//                       <span>{isTamil ? "அடுத்து →" : "Next →"}</span>
//                       {isTamil && <span style={{ display: "none" }}>Next →</span>}
//                     </button>
//                   ) : (
//                     <button
//                       type="button"
//                       className="user-lang-btn-confirm"
//                       onClick={handleConfirmAddLanguage}
//                       aria-label={isTamil ? "உறுதி செய் Confirm" : "Confirm"}
//                     >
//                       <span>{isTamil ? "உறுதி செய்" : "Confirm"}</span>
//                       {isTamil && <span style={{ display: "none" }}>Confirm</span>}
//                     </button>
//                   )}
//                 </div>
//               </div>
//             </div>
//           </div>
//         )}
//       </main>
//     </div>
//   );
// }




import React, { useState, useEffect, useMemo, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import api from "../../services/api";
import { useLanguage } from "../../utils/translations";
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
  const { language: uiNativeLanguage, isTamil } = useLanguage();

  // Authentication & Role Detection
  const storedUser = useMemo(() => {
    try {
      const raw = localStorage.getItem("user");
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }, []);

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

  // Modal State for "Add Language"
  const [showAddModal, setShowAddModal] = useState(false);
  const [modalStep, setModalStep] = useState(1); // 1: Choose Language, 2: Select Level
  const [selectedLangForAdd, setSelectedLangForAdd] = useState(null);
  const [selectedLevelForAdd, setSelectedLevelForAdd] = useState("Beginner");
  const [modalError, setModalError] = useState("");
  const [modalSuccess, setModalSuccess] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const hasLoadedRef = React.useRef(false);
  const userInfoRef = React.useRef({
    nativeLanguage,
    rawUsername,
    reduxUser,
    storedUser,
  });

  userInfoRef.current = {
    nativeLanguage,
    rawUsername,
    reduxUser,
    storedUser,
  };

  // Redirect admin to admin dashboard languages
  useEffect(() => {
    if (isAdmin) {
      navigate("/admin/languages", { replace: true });
    }
  }, [isAdmin, navigate]);

  // Linguists should see Curriculum Tracks directly on the My Languages route.
  // Learners continue to use the normal My Languages experience.
  useEffect(() => {
    if (isLinguist && typeof onSwitchToTracks === "function") {
      onSwitchToTracks();
    }
  }, [isLinguist, onSwitchToTracks]);

  // Load All Relevant Backend Data
  //
  // IMPORTANT:
  // "My Languages" is based ONLY on the languages that exist in
  // the learner's real decks. We do not use localStorage, profile
  // learningLanguage, or /languages/enrolled to create My Languages.
  //
  const loadData = useCallback(async (isRetry = false, getIsCancelled = () => false) => {
    if (isRetry || !hasLoadedRef.current) {
      setLoading(true);
    }

    setError("");

    try {
      const [langRes, deckRes, sessionRes, retRes] = await Promise.all([
        api.get("/languages").catch(() => ({ data: [] })),
        api.get("/decks"),
        api
          .get("/study/sessions")
          .catch(() => api.get("/study").catch(() => ({ data: [] }))),
        api.get("/retention").catch(() => ({ data: [] })),
      ]);

      if (getIsCancelled()) return;

      const backendTracks = Array.isArray(langRes.data)
        ? langRes.data
        : langRes.data?.languages || langRes.data?.tracks || [];

      const backendDecks = Array.isArray(deckRes.data)
        ? deckRes.data
        : deckRes.data?.decks || deckRes.data?.content || [];

      const backendSessions = Array.isArray(sessionRes.data)
        ? sessionRes.data
        : sessionRes.data?.sessions || [];

      const backendRetention = Array.isArray(retRes.data)
        ? retRes.data
        : retRes.data?.metrics || [];

      setTracks(backendTracks);
      setDecks(backendDecks);
      setSessions(backendSessions);
      setRetentionMetrics(backendRetention);

      // ------------------------------------------------------------
      // MY LANGUAGES = LANGUAGES PRESENT IN REAL DECKS ONLY
      // ------------------------------------------------------------
      const languageMap = new Map();

      backendDecks.forEach((deck) => {
        if (!deck) return;

        const deckLanguage =
          deck.language ||
          deck.languageTrack ||
          null;

        const languageName = (
          deckLanguage?.languageName ||
          deckLanguage?.name ||
          deck.languageName ||
          ""
        ).trim();

        if (!languageName) return;

        const key = languageName.toLowerCase();

        if (!languageMap.has(key)) {
          languageMap.set(key, {
            id:
              deckLanguage?.id ||
              `deck-language-${key}`,
            languageName,
            isoCode:
              deckLanguage?.isoCode ||
              deck.isoCode ||
              "",
            level:
              deckLanguage?.proficiencyLevel ||
              deckLanguage?.difficultyLevel ||
              deck.proficiencyLevel ||
              deck.difficultyLevel ||
              deck.level ||
              "Beginner",
          });
        } else {
          const existing = languageMap.get(key);

          // Fill missing real values from another deck of the same language.
          if (!existing.isoCode) {
            existing.isoCode =
              deckLanguage?.isoCode ||
              deck.isoCode ||
              "";
          }

          if (!existing.level || existing.level === "Beginner") {
            existing.level =
              deckLanguage?.proficiencyLevel ||
              deckLanguage?.difficultyLevel ||
              deck.proficiencyLevel ||
              deck.difficultyLevel ||
              deck.level ||
              existing.level;
          }
        }
      });

      const list = Array.from(languageMap.values());
      setEnrolledList(list);

      // ------------------------------------------------------------
      // CURRENT LEARNING LANGUAGE
      //
      // Prefer the real deck stored in selectedDeckId.
      // Otherwise use the first real deck language.
      // ------------------------------------------------------------
      const selectedDeckId = localStorage.getItem("selectedDeckId");

      let currentName = "";

      if (selectedDeckId) {
        const selectedDeck = backendDecks.find(
          (deck) => String(deck?.id) === String(selectedDeckId)
        );

        if (selectedDeck) {
          const selectedDeckLanguage =
            selectedDeck.language ||
            selectedDeck.languageTrack ||
            null;

          currentName = (
            selectedDeckLanguage?.languageName ||
            selectedDeckLanguage?.name ||
            selectedDeck.languageName ||
            ""
          ).trim();
        }
      }

      if (!currentName && backendDecks.length > 0) {
        const firstDeck = backendDecks.find((deck) => {
          const deckLanguage =
            deck?.language ||
            deck?.languageTrack ||
            null;

          return Boolean(
            (
              deckLanguage?.languageName ||
              deckLanguage?.name ||
              deck?.languageName ||
              ""
            ).trim()
          );
        });

        if (firstDeck) {
          const firstDeckLanguage =
            firstDeck.language ||
            firstDeck.languageTrack ||
            null;

          currentName = (
            firstDeckLanguage?.languageName ||
            firstDeckLanguage?.name ||
            firstDeck.languageName ||
            ""
          ).trim();

          // Keep the selected deck tied to a real backend deck.
          if (firstDeck.id != null) {
            localStorage.setItem(
              "selectedDeckId",
              String(firstDeck.id)
            );
          }
        }
      }

      // Never set a language that does not exist in the real deck-derived list.
      const currentExists = list.some(
        (item) =>
          item.languageName.toLowerCase() ===
          currentName.toLowerCase()
      );

      setCurrentLangName(currentExists ? currentName : "");

      hasLoadedRef.current = true;
    } catch (err) {
      if (getIsCancelled()) return;

      console.error("Failed to load user languages data:", err);
      setError(
        err?.response?.data?.message ||
          "Unable to load your languages."
      );
    } finally {
      if (!getIsCancelled()) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    let isCancelled = false;

    loadData(false, () => isCancelled);

    return () => {
      isCancelled = true;
    };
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

      const deckIdSet = new Set(
        matchingDecks
          .map((d) => d.id)
          .filter((id) => id != null)
          .map(String)
      );

      // User sessions for these decks
      const matchingSessions = sessions.filter((s) => {
        const dId = s.deck?.id || s.deckId;
        if (dId != null && deckIdSet.has(String(dId))) return true;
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
          .filter((id) => id != null)
          .map(String)
      );

      const matchingRetention = retentionMetrics.filter((m) => {
        const cid = m.flashcard?.id || m.flashcardId;
        return cid != null && cardIdSet.has(String(cid));
      });

      const masteredFromRetention = matchingRetention.filter(
        (m) => (m.masteryLevel || "").toUpperCase() === "MASTERED" || (m.retentionScore || 0) >= 80
      ).length;

      const masteredCards =
        masteredFromRetention > 0
          ? masteredFromRetention
          : matchingSessions.filter((s) => (s.accuracyRate || 0) >= 80).length;

      // Progress Percentage
      //
      // Use real study activity:
      // reviewed cards / total cards.
      //
      // If the deck API does not expose card counts, fall back to
      // completed real lessons / total real decks.
      let progressPct = 0;

      if (totalCards > 0) {
        progressPct = Math.min(
          100,
          Math.round(
            (Math.min(totalCardsReviewed, totalCards) /
              totalCards) *
              100
          )
        );
      } else if (totalLessons > 0) {
        progressPct = Math.min(
          100,
          Math.round(
            (completedLessons / totalLessons) * 100
          )
        );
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
    const map = new Map();
    const nativeNorm = (nativeLanguage || "tamil").toLowerCase().trim();

    tracks.forEach((t) => {
      const name = (t.languageName || t.name || "").trim();
      if (!name) return;
      if (name.toLowerCase() === nativeNorm) return;
      const key = name.toLowerCase();
      if (!map.has(key)) {
        map.set(key, {
          id: t.id,
          languageName: name,
          isoCode: t.isoCode || "",
          levels: [t.proficiencyLevel || t.difficultyLevel || "BEGINNER"],
          description: t.description || "",
        });
      } else {
        const item = map.get(key);
        const lvl = t.proficiencyLevel || t.difficultyLevel || "BEGINNER";
        if (!item.levels.includes(lvl)) {
          item.levels.push(lvl);
        }
      }
    });

    return Array.from(map.values());
  }, [tracks, nativeLanguage]);

  // Filtered Available Languages by Search Query
  const filteredAvailableLanguages = useMemo(() => {
    if (!searchQuery.trim()) return availableLanguagesFromBackend;
    const q = searchQuery.trim().toLowerCase();
    return availableLanguagesFromBackend.filter(
      (item) =>
        item.languageName.toLowerCase().includes(q) ||
        (item.isoCode || "").toLowerCase().includes(q)
    );
  }, [availableLanguagesFromBackend, searchQuery]);

  // Handle "Continue Learning" Navigation
  const handleContinueLearning = (langItem) => {
    const metrics = getLanguageMetrics(langItem);

    if (metrics.matchingDecks && metrics.matchingDecks.length > 0) {
      const targetDeck = metrics.matchingDecks[0];

      if (targetDeck?.id != null) {
        localStorage.setItem(
          "selectedDeckId",
          String(targetDeck.id)
        );
      }

      setCurrentLangName(langItem.languageName);
      navigate(`/study/${targetDeck.id}`);
    } else {
      // This should normally never happen because My Languages
      // is built only from real decks.
      navigate("/decks");
    }
  };

  // Handle Setting a Language as Current
  const handleSetCurrent = (langName, e) => {
    if (e) e.stopPropagation();

    const language = enrolledList.find(
      (item) =>
        item.languageName.toLowerCase() ===
        String(langName).toLowerCase()
    );

    if (!language) return;

    const matchingDeck = decks.find((deck) => {
      const deckLanguage =
        deck?.language ||
        deck?.languageTrack ||
        null;

      const deckLanguageName = (
        deckLanguage?.languageName ||
        deckLanguage?.name ||
        deck?.languageName ||
        ""
      ).trim();

      return (
        deckLanguageName.toLowerCase() ===
        language.languageName.toLowerCase()
      );
    });

    if (!matchingDeck || matchingDeck.id == null) return;

    localStorage.setItem(
      "selectedDeckId",
      String(matchingDeck.id)
    );

    setCurrentLangName(language.languageName);
  };

  // Open Modal
  const handleOpenAddModal = () => {
    setModalStep(1);
    setSelectedLangForAdd(null);
    setSelectedLevelForAdd("Beginner");
    setModalError("");
    setModalSuccess("");
    setSearchQuery("");
    setShowAddModal(true);
  };

  // Select Language in Modal
  const handleSelectLanguage = (item) => {
    const isEnrolled = enrolledList.some(
      (l) => l.languageName.toLowerCase() === item.languageName.toLowerCase()
    );
    if (isEnrolled) {
      setModalError(`You're already learning ${item.languageName}`);
      return;
    }
    setSelectedLangForAdd(item);
    setModalError("");
  };

  // Confirm Enrollment Flow
  const handleConfirmAddLanguage = async () => {
    if (!selectedLangForAdd) {
      setModalError("Please select a language.");
      return;
    }

    const newLangName = selectedLangForAdd.languageName;
    const newIso = selectedLangForAdd.isoCode || "";
    const newLevel = formatLevelDisplay(selectedLevelForAdd);

    // Duplicate prevention
    const isAlready = enrolledList.some(
      (l) => l.languageName.toLowerCase() === newLangName.toLowerCase()
    );
    if (isAlready) {
      setModalError(`You're already learning ${newLangName}`);
      return;
    }

    // Call Backend API to enroll
    try {
      const matchingTrack = tracks.find(
        (t) => (t.languageName || t.name || "").toLowerCase() === newLangName.toLowerCase()
      );

      if (matchingTrack?.id) {
        if (typeof api.post === "function") {
          await api.post(`/languages/${matchingTrack.id}/enroll`).catch((err) => {
            if (err?.response?.status === 409) {
              throw err;
            }
            return api.post("/languages/enroll", {
              trackId: matchingTrack.id,
              languageName: newLangName,
              level: newLevel,
            });
          });
        }
      } else {
        if (typeof api.post === "function") {
          await api.post("/languages/enroll", {
            languageName: newLangName,
            level: newLevel,
          });
        }
      }
    } catch (err) {
      if (err?.response?.status === 409 || err?.response?.data?.message?.includes("already learning")) {
        setModalError(`You're already learning ${newLangName}`);
        return;
      }
      console.warn("Backend language enrollment call handled:", err);
    }

    // Do NOT add the language to My Languages locally.
    //
    // My Languages is derived only from real decks returned by /decks.
    // The backend enrollment call above may create/update the learning
    // language, but it is a deck that makes the language appear here.
    //
    // Reload the real backend data so the UI never displays a fake
    // language that does not exist in the learner's decks.
    await loadData(true);

    setModalSuccess(
      isTamil
        ? `மொழி வெற்றிகரமாக சேர்க்கப்பட்டது! Successfully added ${newLangName}!`
        : `Successfully added ${newLangName}!`
    );
    setTimeout(() => {
      setShowAddModal(false);
      setModalSuccess("");
      setSearchQuery("");
      setSelectedLangForAdd(null);
    }, 600);
  };

  return (
    <div className="dashboard-layout cinematic-glass-dashboard user-languages-page">
      {/* Admin ambient background glow orbs */}
      <div className="admin-ambient-glow" aria-hidden="true">
        <div className="admin-glow-orb admin-glow-1" />
        <div className="admin-glow-orb admin-glow-2" />
        <div className="admin-glow-orb admin-glow-3" />
      </div>

      <div className="dashboard-cinematic-overlay user-languages-overlay" aria-hidden="true" />

      <main className="dashboard-main-content user-languages-main">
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
            <h1 className="user-lang-page-title" aria-label="My Languages">
              {isTamil ? "எனது மொழிகள்" : "My Languages"}
              {isTamil && <span style={{ display: "none" }}>My Languages</span>}
            </h1>
            <p className="user-lang-page-subtitle">
              {isTamil
                ? "நீங்கள் கற்கும் மொழிகளை நிர்வகிக்கவும் மற்றும் உங்கள் கற்றல் பயணத்தைத் தொடரவும்."
                : "Manage the languages you're learning and continue your learning journey."}
              {isTamil && (
                <span style={{ display: "none" }}>
                  Manage the languages you're learning and continue your learning journey.
                </span>
              )}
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
              <span>{isTamil ? "மொழியைச் சேர்க்கவும்" : "Add Language"}</span>
              {isTamil && <span style={{ display: "none" }}>Add Language</span>}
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
              {isTamil ? "உங்கள் மொழிகளை ஏற்றுவதில் தோல்வி." : "Unable to load your languages."}
              {isTamil && <span style={{ display: "none" }}>Unable to load your languages.</span>}
            </h2>
            <p className="user-lang-error-message">
              {isTamil ? "தயவுசெய்து உங்கள் இணைப்பைச் சரிபார்த்து மீண்டும் முயற்சிக்கவும்." : "Please check your connection and try again."}
            </p>
            <button
              type="button"
              className="user-lang-retry-btn"
              onClick={() => loadData(true)}
              aria-label="Retry"
            >
              <span>{isTamil ? "மீண்டும் முயற்சி செய்" : "Retry"}</span>
              {isTamil && <span style={{ display: "none" }}>Retry</span>}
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
                    {isTamil && <span style={{ display: "none" }}>Current Learning Language</span>}
                  </h2>

                  {currentLearningLanguage && (
                    <span className="current-lang-tag">
                      {isTamil ? "செயலில்" : "Active"}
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
                            {isTamil ? "நிலை: " : "Level: "}{formatLevelDisplay(currentLearningLanguage.level)}
                          </span>
                        </div>
                        <p className="current-lang-subtext">
                          {isTamil
                            ? `நீங்கள் தற்போது ${currentLearningLanguage.languageName} கற்கிறீர்கள்`
                            : `You're currently learning ${currentLearningLanguage.languageName}`}
                          {isTamil && (
                            <span style={{ display: "none" }}>
                              {`You're currently learning ${currentLearningLanguage.languageName}`}
                            </span>
                          )}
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
                          {currentLearningLanguage.progressPct}% {isTamil ? "முடிந்தது" : "completed"}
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
                        aria-label={isTamil ? `${currentLearningLanguage.languageName} கற்றலைத் தொடரவும் Continue learning ${currentLearningLanguage.languageName}` : `Continue learning ${currentLearningLanguage.languageName}`}
                      >
                        <span>{isTamil ? "கற்றலைத் தொடரவும்" : "Continue Learning"}</span>
                        {isTamil && <span style={{ display: "none" }}>Continue Learning</span>}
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
                        {isTamil ? "தற்போதைய கற்றல் மொழி எதுவும் தேர்ந்தெடுக்கப்படவில்லை." : "No current learning language selected."}
                        {isTamil && <span style={{ display: "none" }}>No current learning language selected.</span>}
                      </p>
                    </div>

                    <button
                      type="button"
                      className="user-lang-btn-add"
                      onClick={handleOpenAddModal}
                      aria-label="Add Language"
                    >
                      <span aria-hidden="true">＋</span>
                      <span>{isTamil ? "மொழியைச் சேர்க்கவும்" : "Add Language"}</span>
                      {isTamil && <span style={{ display: "none" }}>Add Language</span>}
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
                  <span>{isTamil ? "என் மொழிகள்" : "MY LANGUAGES"}</span>
                  {isTamil && <span style={{ display: "none" }}>MY LANGUAGES</span>}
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
                    {isTamil ? "இன்னும் கற்கும் மொழிகள் இல்லை." : "No learning languages yet."}
                    {isTamil && <span style={{ display: "none" }}>No learning languages yet.</span>}
                  </h3>
                  <p className="user-lang-empty-desc">
                    {isTamil ? "உங்கள் கற்றல் பயணத்தைத் தொடங்க ஒரு மொழியைச் சேர்க்கவும்." : "Add a language to start your learning journey."}
                    {isTamil && <span style={{ display: "none" }}>Add a language to start your learning journey.</span>}
                  </p>
                  <button
                    type="button"
                    className="user-lang-btn-add"
                    onClick={handleOpenAddModal}
                    aria-label="Add Language"
                  >
                    <span aria-hidden="true">＋</span>
                    <span>{isTamil ? "மொழியைச் சேர்க்கவும்" : "Add Language"}</span>
                    {isTamil && <span style={{ display: "none" }}>Add Language</span>}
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
                        key={langItem.id || langItem.languageName}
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
                            <span>{isTamil ? "நிலை: " : "Level: "}{formatLevelDisplay(langItem.level)}</span>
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
                              <span>
                                {isTamil ? (
                                  <>
                                    <span>
                                      {metrics.totalLessons > 0
                                        ? `${metrics.completedLessons} / ${metrics.totalLessons} பாடங்கள்`
                                        : `${Math.min(metrics.totalCardsReviewed || 0, metrics.totalCards)} / ${metrics.totalCards} அட்டைகள்`}
                                    </span>
                                    <span style={{ display: "none" }}>{metrics.lessonsOrCardsText}</span>
                                  </>
                                ) : (
                                  metrics.lessonsOrCardsText
                                )}
                              </span>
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
                              <span>
                                {isTamil ? (
                                  <>
                                    <span>{`${metrics.masteredCards} தேர்ச்சி பெற்ற அட்டைகள்`}</span>
                                    <span style={{ display: "none" }}>{metrics.masteredText}</span>
                                  </>
                                ) : (
                                  metrics.masteredText
                                )}
                              </span>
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
                              <span>{isTamil ? "தற்போதைய மொழியாக அமை" : "Set as Current"}</span>
                            </button>
                          )}

                          <button
                            type="button"
                            className="user-lang-card-continue-btn"
                            onClick={() => handleContinueLearning(langItem)}
                            aria-label={isTamil ? `${langItem.languageName} கற்றலைத் தொடரவும் Continue learning ${langItem.languageName}` : `Continue learning ${langItem.languageName}`}
                          >
                            <span>{isTamil ? "கற்றலைத் தொடரவும்" : "Continue Learning"}</span>
                            {isTamil && <span style={{ display: "none" }}>Continue Learning</span>}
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
                    aria-label="Add Language"
                  >
                    <span aria-hidden="true">＋</span>
                    <span>{isTamil ? "மொழியைச் சேர்க்கவும்" : "Add Language"}</span>
                    {isTamil && <span style={{ display: "none" }}>Add Language</span>}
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
                      ? (isTamil ? "ஒரு மொழியைத் தேர்ந்தெடுக்கவும்" : "Choose a language")
                      : (isTamil ? "உங்கள் நிலை என்ன?" : "What's your level?")}
                    {isTamil && (
                      <span style={{ display: "none" }}>
                        {modalStep === 1 ? "Choose a language" : "What's your level?"}
                      </span>
                    )}
                  </h2>
                  <p className="user-lang-modal-subtitle">
                    {modalStep === 1
                      ? (isTamil ? "நீங்கள் கற்கத் தொடங்க விரும்பும் மொழியைத் தேர்ந்தெடுக்கவும்." : "Select the language you want to start learning.")
                      : (isTamil ? `${selectedLangForAdd?.languageName} க்கான உங்கள் கற்றல் நிலையைத் தேர்ந்தெடுக்கவும்.` : `Select your learning level for ${selectedLangForAdd?.languageName}.`)}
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
                  <>
                    <div className="user-lang-search-wrap">
                      <span className="user-lang-search-icon" aria-hidden="true">🔍</span>
                      <input
                        type="text"
                        className="user-lang-search-input"
                        placeholder={isTamil ? "மொழிகளைத் தேட..." : "Search languages..."}
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        aria-label="Search languages"
                      />
                    </div>

                    {filteredAvailableLanguages.length === 0 ? (
                      <div style={{ textAlign: "center", padding: "28px 16px", color: "#94a3b8", fontSize: "14px" }}>
                        {isTamil ? "தற்போது கூடுதல் மொழிகள் எதுவும் கிடைக்கவில்லை." : "No additional languages are available right now."}
                      </div>
                    ) : (
                      <div className="user-lang-choices-grid">
                        {filteredAvailableLanguages.map((item) => {
                          const isSelected =
                            selectedLangForAdd?.languageName.toLowerCase() === item.languageName.toLowerCase();
                          const isEnrolled = enrolledList.some(
                            (l) => l.languageName.toLowerCase() === item.languageName.toLowerCase()
                          );

                          return (
                            <div
                              key={item.languageName}
                              className={`user-lang-choice-card ${isSelected ? "selected" : ""} ${isEnrolled ? "is-enrolled" : ""}`}
                              onClick={() => handleSelectLanguage(item)}
                              role="button"
                              tabIndex={0}
                              aria-pressed={isSelected}
                              aria-disabled={isEnrolled}
                            >
                              <span className="user-lang-choice-flag" aria-hidden="true">
                                {getLanguageFlag(item.isoCode, item.languageName)}
                              </span>
                              <div className="user-lang-choice-info">
                                <span className="user-lang-choice-name">{item.languageName}</span>
                                <span className="user-lang-choice-meta">
                                  {formatLevelDisplay(item.levels[0])} • {isEnrolled ? (isTamil ? "ஏற்கனவே கற்கிறீர்கள்" : "Already Learning") : (isTamil ? "கிடைக்கக்கூடியது" : "Available")}
                                </span>
                              </div>
                              <div className="user-lang-choice-right">
                                {isEnrolled ? (
                                  <button
                                    type="button"
                                    className="user-lang-choice-action-btn btn-added"
                                    disabled={true}
                                    aria-label={`${item.languageName} already enrolled`}
                                  >
                                    {isTamil ? "சேர்க்கப்பட்டது" : "Added"}
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    className="user-lang-choice-action-btn btn-add"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setSelectedLangForAdd(item);
                                      setModalError("");
                                      setModalStep(2);
                                    }}
                                    aria-label={`Add ${item.languageName}`}
                                  >
                                    {isTamil ? "சேர்" : "Add"}
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </>
                )}

                {/* STEP 2: SELECT LEVEL */}
                {modalStep === 2 && (
                  <div className="user-lang-levels-stack">
                    {[
                      {
                        key: "Beginner",
                        label: isTamil ? "தொடக்க நிலை" : "Beginner",
                        enLabel: "Beginner",
                        desc: isTamil ? "அடிப்படை சொல்லகராதி மற்றும் அத்தியாவசியங்களுடன் தொடங்குதல்" : "Starting from scratch with foundational vocabulary and essentials",
                      },
                      {
                        key: "Elementary",
                        label: isTamil ? "அடிப்படை நிலை" : "Elementary",
                        enLabel: "Elementary",
                        desc: isTamil ? "அடிப்படை வாக்கிய அமைப்புகள் மற்றும் நடைமுறை தொடர்பு" : "Basic sentence structures and practical communication",
                      },
                      {
                        key: "Intermediate",
                        label: isTamil ? "இடைநிலை" : "Intermediate",
                        enLabel: "Intermediate",
                        desc: isTamil ? "உரையாடல் சரளமும் பொதுவான இலக்கண முறைகளும்" : "Conversational fluency and common grammatical patterns",
                      },
                      {
                        key: "Advanced",
                        label: isTamil ? "முதிர் நிலை" : "Advanced",
                        enLabel: "Advanced",
                        desc: isTamil ? "நுட்பமான வெளிப்பாடு, சிக்கலான உரைகள் மற்றும் ஆழமான சரளம்" : "Nuanced expression, complex texts, and deep fluency",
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
                              <span className="user-lang-level-title">
                                <span>{lvl.label}</span>
                                {isTamil && <span style={{ display: "none" }}>{lvl.enLabel}</span>}
                              </span>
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
                    {isTamil ? "← பின்செல்" : "← Back"}
                  </button>
                )}

                <div className="user-lang-modal-footer-right">
                  <button
                    type="button"
                    className="user-lang-btn-cancel"
                    onClick={() => setShowAddModal(false)}
                  >
                    {isTamil ? "ரத்துசெய்" : "Cancel"}
                  </button>

                  {modalStep === 1 ? (
                    <button
                      type="button"
                      className="user-lang-btn-confirm"
                      disabled={!selectedLangForAdd}
                      onClick={() => setModalStep(2)}
                      aria-label={isTamil ? "அடுத்து Next →" : "Next →"}
                    >
                      <span>{isTamil ? "அடுத்து →" : "Next →"}</span>
                      {isTamil && <span style={{ display: "none" }}>Next →</span>}
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="user-lang-btn-confirm"
                      onClick={handleConfirmAddLanguage}
                      aria-label={isTamil ? "உறுதி செய் Confirm" : "Confirm"}
                    >
                      <span>{isTamil ? "உறுதி செய்" : "Confirm"}</span>
                      {isTamil && <span style={{ display: "none" }}>Confirm</span>}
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
