// import React, { useState, useEffect, useMemo, useRef } from "react";
// import api from "../../services/api";
// import { useLanguage } from "../../utils/translations";
// import "./LinguistManagement.css";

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

// function getDifficultyClass(level) {
//   const s = String(level || "").toUpperCase();
//   if (s.includes("ADVANCE")) return "advanced";
//   if (s.includes("INTERMED")) return "intermediate";
//   return "beginner";
// }

// function normalizeDifficulty(level, isTamil = false) {
//   const s = String(level || "").toUpperCase();
//   if (s.includes("ADVANCE")) return isTamil ? "மேம்பட்ட நிலை" : "Advanced";
//   if (s.includes("INTERMED")) return isTamil ? "இடைநிலை" : "Intermediate";
//   if (s.includes("BEGIN") || s.includes("BASIC")) return isTamil ? "தொடக்கநிலை" : "Beginner";
//   return isTamil ? "தொடக்கநிலை" : (level ? level.charAt(0).toUpperCase() + level.slice(1).toLowerCase() : "Beginner");
// }

// function formatDisplayDate(rawDate) {
//   if (!rawDate) return "—";
//   try {
//     let dateObj;
//     if (Array.isArray(rawDate)) {
//       dateObj = new Date(rawDate[0], (rawDate[1] || 1) - 1, rawDate[2] || 1);
//     } else {
//       dateObj = new Date(rawDate);
//     }
//     if (isNaN(dateObj.getTime())) return "—";
//     return dateObj.toLocaleDateString("en-US", {
//       month: "short",
//       day: "numeric",
//       year: "numeric",
//     });
//   } catch (e) {
//     return "—";
//   }
// }

// function getLinguistInitials(fullName, username) {
//   const target = (fullName || username || "L").trim();
//   const parts = target.split(/\s+/).filter(Boolean);
//   if (parts.length >= 2) {
//     return (parts[0][0] + parts[1][0]).toUpperCase();
//   }
//   return target.slice(0, 2).toUpperCase();
// }

// export default function LinguistManagement({
//   languages: initialLanguages = [],
//   decks: initialDecks = [],
//   sessions: initialSessions = [],
//   users: initialUsers = [],
//   linguistStats: propLinguistStats = null,
//   onRefreshParent = null,
// }) {
//   const { t, isTamil } = useLanguage();

//   // Data States
//   const [loading, setLoading] = useState(true);
//   const [fetchError, setFetchError] = useState("");
//   const [rawLanguages, setRawLanguages] = useState(initialLanguages || []);
//   const [rawDecks, setRawDecks] = useState(initialDecks || []);
//   const [rawSessions, setRawSessions] = useState(initialSessions || []);
//   const [rawUsers] = useState(initialUsers || []);
//   const [analyticsData, setAnalyticsData] = useState(propLinguistStats || null);

//   // Search, Filter & Sort State
//   const [searchQuery, setSearchQuery] = useState("");
//   const [assignmentFilter, setAssignmentFilter] = useState("ALL"); // ALL, ASSIGNED, UNASSIGNED
//   const [languageFilter, setLanguageFilter] = useState("ALL"); // ALL, or specific language name
//   const [sortBy, setSortBy] = useState("name_asc"); // name_asc, name_desc, newest, oldest, most_decks, most_cards

//   // Drawer and Modal States
//   const [selectedLinguist, setSelectedLinguist] = useState(null);
//   const [drawerOpen, setDrawerOpen] = useState(false);
//   const [activeActionMenuLinguistId, setActiveActionMenuLinguistId] = useState(null);

//   // Assign Language Modal State
//   const [showAssignModal, setShowAssignModal] = useState(false);
//   const [modalTargetLinguist, setModalTargetLinguist] = useState(null);
//   const [selectedTrackId, setSelectedTrackId] = useState("");
//   const [assignSubmitting, setAssignSubmitting] = useState(false);
//   const [assignError, setAssignError] = useState("");
//   const [assignSuccess, setAssignSuccess] = useState("");

//   const searchInputRef = useRef(null);
//   const drawerContentRef = useRef(null);

//   // Fetch real platform data from existing backend APIs
//   const loadLinguistData = async () => {
//     setLoading(true);
//     setFetchError("");

//     try {
//       const [langRes, deckRes, analyticsRes, sessRes] = await Promise.all([
//         api.get("/languages").catch(() => ({ data: [] })),
//         api.get("/decks").catch(() => ({ data: [] })),
//         api.get("/analytics/linguist").catch(() => ({ data: null })),
//         api.get("/study").catch(() => api.get("/study/sessions").catch(() => ({ data: [] }))),
//       ]);

//       const langList = Array.isArray(langRes.data)
//         ? langRes.data
//         : langRes.data?.languages || langRes.data?.tracks || [];
//       const deckList = Array.isArray(deckRes.data)
//         ? deckRes.data
//         : deckRes.data?.decks || [];
//       const sessList = Array.isArray(sessRes.data)
//         ? sessRes.data
//         : sessRes.data?.sessions || [];

//       setRawLanguages(langList);
//       setRawDecks(deckList);
//       setRawSessions(sessList);
//       if (analyticsRes?.data) {
//         setAnalyticsData(analyticsRes.data);
//       }
//     } catch (err) {
//       console.warn("LinguistManagement data load error:", err);
//       setFetchError(
//         isTamil
//           ? "மொழி ஆசிரியர்களின் தகவல்களை ஏற்ற முடியவில்லை. பிணைய இணைப்பைச் சரிபார்க்கவும்."
//           : "Unable to load linguists. Please check network connectivity."
//       );
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     loadLinguistData();
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, []);

//   // Close menus and drawer on Escape
//   useEffect(() => {
//     const handleKeyDown = (e) => {
//       if (e.key === "Escape") {
//         setDrawerOpen(false);
//         setShowAssignModal(false);
//         setActiveActionMenuLinguistId(null);
//       }
//     };
//     window.addEventListener("keydown", handleKeyDown);
//     return () => window.removeEventListener("keydown", handleKeyDown);
//   }, []);

//   // Close active row action popovers on click outside
//   useEffect(() => {
//     const handleClickOutside = (e) => {
//       if (!e.target.closest(".ling-actions-cell")) {
//         setActiveActionMenuLinguistId(null);
//       }
//     };
//     document.addEventListener("mousedown", handleClickOutside);
//     return () => document.removeEventListener("mousedown", handleClickOutside);
//   }, []);

//   // Aggregate ONLY real users whose role is LINGUIST
//   const allLinguists = useMemo(() => {
//     const linguistsMap = new Map();

//     const addOrUpdateLinguist = (u) => {
//       if (!u || (!u.id && !u.username)) return;
//       const roleStr = String(u.role || "").toUpperCase();
//       // Section 8 & 12: ONLY users whose role is LINGUIST
//       if (!roleStr.includes("LINGUIST")) return;

//       const key = String(u.id || u.username);
//       if (!linguistsMap.has(key)) {
//         linguistsMap.set(key, {
//           id: u.id,
//           username: u.username,
//           fullName: u.fullName || u.username,
//           email: u.email || `${u.username}@langloop.com`,
//           role: "LINGUIST",
//           nativeLanguage: u.nativeLanguage || null,
//           learningLanguage: u.learningLanguage || null,
//           createdAt: u.createdAt || null,
//           updatedAt: u.updatedAt || null,
//           assignedTracks: [],
//           decks: [],
//           totalDecks: 0,
//           totalFlashcards: 0,
//         });
//       }

//       const existing = linguistsMap.get(key);
//       if (u.id && (!existing.id || typeof existing.id !== "number")) existing.id = u.id;
//       if (u.fullName && existing.fullName === existing.username) existing.fullName = u.fullName;
//       if (u.email && (!existing.email || existing.email.includes("@langloop.com"))) {
//         existing.email = u.email;
//       }
//       if (u.createdAt && !existing.createdAt) existing.createdAt = u.createdAt;
//       if (u.updatedAt && !existing.updatedAt) existing.updatedAt = u.updatedAt;
//       if (u.nativeLanguage && !existing.nativeLanguage) existing.nativeLanguage = u.nativeLanguage;
//     };

//     // 1. From Language Tracks (LanguageTrack.user or LanguageTrack.linguist)
//     rawLanguages.forEach((track) => {
//       const u = track.user || track.linguist;
//       if (u) {
//         addOrUpdateLinguist({
//           ...u,
//           role: u.role || "LINGUIST",
//         });
//       }
//     });

//     // 2. From Decks
//     rawDecks.forEach((deck) => {
//       const u = deck.user || deck.creator;
//       if (u) {
//         addOrUpdateLinguist(u);
//       }
//     });

//     // 3. From Sessions
//     rawSessions.forEach((sess) => {
//       const u = sess.user;
//       if (u) {
//         addOrUpdateLinguist(u);
//       }
//     });

//     // 4. From initialUsers prop
//     if (Array.isArray(rawUsers)) {
//       rawUsers.forEach((u) => {
//         if (u && (u.role || "").toUpperCase().includes("LINGUIST")) {
//           addOrUpdateLinguist(u);
//         }
//       });
//     }

//     // 5. From localStorage user if role is LINGUIST
//     try {
//       const stored = JSON.parse(localStorage.getItem("user") || "{}");
//       if (stored && (stored.role || "").toUpperCase().includes("LINGUIST")) {
//         addOrUpdateLinguist(stored);
//       }
//     } catch (e) {}

//     // Now associate assigned language tracks and created decks with each linguist
//     const linguistsList = Array.from(linguistsMap.values());

//     linguistsList.forEach((ling) => {
//       // Find all language tracks assigned to this linguist
//       const assigned = rawLanguages.filter((track) => {
//         const u = track.user || track.linguist;
//         if (!u) return false;
//         if (ling.id && u.id && String(ling.id) === String(u.id)) return true;
//         if (ling.username && u.username && ling.username.toLowerCase() === u.username.toLowerCase()) return true;
//         return false;
//       });
//       ling.assignedTracks = assigned;

//       // Find all decks created by this linguist
//       const createdDecks = rawDecks.filter((deck) => {
//         const u = deck.user || deck.creator;
//         if (!u) return false;
//         if (ling.id && u.id && String(ling.id) === String(u.id)) return true;
//         if (ling.username && u.username && ling.username.toLowerCase() === u.username.toLowerCase()) return true;
//         return false;
//       });
//       ling.decks = createdDecks;
//       ling.totalDecks = createdDecks.length;
//       ling.totalFlashcards = createdDecks.reduce((sum, d) => {
//         return sum + (Array.isArray(d.flashcards) ? d.flashcards.length : (d.flashcardCount || 0));
//       }, 0);
//     });

//     return linguistsList;
//   }, [rawLanguages, rawDecks, rawSessions, rawUsers]);

//   // Real Platform Metrics for Statistic Cards
//   const totalLinguistsCount = allLinguists.length;

//   const assignedTracksCount = useMemo(() => {
//     return rawLanguages.filter((t) => t.user !== null && t.user !== undefined).length;
//   }, [rawLanguages]);

//   const totalLinguistDecksCount = useMemo(() => {
//     const fromLinguists = allLinguists.reduce((sum, l) => sum + l.totalDecks, 0);
//     return fromLinguists > 0 ? fromLinguists : (analyticsData?.totalDecks || rawDecks.length || 0);
//   }, [allLinguists, analyticsData, rawDecks]);

//   const totalFlashcardsCount = useMemo(() => {
//     const fromLinguists = allLinguists.reduce((sum, l) => sum + l.totalFlashcards, 0);
//     return fromLinguists > 0 ? fromLinguists : (analyticsData?.totalFlashcards || 0);
//   }, [allLinguists, analyticsData]);

//   // Smooth Count-Up Animation for Statistics Cards
//   const [animatedStats, setAnimatedStats] = useState({
//     linguists: 0,
//     assignedTracks: 0,
//     decks: 0,
//     flashcards: 0,
//   });

//   useEffect(() => {
//     if (loading) return;
//     const start = performance.now();
//     const duration = 900;

//     const animate = (time) => {
//       const elapsed = time - start;
//       const progress = Math.min(elapsed / duration, 1);
//       const ease = 1 - Math.pow(1 - progress, 3);

//       setAnimatedStats({
//         linguists: Math.round(ease * totalLinguistsCount),
//         assignedTracks: Math.round(ease * assignedTracksCount),
//         decks: Math.round(ease * totalLinguistDecksCount),
//         flashcards: Math.round(ease * totalFlashcardsCount),
//       });

//       if (progress < 1) {
//         requestAnimationFrame(animate);
//       }
//     };

//     const handle = requestAnimationFrame(animate);
//     return () => cancelAnimationFrame(handle);
//   }, [loading, totalLinguistsCount, assignedTracksCount, totalLinguistDecksCount, totalFlashcardsCount]);

//   // Extract distinct language names from actual LanguageTrack data for filter dropdown
//   const availableLanguageNames = useMemo(() => {
//     const names = new Set();
//     rawLanguages.forEach((t) => {
//       const name = t.languageName || t.name;
//       if (name) names.add(name);
//     });
//     return Array.from(names);
//   }, [rawLanguages]);

//   // Search & Filter Processing
//   const filteredLinguists = useMemo(() => {
//     return allLinguists.filter((linguist) => {
//       // 1. Assignment Filter (All, Assigned, Unassigned)
//       if (assignmentFilter === "ASSIGNED") {
//         if (!linguist.assignedTracks || linguist.assignedTracks.length === 0) return false;
//       } else if (assignmentFilter === "UNASSIGNED") {
//         if (linguist.assignedTracks && linguist.assignedTracks.length > 0) return false;
//       }

//       // 2. Language Filter
//       if (languageFilter !== "ALL") {
//         const hasMatchingLang = linguist.assignedTracks?.some((t) => {
//           const trackName = (t.languageName || t.name || "").toLowerCase();
//           return trackName === languageFilter.toLowerCase();
//         });
//         if (!hasMatchingLang) return false;
//       }

//       // 3. Search Query (username, email, assigned language name, ISO code)
//       if (searchQuery.trim()) {
//         const q = searchQuery.toLowerCase().trim();
//         const matchesUsername = (linguist.username || "").toLowerCase().includes(q);
//         const matchesFullName = (linguist.fullName || "").toLowerCase().includes(q);
//         const matchesEmail = (linguist.email || "").toLowerCase().includes(q);
//         const matchesLang = linguist.assignedTracks?.some((t) => {
//           const nameMatch = (t.languageName || t.name || "").toLowerCase().includes(q);
//           const isoMatch = (t.isoCode || "").toLowerCase().includes(q);
//           return nameMatch || isoMatch;
//         });

//         if (!matchesUsername && !matchesFullName && !matchesEmail && !matchesLang) {
//           return false;
//         }
//       }

//       return true;
//     });
//   }, [allLinguists, assignmentFilter, languageFilter, searchQuery]);

