// import React, { useState, useEffect, useMemo, useRef } from "react";
// import api from "../../services/api";
// import { useLanguage } from "../../utils/translations";
// import "./LanguageManagement.css";

// // Safe mapping of known ISO codes to country flag emojis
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

// function normalizeLevel(rawLevel) {
//   const s = String(rawLevel || "").toUpperCase();
//   if (s.includes("ADVANCE")) return "ADVANCED";
//   if (s.includes("INTERMED")) return "INTERMEDIATE";
//   if (s.includes("BEGIN") || s.includes("BASIC")) return "BEGINNER";
//   return s || "BEGINNER";
// }

// function formatLevelDisplay(rawLevel, isTamil = false) {
//   const norm = normalizeLevel(rawLevel);
//   if (norm === "BEGINNER") return isTamil ? "தொடக்கநிலை" : "Beginner";
//   if (norm === "INTERMEDIATE") return isTamil ? "இடைநிலை" : "Intermediate";
//   if (norm === "ADVANCED") return isTamil ? "மேம்பட்ட நிலை" : "Advanced";
//   return norm ? norm.charAt(0).toUpperCase() + norm.slice(1).toLowerCase() : (isTamil ? "தொடக்கநிலை" : "Beginner");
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

// export default function LanguageManagement({
//   initialLanguages = null,
//   onRefreshParent = null,
//   availableLinguists = [],
// }) {
//   const { t, isTamil } = useLanguage();

//   // Data State
//   const [loading, setLoading] = useState(!initialLanguages);
//   const [fetchError, setFetchError] = useState("");
//   const [rawLanguages, setRawLanguages] = useState(initialLanguages || []);
//   const [rawDecks, setRawDecks] = useState([]);
//   const [rawSessions, setRawSessions] = useState([]);
//   const [rawLinguists, setRawLinguists] = useState([]);

//   // Search, Filter & Sort State
//   const [searchQuery, setSearchQuery] = useState("");
//   const [difficultyFilter, setDifficultyFilter] = useState("ALL"); // ALL, BEGINNER, INTERMEDIATE, ADVANCED
//   const [assignmentFilter, setAssignmentFilter] = useState("ALL"); // ALL, ASSIGNED, UNASSIGNED
//   const [showFilterDropdown, setShowFilterDropdown] = useState(false);
//   const [sortBy, setSortBy] = useState("name_asc"); // name_asc, name_desc, newest, oldest, difficulty

//   // Active Menu & Modal / Drawer State
//   const [activeActionMenuTrackId, setActiveActionMenuTrackId] = useState(null);
//   const [selectedTrackForDrawer, setSelectedTrackForDrawer] = useState(null);
//   const [drawerOpen, setDrawerOpen] = useState(false);

//   // Add Language Modal State
//   const [showAddModal, setShowAddModal] = useState(false);
//   const [newLangName, setNewLangName] = useState("");
//   const [newLangIso, setNewLangIso] = useState("");
//   const [newLangLevel, setNewLangLevel] = useState("BEGINNER");
//   const [newLangDesc, setNewLangDesc] = useState("");
//   const [addModalSubmitting, setAddModalSubmitting] = useState(false);
//   const [addModalError, setAddModalError] = useState("");
//   const [addModalSuccess, setAddModalSuccess] = useState("");

//   // Assign Linguist Modal State
//   const [showAssignModal, setShowAssignModal] = useState(false);
//   const [assignTrack, setAssignTrack] = useState(null);
//   const [selectedLinguistId, setSelectedLinguistId] = useState("");
//   const [assignModalSubmitting, setAssignModalSubmitting] = useState(false);
//   const [assignModalError, setAssignModalError] = useState("");
//   const [assignModalSuccess, setAssignModalSuccess] = useState("");

//   // Delete Language Track State
//   const [deleteSubmitting, setDeleteSubmitting] = useState(false);
//   const [deleteError, setDeleteError] = useState("");

//   const filterRef = useRef(null);
//   const searchInputRef = useRef(null);

//   // Close filter dropdown and action menus on outside click
//   useEffect(() => {
//     const handleClickOutside = (e) => {
//       if (filterRef.current && !filterRef.current.contains(e.target)) {
//         setShowFilterDropdown(false);
//       }
//       if (!e.target.closest(".lang-actions-cell")) {
//         setActiveActionMenuTrackId(null);
//       }
//     };
//     document.addEventListener("mousedown", handleClickOutside);
//     return () => document.removeEventListener("mousedown", handleClickOutside);
//   }, []);

//   // Close drawer and modals on ESC key
//   useEffect(() => {
//     const handleKeyDown = (e) => {
//       if (e.key === "Escape") {
//         setDrawerOpen(false);
//         setShowAddModal(false);
//         setShowAssignModal(false);
//         setShowFilterDropdown(false);
//         setActiveActionMenuTrackId(null);
//       }
//     };
//     window.addEventListener("keydown", handleKeyDown);
//     return () => window.removeEventListener("keydown", handleKeyDown);
//   }, []);

//   // Fetch real data from backend
//   const loadPlatformData = async () => {
//     setLoading(true);
//     setFetchError("");
//     setDeleteError("");

//     try {
//       const [langRes, deckRes, sessRes, linguistRes] = await Promise.all([
//         api.get("/languages").catch(() => ({ data: [] })),
//         api.get("/decks").catch(() => ({ data: [] })),
//         api.get("/study").catch(() => api.get("/study/sessions").catch(() => ({ data: [] }))),
//         api.get("/auth/linguists").catch(() => ({ data: [] })),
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
//       const linguistList = Array.isArray(linguistRes.data)
//         ? linguistRes.data
//         : linguistRes.data?.linguists || linguistRes.data?.users || [];

//       setRawLanguages(langList);
//       setRawDecks(deckList);
//       setRawSessions(sessList);
//       setRawLinguists(linguistList);
//     } catch (err) {
//       console.warn("Language management fetch error:", err);
//       setFetchError(
//         isTamil
//           ? "மொழிகளை ஏற்ற முடியவில்லை. பிணைய இணைப்பைச் சரிபார்க்கவும்."
//           : "Unable to load languages. Please check your network connection."
//       );
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     loadPlatformData();
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, []);

//   // Load ALL registered linguists directly from the backend.
//   // Do not derive this list from language tracks, decks, or study sessions,
//   // because a registered linguist may not have been assigned yet.
//   const realLinguists = useMemo(() => {
//     const linguistsMap = new Map();

//     rawLinguists.forEach((u) => {
//       if (!u) return;

//       const role = String(u.role || "").toUpperCase();
//       if (!role.includes("LINGUIST")) return;

//       const id = u.id ?? u.userId;
//       const username = u.username || u.userName;
//       if (id == null && !username) return;

//       const key = String(id ?? username);
//       linguistsMap.set(key, {
//         id,
//         username: username || `linguist-${id}`,
//         fullName: u.fullName || u.username || `Linguist ${id}`,
//         email: u.email || "",
//         role: "LINGUIST",
//       });
//     });

//     // Parent-provided linguists are only used when the direct backend
//     // endpoint has not returned anything yet. They are still filtered by role.
//     if (linguistsMap.size === 0 && Array.isArray(availableLinguists)) {
//       availableLinguists.forEach((u) => {
//         if (!u) return;
//         const role = String(u.role || "").toUpperCase();
//         if (!role.includes("LINGUIST")) return;

//         const id = u.id ?? u.userId;
//         const username = u.username || u.userName;
//         if (id == null && !username) return;

//         const key = String(id ?? username);
//         linguistsMap.set(key, {
//           id,
//           username: username || `linguist-${id}`,
//           fullName: u.fullName || u.username || `Linguist ${id}`,
//           email: u.email || "",
//           role: "LINGUIST",
//         });
//       });
//     }

//     return Array.from(linguistsMap.values()).sort((a, b) =>
//       String(a.fullName || a.username).localeCompare(String(b.fullName || b.username))
//     );
//   }, [rawLinguists, availableLinguists]);

//   // Compute Real Statistics Counts from actual language records
//   const totalLanguagesCount = rawLanguages.length;
//   const beginnerCount = rawLanguages.filter(
//     (l) => normalizeLevel(l.proficiencyLevel || l.difficultyLevel || l.level) === "BEGINNER"
//   ).length;
//   const intermediateCount = rawLanguages.filter(
//     (l) => normalizeLevel(l.proficiencyLevel || l.difficultyLevel || l.level) === "INTERMEDIATE"
//   ).length;
//   const advancedCount = rawLanguages.filter(
//     (l) => normalizeLevel(l.proficiencyLevel || l.difficultyLevel || l.level) === "ADVANCED"
//   ).length;

//   // Staggered animated numbers from 0 to real value
//   const [animatedStats, setAnimatedStats] = useState({
//     totalLanguages: 0,
//     beginner: 0,
//     intermediate: 0,
//     advanced: 0,
//   });

//   useEffect(() => {
//     if (loading) return;
//     const start = performance.now();
//     const duration = 1000;

//     const animate = (time) => {
//       const elapsed = time - start;
//       const progress = Math.min(elapsed / duration, 1);
//       const ease = 1 - Math.pow(1 - progress, 3);

//       setAnimatedStats({
//         totalLanguages: Math.round(ease * totalLanguagesCount),
//         beginner: Math.round(ease * beginnerCount),
//         intermediate: Math.round(ease * intermediateCount),
//         advanced: Math.round(ease * advancedCount),
//       });

//       if (progress < 1) {
//         requestAnimationFrame(animate);
//       }
//     };

//     const handle = requestAnimationFrame(animate);
//     return () => cancelAnimationFrame(handle);
//   }, [loading, totalLanguagesCount, beginnerCount, intermediateCount, advancedCount]);

//   // Search & Filter Pipeline
//   const filteredLanguages = useMemo(() => {
//     return rawLanguages.filter((track) => {
//       const level = normalizeLevel(track.proficiencyLevel || track.difficultyLevel || track.level);
//       const linguist = track.user || track.linguist;

//       // Difficulty filter
//       if (difficultyFilter !== "ALL" && level !== difficultyFilter) {
//         return false;
//       }

//       // Assignment filter
//       if (assignmentFilter === "ASSIGNED" && !linguist) {
//         return false;
//       }
//       if (assignmentFilter === "UNASSIGNED" && linguist) {
//         return false;
//       }

//       // Search query filter (Language name, ISO code, difficulty level, description, assigned linguist)
//       if (searchQuery.trim()) {
//         const q = searchQuery.toLowerCase().trim();
//         const name = (track.languageName || track.name || "").toLowerCase();
//         const iso = (track.isoCode || "").toLowerCase();
//         const desc = (track.description || "").toLowerCase();
//         const lvlStr = level.toLowerCase();
//         const linguistName = (linguist?.fullName || linguist?.username || "").toLowerCase();

//         const matchesName = name.includes(q);
//         const matchesIso = iso.includes(q);
//         const matchesDesc = desc.includes(q);
//         const matchesLevel = lvlStr.includes(q);
//         const matchesLinguist = linguistName.includes(q);

//         if (!matchesName && !matchesIso && !matchesDesc && !matchesLevel && !matchesLinguist) {
//           return false;
//         }
//       }

//       return true;
//     });
//   }, [rawLanguages, difficultyFilter, assignmentFilter, searchQuery]);

//   // Sorting Pipeline
//   const sortedLanguages = useMemo(() => {
//     const list = [...filteredLanguages];

//     if (sortBy === "name_asc") {
//       list.sort((a, b) => {
//         const nA = a.languageName || a.name || "";
//         const nB = b.languageName || b.name || "";
//         return nA.localeCompare(nB);
//       });
//     } else if (sortBy === "name_desc") {
//       list.sort((a, b) => {
//         const nA = a.languageName || a.name || "";
//         const nB = b.languageName || b.name || "";
//         return nB.localeCompare(nA);
//       });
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
//     } else if (sortBy === "difficulty") {
//       const order = { BEGINNER: 1, INTERMEDIATE: 2, ADVANCED: 3 };
//       list.sort((a, b) => {
//         const lA = order[normalizeLevel(a.proficiencyLevel || a.difficultyLevel || a.level)] || 4;
//         const lB = order[normalizeLevel(b.proficiencyLevel || b.difficultyLevel || b.level)] || 4;
//         return lA - lB;
//       });
//     }

//     return list;
//   }, [filteredLanguages, sortBy]);

//   // Handle Add Language Form Submission
//   const handleCreateTrack = async (e) => {
//     e.preventDefault();
//     if (!newLangName.trim() || !newLangIso.trim()) {
//       setAddModalError(
//         isTamil
//           ? "மொழியின் பெயர் மற்றும் ISO குறியீடு இரண்டும் தேவை."
//           : "Both Language Name and ISO Code are required."
//       );
//       return;
//     }

//     setAddModalSubmitting(true);
//     setAddModalError("");
//     setAddModalSuccess("");

//     try {
//       await api.post("/languages", {
//         languageName: newLangName.trim(),
//         name: newLangName.trim(),
//         isoCode: newLangIso.trim().toLowerCase(),
//         proficiencyLevel: newLangLevel,
//         difficultyLevel: newLangLevel,
//         description: newLangDesc.trim(),
//       });

//       setAddModalSuccess(
//         isTamil
//           ? "மொழிப் பாடத்திட்டம் வெற்றிகரமாக உருவாக்கப்பட்டது."
//           : "Language track created successfully."
//       );
//       setNewLangName("");
//       setNewLangIso("");
//       setNewLangDesc("");

//       // Refetch languages immediately
//       await loadPlatformData();
//       if (onRefreshParent) onRefreshParent();

//       setTimeout(() => {
//         setAddModalSuccess("");
//         setShowAddModal(false);
//       }, 1100);
//     } catch (err) {
//       setAddModalError(
//         err?.response?.data?.message ||
//           (isTamil
//             ? "மொழிப் பாடத்திட்டத்தை உருவாக்க முடியவில்லை. உங்கள் உள்ளீடுகளைச் சரிபார்க்கவும்."
//             : "Failed to create language track. Please verify your inputs.")
//       );
//     } finally {
//       setAddModalSubmitting(false);
//     }
//   };

//   // Handle Assign Linguist Submission
//   const handleAssignLinguist = async (e) => {
//     e.preventDefault();
//     if (!assignTrack || !selectedLinguistId) {
//       setAssignModalError(
//         isTamil
//           ? "ஒதுக்குவதற்கு ஒரு மொழி ஆசிரியரைத் தேர்ந்தெடுக்கவும்."
//           : "Please select a linguist to assign."
//       );
//       return;
//     }

//     setAssignModalSubmitting(true);
//     setAssignModalError("");
//     setAssignModalSuccess("");

//     try {
//       const trackId = assignTrack.id;
//       await api.post(`/languages/${trackId}/assign/${selectedLinguistId}`);

//       setAssignModalSuccess(
//         isTamil
//           ? "மொழி ஆசிரியர் வெற்றிகரமாக ஒதுக்கப்பட்டார்."
//           : "Linguist assigned successfully."
//       );