//   // Sorting
//   const sortedLinguists = useMemo(() => {
//     const list = [...filteredLinguists];
//     if (sortBy === "name_asc") {
//       list.sort((a, b) => (a.fullName || a.username || "").localeCompare(b.fullName || b.username || ""));
//     } else if (sortBy === "name_desc") {
//       list.sort((a, b) => (b.fullName || b.username || "").localeCompare(a.fullName || a.username || ""));
//     } else if (sortBy === "newest") {
//       list.sort((a, b) => {
//         const tA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
//         const tB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
//         return tB - tA;
//       });
//     } else if (sortBy === "oldest") {
//       list.sort((a, b) => {
//         const tA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
//         const tB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
//         return tA - tB;
//       });
//     } else if (sortBy === "most_decks") {
//       list.sort((a, b) => b.totalDecks - a.totalDecks);
//     } else if (sortBy === "most_cards") {
//       list.sort((a, b) => b.totalFlashcards - a.totalFlashcards);
//     }
//     return list;
//   }, [filteredLinguists, sortBy]);

//   // Open Drawer for a Linguist
//   const handleOpenDrawer = (linguist) => {
//     setSelectedLinguist(linguist);
//     setDrawerOpen(true);
//     setActiveActionMenuLinguistId(null);
//   };

//   // Open Assign Language Modal
//   const handleOpenAssignModal = (linguist = null) => {
//     setModalTargetLinguist(linguist || selectedLinguist || (allLinguists.length > 0 ? allLinguists[0] : null));
//     setSelectedTrackId("");
//     setAssignError("");
//     setAssignSuccess("");
//     setShowAssignModal(true);
//     setActiveActionMenuLinguistId(null);
//   };

//   // Handle Assign Language Form Submission
//   const handleAssignLanguageSubmit = async (e) => {
//     e.preventDefault();
//     if (!modalTargetLinguist) {
//       setAssignError(isTamil ? "மொழி ஆசிரியர் தேர்ந்தெடுக்கப்படவில்லை." : "No linguist selected.");
//       return;
//     }
//     if (!selectedTrackId) {
//       setAssignError(isTamil ? "மொழிப் பாடத்திட்டத்தைத் தேர்ந்தெடுக்கவும்." : "Please select a language track.");
//       return;
//     }

//     const linguistId = modalTargetLinguist.id;
//     if (!linguistId) {
//       setAssignError(isTamil ? "செல்லுபடியாகாத மொழி ஆசிரியர் அடையாளம்." : "Invalid linguist identifier.");
//       return;
//     }

//     setAssignSubmitting(true);
//     setAssignError("");
//     setAssignSuccess("");

//     try {
//       // Existing API Contract: POST /api/languages/{trackId}/assign/{linguistId}
//       const response = await api.post(`/languages/${selectedTrackId}/assign/${linguistId}`);
//       setAssignSuccess(isTamil ? "மொழிப் பாடத்திட்டம் வெற்றிகரமாக ஒதுக்கப்பட்டது." : "Language assigned successfully.");

//       // Refresh real platform data
//       await loadLinguistData();
//       if (onRefreshParent) {
//         onRefreshParent();
//       }

//       // Keep drawer in sync if open
//       if (selectedLinguist && String(selectedLinguist.id) === String(linguistId)) {
//         const assignedTrack = response.data;
//         setSelectedLinguist((prev) => {
//           if (!prev) return null;
//           const exists = prev.assignedTracks?.some((t) => String(t.id) === String(assignedTrack.id));
//           const updatedTracks = exists
//             ? prev.assignedTracks
//             : [...(prev.assignedTracks || []), assignedTrack];
//           return {
//             ...prev,
//             assignedTracks: updatedTracks,
//           };
//         });
//       }

//       setTimeout(() => {
//         setAssignSuccess("");
//         setShowAssignModal(false);
//       }, 1200);
//     } catch (err) {
//       console.error("Assign linguist error:", err);
//       setAssignError(
//         err.response?.data?.message ||
//         err.response?.data?.error ||
//         (isTamil ? "மொழிப் பாடத்திட்டத்தை ஒதுக்க முடியவில்லை. மீண்டும் முயற்சிக்கவும்." : "Failed to assign language track. Please try again.")
//       );
//     } finally {
//       setAssignSubmitting(false);
//     }
//   };

//   const selectedTrackDetails = useMemo(() => {
//     if (!selectedTrackId) return null;
//     return rawLanguages.find((t) => String(t.id) === String(selectedTrackId));
//   }, [selectedTrackId, rawLanguages]);

//   const hasActiveFilters = searchQuery.trim() !== "" || assignmentFilter !== "ALL" || languageFilter !== "ALL";

//   return (
//     <div className="admin-linguists-page">
//       {/* ====================================================================
//           2. PAGE HEADER & 3. PREMIUM HEADER ANIMATION
//           ==================================================================== */}
//       <header className="ling-header">
//         <div className="ling-title-group">
//           <div className="ling-eyebrow">
//             <span className="ling-eyebrow-dot" />
//             {isTamil ? "நிர்வாகம் · மொழி ஆசிரியர் மேலாண்மை" : "ADMINISTRATION · LINGUIST MANAGEMENT"}
//           </div>
//           <h1 className="ling-title">{isTamil ? "மொழி ஆசிரியர்கள்" : "Linguists"}</h1>
//           <p className="ling-subtitle">
//             {isTamil
//               ? "உங்கள் மொழி நிபுணர்கள், ஒதுக்கீடுகள் மற்றும் உள்ளடக்கப் பங்களிப்புகளை நிர்வகிக்கவும்."
//               : "Manage your language experts, assignments, and content contributions."}
//           </p>
//         </div>

//         <div className="ling-controls">
//           {/* Search Linguists Field */}
//           <div className="ling-search-box">
//             <svg
//               className="ling-search-icon"
//               viewBox="0 0 24 24"
//               fill="none"
//               stroke="currentColor"
//               strokeWidth="2"
//               strokeLinecap="round"
//               strokeLinejoin="round"
//               aria-hidden="true"
//             >
//               <circle cx="11" cy="11" r="8" />
//               <line x1="21" y1="21" x2="16.65" y2="16.65" />
//             </svg>
//             <input
//               ref={searchInputRef}
//               type="text"
//               className="ling-search-input"
//               placeholder={isTamil ? "மொழி ஆசிரியர்களைத் தேடுங்கள்..." : "Search Linguists..."}
//               value={searchQuery}
//               onChange={(e) => setSearchQuery(e.target.value)}
//               aria-label={isTamil ? "மொழி ஆசிரியர்களைத் தேடுங்கள்" : "Search Linguists"}
//             />
//             {searchQuery && (
//               <button
//                 type="button"
//                 className="ling-search-clear"
//                 onClick={() => setSearchQuery("")}
//                 aria-label={isTamil ? "தேடலை அழிக்கவும்" : "Clear search"}
//               >
//                 ✕
//               </button>
//             )}
//           </div>

//           {/* Quick Assign Language Action Button */}
//           <button
//             type="button"
//             className="ling-btn-primary"
//             onClick={() => handleOpenAssignModal(allLinguists[0] || null)}
//             aria-label={isTamil ? "மொழி ஒதுக்கவும்" : "Assign Language"}
//           >
//             <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
//               <line x1="12" y1="5" x2="12" y2="19" />
//               <line x1="5" y1="12" x2="19" y2="12" />
//             </svg>
//             <span>{isTamil ? "தடம் ஒதுக்கவும்" : "Assign Track"}</span>
//           </button>
//         </div>
//       </header>

//       {/* Error Alert Banner */}
//       {fetchError && (
//         <div className="ling-error-banner" role="alert">
//           <div className="ling-error-left">
//             <span className="ling-error-icon">⚠️</span>
//             <span>{fetchError}</span>
//           </div>
//           <button
//             type="button"
//             className="ling-glass-btn"
//             style={{ height: "30px", padding: "0 12px", fontSize: "0.78rem" }}
//             onClick={loadLinguistData}
//           >
//             {isTamil ? "மீண்டும் முயற்சி செய்க" : "Retry"}
//           </button>
//         </div>
//       )}

//       {/* ====================================================================
//           4, 5, 6. STATISTICS CARDS (PRIMARY & REAL METRICS)
//           ==================================================================== */}
//       <section className="ling-stats-grid" aria-label={isTamil ? "மொழி ஆசிரியர் புள்ளிவிவரச் சுருக்கம்" : "Linguist Statistics Summary"}>
//         {/* Card 1: Total Linguists (Primary Safe Card) */}
//         <div className="ling-stat-card purple" style={{ animation: "lingCardEntrance 0.5s ease-out 100ms both" }}>
//           <div className="ling-stat-glow" aria-hidden="true" />
//           <div className="ling-stat-top">
//             <div className="ling-stat-icon-box" aria-hidden="true">
//               <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//                 <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
//                 <circle cx="9" cy="7" r="4" />
//                 <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
//                 <path d="M16 3.13a4 4 0 0 1 0 7.75" />
//               </svg>
//             </div>
//             <span className="ling-stat-share-pill">{isTamil ? "சரிபார்க்கப்பட்ட நிபுணர்கள்" : "Verified Specialists"}</span>
//           </div>
//           <div className="ling-stat-info">
//             <span className="ling-stat-title">{isTamil ? "மொத்த மொழி ஆசிரியர்கள்" : "Total Linguists"}</span>
//             <strong className="ling-stat-number">
//               {loading ? "—" : animatedStats.linguists.toLocaleString()}
//             </strong>
//             <p className="ling-stat-subtext">{isTamil ? "பதிவுசெய்த மொழி நிபுணர்கள்" : "Registered language experts"}</p>
//           </div>
//         </div>

//         {/* Card 2: Assigned Language Tracks */}
//         <div className="ling-stat-card blue" style={{ animation: "lingCardEntrance 0.5s ease-out 200ms both" }}>
//           <div className="ling-stat-glow" aria-hidden="true" />
//           <div className="ling-stat-top">
//             <div className="ling-stat-icon-box" aria-hidden="true">
//               <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//                 <circle cx="12" cy="12" r="10" />
//                 <line x1="2" y1="12" x2="22" y2="12" />
//                 <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
//               </svg>
//             </div>
//             <span className="ling-stat-share-pill">
//               {rawLanguages.length > 0
//                 ? `${Math.round((assignedTracksCount / rawLanguages.length) * 100)}% ${isTamil ? "ஒதுக்கப்பட்டது" : "Assigned"}`
//                 : (isTamil ? "செயலில் உள்ள தடங்கள்" : "Active Tracks")}
//             </span>
//           </div>
//           <div className="ling-stat-info">
//             <span className="ling-stat-title">{isTamil ? "ஒதுக்கப்பட்ட மொழித் தடங்கள்" : "Assigned Language Tracks"}</span>
//             <strong className="ling-stat-number">
//               {loading ? "—" : animatedStats.assignedTracks.toLocaleString()}
//             </strong>
//             <p className="ling-stat-subtext">{isTamil ? "மொழி ஆசிரியர்களால் மேற்பார்வையிடப்படும் தடங்கள்" : "Tracks supervised by linguists"}</p>
//           </div>
//         </div>

//         {/* Card 3: Total Decks Created */}
//         <div className="ling-stat-card cyan" style={{ animation: "lingCardEntrance 0.5s ease-out 300ms both" }}>
//           <div className="ling-stat-glow" aria-hidden="true" />
//           <div className="ling-stat-top">
//             <div className="ling-stat-icon-box" aria-hidden="true">
//               <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//                 <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
//                 <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
//               </svg>
//             </div>
//             <span className="ling-stat-share-pill">{isTamil ? "உள்ளடக்க தொகுதிகள்" : "Content Modules"}</span>
//           </div>
//           <div className="ling-stat-info">
//             <span className="ling-stat-title">{isTamil ? "உருவாக்கப்பட்ட அடுக்குகள்" : "Decks Created"}</span>
//             <strong className="ling-stat-number">
//               {loading ? "—" : animatedStats.decks.toLocaleString()}
//             </strong>
//             <p className="ling-stat-subtext">{isTamil ? "தொகுக்கப்பட்ட கற்றல் அடுக்குகள்" : "Curated learning decks"}</p>
//           </div>
//         </div>

//         {/* Card 4: Total Flashcards */}
//         <div className="ling-stat-card teal" style={{ animation: "lingCardEntrance 0.5s ease-out 400ms both" }}>
//           <div className="ling-stat-glow" aria-hidden="true" />
//           <div className="ling-stat-top">
//             <div className="ling-stat-icon-box" aria-hidden="true">
//               <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//                 <polygon points="12 2 2 7 12 12 22 7 12 2" />
//                 <polyline points="2 17 12 22 22 17" />
//                 <polyline points="2 12 12 17 22 12" />
//               </svg>
//             </div>
//             <span className="ling-stat-share-pill">{isTamil ? "சொற்களஞ்சிய உருப்படிகள்" : "Vocab Items"}</span>
//           </div>
//           <div className="ling-stat-info">
//             <span className="ling-stat-title">{isTamil ? "நினைவூட்டல் அட்டைகள்" : "Flashcards"}</span>
//             <strong className="ling-stat-number">
//               {loading ? "—" : animatedStats.flashcards.toLocaleString()}
//             </strong>
//             <p className="ling-stat-subtext">{isTamil ? "செயலில் உள்ள பாடத்திட்ட அட்டைகள்" : "Active curriculum cards"}</p>
//           </div>
//         </div>
//       </section>

//       {/* ====================================================================
//           9 & 10. MAIN LINGUIST TABLE CARD
//           ==================================================================== */}
//       <section className="ling-table-card" aria-label={isTamil ? "இயங்குதள மொழி ஆசிரியர்கள் பட்டியல்" : "Platform Linguists List"}>
//         {/* Table Top Controls Bar */}
//         <div className="ling-table-top-bar">
//           <div className="ling-table-title-area">
//             <h2 className="ling-table-title">{isTamil ? "மொழி ஆசிரியர்கள்" : "Linguists"}</h2>
//             <span className="ling-table-count-badge">
//               {sortedLinguists.length} {sortedLinguists.length === 1 ? (isTamil ? "மொழி ஆசிரியர்" : "linguist") : (isTamil ? "மொழி ஆசிரியர்கள்" : "linguists")}
//             </span>
//           </div>

//           <div className="ling-table-filter-group">
//             {/* 14. Assignment Filter */}
//             <div className="ling-select-wrapper">
//               <label htmlFor="assignment-filter-select" className="ling-select-label">
//                 {isTamil ? "ஒதுக்கீடு:" : "Assignment:"}
//               </label>
//               <select
//                 id="assignment-filter-select"
//                 className="ling-glass-select"
//                 value={assignmentFilter}
//                 onChange={(e) => setAssignmentFilter(e.target.value)}
//                 aria-label={isTamil ? "ஒதுக்கீட்டின் அடிப்படையில் வடிகட்டவும்" : "Filter by Assignment"}
//               >
//                 <option value="ALL">{isTamil ? "அனைத்து ஒதுக்கீடுகளும்" : "All Assignments"}</option>
//                 <option value="ASSIGNED">{isTamil ? "ஒதுக்கப்பட்டது" : "Assigned"}</option>
//                 <option value="UNASSIGNED">{isTamil ? "ஒதுக்கப்படாதது" : "Unassigned"}</option>
//               </select>
//               <span className="ling-select-chevron" aria-hidden="true">▼</span>
//             </div>

//             {/* 15. Language Filter */}
//             <div className="ling-select-wrapper">
//               <label htmlFor="language-filter-select" className="ling-select-label">
//                 {isTamil ? "மொழி:" : "Language:"}
//               </label>
//               <select
//                 id="language-filter-select"
//                 className="ling-glass-select"
//                 value={languageFilter}
//                 onChange={(e) => setLanguageFilter(e.target.value)}
//                 aria-label={isTamil ? "மொழியின் அடிப்படையில் வடிகட்டவும்" : "Filter by Language"}
//               >
//                 <option value="ALL">{isTamil ? "அனைத்து மொழிகளும்" : "All Languages"}</option>
//                 {availableLanguageNames.map((name) => (
//                   <option key={name} value={name}>
//                     {name}
//                   </option>
//                 ))}
//               </select>
//               <span className="ling-select-chevron" aria-hidden="true">▼</span>
//             </div>

//             {/* 17. Sort Control */}
//             <div className="ling-select-wrapper">
//               <label htmlFor="sort-select" className="ling-select-label">
//                 {isTamil ? "வரிசைப்படுத்து:" : "Sort:"}
//               </label>
//               <select
//                 id="sort-select"
//                 className="ling-glass-select"
//                 value={sortBy}
//                 onChange={(e) => setSortBy(e.target.value)}
//                 aria-label={isTamil ? "மொழி ஆசிரியர்களை வரிசைப்படுத்து" : "Sort linguists by"}
//               >
//                 <option value="name_asc">{isTamil ? "பெயர் A → Z" : "Name A → Z"}</option>
//                 <option value="name_desc">{isTamil ? "பெயர் Z → A" : "Name Z → A"}</option>
//                 <option value="newest">{isTamil ? "புதியவை" : "Newest"}</option>
//                 <option value="oldest">{isTamil ? "பழையவை" : "Oldest"}</option>
//                 <option value="most_decks">{isTamil ? "அதிக அடுக்குகள்" : "Most Decks"}</option>
//                 <option value="most_cards">{isTamil ? "அதிக அட்டைகள்" : "Most Flashcards"}</option>
//               </select>
//               <span className="ling-select-chevron" aria-hidden="true">▼</span>
//             </div>
//           </div>
//         </div>

//         {/* Scrollable Glass Table */}
//         <div className="ling-table-scroll-container">
//           <table className="ling-premium-table">
//             <thead>
//               <tr>
//                 <th style={{ width: "54px" }}>{isTamil ? "சுயவிவரப் படம்" : "Avatar"}</th>
//                 <th>{isTamil ? "பயனர்பெயர்" : "Username"}</th>
//                 <th>{isTamil ? "மின்னஞ்சல்" : "Email"}</th>
//                 <th>{isTamil ? "ஒதுக்கப்பட்ட மொழி" : "Assigned Language"}</th>
//                 <th>{isTamil ? "சிரம நிலை" : "Difficulty"}</th>
//                 <th>{isTamil ? "அடுக்குகள்" : "Decks"}</th>
//                 <th>{isTamil ? "நினைவூட்டல் அட்டைகள்" : "Flashcards"}</th>
//                 <th>{isTamil ? "இணைந்த தேதி" : "Joined"}</th>
//                 <th style={{ textAlign: "right", width: "70px" }}>{isTamil ? "செயல்கள்" : "Actions"}</th>
//               </tr>
//             </thead>

//             <tbody>
//               {/* 36. Loading Skeletons */}
//               {loading && (
//                 <>
//                   {[1, 2, 3, 4].map((idx) => (
//                     <tr key={`skeleton-${idx}`} className="ling-skeleton-row">
//                       <td><div className="ling-skeleton-circle" /></td>
//                       <td><div className="ling-skeleton-box" style={{ width: "120px" }} /></td>
//                       <td><div className="ling-skeleton-box" style={{ width: "160px" }} /></td>
//                       <td><div className="ling-skeleton-box" style={{ width: "130px" }} /></td>
//                       <td><div className="ling-skeleton-box" style={{ width: "80px" }} /></td>
//                       <td><div className="ling-skeleton-box" style={{ width: "40px" }} /></td>
//                       <td><div className="ling-skeleton-box" style={{ width: "50px" }} /></td>
//                       <td><div className="ling-skeleton-box" style={{ width: "80px" }} /></td>
//                       <td style={{ textAlign: "right" }}>
//                         <div className="ling-skeleton-box" style={{ width: "28px", marginLeft: "auto" }} />
//                       </td>
//                     </tr>
//                   ))}
//                 </>
//               )}

//               {/* Real Table Rows */}
//               {!loading &&
//                 sortedLinguists.map((linguist, idx) => {
//                   const initials = getLinguistInitials(linguist.fullName, linguist.username);
//                   const isActionMenuOpen = activeActionMenuLinguistId === linguist.id;
//                   const assignedTracks = linguist.assignedTracks || [];
//                   const isAssigned = assignedTracks.length > 0;

//                   return (
//                     <tr
//                       key={linguist.id || linguist.username || idx}
//                       onClick={() => handleOpenDrawer(linguist)}
//                       style={{ animation: `lingTableRowFadeIn 0.35s ease-out ${idx * 35}ms both` }}
//                     >
//                       {/* Avatar */}
//                       <td onClick={(e) => { e.stopPropagation(); handleOpenDrawer(linguist); }}>
//                         <div className="ling-avatar-cell">
//                           <div className="ling-avatar-circle" title={linguist.fullName || linguist.username}>
//                             {initials}
//                           </div>
//                         </div>
//                       </td>

//                       {/* Username */}
//                       <td>
//                         <div className="ling-name-cell">
//                           <span className="ling-cell-username">@{linguist.username}</span>
//                           {linguist.fullName && linguist.fullName !== linguist.username && (
//                             <span className="ling-cell-fullname">{linguist.fullName}</span>
//                           )}
//                           <span className="ling-role-badge">{isTamil ? "மொழி ஆசிரியர்" : "LINGUIST"}</span>
//                         </div>
//                       </td>

//                       {/* Email */}
//                       <td>
//                         <span className="ling-cell-email">{linguist.email || "—"}</span>
//                       </td>

//                       {/* 13. Assigned Language */}
//                       <td>
//                         {isAssigned ? (
//                           <div className="ling-assigned-tags-wrap">
//                             {assignedTracks.map((track) => (
//                               <span key={track.id} className="ling-assigned-lang-pill" title={track.description || ""}>
//                                 <span className="ling-lang-flag">
//                                    {getLanguageFlag(track.isoCode, track.languageName || track.name)}
//                                 </span>
//                                 <span className="ling-lang-name">
//                                   {track.languageName || track.name}
//                                 </span>
//                                 {track.isoCode && (
//                                   <span className="ling-lang-iso">
//                                     {(track.isoCode).toUpperCase()}
//                                   </span>
//                                 )}
//                               </span>
//                             ))}
//                           </div>
//                         ) : (
//                           <div className="ling-unassigned-wrap">
//                             <span className="ling-unassigned-badge">{isTamil ? "ஒதுக்கப்படவில்லை" : "Unassigned"}</span>
//                             <button
//                               type="button"
//                               className="ling-inline-assign-btn"
//                               onClick={(e) => {
//                                 e.stopPropagation();
//                                 handleOpenAssignModal(linguist);
//                               }}
//                               title={isTamil ? "மொழிப் பாடத்திட்டத்தை ஒதுக்கவும்" : "Assign a Language Track"}
//                             >
//                               {isTamil ? "மொழி ஒதுக்கவும்" : "Assign Language"}
//                             </button>
//                           </div>
//                         )}
//                       </td>

//                       {/* Difficulty */}
//                       <td>
//                         {isAssigned ? (
//                           <div className="ling-difficulty-stack">
//                             {assignedTracks.map((track) => {
//                               const diffClass = getDifficultyClass(track.proficiencyLevel || track.difficultyLevel);
//                               const diffDisplay = normalizeDifficulty(track.proficiencyLevel || track.difficultyLevel, isTamil);
//                               return (
//                                 <span key={track.id} className={`ling-diff-pill ${diffClass}`}>
//                                   {diffDisplay}
//                                 </span>
//                               );
//                             })}
//                           </div>
//                         ) : (
//                           <span className="ling-cell-dash">—</span>
//                         )}
//                       </td>

//                       {/* Decks */}
//                       <td>
//                         <span className="ling-cell-num">
//                           {linguist.totalDecks > 0 ? linguist.totalDecks : "—"}
//                         </span>
//                       </td>

//                       {/* Flashcards */}
//                       <td>
//                         <span className="ling-cell-num">
//                           {linguist.totalFlashcards > 0 ? linguist.totalFlashcards.toLocaleString() : "—"}
//                         </span>
//                       </td>

//                       {/* Joined Date */}
//                       <td>
//                         <span className="ling-cell-date">{formatDisplayDate(linguist.createdAt)}</span>
//                       </td>

//                       {/* 32. Action Menu */}
//                       <td
//                         className="ling-actions-cell"
//                         style={{ textAlign: "right", position: "relative" }}
//                         onClick={(e) => e.stopPropagation()}
//                       >
//                         <button
//                           type="button"
//                           className="ling-actions-btn"
//                           onClick={() =>
//                             setActiveActionMenuLinguistId(isActionMenuOpen ? null : linguist.id)
//                           }
//                           title={isTamil ? "செயல்கள் பட்டி" : "Actions menu"}
//                           aria-label={isTamil ? `${linguist.username} செயல்கள்` : `Actions for linguist ${linguist.username}`}
//                         >
//                           •••
//                         </button>

//                         {/* Dropdown Menu */}
//                         {isActionMenuOpen && (
//                           <div className="ling-actions-menu" role="menu">
//                             <button
//                               type="button"
//                               className="ling-action-item"
//                               onClick={() => handleOpenDrawer(linguist)}
//                               role="menuitem"
//                             >
//                               <span>👤</span>
//                               <span>{isTamil ? "சுயவிவரத்தைக் காண்க" : "View Profile"}</span>
//                             </button>

//                             <button
//                               type="button"
//                               className="ling-action-item"
//                               onClick={() => handleOpenAssignModal(linguist)}
//                               role="menuitem"
//                             >
//                               <span>🌐</span>
//                               <span>{isTamil ? "மொழி ஒதுக்கவும்" : "Assign Language"}</span>
//                             </button>

//                             {linguist.totalDecks > 0 && (
//                               <button
//                                 type="button"
//                                 className="ling-action-item"
//                                 onClick={() => {
//                                   handleOpenDrawer(linguist);
//                                   setTimeout(() => {
//                                     if (drawerContentRef.current) {
//                                       drawerContentRef.current.scrollTop = 300;
//                                     }
//                                   }, 150);
//                                 }}
//                                 role="menuitem"
//                               >
//                                 <span>📚</span>
//                                 <span>{isTamil ? "உள்ளடக்கத்தைக் காண்க" : "View Content"}</span>
//                               </button>
//                             )}

//                             {analyticsData && (
//                               <button
//                                 type="button"
//                                 className="ling-action-item"
//                                 onClick={() => {
//                                   handleOpenDrawer(linguist);
//                                   setTimeout(() => {
//                                     if (drawerContentRef.current) {
//                                       drawerContentRef.current.scrollTop = 500;
//                                     }
//                                   }, 150);
//                                 }}
//                                 role="menuitem"
//                               >
//                                 <span>📊</span>
//                                 <span>{isTamil ? "பகுப்பாய்வைக் காண்க" : "View Analytics"}</span>
//                               </button>
//                             )}
//                           </div>
//                         )}
//                       </td>
//                     </tr>
//                   );
//                 })}
//             </tbody>
//           </table>
//         </div>

//         {/* 34 & 35. Empty States */}
//         {!loading && sortedLinguists.length === 0 && (
//           <div className="ling-empty-state">
//             <span className="ling-empty-icon" aria-hidden="true">
//               {hasActiveFilters ? "🔍" : "👥"}
//             </span>
//             <h3 className="ling-empty-title">
//               {isTamil ? "மொழி ஆசிரியர்கள் எதுவும் கிடைக்கவில்லை" : "No Linguists Found"}
//             </h3>
//             <p className="ling-empty-subtext">
//               {allLinguists.length === 0
//                 ? (isTamil ? "தற்போது மொழி நிபுணர்கள் யாரும் இல்லை." : "No language experts are currently available.")
//                 : (isTamil ? "உங்கள் தேடல் அல்லது வடிகட்டிகளை மாற்றியமைக்க முயற்சிக்கவும்." : "Try adjusting your search or filters.")}
//             </p>
//             {hasActiveFilters && (
//               <button
//                 type="button"
//                 className="ling-glass-btn"
//                 onClick={() => {
//                   setSearchQuery("");
//                   setAssignmentFilter("ALL");
//                   setLanguageFilter("ALL");
//                 }}
//               >
//                 {isTamil ? "வடிகட்டிகளை அழிக்கவும்" : "Clear Filters"}
//               </button>
//             )}
//           </div>
//         )}
//       </section>

//       {/* ====================================================================
//           18, 19, 20. LINGUIST PROFILE RIGHT-SIDE DRAWER
//           ==================================================================== */}
//       {drawerOpen && selectedLinguist && (
//         <div className="ling-drawer-backdrop" onClick={() => setDrawerOpen(false)}>
//           <aside
//             className="ling-drawer"
//             onClick={(e) => e.stopPropagation()}
//             aria-label={isTamil ? "மொழி ஆசிரியர் சுயவிவரப் பேனல்" : "Linguist Profile Drawer"}
//             role="dialog"
//             aria-modal="true"
//           >
//             {/* Drawer Header */}
//             <div className="ling-drawer-header">
//               <div className="ling-drawer-header-title-box">
//                 <h2 className="ling-drawer-title">{isTamil ? "மொழி ஆசிரியர் சுயவிவரம்" : "Linguist Profile"}</h2>
//                 <span className="ling-drawer-id-tag">ID: {selectedLinguist.id}</span>
//               </div>
//               <button
//                 type="button"
//                 className="ling-drawer-close-btn"
//                 onClick={() => setDrawerOpen(false)}
//                 aria-label={isTamil ? "சுயவிவரப் பேனலை மூடு" : "Close drawer"}
//               >
//                 ✕
//               </button>
//             </div>