//       // Refetch languages immediately so table shows updated linguist
//       await loadPlatformData();
//       if (onRefreshParent) onRefreshParent();

//       // Update drawer if opened on the same track
//       setSelectedTrackForDrawer((prev) => {
//         if (prev && prev.id === trackId) {
//           const found = realLinguists.find((l) => String(l.id) === String(selectedLinguistId));
//           return {
//             ...prev,
//             user: found || { id: selectedLinguistId, username: `Linguist #${selectedLinguistId}` },
//             linguist: found || { id: selectedLinguistId, username: `Linguist #${selectedLinguistId}` },
//           };
//         }
//         return prev;
//       });

//       setTimeout(() => {
//         setAssignModalSuccess("");
//         setShowAssignModal(false);
//         setAssignTrack(null);
//         setSelectedLinguistId("");
//       }, 1100);
//     } catch (err) {
//       setAssignModalError(
//         err?.response?.data?.message ||
//           (isTamil
//             ? "மொழி ஆசிரியரை ஒதுக்க முடியவில்லை. மீண்டும் முயற்சிக்கவும்."
//             : "Failed to assign linguist. Please try again.")
//       );
//     } finally {
//       setAssignModalSubmitting(false);
//     }
//   };

//   // Delete a language track using the backend REST API.
//   const handleDeleteTrack = async (track) => {
//     if (!track?.id || deleteSubmitting) return;

//     const languageName = track.languageName || track.name || "this language";

//     const confirmed = window.confirm(
//       isTamil
//         ? `இந்த "${languageName}" மொழிப் பாடத்திட்டத்தை நீக்க விரும்புகிறீர்களா? இந்த செயலை மீட்டெடுக்க முடியாது.`
//         : `Delete the "${languageName}" language track? This action cannot be undone.`
//     );

//     if (!confirmed) return;

//     setDeleteSubmitting(true);
//     setDeleteError("");

//     try {
//       await api.delete(`/languages/${track.id}`);

//       // Close any UI currently showing the deleted track.
//       setDrawerOpen(false);
//       setSelectedTrackForDrawer(null);
//       setActiveActionMenuTrackId(null);

//       // Reload from the backend so the KPI/table data stay real.
//       await loadPlatformData();

//       if (onRefreshParent) onRefreshParent();
//     } catch (err) {
//       console.error("Language track delete error:", err);

//       const message =
//         err?.response?.data?.message ||
//         err?.response?.data?.error ||
//         (isTamil
//           ? "மொழிப் பாடத்திட்டத்தை நீக்க முடியவில்லை. இந்த மொழியுடன் தொடர்புடைய தரவை முதலில் சரிபார்க்கவும்."
//           : "Unable to delete this language track. Check whether related data is preventing deletion.");

//       setDeleteError(message);
//       setActiveActionMenuTrackId(null);
//     } finally {
//       setDeleteSubmitting(false);
//     }
//   };

//   // Open Drawer for a specific language track
//   const handleOpenDrawer = (track) => {
//     setSelectedTrackForDrawer(track);
//     setDrawerOpen(true);
//     setActiveActionMenuTrackId(null);
//   };

//   // Open Assign Linguist Modal for a specific language track
//   const handleOpenAssignModal = (track) => {
//     // Always close the details drawer first.
//     // Otherwise the drawer can remain visible behind/in front of the
//     // Assign Linguist modal depending on the CSS stacking order.
//     setDrawerOpen(false);
//     setSelectedTrackForDrawer(null);

//     setAssignTrack(track);
//     const existingLinguist = track?.user || track?.linguist;
//     setSelectedLinguistId(
//       existingLinguist ? String(existingLinguist.id || "") : ""
//     );
//     setAssignModalError("");
//     setAssignModalSuccess("");
//     setActiveActionMenuTrackId(null);
//     setShowAssignModal(true);
//   };

//   // Count active filters
//   const activeFiltersCount = (difficultyFilter !== "ALL" ? 1 : 0) + (assignmentFilter !== "ALL" ? 1 : 0);

//   // Clear all filters
//   const handleClearFilters = () => {
//     setSearchQuery("");
//     setDifficultyFilter("ALL");
//     setAssignmentFilter("ALL");
//   };

//   return (
//     <div className="admin-languages-page">
//       {/* ====================================================================
//           3. PAGE HEADER & 4. HEADER ANIMATION
//           ==================================================================== */}
//       <header className="lang-mgmt-header">
//         <div className="lang-mgmt-title-group">
//           <div className="lang-mgmt-eyebrow">
//             <span className="lang-mgmt-eyebrow-dot" />
//             {isTamil ? "நிர்வாகம் · பாடத்திட்ட கட்டமைப்பு" : "ADMINISTRATION · CURRICULUM ARCHITECTURE"}
//           </div>
//           <h1 className="lang-mgmt-title">{isTamil ? "மொழிகள்" : "Languages"}</h1>
//           <p className="lang-mgmt-subtitle">
//             {isTamil
//               ? "மொழிப் பாடத்திட்டங்கள், சிரம நிலைகள், ISO குறியீடுகள் மற்றும் ஒதுக்கப்பட்ட மொழி ஆசிரியர்களை நிர்வகிக்கவும்."
//               : "Manage language tracks, difficulty levels, ISO codes, and assigned linguists."}
//           </p>
//         </div>

//         <div className="lang-mgmt-controls">
//           {/* 8. Search Field */}
//           <div className="lang-mgmt-search-box">
//             <svg
//               className="lang-mgmt-search-icon"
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
//               className="lang-mgmt-search-input"
//               placeholder={isTamil ? "மொழிகள், ISO குறியீடு, ஆசிரியரைத் தேடுங்கள்..." : "Search languages, ISO code, linguist..."}
//               value={searchQuery}
//               onChange={(e) => setSearchQuery(e.target.value)}
//               aria-label={isTamil ? "மொழிகள், ISO குறியீடு, ஆசிரியரைத் தேடுங்கள்" : "Search languages, ISO code, linguist"}
//             />
//             {searchQuery && (
//               <button
//                 type="button"
//                 className="lang-mgmt-search-clear"
//                 onClick={() => setSearchQuery("")}
//                 aria-label={isTamil ? "தேடலை அழிக்கவும்" : "Clear search"}
//               >
//                 ✕
//               </button>
//             )}
//           </div>

//           {/* 18. Add Language Button */}
//           <button
//             type="button"
//             className="lang-btn-primary"
//             onClick={() => {
//               setAddModalError("");
//               setAddModalSuccess("");
//               setShowAddModal(true);
//             }}
//             aria-label={isTamil ? "மொழி சேர்க்க" : "Add Language"}
//           >
//             <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
//               <line x1="12" y1="5" x2="12" y2="19" />
//               <line x1="5" y1="12" x2="19" y2="12" />
//             </svg>
//             <span>{isTamil ? "+ மொழி சேர்க்க" : "+ Add Language"}</span>
//           </button>
//         </div>
//       </header>

//       {/* 36. Error State Banner */}
//       {deleteError && (
//         <div className="lang-error-banner" role="alert">
//           <div className="lang-error-content">
//             <span className="lang-error-icon">⚠️</span>
//             <span>{deleteError}</span>
//           </div>
//           <button
//             type="button"
//             className="lang-btn-glass-sm"
//             onClick={() => setDeleteError("")}
//           >
//             {isTamil ? "மூடு" : "Dismiss"}
//           </button>
//         </div>
//       )}

//       {fetchError && (
//         <div className="lang-error-banner" role="alert">
//           <div className="lang-error-content">
//             <span className="lang-error-icon">⚠️</span>
//             <span>{fetchError}</span>
//           </div>
//           <button
//             type="button"
//             className="lang-btn-glass-sm"
//             onClick={loadPlatformData}
//           >
//             {isTamil ? "மீண்டும் முயற்சி செய்க" : "Retry"}
//           </button>
//         </div>
//       )}

//       {/* ====================================================================
//           5. & 6. & 7. LANGUAGE STATISTICS (4 PREMIUM CARDS)
//           ==================================================================== */}
//       <section className="lang-stats-grid" aria-label={isTamil ? "மொழி இயங்குதள புள்ளிவிவரங்கள்" : "Language Platform Statistics"}>
//         {/* Card 1: Total Languages (Purple Accent) */}
//         <div
//           className="lang-stat-card purple"
//           style={{ animation: "langCardEntrance 0.5s ease-out 100ms both" }}
//         >
//           <div className="lang-stat-glow" aria-hidden="true" />
//           <div className="lang-stat-top">
//             <div className="lang-stat-icon-box" aria-hidden="true">
//               <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//                 <circle cx="12" cy="12" r="10" />
//                 <line x1="2" y1="12" x2="22" y2="12" />
//                 <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
//               </svg>
//             </div>
//             <span className="lang-stat-pill">{isTamil ? "இயங்குதளத்தில் செயலில்" : "Platform Active"}</span>
//           </div>
//           <div className="lang-stat-info">
//             <span className="lang-stat-label">{isTamil ? "மொத்த மொழிகள்" : "Total Languages"}</span>
//             <strong className="lang-stat-number">
//               {loading ? "—" : animatedStats.totalLanguages.toLocaleString()}
//             </strong>
//             <p className="lang-stat-subtext">
//               {isTamil ? "தரவுத்தளத்தில் உள்ள செயலில் கற்றல் தடங்கள்" : "Active learning tracks in database"}
//             </p>
//           </div>
//         </div>

//         {/* Card 2: Beginner (Teal Accent) */}
//         <div
//           className="lang-stat-card teal"
//           style={{ animation: "langCardEntrance 0.5s ease-out 200ms both" }}
//         >
//           <div className="lang-stat-glow" aria-hidden="true" />
//           <div className="lang-stat-top">
//             <div className="lang-stat-icon-box" aria-hidden="true">
//               <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//                 <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
//               </svg>
//             </div>
//             <span className="lang-stat-pill">
//               {totalLanguagesCount > 0
//                 ? `${Math.round((beginnerCount / totalLanguagesCount) * 100)}% ${isTamil ? "பங்கு" : "Share"}`
//                 : "0%"}
//             </span>
//           </div>
//           <div className="lang-stat-info">
//             <span className="lang-stat-label">{isTamil ? "தொடக்கநிலை" : "Beginner"}</span>
//             <strong className="lang-stat-number">
//               {loading ? "—" : animatedStats.beginner.toLocaleString()}
//             </strong>
//             <p className="lang-stat-subtext">
//               {isTamil ? "அடிப்படை சொல்லகராதி தடங்கள்" : "Foundational vocabulary tracks"}
//             </p>
//           </div>
//         </div>

//         {/* Card 3: Intermediate (Blue Accent) */}
//         <div
//           className="lang-stat-card blue"
//           style={{ animation: "langCardEntrance 0.5s ease-out 300ms both" }}
//         >
//           <div className="lang-stat-glow" aria-hidden="true" />
//           <div className="lang-stat-top">
//             <div className="lang-stat-icon-box" aria-hidden="true">
//               <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//                 <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
//               </svg>
//             </div>
//             <span className="lang-stat-pill">
//               {totalLanguagesCount > 0
//                 ? `${Math.round((intermediateCount / totalLanguagesCount) * 100)}% ${isTamil ? "பங்கு" : "Share"}`
//                 : "0%"}
//             </span>
//           </div>
//           <div className="lang-stat-info">
//             <span className="lang-stat-label">{isTamil ? "இடைநிலை" : "Intermediate"}</span>
//             <strong className="lang-stat-number">
//               {loading ? "—" : animatedStats.intermediate.toLocaleString()}
//             </strong>
//             <p className="lang-stat-subtext">
//               {isTamil ? "உரையாடல் சரள தொகுதிகள்" : "Conversational fluency modules"}
//             </p>
//           </div>
//         </div>

//         {/* Card 4: Advanced (Cyan Accent) */}
//         <div
//           className="lang-stat-card cyan"
//           style={{ animation: "langCardEntrance 0.5s ease-out 400ms both" }}
//         >
//           <div className="lang-stat-glow" aria-hidden="true" />
//           <div className="lang-stat-top">
//             <div className="lang-stat-icon-box" aria-hidden="true">
//               <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//                 <circle cx="12" cy="8" r="7" />
//                 <polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88" />
//               </svg>
//             </div>
//             <span className="lang-stat-pill">
//               {totalLanguagesCount > 0
//                 ? `${Math.round((advancedCount / totalLanguagesCount) * 100)}% ${isTamil ? "பங்கு" : "Share"}`
//                 : "0%"}
//             </span>
//           </div>
//           <div className="lang-stat-info">
//             <span className="lang-stat-label">{isTamil ? "மேம்பட்ட நிலை" : "Advanced"}</span>
//             <strong className="lang-stat-number">
//               {loading ? "—" : animatedStats.advanced.toLocaleString()}
//             </strong>
//             <p className="lang-stat-subtext">
//               {isTamil ? "முழுத் தேர்ச்சி மற்றும் சிக்கலான வெளிப்பாடுகள்" : "Mastery & complex expressions"}
//             </p>
//           </div>
//         </div>
//       </section>

//       {/* ====================================================================
//           10. LANGUAGE TRACK TABLE
//           ==================================================================== */}
//       <section className="lang-mgmt-table-card" aria-label={isTamil ? "மொழிப் பாடத்திட்டங்கள் மேலாண்மை அட்டவணை" : "Language Tracks Management Table"}>
//         {/* Table Top Toolbar */}
//         <div className="lang-table-top-bar">
//           <div className="lang-table-title-area">
//             <h2 className="lang-table-title">{isTamil ? "மொழிப் பாடத்திட்டங்கள்" : "Language Tracks"}</h2>
//             <span className="lang-table-count-badge">
//               {sortedLanguages.length} {sortedLanguages.length === 1 ? (isTamil ? "தடம்" : "track") : (isTamil ? "தடங்கள்" : "tracks")}
//             </span>
//           </div>

//           <div className="lang-table-actions-bar">
//             {/* 9. Filter Button & Popover */}
//             <div style={{ position: "relative" }} ref={filterRef}>
//               <button
//                 type="button"
//                 className={`lang-btn-glass ${activeFiltersCount > 0 ? "active-filter" : ""}`}
//                 onClick={() => setShowFilterDropdown(!showFilterDropdown)}
//                 aria-label={isTamil ? "மொழிப் பாடத்திட்டங்களை வடிகட்டவும்" : "Filter Language Tracks"}
//                 aria-expanded={showFilterDropdown}
//               >
//                 <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//                   <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
//                 </svg>
//                 <span>{isTamil ? "வடிகட்டி" : "Filter"}</span>
//                 {activeFiltersCount > 0 && (
//                   <span className="lang-filter-badge">{activeFiltersCount}</span>
//                 )}
//               </button>