//             {/* Drawer Scrollable Body */}
//             <div className="ling-drawer-content" ref={drawerContentRef}>
//               {/* Profile Hero Card */}
//               <div className="ling-drawer-profile-card">
//                 <div className="ling-drawer-avatar">
//                   {getLinguistInitials(selectedLinguist.fullName, selectedLinguist.username)}
//                 </div>

//                 <h3 className="ling-drawer-fullname">
//                   {selectedLinguist.fullName || selectedLinguist.username}
//                 </h3>
//                 <span className="ling-drawer-handle">@{selectedLinguist.username}</span>

//                 <span className="ling-role-badge">{isTamil ? "மொழி ஆசிரியர்" : "LINGUIST"}</span>
//               </div>

//               {/* Information Grid */}
//               <div className="ling-drawer-info-grid">
//                 <div className="ling-drawer-info-box full-width">
//                   <span className="ling-drawer-info-label">{isTamil ? "மின்னஞ்சல் முகவரி" : "Email Address"}</span>
//                   <span className="ling-drawer-info-value">{selectedLinguist.email || "—"}</span>
//                 </div>

//                 <div className="ling-drawer-info-box">
//                   <span className="ling-drawer-info-label">{isTamil ? "தாய்மொழி" : "Native Language"}</span>
//                   <span className="ling-drawer-info-value">
//                     {selectedLinguist.nativeLanguage || "—"}
//                   </span>
//                 </div>

//                 <div className="ling-drawer-info-box">
//                   <span className="ling-drawer-info-label">{isTamil ? "இணைந்த தேதி" : "Joined Date"}</span>
//                   <span className="ling-drawer-info-value">
//                     {formatDisplayDate(selectedLinguist.createdAt)}
//                   </span>
//                 </div>
//               </div>

//               {/* 21. Assigned Languages Section */}
//               <div className="ling-drawer-section">
//                 <div className="ling-drawer-section-header">
//                   <h4 className="ling-drawer-section-title">
//                     <span>🌐</span>
//                     <span>{isTamil ? "ஒதுக்கப்பட்ட மொழிகள்" : "Assigned Languages"}</span>
//                   </h4>
//                   <button
//                     type="button"
//                     className="ling-drawer-action-link"
//                     onClick={() => handleOpenAssignModal(selectedLinguist)}
//                   >
//                     {selectedLinguist.assignedTracks?.length > 0
//                       ? (isTamil ? "+ மற்றொன்றை ஒதுக்கு" : "+ Assign Another")
//                       : (isTamil ? "+ தடம் ஒதுக்கு" : "+ Assign Track")}
//                   </button>
//                 </div>

//                 {selectedLinguist.assignedTracks && selectedLinguist.assignedTracks.length > 0 ? (
//                   <div className="ling-drawer-track-list">
//                     {selectedLinguist.assignedTracks.map((track) => {
//                       const diffClass = getDifficultyClass(track.proficiencyLevel || track.difficultyLevel);
//                       const diffDisplay = normalizeDifficulty(track.proficiencyLevel || track.difficultyLevel, isTamil);
//                       return (
//                         <div key={track.id} className="ling-drawer-track-card">
//                           <div className="ling-drawer-track-top">
//                             <span className="ling-drawer-track-flag">
//                               {getLanguageFlag(track.isoCode, track.languageName || track.name)}
//                             </span>
//                             <div className="ling-drawer-track-name-wrap">
//                               <span className="ling-drawer-track-name">
//                                 {track.languageName || track.name}
//                               </span>
//                               <span className="ling-drawer-track-iso">
//                                 ISO: {(track.isoCode || "EN").toUpperCase()}
//                               </span>
//                             </div>
//                             <span className={`ling-diff-pill ${diffClass}`}>
//                               {diffDisplay}
//                             </span>
//                           </div>
//                           {track.description && (
//                             <p className="ling-drawer-track-desc">{track.description}</p>
//                           )}
//                         </div>
//                       );
//                     })}
//                   </div>
//                 ) : (
//                   <div className="ling-drawer-unassigned-box">
//                     <span className="ling-drawer-unassigned-icon">🌐</span>
//                     <span className="ling-drawer-unassigned-title">{isTamil ? "மொழிகள் எதுவும் ஒதுக்கப்படவில்லை" : "No language assigned"}</span>
//                     <p className="ling-drawer-unassigned-text">
//                       {isTamil
//                         ? "இந்த மொழி ஆசிரியருக்கு எந்த மொழிப் பாடத்திட்டமும் இதுவரை ஒதுக்கப்படவில்லை."
//                         : "This linguist has not yet been assigned to supervise any language track."}
//                     </p>
//                     <button
//                       type="button"
//                       className="ling-btn-primary"
//                       onClick={() => handleOpenAssignModal(selectedLinguist)}
//                     >
//                       {isTamil ? "மொழி ஒதுக்கவும்" : "Assign Language"}
//                     </button>
//                   </div>
//                 )}
//               </div>

//               {/* 27 & 28. Content Contribution Section */}
//               <div className="ling-drawer-section">
//                 <div className="ling-drawer-section-header">
//                   <h4 className="ling-drawer-section-title">
//                     <span>📚</span>
//                     <span>{isTamil ? "உள்ளடக்க பங்களிப்பு" : "Content Contribution"}</span>
//                   </h4>
//                 </div>

//                 <div className="ling-drawer-metric-pair">
//                   <div className="ling-drawer-mini-stat">
//                     <span className="ling-drawer-mini-label">{isTamil ? "உருவாக்கப்பட்ட அடுக்குகள்" : "Decks Created"}</span>
//                     <strong className="ling-drawer-mini-num">{selectedLinguist.totalDecks}</strong>
//                   </div>
//                   <div className="ling-drawer-mini-stat">
//                     <span className="ling-drawer-mini-label">{isTamil ? "நினைவூட்டல் அட்டைகள்" : "Flashcards"}</span>
//                     <strong className="ling-drawer-mini-num">{selectedLinguist.totalFlashcards}</strong>
//                   </div>
//                 </div>

//                 {/* 28. Recent Content */}
//                 {selectedLinguist.decks && selectedLinguist.decks.length > 0 ? (
//                   <div className="ling-drawer-deck-list">
//                     <span className="ling-drawer-subheading">{isTamil ? "சமீபத்திய உள்ளடக்கம்" : "Recent Content"}</span>
//                     {selectedLinguist.decks.map((deck) => (
//                       <div key={deck.id} className="ling-drawer-deck-card">
//                         <div className="ling-drawer-deck-icon">📖</div>
//                         <div className="ling-drawer-deck-info">
//                           <span className="ling-drawer-deck-title">{deck.title}</span>
//                           <span className="ling-drawer-deck-meta">
//                             {deck.flashcards?.length || deck.flashcardCount || 0} {isTamil ? "நினைவூட்டல் அட்டைகள்" : "Flashcards"} ·{" "}
//                             {formatDisplayDate(deck.updatedAt || deck.createdAt)}
//                           </span>
//                         </div>
//                       </div>
//                     ))}
//                   </div>
//                 ) : (
//                   <p className="ling-drawer-no-content">
//                     {isTamil
//                       ? "இந்த மொழி ஆசிரியரால் இன்னும் கற்றல் அடுக்குகள் உருவாக்கப்படவில்லை."
//                       : "No learning decks created by this linguist yet."}
//                   </p>
//                 )}
//               </div>

//               {/* 30 & 31. Linguist Analytics (Only if backend data exists) */}
//               {analyticsData && (
//                 <div className="ling-drawer-section">
//                   <h4 className="ling-drawer-section-title">
//                     <span>📊</span>
//                     <span>{isTamil ? "மொழி ஆசிரியர் இயங்குதள பகுப்பாய்வு" : "Linguist Platform Telemetry"}</span>
//                   </h4>

//                   <div className="ling-analytics-bars">
//                     {/* Progress 1: Platform Tracks */}
//                     <div className="ling-progress-group">
//                       <div className="ling-progress-labels">
//                         <span>{isTamil ? "நிர்வகிக்கப்படும் மொழித் தடங்கள்" : "Language Tracks Managed"}</span>
//                         <strong>{selectedLinguist.assignedTracks?.length || 0}</strong>
//                       </div>
//                       <div className="ling-progress-track">
//                         <div
//                           className="ling-progress-fill purple"
//                           style={{
//                             width: `${Math.min(
//                               100,
//                               ((selectedLinguist.assignedTracks?.length || 0) / Math.max(1, rawLanguages.length)) * 100
//                             )}%`,
//                           }}
//                         />
//                       </div>
//                     </div>

//                     {/* Progress 2: Decks Managed */}
//                     <div className="ling-progress-group">
//                       <div className="ling-progress-labels">
//                         <span>{isTamil ? "நிர்வகிக்கப்படும் அடுக்குகள்" : "Decks Managed"}</span>
//                         <strong>{selectedLinguist.totalDecks}</strong>
//                       </div>
//                       <div className="ling-progress-track">
//                         <div
//                           className="ling-progress-fill blue"
//                           style={{
//                             width: `${Math.min(
//                               100,
//                               (selectedLinguist.totalDecks / Math.max(1, totalLinguistDecksCount || 1)) * 100
//                             )}%`,
//                           }}
//                         />
//                       </div>
//                     </div>

//                     {/* Progress 3: Platform Accuracy */}
//                     {analyticsData.averageAccuracy !== undefined && (
//                       <div className="ling-progress-group">
//                         <div className="ling-progress-labels">
//                           <span>{isTamil ? "கற்பவர்களின் சராசரி துல்லியம்" : "Learner Accuracy Average"}</span>
//                           <strong>{Math.round(analyticsData.averageAccuracy)}%</strong>
//                         </div>
//                         <div className="ling-progress-track">
//                           <div
//                             className="ling-progress-fill teal"
//                             style={{
//                               width: `${Math.min(100, Math.max(0, analyticsData.averageAccuracy))}%`,
//                             }}
//                           />
//                         </div>
//                       </div>
//                     )}
//                   </div>
//                 </div>
//               )}
//             </div>

//             {/* Drawer Footer Actions */}
//             <div className="ling-drawer-footer">
//               <button
//                 type="button"
//                 className="ling-btn-primary full-width"
//                 onClick={() => handleOpenAssignModal(selectedLinguist)}
//               >
//                 {isTamil ? "மொழி ஒதுக்கவும்" : "Assign Language"}
//               </button>
//             </div>
//           </aside>
//         </div>
//       )}

//       {/* ====================================================================
//           22, 23, 24, 25. ASSIGN LANGUAGE MODAL
//           ==================================================================== */}
//       {showAssignModal && modalTargetLinguist && (
//         <div className="ling-modal-backdrop" onClick={() => !assignSubmitting && setShowAssignModal(false)}>
//           <div
//             className="ling-modal-card"
//             onClick={(e) => e.stopPropagation()}
//             role="dialog"
//             aria-modal="true"
//             aria-labelledby="assign-modal-title"
//           >
//             {/* Modal Header */}
//             <div className="ling-modal-header">
//               <div>
//                 <h3 id="assign-modal-title" className="ling-modal-title">
//                   {isTamil ? "மொழிப் பாடத்திட்டத்தை ஒதுக்கவும்" : "Assign Language Track"}
//                 </h3>
//                 <p className="ling-modal-subtitle">
//                   {isTamil
//                     ? "பாடத்திட்டம், அடுக்கு சரிபார்ப்பு மற்றும் துல்லிய அளவீடுகளை மேற்பார்வையிடவும்."
//                     : "Supervise curriculum, deck moderation, and accuracy metrics."}
//                 </p>
//               </div>
//               <button
//                 type="button"
//                 className="ling-modal-close"
//                 onClick={() => setShowAssignModal(false)}
//                 disabled={assignSubmitting}
//                 aria-label={isTamil ? "உரையாடலை மூடு" : "Close modal"}
//               >
//                 ✕
//               </button>
//             </div>

//             {/* Selected Linguist Pill */}
//             <div className="ling-modal-target-box">
//               <div className="ling-avatar-circle mini">
//                 {getLinguistInitials(modalTargetLinguist.fullName, modalTargetLinguist.username)}
//               </div>
//               <div className="ling-modal-target-info">
//                 <span className="ling-modal-target-name">
//                   {modalTargetLinguist.fullName || modalTargetLinguist.username}
//                 </span>
//                 <span className="ling-modal-target-handle">
//                   @{modalTargetLinguist.username} · User ID: {modalTargetLinguist.id}
//                 </span>
//               </div>
//               <span className="ling-role-badge">{isTamil ? "மொழி ஆசிரியர்" : "LINGUIST"}</span>
//             </div>

//             {/* Feedback Notifications */}
//             {assignError && (
//               <div className="ling-modal-alert error" role="alert">
//                 ⚠️ {assignError}
//               </div>
//             )}
//             {assignSuccess && (
//               <div className="ling-modal-alert success" role="status">
//                 ✓ {assignSuccess}
//               </div>
//             )}

//             {/* Form */}
//             <form onSubmit={handleAssignLanguageSubmit} className="ling-modal-form">
//               <div className="ling-form-group">
//                 <label htmlFor="assign-track-select" className="ling-form-label">
//                   {isTamil ? "மொழிப் பாடத்திட்டத்தைத் தேர்ந்தெடுக்கவும்" : "Select Language Track"}
//                 </label>
//                 <select
//                   id="assign-track-select"
//                   className="ling-form-select"
//                   value={selectedTrackId}
//                   onChange={(e) => setSelectedTrackId(e.target.value)}
//                   disabled={assignSubmitting}
//                   required
//                 >
//                   <option value="">{isTamil ? "— மொழிப் பாடத்திட்டத்தைத் தேர்ந்தெடுக்கவும் —" : "— Select a language track —"}</option>
//                   {rawLanguages.map((track) => {
//                     const diff = normalizeDifficulty(track.proficiencyLevel || track.difficultyLevel, isTamil);
//                     const isAlreadyAssigned = track.user?.id === modalTargetLinguist.id;
//                     return (
//                       <option key={track.id} value={track.id}>
//                         {getLanguageFlag(track.isoCode, track.languageName || track.name)}{" "}
//                         {track.languageName || track.name} ({diff}) — [ID: {track.id}]
//                         {isAlreadyAssigned ? (isTamil ? " (தற்போது ஒதுக்கப்பட்டுள்ளது)" : " (Currently Assigned)") : ""}
//                       </option>
//                     );
//                   })}
//                 </select>
//               </div>