//               {showFilterDropdown && (
//                 <div className="lang-filter-popover" role="menu">
//                   <div className="lang-filter-header">{isTamil ? "சிரம நிலை" : "Difficulty Level"}</div>
//                   {[
//                     { key: "ALL", label: isTamil ? "அனைத்து நிலைகளும்" : "All Difficulties" },
//                     { key: "BEGINNER", label: isTamil ? "தொடக்கநிலை" : "Beginner" },
//                     { key: "INTERMEDIATE", label: isTamil ? "இடைநிலை" : "Intermediate" },
//                     { key: "ADVANCED", label: isTamil ? "மேம்பட்ட நிலை" : "Advanced" },
//                   ].map((item) => (
//                     <button
//                       key={item.key}
//                       type="button"
//                       className={`lang-filter-option ${difficultyFilter === item.key ? "selected" : ""}`}
//                       onClick={() => setDifficultyFilter(item.key)}
//                       role="menuitem"
//                     >
//                       <span>{item.label}</span>
//                       {difficultyFilter === item.key && <span className="lang-filter-check">✓</span>}
//                     </button>
//                   ))}

//                   <div className="lang-filter-header" style={{ marginTop: "8px" }}>
//                     {isTamil ? "மொழி ஆசிரியர் ஒதுக்கீடு" : "Linguist Assignment"}
//                   </div>
//                   {[
//                     { key: "ALL", label: isTamil ? "அனைத்து தடங்களும்" : "All Tracks" },
//                     { key: "ASSIGNED", label: isTamil ? "ஒதுக்கப்பட்டது" : "Assigned" },
//                     { key: "UNASSIGNED", label: isTamil ? "ஒதுக்கப்படாதது" : "Unassigned" },
//                   ].map((item) => (
//                     <button
//                       key={item.key}
//                       type="button"
//                       className={`lang-filter-option ${assignmentFilter === item.key ? "selected" : ""}`}
//                       onClick={() => setAssignmentFilter(item.key)}
//                       role="menuitem"
//                     >
//                       <span>{item.label}</span>
//                       {assignmentFilter === item.key && <span className="lang-filter-check">✓</span>}
//                     </button>
//                   ))}

//                   {activeFiltersCount > 0 && (
//                     <button
//                       type="button"
//                       className="lang-filter-reset-btn"
//                       onClick={handleClearFilters}
//                     >
//                       {isTamil ? "வடிகட்டிகளை மீட்டமை" : "Reset Filters"}
//                     </button>
//                   )}
//                 </div>
//               )}
//             </div>

//             {/* 34. Sort Dropdown */}
//             <div className="lang-sort-select-wrapper">
//               <select
//                 className="lang-sort-select"
//                 value={sortBy}
//                 onChange={(e) => setSortBy(e.target.value)}
//                 aria-label={isTamil ? "மொழிப் பாடத்திட்டங்களை வரிசைப்படுத்து" : "Sort language tracks"}
//               >
//                 <option value="name_asc">{isTamil ? "பெயர் A — Z" : "Name A — Z"}</option>
//                 <option value="name_desc">{isTamil ? "பெயர் Z — A" : "Name Z — A"}</option>
//                 <option value="newest">{isTamil ? "புதியவை முதலில்" : "Newest First"}</option>
//                 <option value="oldest">{isTamil ? "பழையவை முதலில்" : "Oldest First"}</option>
//                 <option value="difficulty">{isTamil ? "சிரம நிலை" : "Difficulty Level"}</option>
//               </select>
//               <span className="lang-sort-chevron">▾</span>
//             </div>
//           </div>
//         </div>

//         {/* 35. Loading State: Skeleton shimmer */}
//         {loading ? (
//           <div className="lang-skeleton-table-wrapper" aria-busy="true">
//             <div className="lang-skeleton-row" />
//             <div className="lang-skeleton-row" />
//             <div className="lang-skeleton-row" />
//             <div className="lang-skeleton-row" />
//             <div className="lang-skeleton-row" />
//           </div>
//         ) : rawLanguages.length === 0 ? (
//           /* 37. Empty State: No Language Tracks Yet */
//           <div className="lang-empty-state">
//             <div className="lang-empty-icon" aria-hidden="true">🌐</div>
//             <h3 className="lang-empty-title">{isTamil ? "இன்னும் மொழிப் பாடத்திட்டங்கள் இல்லை" : "No Language Tracks Yet"}</h3>
//             <p className="lang-empty-desc">
//               {isTamil ? "தொடங்க உங்கள் முதல் மொழிப் பாடத்திட்டத்தை உருவாக்கவும்." : "Create your first language track to get started."}
//             </p>
//             <button
//               type="button"
//               className="lang-btn-primary"
//               onClick={() => {
//                 setAddModalError("");
//                 setAddModalSuccess("");
//                 setShowAddModal(true);
//               }}
//             >
//               {isTamil ? "+ மொழி சேர்க்க" : "+ Add Language"}
//             </button>
//           </div>
//         ) : sortedLanguages.length === 0 ? (
//           /* 38. Search Empty State: No Tracks Found */
//           <div className="lang-empty-state">
//             <div className="lang-empty-icon" aria-hidden="true">🔍</div>
//             <h3 className="lang-empty-title">{isTamil ? "மொழிப் பாடத்திட்டங்கள் எதுவும் கிடைக்கவில்லை" : "No Language Tracks Found"}</h3>
//             <p className="lang-empty-desc">
//               {isTamil ? "உங்கள் தேடல் அல்லது வடிகட்டிகளை மாற்றியமைக்க முயற்சிக்கவும்." : "Try adjusting your search or filters."}
//             </p>
//             <button
//               type="button"
//               className="lang-btn-glass"
//               onClick={handleClearFilters}
//             >
//               {isTamil ? "வடிகட்டிகளை அழிக்கவும்" : "Clear Filters"}
//             </button>
//           </div>
//         ) : (
//           /* 10. Premium Glass Table */
//           <div className="lang-table-scroll-container">
//             <table className="lang-premium-table">
//               <thead>
//                 <tr>
//                   <th scope="col" style={{ width: "22%" }}>{isTamil ? "மொழி" : "Language"}</th>
//                   <th scope="col" style={{ width: "12%" }}>{isTamil ? "ISO குறியீடு" : "ISO Code"}</th>
//                   <th scope="col" style={{ width: "14%" }}>{isTamil ? "நிலை" : "Level"}</th>
//                   <th scope="col" style={{ width: "22%" }}>{isTamil ? "விளக்கம்" : "Description"}</th>
//                   <th scope="col" style={{ width: "15%" }}>{isTamil ? "மொழி ஆசிரியர்" : "Linguist"}</th>
//                   <th scope="col" style={{ width: "10%" }}>{isTamil ? "உருவாக்கப்பட்ட தேதி" : "Created Date"}</th>
//                   <th scope="col" style={{ width: "5%", textAlign: "right" }}>{isTamil ? "செயல்கள்" : "Actions"}</th>
//                 </tr>
//               </thead>
//               <tbody>
//                 {sortedLanguages.map((track, idx) => {
//                   const name = track.languageName || track.name || "Untitled Track";
//                   const iso = (track.isoCode || "").toUpperCase();
//                   const flag = getLanguageFlag(track.isoCode, name);
//                   const level = normalizeLevel(track.proficiencyLevel || track.difficultyLevel || track.level);
//                   const linguist = track.user || track.linguist;
//                   const linguistName = linguist?.fullName || linguist?.username || null;
//                   const formattedDate = formatDisplayDate(track.createdAt);
//                   const isMenuOpen = activeActionMenuTrackId === track.id;

//                   return (
//                     <tr
//                       key={track.id || `${name}-${idx}`}
//                       className="lang-table-row"
//                       style={{ animationDelay: `${idx * 40}ms` }}
//                       onClick={() => handleOpenDrawer(track)}
//                     >
//                       {/* 11. Language Name & Flag */}
//                       <td>
//                         <div className="lang-cell-identity">
//                           <span className="lang-flag-badge" aria-hidden="true">{flag}</span>
//                           <div className="lang-names">
//                             <strong className="lang-name-primary">{name}</strong>
//                           </div>
//                         </div>
//                       </td>

//                       {/* 12. ISO Code */}
//                       <td>
//                         <span className="lang-iso-badge">
//                           ISO: {iso || "EN"}
//                         </span>
//                       </td>

//                       {/* 13. Difficulty Badge */}
//                       <td>
//                         <span className={`lang-level-pill ${level.toLowerCase()}`}>
//                           <span className="lang-level-dot" />
//                           {formatLevelDisplay(level, isTamil)}
//                         </span>
//                       </td>

//                       {/* 14. Description with Clamping */}
//                       <td>
//                         <p className="lang-desc-text" title={track.description || ""}>
//                           {track.description || "—"}
//                         </p>
//                       </td>

//                       {/* 15. & 23. & 30. Linguist Column */}
//                       <td onClick={(e) => e.stopPropagation()}>
//                         {linguistName ? (
//                           <div className="lang-linguist-assigned">
//                             <span className="lang-linguist-dot" aria-hidden="true" />
//                             <span className="lang-linguist-name" title={linguistName}>
//                               {linguistName}
//                             </span>
//                           </div>
//                         ) : (
//                           <div className="lang-linguist-unassigned">
//                             <span className="lang-unassigned-label">{isTamil ? "மொழி ஆசிரியர் ஒதுக்கப்படவில்லை" : "No Linguist Assigned"}</span>
//                             <button
//                               type="button"
//                               className="lang-assign-inline-btn"
//                               onClick={() => handleOpenAssignModal(track)}
//                               title={isTamil ? "மொழி ஆசிரியர் ஒதுக்கவும்" : "Assign Linguist"}
//                             >
//                               {isTamil ? "மொழி ஆசிரியர் ஒதுக்கவும்" : "Assign Linguist"}
//                             </button>
//                           </div>
//                         )}
//                       </td>

//                       {/* 16. Created Date */}
//                       <td>
//                         <span className="lang-date-text">{formattedDate}</span>
//                       </td>

//                       {/* 17. Action Menu */}
//                       <td className="lang-actions-cell" onClick={(e) => e.stopPropagation()}>
//                         <button
//                           type="button"
//                           className="lang-row-action-btn"
//                           onClick={() =>
//                             setActiveActionMenuTrackId(isMenuOpen ? null : track.id)
//                           }
//                           aria-label={isTamil ? `${name} செயல்கள்` : `Actions for ${name}`}
//                           aria-expanded={isMenuOpen}
//                         >
//                           •••
//                         </button>

//                         {isMenuOpen && (
//                           <div className="lang-action-dropdown-menu" role="menu">
//                             <button
//                               type="button"
//                               className="lang-action-dropdown-item"
//                               onClick={() => handleOpenDrawer(track)}
//                               role="menuitem"
//                             >
//                               <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
//                                 <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
//                                 <circle cx="12" cy="12" r="3" />
//                               </svg>
//                               <span>{isTamil ? "விவரங்களைக் காண்க" : "View Details"}</span>
//                             </button>
//                             <button
//                               type="button"
//                               className="lang-action-dropdown-item"
//                               onClick={() => handleOpenAssignModal(track)}
//                               role="menuitem"
//                             >
//                               <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
//                                 <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
//                                 <circle cx="8.5" cy="7" r="4" />
//                                 <line x1="20" y1="8" x2="20" y2="14" />
//                                 <line x1="23" y1="11" x2="17" y2="11" />
//                               </svg>
//                               <span>{isTamil ? "மொழி ஆசிரியர் ஒதுக்கவும்" : "Assign Linguist"}</span>
//                             </button>

//                             <button
//                               type="button"
//                               className="lang-action-dropdown-item"
//                               onClick={() => handleDeleteTrack(track)}
//                               role="menuitem"
//                               disabled={deleteSubmitting}
//                               style={{ color: "#f87171" }}
//                             >
//                               <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
//                                 <polyline points="3 6 5 6 21 6" />
//                                 <path d="M19 6l-1 14H6L5 6" />
//                                 <path d="M10 11v5M14 11v5" />
//                                 <path d="M9 6V4h6v2" />
//                               </svg>
//                               <span>{isTamil ? "மொழியை நீக்கவும்" : "Delete Language"}</span>
//                             </button>
//                           </div>
//                         )}
//                       </td>
//                     </tr>
//                   );
//                 })}
//               </tbody>
//             </table>
//           </div>
//         )}
//       </section>

//       {/* ====================================================================
//           28. & 29. LANGUAGE DETAILS DRAWER
//           ==================================================================== */}
//       {drawerOpen && selectedTrackForDrawer && (
//         <div
//           className="lang-drawer-backdrop"
//           onClick={() => setDrawerOpen(false)}
//           role="dialog"
//           aria-modal="true"
//           aria-labelledby="drawer-title"
//         >
//           <div className="lang-drawer" onClick={(e) => e.stopPropagation()}>
//             <div className="lang-drawer-header">
//               <h3 id="drawer-title" className="lang-drawer-title">
//                 {isTamil ? "மொழிப் பாடத்திட்ட விவரங்கள்" : "Language Track Details"}
//               </h3>
//               <button
//                 type="button"
//                 className="lang-drawer-close-btn"
//                 onClick={() => setDrawerOpen(false)}
//                 aria-label={isTamil ? "விவரங்கள் பேனலை மூடு" : "Close details drawer"}
//               >
//                 ✕
//               </button>
//             </div>

//             <div className="lang-drawer-content">
//               {/* Profile Card inside Drawer */}
//               <div className="lang-drawer-hero-card">
//                 <div className="lang-drawer-flag">
//                   {getLanguageFlag(selectedTrackForDrawer.isoCode, selectedTrackForDrawer.languageName || selectedTrackForDrawer.name)}
//                 </div>
//                 <h4 className="lang-drawer-lang-name">
//                   {selectedTrackForDrawer.languageName || selectedTrackForDrawer.name}
//                 </h4>
//                 <div className="lang-drawer-hero-badges">
//                   <span className="lang-iso-badge">
//                     ISO: {(selectedTrackForDrawer.isoCode || "EN").toUpperCase()}
//                   </span>
//                   <span className={`lang-level-pill ${normalizeLevel(selectedTrackForDrawer.proficiencyLevel || selectedTrackForDrawer.difficultyLevel || selectedTrackForDrawer.level).toLowerCase()}`}>
//                     <span className="lang-level-dot" />
//                     {formatLevelDisplay(selectedTrackForDrawer.proficiencyLevel || selectedTrackForDrawer.difficultyLevel || selectedTrackForDrawer.level, isTamil)}
//                   </span>
//                 </div>
//               </div>

//               {/* Information Grid */}
//               <div className="lang-drawer-info-grid">
//                 <div className="lang-drawer-info-box">
//                   <span className="lang-drawer-info-label">{isTamil ? "தட எண்" : "Track ID"}</span>
//                   <span className="lang-drawer-info-val">#{selectedTrackForDrawer.id || "—"}</span>
//                 </div>

//                 <div className="lang-drawer-info-box">
//                   <span className="lang-drawer-info-label">{isTamil ? "உருவாக்கப்பட்ட தேதி" : "Created Date"}</span>
//                   <span className="lang-drawer-info-val">{formatDisplayDate(selectedTrackForDrawer.createdAt)}</span>
//                 </div>

//                 <div className="lang-drawer-info-box full-width">
//                   <span className="lang-drawer-info-label">{isTamil ? "விளக்கம்" : "Description"}</span>
//                   <p className="lang-drawer-desc-val">
//                     {selectedTrackForDrawer.description || "—"}
//                   </p>
//                 </div>
//               </div>

//               {/* 30. Linguist Assignment Section inside Drawer */}
//               <div className="lang-drawer-section">
//                 <h5 className="lang-drawer-section-title">{isTamil ? "மொழி ஆசிரியர் ஒதுக்கீடு" : "Linguist Assignment"}</h5>
//                 {selectedTrackForDrawer.user || selectedTrackForDrawer.linguist ? (
//                   <div className="lang-drawer-linguist-card">
//                     <div className="lang-drawer-linguist-info">
//                       <div className="lang-drawer-avatar">
//                         {(
//                           selectedTrackForDrawer.user?.fullName?.[0] ||
//                           selectedTrackForDrawer.user?.username?.[0] ||
//                           selectedTrackForDrawer.linguist?.fullName?.[0] ||
//                           selectedTrackForDrawer.linguist?.username?.[0] ||
//                           "L"
//                         ).toUpperCase()}
//                       </div>
//                       <div>
//                         <div className="lang-drawer-linguist-name">
//                           {selectedTrackForDrawer.user?.fullName ||
//                             selectedTrackForDrawer.user?.username ||
//                             selectedTrackForDrawer.linguist?.fullName ||
//                             selectedTrackForDrawer.linguist?.username}
//                         </div>
//                         <div className="lang-drawer-linguist-role">
//                           {isTamil ? "ஒதுக்கப்பட்ட மொழித் தலைவர்" : "Assigned Language Lead"}
//                         </div>
//                       </div>
//                     </div>
//                     <button
//                       type="button"
//                       className="lang-btn-secondary-sm"
//                       onClick={() => handleOpenAssignModal(selectedTrackForDrawer)}
//                     >
//                       {isTamil ? "மறுஒதுக்கீடு செய்க" : "Reassign"}
//                     </button>
//                   </div>
//                 ) : (
//                   <div className="lang-drawer-unassigned-card">
//                     <div className="lang-drawer-unassigned-msg">
//                       <span className="lang-unassigned-icon">⚠️</span>
//                       <div>
//                         <div style={{ color: "#f87171", fontWeight: 600, fontSize: "0.85rem" }}>
//                           {isTamil ? "மொழி ஆசிரியர் ஒதுக்கப்படவில்லை" : "No Linguist Assigned"}
//                         </div>
//                         <div style={{ color: "#94a3b8", fontSize: "0.75rem" }}>
//                           {isTamil ? "இந்தத் தடத்தை மேற்பார்வையிட மொழி நிபுணரை ஒதுக்குங்கள்." : "Allocate a language specialist to oversee this track."}
//                         </div>
//                       </div>
//                     </div>
//                     <button
//                       type="button"
//                       className="lang-btn-primary-sm"
//                       onClick={() => handleOpenAssignModal(selectedTrackForDrawer)}
//                     >
//                       {isTamil ? "மொழி ஆசிரியர் ஒதுக்கவும்" : "Assign Linguist"}
//                     </button>
//                   </div>
//                 )}
//               </div>

//               {/* Related Decks Metric (Only if real decks match) */}
//               {rawDecks.length > 0 && (
//                 <div className="lang-drawer-section">
//                   <h5 className="lang-drawer-section-title">{isTamil ? "தொடர்புடைய படிப்பு தொகுதிகள்" : "Associated Study Modules"}</h5>
//                   {(() => {
//                     const matchDecks = rawDecks.filter((d) => {
//                       const deckLang = (d.language?.name || d.language?.languageName || d.languageName || d.language || "").toLowerCase();
//                       const trackLang = (selectedTrackForDrawer.languageName || selectedTrackForDrawer.name || "").toLowerCase();
//                       return deckLang && trackLang && deckLang.includes(trackLang);
//                     });

//                     if (matchDecks.length === 0) {
//                       return (
//                         <p style={{ fontSize: "0.82rem", color: "#64748b", margin: "4px 0" }}>
//                           {isTamil ? "இந்தத் தடத்துடன் நேரடியாக இணைக்கப்பட்ட அடுக்குகள் எதுவும் இல்லை." : "No published decks linked directly to this track."}
//                         </p>
//                       );
//                     }

//                     return (
//                       <div className="lang-drawer-decks-list">
//                         {matchDecks.slice(0, 4).map((d) => (
//                           <div key={d.id} className="lang-drawer-deck-item">
//                             <span style={{ fontWeight: 600, color: "#e2e8f0" }}>📚 {d.title}</span>
//                             <span style={{ fontSize: "0.74rem", color: "#38bdf8" }}>
//                               {d.flashcards?.length || d.cardCount || 0} {isTamil ? "அட்டைகள்" : "cards"}
//                             </span>
//                           </div>
//                         ))}
//                       </div>
//                     );
//                   })()}
//                 </div>
//               )}
//             </div>
//           </div>
//         </div>
//       )}

//       {/* ====================================================================
//           18. & 19. ADD LANGUAGE MODAL
//           ==================================================================== */}
//       {showAddModal && (
//         <div
//           className="lang-modal-backdrop"
//           onClick={() => {
//             if (!addModalSubmitting) setShowAddModal(false);
//           }}
//           role="dialog"
//           aria-modal="true"
//           aria-labelledby="add-track-title"
//         >
//           <div className="lang-modal-card" onClick={(e) => e.stopPropagation()}>
//             <div className="lang-modal-header">
//               <div>
//                 <h3 id="add-track-title" className="lang-modal-title">
//                   {isTamil ? "மொழிப் பாடத்திட்டத்தை உருவாக்கவும்" : "Create Language Track"}
//                 </h3>
//                 <p className="lang-modal-subtitle">
//                   {isTamil
//                     ? "புதிய பாடத்திட்ட பாதை மற்றும் மொழி தேர்ச்சி நிலையை கட்டமைக்கவும்."
//                     : "Configure a new curriculum path and language proficiency level."}
//                 </p>
//               </div>
//               <button
//                 type="button"
//                 className="lang-modal-close-btn"
//                 disabled={addModalSubmitting}
//                 onClick={() => setShowAddModal(false)}
//                 aria-label={isTamil ? "உரையாடலை மூடு" : "Close dialog"}
//               >
//                 ✕
//               </button>
//             </div>

//             {addModalError && (
//               <div className="lang-modal-error-banner" role="alert">
//                 <span>⚠️ {addModalError}</span>
//               </div>
//             )}

//             {addModalSuccess && (
//               <div className="lang-modal-success-banner" role="status">
//                 <span>✓ {addModalSuccess}</span>
//               </div>
//             )}

//             <form onSubmit={handleCreateTrack} className="lang-modal-form">
//               <div className="lang-form-group">
//                 <label htmlFor="modal-lang-name" className="lang-form-label">
//                   {isTamil ? "மொழியின் பெயர்" : "Language Name"} <span className="lang-required-asterisk">*</span>
//                 </label>
//                 <input
//                   id="modal-lang-name"
//                   type="text"
//                   className="lang-form-input"
//                   placeholder="e.g. French, Spanish, Japanese, Tamil"
//                   value={newLangName}
//                   onChange={(e) => setNewLangName(e.target.value)}
//                   disabled={addModalSubmitting}
//                   required
//                   autoFocus
//                 />
//               </div>

//               <div className="lang-form-row-2">
//                 <div className="lang-form-group">
//                   <label htmlFor="modal-lang-iso" className="lang-form-label">
//                     {isTamil ? "ISO குறியீடு" : "ISO Code"} <span className="lang-required-asterisk">*</span>
//                   </label>
//                   <input
//                     id="modal-lang-iso"
//                     type="text"
//                     className="lang-form-input"
//                     placeholder="e.g. fr, es, ja, ta"
//                     value={newLangIso}
//                     onChange={(e) => setNewLangIso(e.target.value)}
//                     disabled={addModalSubmitting}
//                     maxLength={10}
//                     required
//                   />
//                 </div>

//                 <div className="lang-form-group">
//                   <label htmlFor="modal-lang-level" className="lang-form-label">
//                     {isTamil ? "சிரம நிலை" : "Difficulty"} <span className="lang-required-asterisk">*</span>
//                   </label>
//                   <select
//                     id="modal-lang-level"
//                     className="lang-form-select"
//                     value={newLangLevel}
//                     onChange={(e) => setNewLangLevel(e.target.value)}
//                     disabled={addModalSubmitting}
//                   >
//                     <option value="BEGINNER">{isTamil ? "தொடக்கநிலை" : "Beginner"}</option>
//                     <option value="INTERMEDIATE">{isTamil ? "இடைநிலை" : "Intermediate"}</option>
//                     <option value="ADVANCED">{isTamil ? "மேம்பட்ட நிலை" : "Advanced"}</option>
//                   </select>
//                 </div>
//               </div>

//               <div className="lang-form-group">
//                 <label htmlFor="modal-lang-desc" className="lang-form-label">
//                   {isTamil ? "விளக்கம்" : "Description"}
//                 </label>
//                 <textarea
//                   id="modal-lang-desc"
//                   rows={3}
//                   className="lang-form-textarea"
//                   placeholder={
//                     isTamil
//                       ? "பாடத்திட்ட மைல்கற்கள், சொல்லகராதி நோக்கம் அல்லது உரையாடல் திறன்களை விவரிக்கவும்..."
//                       : "Describe curriculum milestones, vocabulary scope, or conversation skills..."
//                   }
//                   value={newLangDesc}
//                   onChange={(e) => setNewLangDesc(e.target.value)}
//                   disabled={addModalSubmitting}
//                 />
//               </div>

//               <div className="lang-modal-footer">
//                 <button
//                   type="button"
//                   className="lang-btn-glass"
//                   disabled={addModalSubmitting}
//                   onClick={() => setShowAddModal(false)}
//                 >
//                   {isTamil ? "ரத்து செய்" : "Cancel"}
//                 </button>
//                 {/* 22. Duplicate submission protection */}
//                 <button
//                   type="submit"
//                   className="lang-btn-primary"
//                   disabled={addModalSubmitting}
//                 >
//                   {addModalSubmitting
//                     ? (isTamil ? "உருவாக்குகிறது..." : "Creating...")
//                     : (isTamil ? "தடத்தை உருவாக்கவும்" : "Create Track")}
//                 </button>
//               </div>
//             </form>
//           </div>
//         </div>
//       )}

//       {/* ====================================================================
//           24. & 25. ASSIGN LINGUIST MODAL
//           ==================================================================== */}
//       {showAssignModal && assignTrack && (
//         <div
//           className="lang-modal-backdrop"
//           onClick={() => {
//             if (!assignModalSubmitting) setShowAssignModal(false);
//           }}
//           role="dialog"
//           aria-modal="true"
//           aria-labelledby="assign-modal-title"
//         >
//           <div className="lang-modal-card" onClick={(e) => e.stopPropagation()}>
//             <div className="lang-modal-header">
//               <div>
//                 <h3 id="assign-modal-title" className="lang-modal-title">
//                   {isTamil ? "மொழி ஆசிரியர் ஒதுக்கவும்" : "Assign Linguist"}
//                 </h3>
//                 <p className="lang-modal-subtitle">
//                   {isTamil
//                     ? "இந்தத் தடத்தை நிர்வகிக்கவும் மேற்பார்வையிடவும் சரிபார்க்கப்பட்ட மொழிப் பொறுப்பாளரை ஒதுக்கவும்."
//                     : "Assign a verified language curator to manage and supervise this track."}
//                 </p>
//               </div>
//               <button
//                 type="button"
//                 className="lang-modal-close-btn"
//                 disabled={assignModalSubmitting}
//                 onClick={() => setShowAssignModal(false)}
//                 aria-label={isTamil ? "உரையாடலை மூடு" : "Close dialog"}
//               >
//                 ✕
//               </button>
//             </div>

//             {assignModalError && (
//               <div className="lang-modal-error-banner" role="alert">
//                 <span>⚠️ {assignModalError}</span>
//               </div>
//             )}

//             {assignModalSuccess && (
//               <div className="lang-modal-success-banner" role="status">
//                 <span>✓ {assignModalSuccess}</span>
//               </div>
//             )}

//             <form onSubmit={handleAssignLinguist} className="lang-modal-form">
//               {/* Selected Language Display */}
//               <div className="lang-selected-track-display">
//                 <span className="lang-flag-badge" style={{ fontSize: "1.4rem" }}>
//                   {getLanguageFlag(assignTrack.isoCode, assignTrack.languageName || assignTrack.name)}
//                 </span>
//                 <div>
//                   <div style={{ fontSize: "0.72rem", color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.05em" }}>
//                     {isTamil ? "தேர்ந்தெடுக்கப்பட்ட மொழி" : "Selected Language"}
//                   </div>
//                   <strong style={{ fontSize: "1.05rem", color: "#ffffff" }}>
//                     {assignTrack.languageName || assignTrack.name}
//                   </strong>
//                   <span style={{ fontSize: "0.75rem", color: "#38bdf8", marginLeft: "8px" }}>
//                     (ISO: {(assignTrack.isoCode || "EN").toUpperCase()})
//                   </span>
//                 </div>
//               </div>

//               {/* Select Linguist Control */}
//               <div className="lang-form-group">
//                 <label htmlFor="modal-linguist-select" className="lang-form-label">
//                   {isTamil ? "மொழி ஆசிரியரைத் தேர்ந்தெடுக்கவும்" : "Select Linguist"} <span className="lang-required-asterisk">*</span>
//                 </label>

//                 <select
//                   id="modal-linguist-select"
//                   className="lang-form-select"
//                   value={selectedLinguistId}
//                   onChange={(e) => setSelectedLinguistId(e.target.value)}
//                   disabled={assignModalSubmitting || realLinguists.length === 0}
//                   required
//                 >
//                   <option value="">
//                     {isTamil ? "— பதிவுசெய்த மொழி ஆசிரியரைத் தேர்ந்தெடுக்கவும் —" : "— Select a registered linguist —"}
//                   </option>
//                   {realLinguists.map((ling) => (
//                     <option key={ling.id || ling.username} value={ling.id}>
//                       {ling.fullName || ling.username} (@{ling.username}) — User ID: {ling.id}
//                     </option>
//                   ))}
//                 </select>
//               </div>

//               {realLinguists.length === 0 && (
//                 <div className="lang-modal-info" style={{ marginTop: "8px", color: "#94a3b8", fontSize: "0.78rem" }}>
//                   {isTamil
//                     ? "பதிவுசெய்யப்பட்ட மொழி ஆசிரியர்கள் எவரும் கிடைக்கவில்லை."
//                     : "No registered linguists are available."}
//                 </div>
//               )}