//               {/* Selected Track Details Preview */}
//               {selectedTrackDetails && (
//                 <div className="ling-modal-preview-box">
//                   <div className="ling-modal-preview-header">
//                     <span className="ling-modal-preview-flag">
//                       {getLanguageFlag(selectedTrackDetails.isoCode, selectedTrackDetails.languageName || selectedTrackDetails.name)}
//                     </span>
//                     <div>
//                       <strong className="ling-modal-preview-title">
//                         {selectedTrackDetails.languageName || selectedTrackDetails.name}
//                       </strong>
//                       <span className="ling-modal-preview-iso">
//                         ISO: {(selectedTrackDetails.isoCode || "EN").toUpperCase()}
//                       </span>
//                     </div>
//                     <span className={`ling-diff-pill ${getDifficultyClass(selectedTrackDetails.proficiencyLevel || selectedTrackDetails.difficultyLevel)}`}>
//                       {normalizeDifficulty(selectedTrackDetails.proficiencyLevel || selectedTrackDetails.difficultyLevel, isTamil)}
//                     </span>
//                   </div>
//                   {selectedTrackDetails.description && (
//                     <p className="ling-modal-preview-desc">{selectedTrackDetails.description}</p>
//                   )}
//                   {selectedTrackDetails.user && (
//                     <p className="ling-modal-preview-current">
//                       {isTamil ? "தற்போதைய பொறுப்பாளர்" : "Current Lead"}: @{selectedTrackDetails.user.username} (ID: {selectedTrackDetails.user.id})
//                     </p>
//                   )}
//                 </div>
//               )}

//               {/* Modal Buttons */}
//               <div className="ling-modal-actions">
//                 <button
//                   type="button"
//                   className="ling-glass-btn"
//                   onClick={() => setShowAssignModal(false)}
//                   disabled={assignSubmitting}
//                 >
//                   {isTamil ? "ரத்து செய்" : "Cancel"}
//                 </button>
//                 <button
//                   type="submit"
//                   className="ling-btn-primary"
//                   disabled={assignSubmitting || !selectedTrackId}
//                 >
//                   {assignSubmitting
//                     ? (isTamil ? "ஒதுக்குகிறது..." : "Assigning...")
//                     : (isTamil ? "மொழி ஒதுக்கவும்" : "Assign Language")}
//                 </button>
//               </div>
//             </form>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }




import React, { useState, useEffect, useMemo, useRef } from "react";
import api from "../../services/api";
import { useLanguage } from "../../utils/translations";
import "./LinguistManagement.css";

// Flag emoji lookup matching other admin components
const ISO_FLAG_MAP = {
  en: "🇬🇧",
  es: "🇪🇸",
  fr: "🇫🇷",
  de: "🇩🇪",
  it: "🇮🇹",
  ja: "🇯🇵",
  ta: "🇮🇳",
  zh: "🇨🇳",
  ru: "🇷🇺",
  pt: "🇵🇹",
  hi: "🇮🇳",
  ko: "🇰🇷",
  ar: "🇸🇦",
  nl: "🇳🇱",
  tr: "🇹🇷",
  el: "🇬🇷",
  sv: "🇸🇪",
  pl: "🇵🇱",
  vi: "🇻🇳",
  th: "🇹🇭",
  id: "🇮🇩",
  cs: "🇨🇿",
  da: "🇩🇰",
  fi: "🇫🇮",
  he: "🇮🇱",
  no: "🇳🇴",
  ro: "🇷🇴",
  uk: "🇺🇦",
};

function getLanguageFlag(isoCode = "", name = "") {
  const code = (isoCode || "").toLowerCase().trim();
  if (ISO_FLAG_MAP[code]) return ISO_FLAG_MAP[code];

  const n = (name || "").toLowerCase();
  if (n.includes("english")) return "🇬🇧";
  if (n.includes("french") || n.includes("français")) return "🇫🇷";
  if (n.includes("spanish") || n.includes("español")) return "🇪🇸";
  if (n.includes("german") || n.includes("deutsch")) return "🇩🇪";
  if (n.includes("italian") || n.includes("italiano")) return "🇮🇹";
  if (n.includes("japanese")) return "🇯🇵";
  if (n.includes("tamil")) return "🇮🇳";
  if (n.includes("chinese")) return "🇨🇳";
  if (n.includes("russian")) return "🇷🇺";
  if (n.includes("portuguese")) return "🇵🇹";
  if (n.includes("hindi")) return "🇮🇳";
  if (n.includes("korean")) return "🇰🇷";
  if (n.includes("arabic")) return "🇸🇦";
  return "🌐";
}

function getDifficultyClass(level) {
  const s = String(level || "").toUpperCase();
  if (s.includes("ADVANCE")) return "advanced";
  if (s.includes("INTERMED")) return "intermediate";
  return "beginner";
}

function normalizeDifficulty(level, isTamil = false) {
  const s = String(level || "").toUpperCase();
  if (s.includes("ADVANCE")) return isTamil ? "மேம்பட்ட நிலை" : "Advanced";
  if (s.includes("INTERMED")) return isTamil ? "இடைநிலை" : "Intermediate";
  if (s.includes("BEGIN") || s.includes("BASIC")) return isTamil ? "தொடக்கநிலை" : "Beginner";
  return isTamil ? "தொடக்கநிலை" : (level ? level.charAt(0).toUpperCase() + level.slice(1).toLowerCase() : "Beginner");
}

function formatDisplayDate(rawDate) {
  if (!rawDate) return "—";
  try {
    let dateObj;
    if (Array.isArray(rawDate)) {
      dateObj = new Date(rawDate[0], (rawDate[1] || 1) - 1, rawDate[2] || 1);
    } else {
      dateObj = new Date(rawDate);
    }
    if (isNaN(dateObj.getTime())) return "—";
    return dateObj.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch (e) {
    return "—";
  }
}

function getLinguistInitials(fullName, username) {
  const target = (fullName || username || "L").trim();
  const parts = target.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return target.slice(0, 2).toUpperCase();
}

export default function LinguistManagement({
  languages: initialLanguages = [],
  decks: initialDecks = [],
  sessions: initialSessions = [],
  users: initialUsers = [],
  linguistStats: propLinguistStats = null,
  onRefreshParent = null,
}) {
  const { t, isTamil } = useLanguage();

  // Data States
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState("");
  const [rawLanguages, setRawLanguages] = useState(initialLanguages || []);
  const [rawDecks, setRawDecks] = useState(initialDecks || []);
  const [rawSessions, setRawSessions] = useState(initialSessions || []);
  const [rawUsers, setRawUsers] = useState(initialUsers || []);
  const [rawLinguists, setRawLinguists] = useState([]);
  const [analyticsData, setAnalyticsData] = useState(propLinguistStats || null);

  // Search, Filter & Sort State
  const [searchQuery, setSearchQuery] = useState("");
  const [assignmentFilter, setAssignmentFilter] = useState("ALL"); // ALL, ASSIGNED, UNASSIGNED
  const [languageFilter, setLanguageFilter] = useState("ALL"); // ALL, or specific language name
  const [sortBy, setSortBy] = useState("name_asc"); // name_asc, name_desc, newest, oldest, most_decks, most_cards

  // Drawer and Modal States
  const [selectedLinguist, setSelectedLinguist] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [activeActionMenuLinguistId, setActiveActionMenuLinguistId] = useState(null);

  // Assign Language Modal State
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [modalTargetLinguist, setModalTargetLinguist] = useState(null);
  const [selectedTrackId, setSelectedTrackId] = useState("");
  const [assignSubmitting, setAssignSubmitting] = useState(false);
  const [assignError, setAssignError] = useState("");
  const [assignSuccess, setAssignSuccess] = useState("");

  const searchInputRef = useRef(null);
  const drawerContentRef = useRef(null);

  // Fetch real platform data from existing backend APIs
  const loadLinguistData = async () => {
    setLoading(true);
    setFetchError("");

    try {
      // IMPORTANT: load the registered linguists themselves.
      // The old implementation tried to discover linguists only from
      // assigned tracks/decks/sessions, which meant an existing linguist
      // with no assignment could disappear from the admin page.
      const [langRes, deckRes, linguistRes, usersRes, analyticsRes, sessRes] = await Promise.all([
        api.get("/languages").catch(() => ({ data: [] })),
        api.get("/decks").catch(() => ({ data: [] })),
        api.get("/auth/linguists").catch(() => ({ data: [] })),
        api.get("/users").catch(() => ({ data: [] })),
        api.get("/analytics/linguist").catch(() => ({ data: null })),
        api.get("/study").catch(() => api.get("/study/sessions").catch(() => ({ data: [] }))),
      ]);

      const langList = Array.isArray(langRes.data)
        ? langRes.data
        : langRes.data?.languages || langRes.data?.tracks || [];

      const deckList = Array.isArray(deckRes.data)
        ? deckRes.data
        : deckRes.data?.decks || [];

      const sessList = Array.isArray(sessRes.data)
        ? sessRes.data
        : sessRes.data?.sessions || [];

      const extractList = (response) => {
        const data = response?.data;
        if (Array.isArray(data)) return data;
        return data?.linguists || data?.users || data?.content || [];
      };

      // Prefer the dedicated linguist endpoint. If it is unavailable,
      // use /users and filter by role below.
      const dedicatedLinguists = extractList(linguistRes);
      const usersList = extractList(usersRes);

      setRawLanguages(langList);
      setRawDecks(deckList);
      setRawSessions(sessList);
      setRawLinguists(dedicatedLinguists);
      setRawUsers(usersList.length > 0 ? usersList : dedicatedLinguists);

      if (analyticsRes?.data) {
        setAnalyticsData(analyticsRes.data);
      }
    } catch (err) {
      console.warn("LinguistManagement data load error:", err);
      setFetchError(
        isTamil
          ? "மொழி ஆசிரியர்களின் தகவல்களை ஏற்ற முடியவில்லை. பிணைய இணைப்பைச் சரிபார்க்கவும்."
          : "Unable to load linguists. Please check network connectivity."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLinguistData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Close menus and drawer on Escape
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setDrawerOpen(false);
        setShowAssignModal(false);
        setActiveActionMenuLinguistId(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Close active row action popovers on click outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (!e.target.closest(".ling-actions-cell")) {
        setActiveActionMenuLinguistId(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Aggregate ONLY real users whose role is LINGUIST
  const allLinguists = useMemo(() => {
    const linguistsMap = new Map();

    const addOrUpdateLinguist = (u) => {
      if (!u || (!u.id && !u.username)) return;
      const roleStr = String(u.role || "").toUpperCase();
      // Section 8 & 12: ONLY users whose role is LINGUIST
      if (!roleStr.includes("LINGUIST")) return;

      const key = String(u.id || u.username);
      if (!linguistsMap.has(key)) {
        linguistsMap.set(key, {
          id: u.id,
          username: u.username,
          fullName: u.fullName || u.username,
          email: u.email || `${u.username}@langloop.com`,
          role: "LINGUIST",
          nativeLanguage: u.nativeLanguage || null,
          learningLanguage: u.learningLanguage || null,
          createdAt: u.createdAt || null,
          updatedAt: u.updatedAt || null,
          assignedTracks: [],
          decks: [],
          totalDecks: 0,
          totalFlashcards: 0,
        });
      }

      const existing = linguistsMap.get(key);
      if (u.id && (!existing.id || typeof existing.id !== "number")) existing.id = u.id;
      if (u.fullName && existing.fullName === existing.username) existing.fullName = u.fullName;
      if (u.email && (!existing.email || existing.email.includes("@langloop.com"))) {
        existing.email = u.email;
      }
      if (u.createdAt && !existing.createdAt) existing.createdAt = u.createdAt;
      if (u.updatedAt && !existing.updatedAt) existing.updatedAt = u.updatedAt;
      if (u.nativeLanguage && !existing.nativeLanguage) existing.nativeLanguage = u.nativeLanguage;
    };

    // 1. From the actual registered-linguist endpoint.
    // This is the primary source and includes linguists even when they
    // currently have no assigned language track or deck.
    rawLinguists.forEach((u) => addOrUpdateLinguist(u));

    // 2. From the general users endpoint (filtered by role).
    rawUsers.forEach((u) => addOrUpdateLinguist(u));

    // 3. From Language Tracks (LanguageTrack.user or LanguageTrack.linguist)
    // This also keeps assignments visible if the user endpoint returns a
    // reduced user object.
    rawLanguages.forEach((track) => {
      const u = track.user || track.linguist;
      if (u) addOrUpdateLinguist(u);
    });

    // 4. From Decks
    rawDecks.forEach((deck) => {
      const u = deck.user || deck.creator;
      if (u) {
        addOrUpdateLinguist(u);
      }
    });

    // 3. From Sessions
    rawSessions.forEach((sess) => {
      const u = sess.user;
      if (u) {
        addOrUpdateLinguist(u);
      }
    });

    // 5. From localStorage user if role is LINGUIST
    try {
      const stored = JSON.parse(localStorage.getItem("user") || "{}");
      if (stored && (stored.role || "").toUpperCase().includes("LINGUIST")) {
        addOrUpdateLinguist(stored);
      }
    } catch (e) {}

    // Now associate assigned language tracks and created decks with each linguist
    const linguistsList = Array.from(linguistsMap.values());

    linguistsList.forEach((ling) => {
      // Find all language tracks assigned to this linguist
      const assigned = rawLanguages.filter((track) => {
        const u = track.user || track.linguist;
        if (!u) return false;
        if (ling.id && u.id && String(ling.id) === String(u.id)) return true;
        if (ling.username && u.username && ling.username.toLowerCase() === u.username.toLowerCase()) return true;
        return false;
      });
      ling.assignedTracks = assigned;

      // Find all decks created by this linguist
      const createdDecks = rawDecks.filter((deck) => {
        const u = deck.user || deck.creator;
        if (!u) return false;
        if (ling.id && u.id && String(ling.id) === String(u.id)) return true;
        if (ling.username && u.username && ling.username.toLowerCase() === u.username.toLowerCase()) return true;
        return false;
      });
      ling.decks = createdDecks;
      ling.totalDecks = createdDecks.length;
      ling.totalFlashcards = createdDecks.reduce((sum, d) => {
        const embeddedCards =
          Array.isArray(d?.flashcards) ? d.flashcards.length :
          Array.isArray(d?.cards) ? d.cards.length :
          null;

        const reportedCount =
          d?.flashcardCount ??
          d?.flashcardsCount ??
          d?.cardCount ??
          d?.cardsCount ??
          0;

        return sum + Number(embeddedCards !== null ? embeddedCards : reportedCount);
      }, 0);
    });

    return linguistsList;
  }, [rawLinguists, rawUsers, rawLanguages, rawDecks, rawSessions]);

  // Real Platform Metrics for Statistic Cards
  const totalLinguistsCount = allLinguists.length;

  const assignedTracksCount = useMemo(() => {
    return rawLanguages.filter((t) => {
      const assignedUser = t?.user || t?.linguist;
      if (!assignedUser) return false;
      const role = String(assignedUser.role || assignedUser.userRole || "").toUpperCase();
      // A track is considered assigned only when the assigned user is a
      // linguist (or when the backend returns the assignment without role).
      return !role || role.includes("LINGUIST");
    }).length;
  }, [rawLanguages]);

  const totalLinguistDecksCount = useMemo(() => {
    // Only count decks whose owner is one of the real LINGUIST users.
    return allLinguists.reduce((sum, l) => sum + Number(l.totalDecks || 0), 0);
  }, [allLinguists]);

  const totalFlashcardsCount = useMemo(() => {
    // Only count flashcards belonging to decks created by real linguists.
    return allLinguists.reduce((sum, l) => sum + Number(l.totalFlashcards || 0), 0);
  }, [allLinguists]);

  // Smooth Count-Up Animation for Statistics Cards
  const [animatedStats, setAnimatedStats] = useState({
    linguists: 0,
    assignedTracks: 0,
    decks: 0,
    flashcards: 0,
  });

  useEffect(() => {
    if (loading) return;
    const start = performance.now();
    const duration = 900;

    const animate = (time) => {
      const elapsed = time - start;
      const progress = Math.min(elapsed / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 3);

      setAnimatedStats({
        linguists: Math.round(ease * totalLinguistsCount),
        assignedTracks: Math.round(ease * assignedTracksCount),
        decks: Math.round(ease * totalLinguistDecksCount),
        flashcards: Math.round(ease * totalFlashcardsCount),
      });

      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };

    const handle = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(handle);
  }, [loading, totalLinguistsCount, assignedTracksCount, totalLinguistDecksCount, totalFlashcardsCount]);

  // Extract distinct language names from actual LanguageTrack data for filter dropdown
  const availableLanguageNames = useMemo(() => {
    const names = new Set();
    rawLanguages.forEach((t) => {
      const name = t.languageName || t.name;
      if (name) names.add(name);
    });
    return Array.from(names);
  }, [rawLanguages]);

  // Search & Filter Processing
  const filteredLinguists = useMemo(() => {
    return allLinguists.filter((linguist) => {
      // 1. Assignment Filter (All, Assigned, Unassigned)
      if (assignmentFilter === "ASSIGNED") {
        if (!linguist.assignedTracks || linguist.assignedTracks.length === 0) return false;
      } else if (assignmentFilter === "UNASSIGNED") {
        if (linguist.assignedTracks && linguist.assignedTracks.length > 0) return false;
      }

      // 2. Language Filter
      if (languageFilter !== "ALL") {
        const hasMatchingLang = linguist.assignedTracks?.some((t) => {
          const trackName = (t.languageName || t.name || "").toLowerCase();
          return trackName === languageFilter.toLowerCase();
        });
        if (!hasMatchingLang) return false;
      }

      // 3. Search Query (username, email, assigned language name, ISO code)
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchesUsername = (linguist.username || "").toLowerCase().includes(q);
        const matchesFullName = (linguist.fullName || "").toLowerCase().includes(q);
        const matchesEmail = (linguist.email || "").toLowerCase().includes(q);
        const matchesLang = linguist.assignedTracks?.some((t) => {
          const nameMatch = (t.languageName || t.name || "").toLowerCase().includes(q);
          const isoMatch = (t.isoCode || "").toLowerCase().includes(q);
          return nameMatch || isoMatch;
        });

        if (!matchesUsername && !matchesFullName && !matchesEmail && !matchesLang) {
          return false;
        }
      }

      return true;
    });
  }, [allLinguists, assignmentFilter, languageFilter, searchQuery]);

  // Sorting
  const sortedLinguists = useMemo(() => {
    const list = [...filteredLinguists];
    if (sortBy === "name_asc") {
      list.sort((a, b) => (a.fullName || a.username || "").localeCompare(b.fullName || b.username || ""));
    } else if (sortBy === "name_desc") {
      list.sort((a, b) => (b.fullName || b.username || "").localeCompare(a.fullName || a.username || ""));
    } else if (sortBy === "newest") {
      list.sort((a, b) => {
        const tA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const tB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return tB - tA;
      });
    } else if (sortBy === "oldest") {
      list.sort((a, b) => {
        const tA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const tB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return tA - tB;
      });
    } else if (sortBy === "most_decks") {
      list.sort((a, b) => b.totalDecks - a.totalDecks);
    } else if (sortBy === "most_cards") {
      list.sort((a, b) => b.totalFlashcards - a.totalFlashcards);
    }
    return list;
  }, [filteredLinguists, sortBy]);

  // Open Drawer for a Linguist
  const handleOpenDrawer = (linguist) => {
    setSelectedLinguist(linguist);
    setDrawerOpen(true);
    setActiveActionMenuLinguistId(null);
  };

  // Open Assign Language Modal
  const handleOpenAssignModal = (linguist = null) => {
    setModalTargetLinguist(linguist || selectedLinguist || (allLinguists.length > 0 ? allLinguists[0] : null));
    setSelectedTrackId("");
    setAssignError("");
    setAssignSuccess("");
    setShowAssignModal(true);
    setActiveActionMenuLinguistId(null);
  };

  // Handle Assign Language Form Submission
  const handleAssignLanguageSubmit = async (e) => {
    e.preventDefault();
    if (!modalTargetLinguist) {
      setAssignError(isTamil ? "மொழி ஆசிரியர் தேர்ந்தெடுக்கப்படவில்லை." : "No linguist selected.");
      return;
    }
    if (!selectedTrackId) {
      setAssignError(isTamil ? "மொழிப் பாடத்திட்டத்தைத் தேர்ந்தெடுக்கவும்." : "Please select a language track.");
      return;
    }

    const linguistId = modalTargetLinguist.id;
    if (!linguistId) {
      setAssignError(isTamil ? "செல்லுபடியாகாத மொழி ஆசிரியர் அடையாளம்." : "Invalid linguist identifier.");
      return;
    }

    setAssignSubmitting(true);
    setAssignError("");
    setAssignSuccess("");

    try {
      // Existing API Contract: POST /api/languages/{trackId}/assign/{linguistId}
      const response = await api.post(`/languages/${selectedTrackId}/assign/${linguistId}`);
      setAssignSuccess(isTamil ? "மொழிப் பாடத்திட்டம் வெற்றிகரமாக ஒதுக்கப்பட்டது." : "Language assigned successfully.");

      // Refresh real platform data
      await loadLinguistData();
      if (onRefreshParent) {
        onRefreshParent();
      }

      // Keep drawer in sync if open
      if (selectedLinguist && String(selectedLinguist.id) === String(linguistId)) {
        const assignedTrack = response.data;
        setSelectedLinguist((prev) => {
          if (!prev) return null;
          const exists = prev.assignedTracks?.some((t) => String(t.id) === String(assignedTrack.id));
          const updatedTracks = exists
            ? prev.assignedTracks
            : [...(prev.assignedTracks || []), assignedTrack];
          return {
            ...prev,
            assignedTracks: updatedTracks,
          };
        });
      }

      setTimeout(() => {
        setAssignSuccess("");
        setShowAssignModal(false);
      }, 1200);
    } catch (err) {
      console.error("Assign linguist error:", err);
      setAssignError(
        err.response?.data?.message ||
        err.response?.data?.error ||
        (isTamil ? "மொழிப் பாடத்திட்டத்தை ஒதுக்க முடியவில்லை. மீண்டும் முயற்சிக்கவும்." : "Failed to assign language track. Please try again.")
      );
    } finally {
      setAssignSubmitting(false);
    }
  };

  const selectedTrackDetails = useMemo(() => {
    if (!selectedTrackId) return null;
    return rawLanguages.find((t) => String(t.id) === String(selectedTrackId));
  }, [selectedTrackId, rawLanguages]);

  const hasActiveFilters = searchQuery.trim() !== "" || assignmentFilter !== "ALL" || languageFilter !== "ALL";

  return (
    <div className="admin-linguists-page">
      {/* ====================================================================
          2. PAGE HEADER & 3. PREMIUM HEADER ANIMATION
          ==================================================================== */}
      <header className="ling-header">
        <div className="ling-title-group">
          <div className="ling-eyebrow">
            <span className="ling-eyebrow-dot" />
            {isTamil ? "நிர்வாகம் · மொழி ஆசிரியர் மேலாண்மை" : "ADMINISTRATION · LINGUIST MANAGEMENT"}
          </div>
          <h1 className="ling-title">{isTamil ? "மொழி ஆசிரியர்கள்" : "Linguists"}</h1>
          <p className="ling-subtitle">
            {isTamil
              ? "உங்கள் மொழி நிபுணர்கள், ஒதுக்கீடுகள் மற்றும் உள்ளடக்கப் பங்களிப்புகளை நிர்வகிக்கவும்."
              : "Manage your language experts, assignments, and content contributions."}
          </p>
        </div>

        <div className="ling-controls">
          {/* Search Linguists Field */}
          <div className="ling-search-box">
            <svg
              className="ling-search-icon"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              ref={searchInputRef}
              type="text"
              className="ling-search-input"
              placeholder={isTamil ? "மொழி ஆசிரியர்களைத் தேடுங்கள்..." : "Search Linguists..."}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label={isTamil ? "மொழி ஆசிரியர்களைத் தேடுங்கள்" : "Search Linguists"}
            />
            {searchQuery && (
              <button
                type="button"
                className="ling-search-clear"
                onClick={() => setSearchQuery("")}
                aria-label={isTamil ? "தேடலை அழிக்கவும்" : "Clear search"}
              >
                ✕
              </button>
            )}
          </div>

          {/* Quick Assign Language Action Button */}
          <button
            type="button"
            className="ling-btn-primary"
            onClick={() => handleOpenAssignModal(allLinguists[0] || null)}
            aria-label={isTamil ? "மொழி ஒதுக்கவும்" : "Assign Language"}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            <span>{isTamil ? "தடம் ஒதுக்கவும்" : "Assign Track"}</span>
          </button>
        </div>
      </header>

      {/* Error Alert Banner */}
      {fetchError && (
        <div className="ling-error-banner" role="alert">
          <div className="ling-error-left">
            <span className="ling-error-icon">⚠️</span>
            <span>{fetchError}</span>
          </div>
          <button
            type="button"
            className="ling-glass-btn"
            style={{ height: "30px", padding: "0 12px", fontSize: "0.78rem" }}
            onClick={loadLinguistData}
          >
            {isTamil ? "மீண்டும் முயற்சி செய்க" : "Retry"}
          </button>
        </div>
      )}

      {/* ====================================================================
          4, 5, 6. STATISTICS CARDS (PRIMARY & REAL METRICS)
          ==================================================================== */}
      <section className="ling-stats-grid" aria-label={isTamil ? "மொழி ஆசிரியர் புள்ளிவிவரச் சுருக்கம்" : "Linguist Statistics Summary"}>
        {/* Card 1: Total Linguists (Primary Safe Card) */}
        <div className="ling-stat-card purple" style={{ animation: "lingCardEntrance 0.5s ease-out 100ms both" }}>
          <div className="ling-stat-glow" aria-hidden="true" />
          <div className="ling-stat-top">
            <div className="ling-stat-icon-box" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                <path d="M16 3.13a4 4 0 0 1 0 7.75" />
              </svg>
            </div>
            <span className="ling-stat-share-pill">{isTamil ? "சரிபார்க்கப்பட்ட நிபுணர்கள்" : "Verified Specialists"}</span>
          </div>
          <div className="ling-stat-info">
            <span className="ling-stat-title">{isTamil ? "மொத்த மொழி ஆசிரியர்கள்" : "Total Linguists"}</span>
            <strong className="ling-stat-number">
              {loading ? "—" : animatedStats.linguists.toLocaleString()}
            </strong>
            <p className="ling-stat-subtext">{isTamil ? "பதிவுசெய்த மொழி நிபுணர்கள்" : "Registered language experts"}</p>
          </div>
        </div>

        {/* Card 2: Assigned Language Tracks */}
        <div className="ling-stat-card blue" style={{ animation: "lingCardEntrance 0.5s ease-out 200ms both" }}>
          <div className="ling-stat-glow" aria-hidden="true" />
          <div className="ling-stat-top">
            <div className="ling-stat-icon-box" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <line x1="2" y1="12" x2="22" y2="12" />
                <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
              </svg>
            </div>
            <span className="ling-stat-share-pill">
              {rawLanguages.length > 0
                ? `${Math.round((assignedTracksCount / rawLanguages.length) * 100)}% ${isTamil ? "ஒதுக்கப்பட்டது" : "Assigned"}`
                : (isTamil ? "செயலில் உள்ள தடங்கள்" : "Active Tracks")}
            </span>
          </div>
          <div className="ling-stat-info">
            <span className="ling-stat-title">{isTamil ? "ஒதுக்கப்பட்ட மொழித் தடங்கள்" : "Assigned Language Tracks"}</span>
            <strong className="ling-stat-number">
              {loading ? "—" : animatedStats.assignedTracks.toLocaleString()}
            </strong>
            <p className="ling-stat-subtext">{isTamil ? "மொழி ஆசிரியர்களால் மேற்பார்வையிடப்படும் தடங்கள்" : "Tracks supervised by linguists"}</p>
          </div>
        </div>

        {/* Card 3: Total Decks Created */}
        <div className="ling-stat-card cyan" style={{ animation: "lingCardEntrance 0.5s ease-out 300ms both" }}>
          <div className="ling-stat-glow" aria-hidden="true" />
          <div className="ling-stat-top">
            <div className="ling-stat-icon-box" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
              </svg>
            </div>
            <span className="ling-stat-share-pill">{isTamil ? "உள்ளடக்க தொகுதிகள்" : "Content Modules"}</span>
          </div>
          <div className="ling-stat-info">
            <span className="ling-stat-title">{isTamil ? "உருவாக்கப்பட்ட அடுக்குகள்" : "Decks Created"}</span>
            <strong className="ling-stat-number">
              {loading ? "—" : animatedStats.decks.toLocaleString()}
            </strong>
            <p className="ling-stat-subtext">{isTamil ? "தொகுக்கப்பட்ட கற்றல் அடுக்குகள்" : "Curated learning decks"}</p>
          </div>
        </div>

        {/* Card 4: Total Flashcards */}
        <div className="ling-stat-card teal" style={{ animation: "lingCardEntrance 0.5s ease-out 400ms both" }}>
          <div className="ling-stat-glow" aria-hidden="true" />
          <div className="ling-stat-top">
            <div className="ling-stat-icon-box" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="12 2 2 7 12 12 22 7 12 2" />
                <polyline points="2 17 12 22 22 17" />
                <polyline points="2 12 12 17 22 12" />
              </svg>
            </div>
            <span className="ling-stat-share-pill">{isTamil ? "சொற்களஞ்சிய உருப்படிகள்" : "Vocab Items"}</span>
          </div>
          <div className="ling-stat-info">
            <span className="ling-stat-title">{isTamil ? "நினைவூட்டல் அட்டைகள்" : "Flashcards"}</span>
            <strong className="ling-stat-number">
              {loading ? "—" : animatedStats.flashcards.toLocaleString()}
            </strong>
            <p className="ling-stat-subtext">{isTamil ? "செயலில் உள்ள பாடத்திட்ட அட்டைகள்" : "Active curriculum cards"}</p>
          </div>
        </div>
      </section>

      {/* ====================================================================
          9 & 10. MAIN LINGUIST TABLE CARD
          ==================================================================== */}
      <section className="ling-table-card" aria-label={isTamil ? "இயங்குதள மொழி ஆசிரியர்கள் பட்டியல்" : "Platform Linguists List"}>
        {/* Table Top Controls Bar */}
        <div className="ling-table-top-bar">
          <div className="ling-table-title-area">
            <h2 className="ling-table-title">{isTamil ? "மொழி ஆசிரியர்கள்" : "Linguists"}</h2>
            <span className="ling-table-count-badge">
              {sortedLinguists.length} {sortedLinguists.length === 1 ? (isTamil ? "மொழி ஆசிரியர்" : "linguist") : (isTamil ? "மொழி ஆசிரியர்கள்" : "linguists")}
            </span>
          </div>

          <div className="ling-table-filter-group">
            {/* 14. Assignment Filter */}
            <div className="ling-select-wrapper">
              <label htmlFor="assignment-filter-select" className="ling-select-label">
                {isTamil ? "ஒதுக்கீடு:" : "Assignment:"}
              </label>
              <select
                id="assignment-filter-select"
                className="ling-glass-select"
                value={assignmentFilter}
                onChange={(e) => setAssignmentFilter(e.target.value)}
                aria-label={isTamil ? "ஒதுக்கீட்டின் அடிப்படையில் வடிகட்டவும்" : "Filter by Assignment"}
              >
                <option value="ALL">{isTamil ? "அனைத்து ஒதுக்கீடுகளும்" : "All Assignments"}</option>
                <option value="ASSIGNED">{isTamil ? "ஒதுக்கப்பட்டது" : "Assigned"}</option>
                <option value="UNASSIGNED">{isTamil ? "ஒதுக்கப்படாதது" : "Unassigned"}</option>
              </select>
              <span className="ling-select-chevron" aria-hidden="true">▼</span>
            </div>

            {/* 15. Language Filter */}
            <div className="ling-select-wrapper">
              <label htmlFor="language-filter-select" className="ling-select-label">
                {isTamil ? "மொழி:" : "Language:"}
              </label>
              <select
                id="language-filter-select"
                className="ling-glass-select"
                value={languageFilter}
                onChange={(e) => setLanguageFilter(e.target.value)}
                aria-label={isTamil ? "மொழியின் அடிப்படையில் வடிகட்டவும்" : "Filter by Language"}
              >
                <option value="ALL">{isTamil ? "அனைத்து மொழிகளும்" : "All Languages"}</option>
                {availableLanguageNames.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
              <span className="ling-select-chevron" aria-hidden="true">▼</span>
            </div>

            {/* 17. Sort Control */}
            <div className="ling-select-wrapper">
              <label htmlFor="sort-select" className="ling-select-label">
                {isTamil ? "வரிசைப்படுத்து:" : "Sort:"}
              </label>
              <select
                id="sort-select"
                className="ling-glass-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label={isTamil ? "மொழி ஆசிரியர்களை வரிசைப்படுத்து" : "Sort linguists by"}
              >
                <option value="name_asc">{isTamil ? "பெயர் A → Z" : "Name A → Z"}</option>
                <option value="name_desc">{isTamil ? "பெயர் Z → A" : "Name Z → A"}</option>
                <option value="newest">{isTamil ? "புதியவை" : "Newest"}</option>
                <option value="oldest">{isTamil ? "பழையவை" : "Oldest"}</option>
                <option value="most_decks">{isTamil ? "அதிக அடுக்குகள்" : "Most Decks"}</option>
                <option value="most_cards">{isTamil ? "அதிக அட்டைகள்" : "Most Flashcards"}</option>
              </select>
              <span className="ling-select-chevron" aria-hidden="true">▼</span>
            </div>
          </div>
        </div>

        {/* Scrollable Glass Table */}
        <div className="ling-table-scroll-container">
          <table className="ling-premium-table">
            <thead>
              <tr>
                <th style={{ width: "54px" }}>{isTamil ? "சுயவிவரப் படம்" : "Avatar"}</th>
                <th>{isTamil ? "பயனர்பெயர்" : "Username"}</th>
                <th>{isTamil ? "மின்னஞ்சல்" : "Email"}</th>
                <th>{isTamil ? "ஒதுக்கப்பட்ட மொழி" : "Assigned Language"}</th>
                <th>{isTamil ? "சிரம நிலை" : "Difficulty"}</th>
                <th>{isTamil ? "அடுக்குகள்" : "Decks"}</th>
                <th>{isTamil ? "நினைவூட்டல் அட்டைகள்" : "Flashcards"}</th>
                <th>{isTamil ? "இணைந்த தேதி" : "Joined"}</th>
                <th style={{ textAlign: "right", width: "70px" }}>{isTamil ? "செயல்கள்" : "Actions"}</th>
              </tr>
            </thead>

            <tbody>
              {/* 36. Loading Skeletons */}
              {loading && (
                <>
                  {[1, 2, 3, 4].map((idx) => (
                    <tr key={`skeleton-${idx}`} className="ling-skeleton-row">
                      <td><div className="ling-skeleton-circle" /></td>
                      <td><div className="ling-skeleton-box" style={{ width: "120px" }} /></td>
                      <td><div className="ling-skeleton-box" style={{ width: "160px" }} /></td>
                      <td><div className="ling-skeleton-box" style={{ width: "130px" }} /></td>
                      <td><div className="ling-skeleton-box" style={{ width: "80px" }} /></td>
                      <td><div className="ling-skeleton-box" style={{ width: "40px" }} /></td>
                      <td><div className="ling-skeleton-box" style={{ width: "50px" }} /></td>
                      <td><div className="ling-skeleton-box" style={{ width: "80px" }} /></td>
                      <td style={{ textAlign: "right" }}>
                        <div className="ling-skeleton-box" style={{ width: "28px", marginLeft: "auto" }} />
                      </td>
                    </tr>
                  ))}
                </>
              )}

              {/* Real Table Rows */}
              {!loading &&
                sortedLinguists.map((linguist, idx) => {
                  const initials = getLinguistInitials(linguist.fullName, linguist.username);
                  const isActionMenuOpen = activeActionMenuLinguistId === linguist.id;
                  const assignedTracks = linguist.assignedTracks || [];
                  const isAssigned = assignedTracks.length > 0;

                  return (
                    <tr
                      key={linguist.id || linguist.username || idx}
                      onClick={() => handleOpenDrawer(linguist)}
                      style={{ animation: `lingTableRowFadeIn 0.35s ease-out ${idx * 35}ms both` }}
                    >
                      {/* Avatar */}
                      <td onClick={(e) => { e.stopPropagation(); handleOpenDrawer(linguist); }}>
                        <div className="ling-avatar-cell">
                          <div className="ling-avatar-circle" title={linguist.fullName || linguist.username}>
                            {initials}
                          </div>
                        </div>
                      </td>

                      {/* Username */}
                      <td>
                        <div className="ling-name-cell">
                          <span className="ling-cell-username">@{linguist.username}</span>
                          {linguist.fullName && linguist.fullName !== linguist.username && (
                            <span className="ling-cell-fullname">{linguist.fullName}</span>
                          )}
                          <span className="ling-role-badge">{isTamil ? "மொழி ஆசிரியர்" : "LINGUIST"}</span>
                        </div>
                      </td>

                      {/* Email */}
                      <td>
                        <span className="ling-cell-email">{linguist.email || "—"}</span>
                      </td>

                      {/* 13. Assigned Language */}
                      <td>
                        {isAssigned ? (
                          <div className="ling-assigned-tags-wrap">
                            {assignedTracks.map((track) => (
                              <span key={track.id} className="ling-assigned-lang-pill" title={track.description || ""}>
                                <span className="ling-lang-flag">
                                   {getLanguageFlag(track.isoCode, track.languageName || track.name)}
                                </span>
                                <span className="ling-lang-name">
                                  {track.languageName || track.name}
                                </span>
                                {track.isoCode && (
                                  <span className="ling-lang-iso">
                                    {(track.isoCode).toUpperCase()}
                                  </span>
                                )}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <div className="ling-unassigned-wrap">
                            <span className="ling-unassigned-badge">{isTamil ? "ஒதுக்கப்படவில்லை" : "Unassigned"}</span>
                            <button
                              type="button"
                              className="ling-inline-assign-btn"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleOpenAssignModal(linguist);
                              }}
                              title={isTamil ? "மொழிப் பாடத்திட்டத்தை ஒதுக்கவும்" : "Assign a Language Track"}
                            >
                              {isTamil ? "மொழி ஒதுக்கவும்" : "Assign Language"}
                            </button>
                          </div>
                        )}
                      </td>

                      {/* Difficulty */}
                      <td>
                        {isAssigned ? (
                          <div className="ling-difficulty-stack">
                            {assignedTracks.map((track) => {
                              const diffClass = getDifficultyClass(track.proficiencyLevel || track.difficultyLevel);
                              const diffDisplay = normalizeDifficulty(track.proficiencyLevel || track.difficultyLevel, isTamil);
                              return (
                                <span key={track.id} className={`ling-diff-pill ${diffClass}`}>
                                  {diffDisplay}
                                </span>
                              );
                            })}
                          </div>
                        ) : (
                          <span className="ling-cell-dash">—</span>
                        )}
                      </td>

                      {/* Decks */}
                      <td>
                        <span className="ling-cell-num">
                          {linguist.totalDecks > 0 ? linguist.totalDecks : "—"}
                        </span>
                      </td>

                      {/* Flashcards */}
                      <td>
                        <span className="ling-cell-num">
                          {linguist.totalFlashcards > 0 ? linguist.totalFlashcards.toLocaleString() : "—"}
                        </span>
                      </td>

                      {/* Joined Date */}
                      <td>
                        <span className="ling-cell-date">{formatDisplayDate(linguist.createdAt)}</span>
                      </td>

                      {/* 32. Action Menu */}
                      <td
                        className="ling-actions-cell"
                        style={{ textAlign: "right", position: "relative" }}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          className="ling-actions-btn"
                          onClick={() =>
                            setActiveActionMenuLinguistId(isActionMenuOpen ? null : linguist.id)
                          }
                          title={isTamil ? "செயல்கள் பட்டி" : "Actions menu"}
                          aria-label={isTamil ? `${linguist.username} செயல்கள்` : `Actions for linguist ${linguist.username}`}
                        >
                          •••
                        </button>

                        {/* Dropdown Menu */}
                        {isActionMenuOpen && (
                          <div className="ling-actions-menu" role="menu">
                            <button
                              type="button"
                              className="ling-action-item"
                              onClick={() => handleOpenDrawer(linguist)}
                              role="menuitem"
                            >
                              <span>👤</span>
                              <span>{isTamil ? "சுயவிவரத்தைக் காண்க" : "View Profile"}</span>
                            </button>

                            <button
                              type="button"
                              className="ling-action-item"
                              onClick={() => handleOpenAssignModal(linguist)}
                              role="menuitem"
                            >
                              <span>🌐</span>
                              <span>{isTamil ? "மொழி ஒதுக்கவும்" : "Assign Language"}</span>
                            </button>

                            {linguist.totalDecks > 0 && (
                              <button
                                type="button"
                                className="ling-action-item"
                                onClick={() => {
                                  handleOpenDrawer(linguist);
                                  setTimeout(() => {
                                    if (drawerContentRef.current) {
                                      drawerContentRef.current.scrollTop = 300;
                                    }
                                  }, 150);
                                }}
                                role="menuitem"
                              >
                                <span>📚</span>
                                <span>{isTamil ? "உள்ளடக்கத்தைக் காண்க" : "View Content"}</span>
                              </button>
                            )}

                            {analyticsData && (
                              <button
                                type="button"
                                className="ling-action-item"
                                onClick={() => {
                                  handleOpenDrawer(linguist);
                                  setTimeout(() => {
                                    if (drawerContentRef.current) {
                                      drawerContentRef.current.scrollTop = 500;
                                    }
                                  }, 150);
                                }}
                                role="menuitem"
                              >
                                <span>📊</span>
                                <span>{isTamil ? "பகுப்பாய்வைக் காண்க" : "View Analytics"}</span>
                              </button>
                            )}
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>

        {/* 34 & 35. Empty States */}
        {!loading && sortedLinguists.length === 0 && (
          <div className="ling-empty-state">
            <span className="ling-empty-icon" aria-hidden="true">
              {hasActiveFilters ? "🔍" : "👥"}
            </span>
            <h3 className="ling-empty-title">
              {isTamil ? "மொழி ஆசிரியர்கள் எதுவும் கிடைக்கவில்லை" : "No Linguists Found"}
            </h3>
            <p className="ling-empty-subtext">
              {allLinguists.length === 0
                ? (isTamil ? "தற்போது மொழி நிபுணர்கள் யாரும் இல்லை." : "No language experts are currently available.")
                : (isTamil ? "உங்கள் தேடல் அல்லது வடிகட்டிகளை மாற்றியமைக்க முயற்சிக்கவும்." : "Try adjusting your search or filters.")}
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                className="ling-glass-btn"
                onClick={() => {
                  setSearchQuery("");
                  setAssignmentFilter("ALL");
                  setLanguageFilter("ALL");
                }}
              >
                {isTamil ? "வடிகட்டிகளை அழிக்கவும்" : "Clear Filters"}
              </button>
            )}
          </div>
        )}
      </section>

      {/* ====================================================================
          18, 19, 20. LINGUIST PROFILE RIGHT-SIDE DRAWER
          ==================================================================== */}
      {drawerOpen && selectedLinguist && (
        <div className="ling-drawer-backdrop" onClick={() => setDrawerOpen(false)}>
          <aside
            className="ling-drawer"
            onClick={(e) => e.stopPropagation()}
            aria-label={isTamil ? "மொழி ஆசிரியர் சுயவிவரப் பேனல்" : "Linguist Profile Drawer"}
            role="dialog"
            aria-modal="true"
          >
            {/* Drawer Header */}
            <div className="ling-drawer-header">
              <div className="ling-drawer-header-title-box">
                <h2 className="ling-drawer-title">{isTamil ? "மொழி ஆசிரியர் சுயவிவரம்" : "Linguist Profile"}</h2>
                <span className="ling-drawer-id-tag">ID: {selectedLinguist.id}</span>
              </div>
              <button
                type="button"
                className="ling-drawer-close-btn"
                onClick={() => setDrawerOpen(false)}
                aria-label={isTamil ? "சுயவிவரப் பேனலை மூடு" : "Close drawer"}
              >
                ✕
              </button>
            </div>

            {/* Drawer Scrollable Body */}
            <div className="ling-drawer-content" ref={drawerContentRef}>
              {/* Profile Hero Card */}
              <div className="ling-drawer-profile-card">
                <div className="ling-drawer-avatar">
                  {getLinguistInitials(selectedLinguist.fullName, selectedLinguist.username)}
                </div>

                <h3 className="ling-drawer-fullname">
                  {selectedLinguist.fullName || selectedLinguist.username}
                </h3>
                <span className="ling-drawer-handle">@{selectedLinguist.username}</span>

                <span className="ling-role-badge">{isTamil ? "மொழி ஆசிரியர்" : "LINGUIST"}</span>
              </div>

              {/* Information Grid */}
              <div className="ling-drawer-info-grid">
                <div className="ling-drawer-info-box full-width">
                  <span className="ling-drawer-info-label">{isTamil ? "மின்னஞ்சல் முகவரி" : "Email Address"}</span>
                  <span className="ling-drawer-info-value">{selectedLinguist.email || "—"}</span>
                </div>

                <div className="ling-drawer-info-box">
                  <span className="ling-drawer-info-label">{isTamil ? "தாய்மொழி" : "Native Language"}</span>
                  <span className="ling-drawer-info-value">
                    {selectedLinguist.nativeLanguage || "—"}
                  </span>
                </div>

                <div className="ling-drawer-info-box">
                  <span className="ling-drawer-info-label">{isTamil ? "இணைந்த தேதி" : "Joined Date"}</span>
                  <span className="ling-drawer-info-value">
                    {formatDisplayDate(selectedLinguist.createdAt)}
                  </span>
                </div>
              </div>

              {/* 21. Assigned Languages Section */}
              <div className="ling-drawer-section">
                <div className="ling-drawer-section-header">
                  <h4 className="ling-drawer-section-title">
                    <span>🌐</span>
                    <span>{isTamil ? "ஒதுக்கப்பட்ட மொழிகள்" : "Assigned Languages"}</span>
                  </h4>
                  <button
                    type="button"
                    className="ling-drawer-action-link"
                    onClick={() => handleOpenAssignModal(selectedLinguist)}
                  >
                    {selectedLinguist.assignedTracks?.length > 0
                      ? (isTamil ? "+ மற்றொன்றை ஒதுக்கு" : "+ Assign Another")
                      : (isTamil ? "+ தடம் ஒதுக்கு" : "+ Assign Track")}
                  </button>
                </div>

                {selectedLinguist.assignedTracks && selectedLinguist.assignedTracks.length > 0 ? (
                  <div className="ling-drawer-track-list">
                    {selectedLinguist.assignedTracks.map((track) => {
                      const diffClass = getDifficultyClass(track.proficiencyLevel || track.difficultyLevel);
                      const diffDisplay = normalizeDifficulty(track.proficiencyLevel || track.difficultyLevel, isTamil);
                      return (
                        <div key={track.id} className="ling-drawer-track-card">
                          <div className="ling-drawer-track-top">
                            <span className="ling-drawer-track-flag">
                              {getLanguageFlag(track.isoCode, track.languageName || track.name)}
                            </span>
                            <div className="ling-drawer-track-name-wrap">
                              <span className="ling-drawer-track-name">
                                {track.languageName || track.name}
                              </span>
                              <span className="ling-drawer-track-iso">
                                ISO: {(track.isoCode || "EN").toUpperCase()}
                              </span>
                            </div>
                            <span className={`ling-diff-pill ${diffClass}`}>
                              {diffDisplay}
                            </span>
                          </div>
                          {track.description && (
                            <p className="ling-drawer-track-desc">{track.description}</p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="ling-drawer-unassigned-box">
                    <span className="ling-drawer-unassigned-icon">🌐</span>
                    <span className="ling-drawer-unassigned-title">{isTamil ? "மொழிகள் எதுவும் ஒதுக்கப்படவில்லை" : "No language assigned"}</span>
                    <p className="ling-drawer-unassigned-text">
                      {isTamil
                        ? "இந்த மொழி ஆசிரியருக்கு எந்த மொழிப் பாடத்திட்டமும் இதுவரை ஒதுக்கப்படவில்லை."
                        : "This linguist has not yet been assigned to supervise any language track."}
                    </p>
                    <button
                      type="button"
                      className="ling-btn-primary"
                      onClick={() => handleOpenAssignModal(selectedLinguist)}
                    >
                      {isTamil ? "மொழி ஒதுக்கவும்" : "Assign Language"}
                    </button>
                  </div>
                )}
              </div>

              {/* 27 & 28. Content Contribution Section */}
              <div className="ling-drawer-section">
                <div className="ling-drawer-section-header">
                  <h4 className="ling-drawer-section-title">
                    <span>📚</span>
                    <span>{isTamil ? "உள்ளடக்க பங்களிப்பு" : "Content Contribution"}</span>
                  </h4>
                </div>

                <div className="ling-drawer-metric-pair">
                  <div className="ling-drawer-mini-stat">
                    <span className="ling-drawer-mini-label">{isTamil ? "உருவாக்கப்பட்ட அடுக்குகள்" : "Decks Created"}</span>
                    <strong className="ling-drawer-mini-num">{selectedLinguist.totalDecks}</strong>
                  </div>
                  <div className="ling-drawer-mini-stat">
                    <span className="ling-drawer-mini-label">{isTamil ? "நினைவூட்டல் அட்டைகள்" : "Flashcards"}</span>
                    <strong className="ling-drawer-mini-num">{selectedLinguist.totalFlashcards}</strong>
                  </div>
                </div>

                {/* 28. Recent Content */}
                {selectedLinguist.decks && selectedLinguist.decks.length > 0 ? (
                  <div className="ling-drawer-deck-list">
                    <span className="ling-drawer-subheading">{isTamil ? "சமீபத்திய உள்ளடக்கம்" : "Recent Content"}</span>
                    {selectedLinguist.decks.map((deck) => (
                      <div key={deck.id} className="ling-drawer-deck-card">
                        <div className="ling-drawer-deck-icon">📖</div>
                        <div className="ling-drawer-deck-info">
                          <span className="ling-drawer-deck-title">{deck.title}</span>
                          <span className="ling-drawer-deck-meta">
                            {deck.flashcards?.length || deck.flashcardCount || 0} {isTamil ? "நினைவூட்டல் அட்டைகள்" : "Flashcards"} ·{" "}
                            {formatDisplayDate(deck.updatedAt || deck.createdAt)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="ling-drawer-no-content">
                    {isTamil
                      ? "இந்த மொழி ஆசிரியரால் இன்னும் கற்றல் அடுக்குகள் உருவாக்கப்படவில்லை."
                      : "No learning decks created by this linguist yet."}
                  </p>
                )}
              </div>

              {/* 30 & 31. Linguist Analytics (Only if backend data exists) */}
              {analyticsData && (
                <div className="ling-drawer-section">
                  <h4 className="ling-drawer-section-title">
                    <span>📊</span>
                    <span>{isTamil ? "மொழி ஆசிரியர் இயங்குதள பகுப்பாய்வு" : "Linguist Platform Telemetry"}</span>
                  </h4>

                  <div className="ling-analytics-bars">
                    {/* Progress 1: Platform Tracks */}
                    <div className="ling-progress-group">
                      <div className="ling-progress-labels">
                        <span>{isTamil ? "நிர்வகிக்கப்படும் மொழித் தடங்கள்" : "Language Tracks Managed"}</span>
                        <strong>{selectedLinguist.assignedTracks?.length || 0}</strong>
                      </div>
                      <div className="ling-progress-track">
                        <div
                          className="ling-progress-fill purple"
                          style={{
                            width: `${Math.min(
                              100,
                              ((selectedLinguist.assignedTracks?.length || 0) / Math.max(1, rawLanguages.length)) * 100
                            )}%`,
                          }}
                        />
                      </div>
                    </div>

                    {/* Progress 2: Decks Managed */}
                    <div className="ling-progress-group">
                      <div className="ling-progress-labels">
                        <span>{isTamil ? "நிர்வகிக்கப்படும் அடுக்குகள்" : "Decks Managed"}</span>
                        <strong>{selectedLinguist.totalDecks}</strong>
                      </div>
                      <div className="ling-progress-track">
                        <div
                          className="ling-progress-fill blue"
                          style={{
                            width: `${Math.min(
                              100,
                              (selectedLinguist.totalDecks / Math.max(1, totalLinguistDecksCount || 1)) * 100
                            )}%`,
                          }}
                        />
                      </div>
                    </div>

                    {/* Progress 3: Platform Accuracy */}
                    {analyticsData.averageAccuracy !== undefined && (
                      <div className="ling-progress-group">
                        <div className="ling-progress-labels">
                          <span>{isTamil ? "கற்பவர்களின் சராசரி துல்லியம்" : "Learner Accuracy Average"}</span>
                          <strong>{Math.round(analyticsData.averageAccuracy)}%</strong>
                        </div>
                        <div className="ling-progress-track">
                          <div
                            className="ling-progress-fill teal"
                            style={{
                              width: `${Math.min(100, Math.max(0, analyticsData.averageAccuracy))}%`,
                            }}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Drawer Footer Actions */}
            <div className="ling-drawer-footer">
              <button
                type="button"
                className="ling-btn-primary full-width"
                onClick={() => handleOpenAssignModal(selectedLinguist)}
              >
                {isTamil ? "மொழி ஒதுக்கவும்" : "Assign Language"}
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* ====================================================================
          22, 23, 24, 25. ASSIGN LANGUAGE MODAL
          ==================================================================== */}
      {showAssignModal && modalTargetLinguist && (
        <div className="ling-modal-backdrop" onClick={() => !assignSubmitting && setShowAssignModal(false)}>
          <div
            className="ling-modal-card"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="assign-modal-title"
          >
            {/* Modal Header */}
            <div className="ling-modal-header">
              <div>
                <h3 id="assign-modal-title" className="ling-modal-title">
                  {isTamil ? "மொழிப் பாடத்திட்டத்தை ஒதுக்கவும்" : "Assign Language Track"}
                </h3>
                <p className="ling-modal-subtitle">
                  {isTamil
                    ? "பாடத்திட்டம், அடுக்கு சரிபார்ப்பு மற்றும் துல்லிய அளவீடுகளை மேற்பார்வையிடவும்."
                    : "Supervise curriculum, deck moderation, and accuracy metrics."}
                </p>
              </div>
              <button
                type="button"
                className="ling-modal-close"
                onClick={() => setShowAssignModal(false)}
                disabled={assignSubmitting}
                aria-label={isTamil ? "உரையாடலை மூடு" : "Close modal"}
              >
                ✕
              </button>
            </div>

            {/* Selected Linguist Pill */}
            <div className="ling-modal-target-box">
              <div className="ling-avatar-circle mini">
                {getLinguistInitials(modalTargetLinguist.fullName, modalTargetLinguist.username)}
              </div>
              <div className="ling-modal-target-info">
                <span className="ling-modal-target-name">
                  {modalTargetLinguist.fullName || modalTargetLinguist.username}
                </span>
                <span className="ling-modal-target-handle">
                  @{modalTargetLinguist.username} · User ID: {modalTargetLinguist.id}
                </span>
              </div>
              <span className="ling-role-badge">{isTamil ? "மொழி ஆசிரியர்" : "LINGUIST"}</span>
            </div>

            {/* Feedback Notifications */}
            {assignError && (
              <div className="ling-modal-alert error" role="alert">
                ⚠️ {assignError}
              </div>
            )}
            {assignSuccess && (
              <div className="ling-modal-alert success" role="status">
                ✓ {assignSuccess}
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleAssignLanguageSubmit} className="ling-modal-form">
              <div className="ling-form-group">
                <label htmlFor="assign-track-select" className="ling-form-label">
                  {isTamil ? "மொழிப் பாடத்திட்டத்தைத் தேர்ந்தெடுக்கவும்" : "Select Language Track"}
                </label>
                <select
                  id="assign-track-select"
                  className="ling-form-select"
                  value={selectedTrackId}
                  onChange={(e) => setSelectedTrackId(e.target.value)}
                  disabled={assignSubmitting}
                  required
                >
                  <option value="">{isTamil ? "— மொழிப் பாடத்திட்டத்தைத் தேர்ந்தெடுக்கவும் —" : "— Select a language track —"}</option>
                  {rawLanguages.map((track) => {
                    const diff = normalizeDifficulty(track.proficiencyLevel || track.difficultyLevel, isTamil);
                    const isAlreadyAssigned = track.user?.id === modalTargetLinguist.id;
                    return (
                      <option key={track.id} value={track.id}>
                        {getLanguageFlag(track.isoCode, track.languageName || track.name)}{" "}
                        {track.languageName || track.name} ({diff}) — [ID: {track.id}]
                        {isAlreadyAssigned ? (isTamil ? " (தற்போது ஒதுக்கப்பட்டுள்ளது)" : " (Currently Assigned)") : ""}
                      </option>
                    );
                  })}
                </select>
              </div>

              {/* Selected Track Details Preview */}
              {selectedTrackDetails && (
                <div className="ling-modal-preview-box">
                  <div className="ling-modal-preview-header">
                    <span className="ling-modal-preview-flag">
                      {getLanguageFlag(selectedTrackDetails.isoCode, selectedTrackDetails.languageName || selectedTrackDetails.name)}
                    </span>
                    <div>
                      <strong className="ling-modal-preview-title">
                        {selectedTrackDetails.languageName || selectedTrackDetails.name}
                      </strong>
                      <span className="ling-modal-preview-iso">
                        ISO: {(selectedTrackDetails.isoCode || "EN").toUpperCase()}
                      </span>
                    </div>
                    <span className={`ling-diff-pill ${getDifficultyClass(selectedTrackDetails.proficiencyLevel || selectedTrackDetails.difficultyLevel)}`}>
                      {normalizeDifficulty(selectedTrackDetails.proficiencyLevel || selectedTrackDetails.difficultyLevel, isTamil)}
                    </span>
                  </div>
                  {selectedTrackDetails.description && (
                    <p className="ling-modal-preview-desc">{selectedTrackDetails.description}</p>
                  )}
                  {selectedTrackDetails.user && (
                    <p className="ling-modal-preview-current">
                      {isTamil ? "தற்போதைய பொறுப்பாளர்" : "Current Lead"}: @{selectedTrackDetails.user.username} (ID: {selectedTrackDetails.user.id})
                    </p>
                  )}
                </div>
              )}

              {/* Modal Buttons */}
              <div className="ling-modal-actions">
                <button
                  type="button"
                  className="ling-glass-btn"
                  onClick={() => setShowAssignModal(false)}
                  disabled={assignSubmitting}
                >
                  {isTamil ? "ரத்து செய்" : "Cancel"}
                </button>
                <button
                  type="submit"
                  className="ling-btn-primary"
                  disabled={assignSubmitting || !selectedTrackId}
                >
                  {assignSubmitting
                    ? (isTamil ? "ஒதுக்குகிறது..." : "Assigning...")
                    : (isTamil ? "மொழி ஒதுக்கவும்" : "Assign Language")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