//               <div className="lang-modal-footer">
//                 <button
//                   type="button"
//                   className="lang-btn-glass"
//                   disabled={assignModalSubmitting}
//                   onClick={() => setShowAssignModal(false)}
//                 >
//                   {isTamil ? "ரத்து செய்" : "Cancel"}
//                 </button>
//                 {/* 22. Duplicate submission protection */}
//                 <button
//                   type="submit"
//                   className="lang-btn-primary"
//                   disabled={assignModalSubmitting || !selectedLinguistId}
//                 >
//                   {assignModalSubmitting
//                     ? (isTamil ? "ஒதுக்குகிறது..." : "Assigning...")
//                     : (isTamil ? "மொழி ஆசிரியர் ஒதுக்கவும்" : "Assign Linguist")}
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
import "./LanguageManagement.css";

// Safe mapping of known ISO codes to country flag emojis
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

function normalizeLevel(rawLevel) {
  const s = String(rawLevel || "").toUpperCase();
  if (s.includes("ADVANCE")) return "ADVANCED";
  if (s.includes("INTERMED")) return "INTERMEDIATE";
  if (s.includes("BEGIN") || s.includes("BASIC")) return "BEGINNER";
  return s || "BEGINNER";
}

function formatLevelDisplay(rawLevel, isTamil = false) {
  const norm = normalizeLevel(rawLevel);
  if (norm === "BEGINNER") return isTamil ? "தொடக்கநிலை" : "Beginner";
  if (norm === "INTERMEDIATE") return isTamil ? "இடைநிலை" : "Intermediate";
  if (norm === "ADVANCED") return isTamil ? "மேம்பட்ட நிலை" : "Advanced";
  return norm ? norm.charAt(0).toUpperCase() + norm.slice(1).toLowerCase() : (isTamil ? "தொடக்கநிலை" : "Beginner");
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

export default function LanguageManagement({
  initialLanguages = null,
  onRefreshParent = null,
  availableLinguists = [],
}) {
  const { t, isTamil } = useLanguage();

  // Data State
  const [loading, setLoading] = useState(!initialLanguages);
  const [fetchError, setFetchError] = useState("");
  const [rawLanguages, setRawLanguages] = useState(initialLanguages || []);
  const [rawDecks, setRawDecks] = useState([]);
  const [rawSessions, setRawSessions] = useState([]);
  const [rawLinguists, setRawLinguists] = useState([]);

  // Search, Filter & Sort State
  const [searchQuery, setSearchQuery] = useState("");
  const [difficultyFilter, setDifficultyFilter] = useState("ALL"); // ALL, BEGINNER, INTERMEDIATE, ADVANCED
  const [assignmentFilter, setAssignmentFilter] = useState("ALL"); // ALL, ASSIGNED, UNASSIGNED
  const [showFilterDropdown, setShowFilterDropdown] = useState(false);
  const [sortBy, setSortBy] = useState("name_asc"); // name_asc, name_desc, newest, oldest, difficulty

  // Active Menu & Modal / Drawer State
  const [activeActionMenuTrackId, setActiveActionMenuTrackId] = useState(null);
  const [selectedTrackForDrawer, setSelectedTrackForDrawer] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Add Language Modal State
  const [showAddModal, setShowAddModal] = useState(false);
  const [newLangName, setNewLangName] = useState("");
  const [newLangIso, setNewLangIso] = useState("");
  const [newLangLevel, setNewLangLevel] = useState("BEGINNER");
  const [newLangDesc, setNewLangDesc] = useState("");
  const [addModalSubmitting, setAddModalSubmitting] = useState(false);
  const [addModalError, setAddModalError] = useState("");
  const [addModalSuccess, setAddModalSuccess] = useState("");

  // Assign Linguist Modal State
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [assignTrack, setAssignTrack] = useState(null);
  const [selectedLinguistId, setSelectedLinguistId] = useState("");
  const [assignModalSubmitting, setAssignModalSubmitting] = useState(false);
  const [assignModalError, setAssignModalError] = useState("");
  const [assignModalSuccess, setAssignModalSuccess] = useState("");
  const [deleteSubmitting, setDeleteSubmitting] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const [deleteSuccess, setDeleteSuccess] = useState("");

  const filterRef = useRef(null);
  const searchInputRef = useRef(null);

  // Close filter dropdown and action menus on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (filterRef.current && !filterRef.current.contains(e.target)) {
        setShowFilterDropdown(false);
      }
      if (!e.target.closest(".lang-actions-cell")) {
        setActiveActionMenuTrackId(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Close drawer and modals on ESC key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setDrawerOpen(false);
        setShowAddModal(false);
        setShowAssignModal(false);
        setShowFilterDropdown(false);
        setActiveActionMenuTrackId(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Fetch real data from backend
  const loadPlatformData = async () => {
    setLoading(true);
    setFetchError("");

    try {
      const [langRes, deckRes, sessRes, linguistRes] = await Promise.all([
        api.get("/languages").catch(() => ({ data: [] })),
        api.get("/decks").catch(() => ({ data: [] })),
        api.get("/study").catch(() => api.get("/study/sessions").catch(() => ({ data: [] }))),
        api.get("/auth/linguists").catch(() => ({ data: [] })),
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
      let linguistList = Array.isArray(linguistRes.data)
        ? linguistRes.data
        : linguistRes.data?.linguists || linguistRes.data?.users || [];

      // If the dedicated linguist endpoint is unavailable/empty, use the
      // general users endpoint and filter by role in realLinguists.
      if (linguistList.length === 0) {
        try {
          const usersRes = await api.get("/users");
          const usersData = usersRes?.data;
          linguistList = Array.isArray(usersData)
            ? usersData
            : usersData?.users || usersData?.content || [];
        } catch (usersErr) {
          // Parent-provided availableLinguists remains the final fallback.
        }
      }

      setRawLanguages(langList);
      setRawDecks(deckList);
      setRawSessions(sessList);
      setRawLinguists(linguistList);
    } catch (err) {
      console.warn("Language management fetch error:", err);
      setFetchError(
        isTamil
          ? "மொழிகளை ஏற்ற முடியவில்லை. பிணைய இணைப்பைச் சரிபார்க்கவும்."
          : "Unable to load languages. Please check your network connection."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPlatformData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Load ALL registered linguists directly from the backend.
  // Do not derive this list from language tracks, decks, or study sessions,
  // because a registered linguist may not have been assigned yet.
  const realLinguists = useMemo(() => {
    const linguistsMap = new Map();

    rawLinguists.forEach((u) => {
      if (!u) return;

      const role = String(
        u.role ||
        u.userRole ||
        (Array.isArray(u.roles) ? u.roles.join(",") : u.roles) ||
        (Array.isArray(u.authorities) ? u.authorities.join(",") : u.authorities) ||
        ""
      ).toUpperCase();
      if (!role.includes("LINGUIST")) return;

      const id = u.id ?? u.userId;
      const username = u.username || u.userName;
      if (id == null && !username) return;

      const key = String(id ?? username);
      linguistsMap.set(key, {
        id,
        username: username || `linguist-${id}`,
        fullName: u.fullName || u.username || `Linguist ${id}`,
        email: u.email || "",
        role: "LINGUIST",
      });
    });

    // Parent-provided linguists are only used when the direct backend
    // endpoint has not returned anything yet. They are still filtered by role.
    if (linguistsMap.size === 0 && Array.isArray(availableLinguists)) {
      availableLinguists.forEach((u) => {
        if (!u) return;
        const role = String(
          u.role ||
          u.userRole ||
          (Array.isArray(u.roles) ? u.roles.join(",") : u.roles) ||
          (Array.isArray(u.authorities) ? u.authorities.join(",") : u.authorities) ||
          ""
        ).toUpperCase();
        if (!role.includes("LINGUIST")) return;

        const id = u.id ?? u.userId;
        const username = u.username || u.userName;
        if (id == null && !username) return;

        const key = String(id ?? username);
        linguistsMap.set(key, {
          id,
          username: username || `linguist-${id}`,
          fullName: u.fullName || u.username || `Linguist ${id}`,
          email: u.email || "",
          role: "LINGUIST",
        });
      });
    }

    return Array.from(linguistsMap.values()).sort((a, b) =>
      String(a.fullName || a.username).localeCompare(String(b.fullName || b.username))
    );
  }, [rawLinguists, availableLinguists]);

  // Compute Real Statistics Counts from actual language records
  const totalLanguagesCount = rawLanguages.length;
  const beginnerCount = rawLanguages.filter(
    (l) => normalizeLevel(l.proficiencyLevel || l.difficultyLevel || l.level) === "BEGINNER"
  ).length;
  const intermediateCount = rawLanguages.filter(
    (l) => normalizeLevel(l.proficiencyLevel || l.difficultyLevel || l.level) === "INTERMEDIATE"
  ).length;
  const advancedCount = rawLanguages.filter(
    (l) => normalizeLevel(l.proficiencyLevel || l.difficultyLevel || l.level) === "ADVANCED"
  ).length;

  // Staggered animated numbers from 0 to real value
  const [animatedStats, setAnimatedStats] = useState({
    totalLanguages: 0,
    beginner: 0,
    intermediate: 0,
    advanced: 0,
  });

  useEffect(() => {
    if (loading) return;
    const start = performance.now();
    const duration = 1000;

    const animate = (time) => {
      const elapsed = time - start;
      const progress = Math.min(elapsed / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 3);

      setAnimatedStats({
        totalLanguages: Math.round(ease * totalLanguagesCount),
        beginner: Math.round(ease * beginnerCount),
        intermediate: Math.round(ease * intermediateCount),
        advanced: Math.round(ease * advancedCount),
      });

      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };

    const handle = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(handle);
  }, [loading, totalLanguagesCount, beginnerCount, intermediateCount, advancedCount]);

  // Search & Filter Pipeline
  const filteredLanguages = useMemo(() => {
    return rawLanguages.filter((track) => {
      const level = normalizeLevel(track.proficiencyLevel || track.difficultyLevel || track.level);
      const linguist = track.user || track.linguist;

      // Difficulty filter
      if (difficultyFilter !== "ALL" && level !== difficultyFilter) {
        return false;
      }

      // Assignment filter
      if (assignmentFilter === "ASSIGNED" && !linguist) {
        return false;
      }
      if (assignmentFilter === "UNASSIGNED" && linguist) {
        return false;
      }

      // Search query filter (Language name, ISO code, difficulty level, description, assigned linguist)
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const name = (track.languageName || track.name || "").toLowerCase();
        const iso = (track.isoCode || "").toLowerCase();
        const desc = (track.description || "").toLowerCase();
        const lvlStr = level.toLowerCase();
        const linguistName = (linguist?.fullName || linguist?.username || "").toLowerCase();

        const matchesName = name.includes(q);
        const matchesIso = iso.includes(q);
        const matchesDesc = desc.includes(q);
        const matchesLevel = lvlStr.includes(q);
        const matchesLinguist = linguistName.includes(q);

        if (!matchesName && !matchesIso && !matchesDesc && !matchesLevel && !matchesLinguist) {
          return false;
        }
      }

      return true;
    });
  }, [rawLanguages, difficultyFilter, assignmentFilter, searchQuery]);

  // Sorting Pipeline
  const sortedLanguages = useMemo(() => {
    const list = [...filteredLanguages];

    if (sortBy === "name_asc") {
      list.sort((a, b) => {
        const nA = a.languageName || a.name || "";
        const nB = b.languageName || b.name || "";
        return nA.localeCompare(nB);
      });
    } else if (sortBy === "name_desc") {
      list.sort((a, b) => {
        const nA = a.languageName || a.name || "";
        const nB = b.languageName || b.name || "";
        return nB.localeCompare(nA);
      });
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
    } else if (sortBy === "difficulty") {
      const order = { BEGINNER: 1, INTERMEDIATE: 2, ADVANCED: 3 };
      list.sort((a, b) => {
        const lA = order[normalizeLevel(a.proficiencyLevel || a.difficultyLevel || a.level)] || 4;
        const lB = order[normalizeLevel(b.proficiencyLevel || b.difficultyLevel || b.level)] || 4;
        return lA - lB;
      });
    }

    return list;
  }, [filteredLanguages, sortBy]);

  // Handle Add Language Form Submission
  const handleCreateTrack = async (e) => {
    e.preventDefault();
    if (!newLangName.trim() || !newLangIso.trim()) {
      setAddModalError(
        isTamil
          ? "மொழியின் பெயர் மற்றும் ISO குறியீடு இரண்டும் தேவை."
          : "Both Language Name and ISO Code are required."
      );
      return;
    }

    setAddModalSubmitting(true);
    setAddModalError("");
    setAddModalSuccess("");

    try {
      await api.post("/languages", {
        languageName: newLangName.trim(),
        name: newLangName.trim(),
        isoCode: newLangIso.trim().toLowerCase(),
        proficiencyLevel: newLangLevel,
        difficultyLevel: newLangLevel,
        description: newLangDesc.trim(),
      });

      setAddModalSuccess(
        isTamil
          ? "மொழிப் பாடத்திட்டம் வெற்றிகரமாக உருவாக்கப்பட்டது."
          : "Language track created successfully."
      );
      setNewLangName("");
      setNewLangIso("");
      setNewLangDesc("");

      // Refetch languages immediately
      await loadPlatformData();
      if (onRefreshParent) onRefreshParent();

      setTimeout(() => {
        setAddModalSuccess("");
        setShowAddModal(false);
      }, 1100);
    } catch (err) {
      setAddModalError(
        err?.response?.data?.message ||
          (isTamil
            ? "மொழிப் பாடத்திட்டத்தை உருவாக்க முடியவில்லை. உங்கள் உள்ளீடுகளைச் சரிபார்க்கவும்."
            : "Failed to create language track. Please verify your inputs.")
      );
    } finally {
      setAddModalSubmitting(false);
    }
  };

  // Handle Assign Linguist Submission
  const handleAssignLinguist = async (e) => {
    e.preventDefault();
    if (!assignTrack || !selectedLinguistId) {
      setAssignModalError(
        isTamil
          ? "ஒதுக்குவதற்கு ஒரு மொழி ஆசிரியரைத் தேர்ந்தெடுக்கவும்."
          : "Please select a linguist to assign."
      );
      return;
    }

    setAssignModalSubmitting(true);
    setAssignModalError("");
    setAssignModalSuccess("");

    try {
      const trackId = assignTrack.id;
      await api.post(`/languages/${trackId}/assign/${selectedLinguistId}`);

      setAssignModalSuccess(
        isTamil
          ? "மொழி ஆசிரியர் வெற்றிகரமாக ஒதுக்கப்பட்டார்."
          : "Linguist assigned successfully."
      );

      // Refetch languages immediately so table shows updated linguist
      await loadPlatformData();
      if (onRefreshParent) onRefreshParent();

      // Update drawer if opened on the same track
      setSelectedTrackForDrawer((prev) => {
        if (prev && prev.id === trackId) {
          const found = realLinguists.find((l) => String(l.id) === String(selectedLinguistId));
          return {
            ...prev,
            user: found || { id: selectedLinguistId, username: `Linguist #${selectedLinguistId}` },
            linguist: found || { id: selectedLinguistId, username: `Linguist #${selectedLinguistId}` },
          };
        }
        return prev;
      });

      setTimeout(() => {
        setAssignModalSuccess("");
        setShowAssignModal(false);
        setAssignTrack(null);
        setSelectedLinguistId("");
      }, 1100);
    } catch (err) {
      setAssignModalError(
        err?.response?.data?.message ||
          (isTamil
            ? "மொழி ஆசிரியரை ஒதுக்க முடியவில்லை. மீண்டும் முயற்சிக்கவும்."
            : "Failed to assign linguist. Please try again.")
      );
    } finally {
      setAssignModalSubmitting(false);
    }
  };

  // Delete Language Track — real backend delete
  const handleDeleteTrack = async (track) => {
    if (!track?.id || deleteSubmitting) return;

    const languageName = track.languageName || track.name || "this language";
    const confirmed = window.confirm(
      isTamil
        ? `இந்த "${languageName}" மொழிப் பாடத்திட்டத்தை நீக்க விரும்புகிறீர்களா? இந்த செயலை மீட்டெடுக்க முடியாது.`
        : `Delete the "${languageName}" language track? This action cannot be undone.`
    );

    if (!confirmed) return;

    setDeleteSubmitting(true);
    setDeleteError("");
    setDeleteSuccess("");
    setActiveActionMenuTrackId(null);

    try {
      await api.delete(`/languages/${track.id}`);

      // Remove it immediately from the local table, then refresh from backend.
      setRawLanguages((previous) =>
        previous.filter((item) => String(item?.id) !== String(track.id))
      );

      setDeleteSuccess(
        isTamil
          ? `"${languageName}" வெற்றிகரமாக நீக்கப்பட்டது.`
          : `"${languageName}" deleted successfully.`
      );

      await loadPlatformData();
      if (onRefreshParent) onRefreshParent();

      setTimeout(() => setDeleteSuccess(""), 1800);
    } catch (err) {
      console.error("Delete language error:", err);
      setDeleteError(
        err?.response?.data?.message ||
          err?.response?.data?.error ||
          (isTamil
            ? "இந்த மொழிப் பாடத்திட்டத்தை நீக்க முடியவில்லை."
            : "Unable to delete this language track.")
      );
      setTimeout(() => setDeleteError(""), 4000);
    } finally {
      setDeleteSubmitting(false);
    }
  };

  // Open Drawer for a specific language track
  const handleOpenDrawer = (track) => {
    setSelectedTrackForDrawer(track);
    setDrawerOpen(true);
    setActiveActionMenuTrackId(null);
  };

  // Open Assign Linguist Modal for a specific language track
  const handleOpenAssignModal = (track) => {
    setAssignTrack(track);
    const existingLinguist = track.user || track.linguist;
    setSelectedLinguistId(existingLinguist ? String(existingLinguist.id || "") : "");
    setAssignModalError("");
    setAssignModalSuccess("");
    setShowAssignModal(true);
    setActiveActionMenuTrackId(null);
  };

  // Count active filters
  const activeFiltersCount = (difficultyFilter !== "ALL" ? 1 : 0) + (assignmentFilter !== "ALL" ? 1 : 0);

  // Clear all filters
  const handleClearFilters = () => {
    setSearchQuery("");
    setDifficultyFilter("ALL");
    setAssignmentFilter("ALL");
  };

  return (
    <div className="admin-languages-page">
      {deleteError && (
        <div className="lang-modal-error-banner" role="alert" style={{ margin: "12px 24px 0" }}>
          ⚠️ {deleteError}
        </div>
      )}
      {deleteSuccess && (
        <div className="lang-modal-success-banner" role="status" style={{ margin: "12px 24px 0" }}>
          ✓ {deleteSuccess}
        </div>
      )}
      {/* ====================================================================
          3. PAGE HEADER & 4. HEADER ANIMATION
          ==================================================================== */}
      <header className="lang-mgmt-header">
        <div className="lang-mgmt-title-group">
          <div className="lang-mgmt-eyebrow">
            <span className="lang-mgmt-eyebrow-dot" />
            {isTamil ? "நிர்வாகம் · பாடத்திட்ட கட்டமைப்பு" : "ADMINISTRATION · CURRICULUM ARCHITECTURE"}
          </div>
          <h1 className="lang-mgmt-title">{isTamil ? "மொழிகள்" : "Languages"}</h1>
          <p className="lang-mgmt-subtitle">
            {isTamil
              ? "மொழிப் பாடத்திட்டங்கள், சிரம நிலைகள், ISO குறியீடுகள் மற்றும் ஒதுக்கப்பட்ட மொழி ஆசிரியர்களை நிர்வகிக்கவும்."
              : "Manage language tracks, difficulty levels, ISO codes, and assigned linguists."}
          </p>
        </div>

        <div className="lang-mgmt-controls">
          {/* 8. Search Field */}
          <div className="lang-mgmt-search-box">
            <svg
              className="lang-mgmt-search-icon"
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
              className="lang-mgmt-search-input"
              placeholder={isTamil ? "மொழிகள், ISO குறியீடு, ஆசிரியரைத் தேடுங்கள்..." : "Search languages, ISO code, linguist..."}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label={isTamil ? "மொழிகள், ISO குறியீடு, ஆசிரியரைத் தேடுங்கள்" : "Search languages, ISO code, linguist"}
            />
            {searchQuery && (
              <button
                type="button"
                className="lang-mgmt-search-clear"
                onClick={() => setSearchQuery("")}
                aria-label={isTamil ? "தேடலை அழிக்கவும்" : "Clear search"}
              >
                ✕
              </button>
            )}
          </div>

          {/* 18. Add Language Button */}
          <button
            type="button"
            className="lang-btn-primary"
            onClick={() => {
              setAddModalError("");
              setAddModalSuccess("");
              setShowAddModal(true);
            }}
            aria-label={isTamil ? "மொழி சேர்க்க" : "Add Language"}
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            <span>{isTamil ? "+ மொழி சேர்க்க" : "+ Add Language"}</span>
          </button>
        </div>
      </header>

      {/* 36. Error State Banner */}
      {fetchError && (
        <div className="lang-error-banner" role="alert">
          <div className="lang-error-content">
            <span className="lang-error-icon">⚠️</span>
            <span>{fetchError}</span>
          </div>
          <button
            type="button"
            className="lang-btn-glass-sm"
            onClick={loadPlatformData}
          >
            {isTamil ? "மீண்டும் முயற்சி செய்க" : "Retry"}
          </button>
        </div>
      )}

      {/* ====================================================================
          5. & 6. & 7. LANGUAGE STATISTICS (4 PREMIUM CARDS)
          ==================================================================== */}
      <section className="lang-stats-grid" aria-label={isTamil ? "மொழி இயங்குதள புள்ளிவிவரங்கள்" : "Language Platform Statistics"}>
        {/* Card 1: Total Languages (Purple Accent) */}
        <div
          className="lang-stat-card purple"
          style={{ animation: "langCardEntrance 0.5s ease-out 100ms both" }}
        >
          <div className="lang-stat-glow" aria-hidden="true" />
          <div className="lang-stat-top">
            <div className="lang-stat-icon-box" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <line x1="2" y1="12" x2="22" y2="12" />
                <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
              </svg>
            </div>
            <span className="lang-stat-pill">{isTamil ? "இயங்குதளத்தில் செயலில்" : "Platform Active"}</span>
          </div>
          <div className="lang-stat-info">
            <span className="lang-stat-label">{isTamil ? "மொத்த மொழிகள்" : "Total Languages"}</span>
            <strong className="lang-stat-number">
              {loading ? "—" : animatedStats.totalLanguages.toLocaleString()}
            </strong>
            <p className="lang-stat-subtext">
              {isTamil ? "தரவுத்தளத்தில் உள்ள செயலில் கற்றல் தடங்கள்" : "Active learning tracks in database"}
            </p>
          </div>
        </div>

        {/* Card 2: Beginner (Teal Accent) */}
        <div
          className="lang-stat-card teal"
          style={{ animation: "langCardEntrance 0.5s ease-out 200ms both" }}
        >
          <div className="lang-stat-glow" aria-hidden="true" />
          <div className="lang-stat-top">
            <div className="lang-stat-icon-box" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
              </svg>
            </div>
            <span className="lang-stat-pill">
              {totalLanguagesCount > 0
                ? `${Math.round((beginnerCount / totalLanguagesCount) * 100)}% ${isTamil ? "பங்கு" : "Share"}`
                : "0%"}
            </span>
          </div>
          <div className="lang-stat-info">
            <span className="lang-stat-label">{isTamil ? "தொடக்கநிலை" : "Beginner"}</span>
            <strong className="lang-stat-number">
              {loading ? "—" : animatedStats.beginner.toLocaleString()}
            </strong>
            <p className="lang-stat-subtext">
              {isTamil ? "அடிப்படை சொல்லகராதி தடங்கள்" : "Foundational vocabulary tracks"}
            </p>
          </div>
        </div>

        {/* Card 3: Intermediate (Blue Accent) */}
        <div
          className="lang-stat-card blue"
          style={{ animation: "langCardEntrance 0.5s ease-out 300ms both" }}
        >
          <div className="lang-stat-glow" aria-hidden="true" />
          <div className="lang-stat-top">
            <div className="lang-stat-icon-box" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
              </svg>
            </div>
            <span className="lang-stat-pill">
              {totalLanguagesCount > 0
                ? `${Math.round((intermediateCount / totalLanguagesCount) * 100)}% ${isTamil ? "பங்கு" : "Share"}`
                : "0%"}
            </span>
          </div>
          <div className="lang-stat-info">
            <span className="lang-stat-label">{isTamil ? "இடைநிலை" : "Intermediate"}</span>
            <strong className="lang-stat-number">
              {loading ? "—" : animatedStats.intermediate.toLocaleString()}
            </strong>
            <p className="lang-stat-subtext">
              {isTamil ? "உரையாடல் சரள தொகுதிகள்" : "Conversational fluency modules"}
            </p>
          </div>
        </div>

        {/* Card 4: Advanced (Cyan Accent) */}
        <div
          className="lang-stat-card cyan"
          style={{ animation: "langCardEntrance 0.5s ease-out 400ms both" }}
        >
          <div className="lang-stat-glow" aria-hidden="true" />
          <div className="lang-stat-top">
            <div className="lang-stat-icon-box" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="8" r="7" />
                <polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88" />
              </svg>
            </div>
            <span className="lang-stat-pill">
              {totalLanguagesCount > 0
                ? `${Math.round((advancedCount / totalLanguagesCount) * 100)}% ${isTamil ? "பங்கு" : "Share"}`
                : "0%"}
            </span>
          </div>
          <div className="lang-stat-info">
            <span className="lang-stat-label">{isTamil ? "மேம்பட்ட நிலை" : "Advanced"}</span>
            <strong className="lang-stat-number">
              {loading ? "—" : animatedStats.advanced.toLocaleString()}
            </strong>
            <p className="lang-stat-subtext">
              {isTamil ? "முழுத் தேர்ச்சி மற்றும் சிக்கலான வெளிப்பாடுகள்" : "Mastery & complex expressions"}
            </p>
          </div>
        </div>
      </section>

      {/* ====================================================================
          31. DIFFICULTY DISTRIBUTION & 33. DISTRIBUTION CHART SECTION
          ==================================================================== */}
      <section className="lang-analytics-panel" aria-label={isTamil ? "பாடத்திட்ட பகிர்வு பகுப்பாய்வு" : "Curriculum Distribution Analytics"}>
        <div className="lang-panel-header">
          <div>
            <h2 className="lang-panel-title">{isTamil ? "நிலையின் அடிப்படையில் மொழிகள்" : "Languages by Difficulty"}</h2>
            <p className="lang-panel-desc">
              {isTamil
                ? "நேரடி தரவுத்தள பதிவுகளிலிருந்து கணக்கிடப்பட்ட நிகழ்நேர பாடத்திட்ட பகிர்வு"
                : "Real-time curriculum distribution calculated from live database records"}
            </p>
          </div>
          <span className="lang-panel-meta">
            {totalLanguagesCount} {isTamil ? "செயலில் உள்ள தடங்கள்" : "Active Tracks"}
          </span>
        </div>

        {/* Segmented Progress Track */}
        <div className="lang-distribution-bar-wrapper">
          <div className="lang-distribution-track">
            <div
              className="lang-distribution-segment beginner"
              style={{
                width: totalLanguagesCount > 0 ? `${(beginnerCount / totalLanguagesCount) * 100}%` : "0%",
              }}
              title={`${isTamil ? "தொடக்கநிலை" : "Beginner"}: ${beginnerCount} ${isTamil ? "தடங்கள்" : "tracks"}`}
            />
            <div
              className="lang-distribution-segment intermediate"
              style={{
                width: totalLanguagesCount > 0 ? `${(intermediateCount / totalLanguagesCount) * 100}%` : "0%",
              }}
              title={`${isTamil ? "இடைநிலை" : "Intermediate"}: ${intermediateCount} ${isTamil ? "தடங்கள்" : "tracks"}`}
            />
            <div
              className="lang-distribution-segment advanced"
              style={{
                width: totalLanguagesCount > 0 ? `${(advancedCount / totalLanguagesCount) * 100}%` : "0%",
              }}
              title={`${isTamil ? "மேம்பட்ட நிலை" : "Advanced"}: ${advancedCount} ${isTamil ? "தடங்கள்" : "tracks"}`}
            />
          </div>

          {/* Real Metrics Legend */}
          <div className="lang-distribution-legend">
            <div className="lang-legend-item">
              <div className="lang-legend-label">
                <span className="lang-legend-dot beginner" />
                <span>{isTamil ? "தொடக்கநிலை" : "Beginner"}</span>
              </div>
              <div className="lang-legend-val">
                {totalLanguagesCount > 0 ? `${Math.round((beginnerCount / totalLanguagesCount) * 100)}%` : "0%"}
              </div>
              <div className="lang-legend-sub">{beginnerCount} {isTamil ? "தடங்கள்" : "tracks"}</div>
            </div>

            <div className="lang-legend-item">
              <div className="lang-legend-label">
                <span className="lang-legend-dot intermediate" />
                <span>{isTamil ? "இடைநிலை" : "Intermediate"}</span>
              </div>
              <div className="lang-legend-val">
                {totalLanguagesCount > 0 ? `${Math.round((intermediateCount / totalLanguagesCount) * 100)}%` : "0%"}
              </div>
              <div className="lang-legend-sub">{intermediateCount} {isTamil ? "தடங்கள்" : "tracks"}</div>
            </div>

            <div className="lang-legend-item">
              <div className="lang-legend-label">
                <span className="lang-legend-dot advanced" />
                <span>{isTamil ? "மேம்பட்ட நிலை" : "Advanced"}</span>
              </div>
              <div className="lang-legend-val">
                {totalLanguagesCount > 0 ? `${Math.round((advancedCount / totalLanguagesCount) * 100)}%` : "0%"}
              </div>
              <div className="lang-legend-sub">{advancedCount} {isTamil ? "தடங்கள்" : "tracks"}</div>
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          10. LANGUAGE TRACK TABLE
          ==================================================================== */}
      <section className="lang-mgmt-table-card" aria-label={isTamil ? "மொழிப் பாடத்திட்டங்கள் மேலாண்மை அட்டவணை" : "Language Tracks Management Table"}>
        {/* Table Top Toolbar */}
        <div className="lang-table-top-bar">
          <div className="lang-table-title-area">
            <h2 className="lang-table-title">{isTamil ? "மொழிப் பாடத்திட்டங்கள்" : "Language Tracks"}</h2>
            <span className="lang-table-count-badge">
              {sortedLanguages.length} {sortedLanguages.length === 1 ? (isTamil ? "தடம்" : "track") : (isTamil ? "தடங்கள்" : "tracks")}
            </span>
          </div>

          <div className="lang-table-actions-bar">
            {/* 9. Filter Button & Popover */}
            <div style={{ position: "relative" }} ref={filterRef}>
              <button
                type="button"
                className={`lang-btn-glass ${activeFiltersCount > 0 ? "active-filter" : ""}`}
                onClick={() => setShowFilterDropdown(!showFilterDropdown)}
                aria-label={isTamil ? "மொழிப் பாடத்திட்டங்களை வடிகட்டவும்" : "Filter Language Tracks"}
                aria-expanded={showFilterDropdown}
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
                </svg>
                <span>{isTamil ? "வடிகட்டி" : "Filter"}</span>
                {activeFiltersCount > 0 && (
                  <span className="lang-filter-badge">{activeFiltersCount}</span>
                )}
              </button>

              {showFilterDropdown && (
                <div className="lang-filter-popover" role="menu">
                  <div className="lang-filter-header">{isTamil ? "சிரம நிலை" : "Difficulty Level"}</div>
                  {[
                    { key: "ALL", label: isTamil ? "அனைத்து நிலைகளும்" : "All Difficulties" },
                    { key: "BEGINNER", label: isTamil ? "தொடக்கநிலை" : "Beginner" },
                    { key: "INTERMEDIATE", label: isTamil ? "இடைநிலை" : "Intermediate" },
                    { key: "ADVANCED", label: isTamil ? "மேம்பட்ட நிலை" : "Advanced" },
                  ].map((item) => (
                    <button
                      key={item.key}
                      type="button"
                      className={`lang-filter-option ${difficultyFilter === item.key ? "selected" : ""}`}
                      onClick={() => setDifficultyFilter(item.key)}
                      role="menuitem"
                    >
                      <span>{item.label}</span>
                      {difficultyFilter === item.key && <span className="lang-filter-check">✓</span>}
                    </button>
                  ))}

                  <div className="lang-filter-header" style={{ marginTop: "8px" }}>
                    {isTamil ? "மொழி ஆசிரியர் ஒதுக்கீடு" : "Linguist Assignment"}
                  </div>
                  {[
                    { key: "ALL", label: isTamil ? "அனைத்து தடங்களும்" : "All Tracks" },
                    { key: "ASSIGNED", label: isTamil ? "ஒதுக்கப்பட்டது" : "Assigned" },
                    { key: "UNASSIGNED", label: isTamil ? "ஒதுக்கப்படாதது" : "Unassigned" },
                  ].map((item) => (
                    <button
                      key={item.key}
                      type="button"
                      className={`lang-filter-option ${assignmentFilter === item.key ? "selected" : ""}`}
                      onClick={() => setAssignmentFilter(item.key)}
                      role="menuitem"
                    >
                      <span>{item.label}</span>
                      {assignmentFilter === item.key && <span className="lang-filter-check">✓</span>}
                    </button>
                  ))}

                  {activeFiltersCount > 0 && (
                    <button
                      type="button"
                      className="lang-filter-reset-btn"
                      onClick={handleClearFilters}
                    >
                      {isTamil ? "வடிகட்டிகளை மீட்டமை" : "Reset Filters"}
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* 34. Sort Dropdown */}
            <div className="lang-sort-select-wrapper">
              <select
                className="lang-sort-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label={isTamil ? "மொழிப் பாடத்திட்டங்களை வரிசைப்படுத்து" : "Sort language tracks"}
              >
                <option value="name_asc">{isTamil ? "பெயர் A — Z" : "Name A — Z"}</option>
                <option value="name_desc">{isTamil ? "பெயர் Z — A" : "Name Z — A"}</option>
                <option value="newest">{isTamil ? "புதியவை முதலில்" : "Newest First"}</option>
                <option value="oldest">{isTamil ? "பழையவை முதலில்" : "Oldest First"}</option>
                <option value="difficulty">{isTamil ? "சிரம நிலை" : "Difficulty Level"}</option>
              </select>
              <span className="lang-sort-chevron">▾</span>
            </div>
          </div>
        </div>

        {/* 35. Loading State: Skeleton shimmer */}
        {loading ? (
          <div className="lang-skeleton-table-wrapper" aria-busy="true">
            <div className="lang-skeleton-row" />
            <div className="lang-skeleton-row" />
            <div className="lang-skeleton-row" />
            <div className="lang-skeleton-row" />
            <div className="lang-skeleton-row" />
          </div>
        ) : rawLanguages.length === 0 ? (
          /* 37. Empty State: No Language Tracks Yet */
          <div className="lang-empty-state">
            <div className="lang-empty-icon" aria-hidden="true">🌐</div>
            <h3 className="lang-empty-title">{isTamil ? "இன்னும் மொழிப் பாடத்திட்டங்கள் இல்லை" : "No Language Tracks Yet"}</h3>
            <p className="lang-empty-desc">
              {isTamil ? "தொடங்க உங்கள் முதல் மொழிப் பாடத்திட்டத்தை உருவாக்கவும்." : "Create your first language track to get started."}
            </p>
            <button
              type="button"
              className="lang-btn-primary"
              onClick={() => {
                setAddModalError("");
                setAddModalSuccess("");
                setShowAddModal(true);
              }}
            >
              {isTamil ? "+ மொழி சேர்க்க" : "+ Add Language"}
            </button>
          </div>
        ) : sortedLanguages.length === 0 ? (
          /* 38. Search Empty State: No Tracks Found */
          <div className="lang-empty-state">
            <div className="lang-empty-icon" aria-hidden="true">🔍</div>
            <h3 className="lang-empty-title">{isTamil ? "மொழிப் பாடத்திட்டங்கள் எதுவும் கிடைக்கவில்லை" : "No Language Tracks Found"}</h3>
            <p className="lang-empty-desc">
              {isTamil ? "உங்கள் தேடல் அல்லது வடிகட்டிகளை மாற்றியமைக்க முயற்சிக்கவும்." : "Try adjusting your search or filters."}
            </p>
            <button
              type="button"
              className="lang-btn-glass"
              onClick={handleClearFilters}
            >
              {isTamil ? "வடிகட்டிகளை அழிக்கவும்" : "Clear Filters"}
            </button>
          </div>
        ) : (
          /* 10. Premium Glass Table */
          <div className="lang-table-scroll-container">
            <table className="lang-premium-table">
              <thead>
                <tr>
                  <th scope="col" style={{ width: "22%" }}>{isTamil ? "மொழி" : "Language"}</th>
                  <th scope="col" style={{ width: "12%" }}>{isTamil ? "ISO குறியீடு" : "ISO Code"}</th>
                  <th scope="col" style={{ width: "14%" }}>{isTamil ? "நிலை" : "Level"}</th>
                  <th scope="col" style={{ width: "22%" }}>{isTamil ? "விளக்கம்" : "Description"}</th>
                  <th scope="col" style={{ width: "15%" }}>{isTamil ? "மொழி ஆசிரியர்" : "Linguist"}</th>
                  <th scope="col" style={{ width: "10%" }}>{isTamil ? "உருவாக்கப்பட்ட தேதி" : "Created Date"}</th>
                  <th scope="col" style={{ width: "5%", textAlign: "right" }}>{isTamil ? "செயல்கள்" : "Actions"}</th>
                </tr>
              </thead>
              <tbody>
                {sortedLanguages.map((track, idx) => {
                  const name = track.languageName || track.name || "Untitled Track";
                  const iso = (track.isoCode || "").toUpperCase();
                  const flag = getLanguageFlag(track.isoCode, name);
                  const level = normalizeLevel(track.proficiencyLevel || track.difficultyLevel || track.level);
                  const linguist = track.user || track.linguist;
                  const linguistName = linguist?.fullName || linguist?.username || null;
                  const formattedDate = formatDisplayDate(track.createdAt);
                  const isMenuOpen = activeActionMenuTrackId === track.id;

                  return (
                    <tr
                      key={track.id || `${name}-${idx}`}
                      className="lang-table-row"
                      style={{ animationDelay: `${idx * 40}ms` }}
                      onClick={() => handleOpenDrawer(track)}
                    >
                      {/* 11. Language Name & Flag */}
                      <td>
                        <div className="lang-cell-identity">
                          <span className="lang-flag-badge" aria-hidden="true">{flag}</span>
                          <div className="lang-names">
                            <strong className="lang-name-primary">{name}</strong>
                          </div>
                        </div>
                      </td>

                      {/* 12. ISO Code */}
                      <td>
                        <span className="lang-iso-badge">
                          ISO: {iso || "EN"}
                        </span>
                      </td>

                      {/* 13. Difficulty Badge */}
                      <td>
                        <span className={`lang-level-pill ${level.toLowerCase()}`}>
                          <span className="lang-level-dot" />
                          {formatLevelDisplay(level, isTamil)}
                        </span>
                      </td>

                      {/* 14. Description with Clamping */}
                      <td>
                        <p className="lang-desc-text" title={track.description || ""}>
                          {track.description || "—"}
                        </p>
                      </td>

                      {/* 15. & 23. & 30. Linguist Column */}
                      <td onClick={(e) => e.stopPropagation()}>
                        {linguistName ? (
                          <div className="lang-linguist-assigned">
                            <span className="lang-linguist-dot" aria-hidden="true" />
                            <span className="lang-linguist-name" title={linguistName}>
                              {linguistName}
                            </span>
                            <button
                              type="button"
                              className="lang-assign-inline-btn"
                              onClick={() => handleOpenAssignModal(track)}
                              title={isTamil ? "மொழி ஆசிரியரை மாற்றவும்" : "Change Linguist"}
                            >
                              {isTamil ? "மாற்று" : "Change"}
                            </button>
                          </div>
                        ) : (
                          <div className="lang-linguist-unassigned">
                            <span className="lang-unassigned-label">{isTamil ? "மொழி ஆசிரியர் ஒதுக்கப்படவில்லை" : "No Linguist Assigned"}</span>
                            <button
                              type="button"
                              className="lang-assign-inline-btn"
                              onClick={() => handleOpenAssignModal(track)}
                              title={isTamil ? "மொழி ஆசிரியர் ஒதுக்கவும்" : "Assign Linguist"}
                            >
                              {isTamil ? "மொழி ஆசிரியர் ஒதுக்கவும்" : "Assign Linguist"}
                            </button>
                          </div>
                        )}
                      </td>

                      {/* 16. Created Date */}
                      <td>
                        <span className="lang-date-text">{formattedDate}</span>
                      </td>

                      {/* 17. Action Menu */}
                      <td className="lang-actions-cell" onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          className="lang-row-action-btn"
                          onClick={() =>
                            setActiveActionMenuTrackId(isMenuOpen ? null : track.id)
                          }
                          aria-label={isTamil ? `${name} செயல்கள்` : `Actions for ${name}`}
                          aria-expanded={isMenuOpen}
                        >
                          •••
                        </button>

                        {isMenuOpen && (
                          <div className="lang-action-dropdown-menu" role="menu">
                            <button
                              type="button"
                              className="lang-action-dropdown-item"
                              onClick={() => handleOpenAssignModal(track)}
                              role="menuitem"
                            >
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                                <circle cx="8.5" cy="7" r="4" />
                                <line x1="20" y1="8" x2="20" y2="14" />
                                <line x1="23" y1="11" x2="17" y2="11" />
                              </svg>
                              <span>{isTamil ? "மொழி ஆசிரியர் ஒதுக்கவும்" : "Assign Linguist"}</span>
                            </button>
                            <button
                              type="button"
                              className="lang-action-dropdown-item lang-delete-action"
                              onClick={() => handleDeleteTrack(track)}
                              role="menuitem"
                              disabled={deleteSubmitting}
                            >
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <polyline points="3 6 5 6 21 6" />
                                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
                                <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                              </svg>
                              <span>{isTamil ? "மொழியை நீக்கவும்" : "Delete Language"}</span>
                            </button>
                          </div>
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

      {/* ====================================================================
          28. & 29. LANGUAGE DETAILS DRAWER
          ==================================================================== */}
      {drawerOpen && selectedTrackForDrawer && (
        <div
          className="lang-drawer-backdrop"
          onClick={() => setDrawerOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="drawer-title"
        >
          <div className="lang-drawer" onClick={(e) => e.stopPropagation()}>
            <div className="lang-drawer-header">
              <h3 id="drawer-title" className="lang-drawer-title">
                {isTamil ? "மொழிப் பாடத்திட்ட விவரங்கள்" : "Language Track Details"}
              </h3>
              <button
                type="button"
                className="lang-drawer-close-btn"
                onClick={() => setDrawerOpen(false)}
                aria-label={isTamil ? "விவரங்கள் பேனலை மூடு" : "Close details drawer"}
              >
                ✕
              </button>
            </div>

            <div className="lang-drawer-content">
              {/* Profile Card inside Drawer */}
              <div className="lang-drawer-hero-card">
                <div className="lang-drawer-flag">
                  {getLanguageFlag(selectedTrackForDrawer.isoCode, selectedTrackForDrawer.languageName || selectedTrackForDrawer.name)}
                </div>
                <h4 className="lang-drawer-lang-name">
                  {selectedTrackForDrawer.languageName || selectedTrackForDrawer.name}
                </h4>
                <div className="lang-drawer-hero-badges">
                  <span className="lang-iso-badge">
                    ISO: {(selectedTrackForDrawer.isoCode || "EN").toUpperCase()}
                  </span>
                  <span className={`lang-level-pill ${normalizeLevel(selectedTrackForDrawer.proficiencyLevel || selectedTrackForDrawer.difficultyLevel || selectedTrackForDrawer.level).toLowerCase()}`}>
                    <span className="lang-level-dot" />
                    {formatLevelDisplay(selectedTrackForDrawer.proficiencyLevel || selectedTrackForDrawer.difficultyLevel || selectedTrackForDrawer.level, isTamil)}
                  </span>
                </div>
              </div>

              {/* Information Grid */}
              <div className="lang-drawer-info-grid">
                <div className="lang-drawer-info-box">
                  <span className="lang-drawer-info-label">{isTamil ? "தட எண்" : "Track ID"}</span>
                  <span className="lang-drawer-info-val">#{selectedTrackForDrawer.id || "—"}</span>
                </div>

                <div className="lang-drawer-info-box">
                  <span className="lang-drawer-info-label">{isTamil ? "உருவாக்கப்பட்ட தேதி" : "Created Date"}</span>
                  <span className="lang-drawer-info-val">{formatDisplayDate(selectedTrackForDrawer.createdAt)}</span>
                </div>

                <div className="lang-drawer-info-box full-width">
                  <span className="lang-drawer-info-label">{isTamil ? "விளக்கம்" : "Description"}</span>
                  <p className="lang-drawer-desc-val">
                    {selectedTrackForDrawer.description || "—"}
                  </p>
                </div>
              </div>

              {/* 30. Linguist Assignment Section inside Drawer */}
              <div className="lang-drawer-section">
                <h5 className="lang-drawer-section-title">{isTamil ? "மொழி ஆசிரியர் ஒதுக்கீடு" : "Linguist Assignment"}</h5>
                {selectedTrackForDrawer.user || selectedTrackForDrawer.linguist ? (
                  <div className="lang-drawer-linguist-card">
                    <div className="lang-drawer-linguist-info">
                      <div className="lang-drawer-avatar">
                        {(
                          selectedTrackForDrawer.user?.fullName?.[0] ||
                          selectedTrackForDrawer.user?.username?.[0] ||
                          selectedTrackForDrawer.linguist?.fullName?.[0] ||
                          selectedTrackForDrawer.linguist?.username?.[0] ||
                          "L"
                        ).toUpperCase()}
                      </div>
                      <div>
                        <div className="lang-drawer-linguist-name">
                          {selectedTrackForDrawer.user?.fullName ||
                            selectedTrackForDrawer.user?.username ||
                            selectedTrackForDrawer.linguist?.fullName ||
                            selectedTrackForDrawer.linguist?.username}
                        </div>
                        <div className="lang-drawer-linguist-role">
                          {isTamil ? "ஒதுக்கப்பட்ட மொழித் தலைவர்" : "Assigned Language Lead"}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="lang-btn-secondary-sm"
                      onClick={() => handleOpenAssignModal(selectedTrackForDrawer)}
                    >
                      {isTamil ? "மறுஒதுக்கீடு செய்க" : "Reassign"}
                    </button>
                  </div>
                ) : (
                  <div className="lang-drawer-unassigned-card">
                    <div className="lang-drawer-unassigned-msg">
                      <span className="lang-unassigned-icon">⚠️</span>
                      <div>
                        <div style={{ color: "#f87171", fontWeight: 600, fontSize: "0.85rem" }}>
                          {isTamil ? "மொழி ஆசிரியர் ஒதுக்கப்படவில்லை" : "No Linguist Assigned"}
                        </div>
                        <div style={{ color: "#94a3b8", fontSize: "0.75rem" }}>
                          {isTamil ? "இந்தத் தடத்தை மேற்பார்வையிட மொழி நிபுணரை ஒதுக்குங்கள்." : "Allocate a language specialist to oversee this track."}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="lang-btn-primary-sm"
                      onClick={() => handleOpenAssignModal(selectedTrackForDrawer)}
                    >
                      {isTamil ? "மொழி ஆசிரியர் ஒதுக்கவும்" : "Assign Linguist"}
                    </button>
                  </div>
                )}
              </div>

              {/* Related Decks Metric (Only if real decks match) */}
              {rawDecks.length > 0 && (
                <div className="lang-drawer-section">
                  <h5 className="lang-drawer-section-title">{isTamil ? "தொடர்புடைய படிப்பு தொகுதிகள்" : "Associated Study Modules"}</h5>
                  {(() => {
                    const matchDecks = rawDecks.filter((d) => {
                      const deckLang = (d.language?.name || d.language?.languageName || d.languageName || d.language || "").toLowerCase();
                      const trackLang = (selectedTrackForDrawer.languageName || selectedTrackForDrawer.name || "").toLowerCase();
                      return deckLang && trackLang && deckLang.includes(trackLang);
                    });

                    if (matchDecks.length === 0) {
                      return (
                        <p style={{ fontSize: "0.82rem", color: "#64748b", margin: "4px 0" }}>
                          {isTamil ? "இந்தத் தடத்துடன் நேரடியாக இணைக்கப்பட்ட அடுக்குகள் எதுவும் இல்லை." : "No published decks linked directly to this track."}
                        </p>
                      );
                    }

                    return (
                      <div className="lang-drawer-decks-list">
                        {matchDecks.slice(0, 4).map((d) => (
                          <div key={d.id} className="lang-drawer-deck-item">
                            <span style={{ fontWeight: 600, color: "#e2e8f0" }}>📚 {d.title}</span>
                            <span style={{ fontSize: "0.74rem", color: "#38bdf8" }}>
                              {d.flashcards?.length || d.cardCount || 0} {isTamil ? "அட்டைகள்" : "cards"}
                            </span>
                          </div>
                        ))}
                      </div>
                    );
                  })()}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================
          18. & 19. ADD LANGUAGE MODAL
          ==================================================================== */}
      {showAddModal && (
        <div
          className="lang-modal-backdrop"
          onClick={() => {
            if (!addModalSubmitting) setShowAddModal(false);
          }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-track-title"
        >
          <div className="lang-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="lang-modal-header">
              <div>
                <h3 id="add-track-title" className="lang-modal-title">
                  {isTamil ? "மொழிப் பாடத்திட்டத்தை உருவாக்கவும்" : "Create Language Track"}
                </h3>
                <p className="lang-modal-subtitle">
                  {isTamil
                    ? "புதிய பாடத்திட்ட பாதை மற்றும் மொழி தேர்ச்சி நிலையை கட்டமைக்கவும்."
                    : "Configure a new curriculum path and language proficiency level."}
                </p>
              </div>
              <button
                type="button"
                className="lang-modal-close-btn"
                disabled={addModalSubmitting}
                onClick={() => setShowAddModal(false)}
                aria-label={isTamil ? "உரையாடலை மூடு" : "Close dialog"}
              >
                ✕
              </button>
            </div>

            {addModalError && (
              <div className="lang-modal-error-banner" role="alert">
                <span>⚠️ {addModalError}</span>
              </div>
            )}

            {addModalSuccess && (
              <div className="lang-modal-success-banner" role="status">
                <span>✓ {addModalSuccess}</span>
              </div>
            )}

            <form onSubmit={handleCreateTrack} className="lang-modal-form">
              <div className="lang-form-group">
                <label htmlFor="modal-lang-name" className="lang-form-label">
                  {isTamil ? "மொழியின் பெயர்" : "Language Name"} <span className="lang-required-asterisk">*</span>
                </label>
                <input
                  id="modal-lang-name"
                  type="text"
                  className="lang-form-input"
                  placeholder="e.g. French, Spanish, Japanese, Tamil"
                  value={newLangName}
                  onChange={(e) => setNewLangName(e.target.value)}
                  disabled={addModalSubmitting}
                  required
                  autoFocus
                />
              </div>

              <div className="lang-form-row-2">
                <div className="lang-form-group">
                  <label htmlFor="modal-lang-iso" className="lang-form-label">
                    {isTamil ? "ISO குறியீடு" : "ISO Code"} <span className="lang-required-asterisk">*</span>
                  </label>
                  <input
                    id="modal-lang-iso"
                    type="text"
                    className="lang-form-input"
                    placeholder="e.g. fr, es, ja, ta"
                    value={newLangIso}
                    onChange={(e) => setNewLangIso(e.target.value)}
                    disabled={addModalSubmitting}
                    maxLength={10}
                    required
                  />
                </div>

                <div className="lang-form-group">
                  <label htmlFor="modal-lang-level" className="lang-form-label">
                    {isTamil ? "சிரம நிலை" : "Difficulty"} <span className="lang-required-asterisk">*</span>
                  </label>
                  <select
                    id="modal-lang-level"
                    className="lang-form-select"
                    value={newLangLevel}
                    onChange={(e) => setNewLangLevel(e.target.value)}
                    disabled={addModalSubmitting}
                  >
                    <option value="BEGINNER">{isTamil ? "தொடக்கநிலை" : "Beginner"}</option>
                    <option value="INTERMEDIATE">{isTamil ? "இடைநிலை" : "Intermediate"}</option>
                    <option value="ADVANCED">{isTamil ? "மேம்பட்ட நிலை" : "Advanced"}</option>
                  </select>
                </div>
              </div>

              <div className="lang-form-group">
                <label htmlFor="modal-lang-desc" className="lang-form-label">
                  {isTamil ? "விளக்கம்" : "Description"}
                </label>
                <textarea
                  id="modal-lang-desc"
                  rows={3}
                  className="lang-form-textarea"
                  placeholder={
                    isTamil
                      ? "பாடத்திட்ட மைல்கற்கள், சொல்லகராதி நோக்கம் அல்லது உரையாடல் திறன்களை விவரிக்கவும்..."
                      : "Describe curriculum milestones, vocabulary scope, or conversation skills..."
                  }
                  value={newLangDesc}
                  onChange={(e) => setNewLangDesc(e.target.value)}
                  disabled={addModalSubmitting}
                />
              </div>

              <div className="lang-modal-footer">
                <button
                  type="button"
                  className="lang-btn-glass"
                  disabled={addModalSubmitting}
                  onClick={() => setShowAddModal(false)}
                >
                  {isTamil ? "ரத்து செய்" : "Cancel"}
                </button>
                {/* 22. Duplicate submission protection */}
                <button
                  type="submit"
                  className="lang-btn-primary"
                  disabled={addModalSubmitting}
                >
                  {addModalSubmitting
                    ? (isTamil ? "உருவாக்குகிறது..." : "Creating...")
                    : (isTamil ? "தடத்தை உருவாக்கவும்" : "Create Track")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ====================================================================
          24. & 25. ASSIGN LINGUIST MODAL
          ==================================================================== */}
      {showAssignModal && assignTrack && (
        <div
          className="lang-modal-backdrop"
          onClick={() => {
            if (!assignModalSubmitting) setShowAssignModal(false);
          }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="assign-modal-title"
        >
          <div className="lang-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="lang-modal-header">
              <div>
                <h3 id="assign-modal-title" className="lang-modal-title">
                  {isTamil ? "மொழி ஆசிரியர் ஒதுக்கவும்" : "Assign Linguist"}
                </h3>
                <p className="lang-modal-subtitle">
                  {isTamil
                    ? "இந்தத் தடத்தை நிர்வகிக்கவும் மேற்பார்வையிடவும் சரிபார்க்கப்பட்ட மொழிப் பொறுப்பாளரை ஒதுக்கவும்."
                    : "Assign a verified language curator to manage and supervise this track."}
                </p>
              </div>
              <button
                type="button"
                className="lang-modal-close-btn"
                disabled={assignModalSubmitting}
                onClick={() => setShowAssignModal(false)}
                aria-label={isTamil ? "உரையாடலை மூடு" : "Close dialog"}
              >
                ✕
              </button>
            </div>

            {assignModalError && (
              <div className="lang-modal-error-banner" role="alert">
                <span>⚠️ {assignModalError}</span>
              </div>
            )}

            {assignModalSuccess && (
              <div className="lang-modal-success-banner" role="status">
                <span>✓ {assignModalSuccess}</span>
              </div>
            )}

            <form onSubmit={handleAssignLinguist} className="lang-modal-form">
              {/* Selected Language Display */}
              <div className="lang-selected-track-display">
                <span className="lang-flag-badge" style={{ fontSize: "1.4rem" }}>
                  {getLanguageFlag(assignTrack.isoCode, assignTrack.languageName || assignTrack.name)}
                </span>
                <div>
                  <div style={{ fontSize: "0.72rem", color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                    {isTamil ? "தேர்ந்தெடுக்கப்பட்ட மொழி" : "Selected Language"}
                  </div>
                  <strong style={{ fontSize: "1.05rem", color: "#ffffff" }}>
                    {assignTrack.languageName || assignTrack.name}
                  </strong>
                  <span style={{ fontSize: "0.75rem", color: "#38bdf8", marginLeft: "8px" }}>
                    (ISO: {(assignTrack.isoCode || "EN").toUpperCase()})
                  </span>
                </div>
              </div>

              {/* Select Linguist Control */}
              <div className="lang-form-group">
                <label htmlFor="modal-linguist-select" className="lang-form-label">
                  {isTamil ? "மொழி ஆசிரியரைத் தேர்ந்தெடுக்கவும்" : "Select Linguist"} <span className="lang-required-asterisk">*</span>
                </label>

                <select
                  id="modal-linguist-select"
                  className="lang-form-select"
                  value={selectedLinguistId}
                  onChange={(e) => setSelectedLinguistId(e.target.value)}
                  disabled={assignModalSubmitting || realLinguists.length === 0}
                  required
                >
                  <option value="">
                    {isTamil ? "— பதிவுசெய்த மொழி ஆசிரியரைத் தேர்ந்தெடுக்கவும் —" : "— Select a registered linguist —"}
                  </option>
                  {realLinguists.map((ling) => (
                    <option key={ling.id || ling.username} value={ling.id}>
                      {ling.fullName || ling.username} (@{ling.username}) — User ID: {ling.id}
                    </option>
                  ))}
                </select>
              </div>

              {realLinguists.length === 0 && (
                <div className="lang-modal-info" style={{ marginTop: "8px", color: "#94a3b8", fontSize: "0.78rem" }}>
                  {isTamil
                    ? "பதிவுசெய்யப்பட்ட மொழி ஆசிரியர்கள் எவரும் கிடைக்கவில்லை."
                    : "No registered linguists are available."}
                </div>
              )}

              <div className="lang-modal-footer">
                <button
                  type="button"
                  className="lang-btn-glass"
                  disabled={assignModalSubmitting}
                  onClick={() => setShowAssignModal(false)}
                >
                  {isTamil ? "ரத்து செய்" : "Cancel"}
                </button>
                {/* 22. Duplicate submission protection */}
                <button
                  type="submit"
                  className="lang-btn-primary"
                  disabled={assignModalSubmitting || !selectedLinguistId}
                >
                  {assignModalSubmitting
                    ? (isTamil ? "ஒதுக்குகிறது..." : "Assigning...")
                    : (isTamil ? "மொழி ஆசிரியர் ஒதுக்கவும்" : "Assign Linguist")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}


// /* Language management action refinements */
// .lang-action-dropdown-menu { z-index: 9999 !important; }
// .lang-action-dropdown-item.lang-delete-action { color: #f87171 !important; }
// .lang-action-dropdown-item.lang-delete-action:hover { color: #fecaca !important; background: rgba(239, 68, 68, 0.10) !important; }
// .lang-action-dropdown-item:disabled { opacity: 0.55; cursor: not-allowed; }
