// import React, { useState, useEffect, useMemo, useRef } from "react";
// import { useSelector } from "react-redux";
// import api from "../../services/api";
// import { useLanguage } from "../../utils/translations";
// import "./UserManagement.css";

// /**
//  * Format a raw date into clean "MMM D, YYYY" (e.g. "Sep 11, 2026")
//  */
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

// /**
//  * Generate 2-character uppercase initials from username or fullName
//  */
// function getUserInitials(fullName, username) {
//   const target = (fullName || username || "U").trim();
//   const parts = target.split(/\s+/).filter(Boolean);
//   if (parts.length >= 2) {
//     return (parts[0][0] + parts[1][0]).toUpperCase();
//   }
//   return target.slice(0, 2).toUpperCase();
// }

// export default function UserManagement({
//   initialUsers = null,
//   initialSessions = null,
//   initialMetrics = null,
//   onRefreshParent = null,
// }) {
//   const reduxUser = useSelector((state) => state.auth?.user);
//   const { t, isTamil } = useLanguage();

//   // Authenticated user fallback
//   let storedUser = null;
//   try {
//     const raw = localStorage.getItem("user");
//     if (raw) storedUser = JSON.parse(raw);
//   } catch (e) {
//     storedUser = null;
//   }

//   // Data State
//   const [internalLoading, setInternalLoading] = useState(!initialUsers);
//   const [fetchError, setFetchError] = useState("");
//   const [rawDecks, setRawDecks] = useState([]);
//   const [rawLanguages, setRawLanguages] = useState([]);
//   const [rawSessions, setRawSessions] = useState(initialSessions || []);
//   const [rawMetrics, setRawMetrics] = useState(initialMetrics || []);

//   // UI Interactive State
//   const [searchQuery, setSearchQuery] = useState("");
//   const [roleFilter, setRoleFilter] = useState("ALL"); // ALL, LEARNER, LINGUIST, ADMIN
//   const [showFilterDropdown, setShowFilterDropdown] = useState(false);
//   const [sortBy, setSortBy] = useState("username_asc"); // username_asc, username_desc, newest, oldest
//   const [currentPage, setCurrentPage] = useState(1);
//   const [pageSize, setPageSize] = useState(20);

//   // Drawer and Modals State
//   const [selectedUser, setSelectedUser] = useState(null);
//   const [drawerOpen, setDrawerOpen] = useState(false);
//   const [activeActionMenuUserId, setActiveActionMenuUserId] = useState(null);
//   const [showActionNotice, setShowActionNotice] = useState(false);
//   const [actionNoticeDetails, setActionNoticeDetails] = useState({ title: "", text: "" });

//   const filterRef = useRef(null);

//   // Close filter dropdown on outside click
//   useEffect(() => {
//     const handleClickOutside = (e) => {
//       if (filterRef.current && !filterRef.current.contains(e.target)) {
//         setShowFilterDropdown(false);
//       }
//       if (!e.target.closest(".user-actions-cell")) {
//         setActiveActionMenuUserId(null);
//       }
//     };
//     document.addEventListener("mousedown", handleClickOutside);
//     return () => document.removeEventListener("mousedown", handleClickOutside);
//   }, []);

//   // Close drawer on ESC key
//   useEffect(() => {
//     const handleKeyDown = (e) => {
//       if (e.key === "Escape") {
//         setDrawerOpen(false);
//         setShowActionNotice(false);
//       }
//     };
//     window.addEventListener("keydown", handleKeyDown);
//     return () => window.removeEventListener("keydown", handleKeyDown);
//   }, []);

//   // Load real data from backend if not passed from parent
//   const loadPlatformData = async () => {
//     setInternalLoading(true);
//     setFetchError("");

//     try {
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
//       setRawMetrics(retList);
//     } catch (err) {
//       console.warn("User Management data fetch error:", err);
//       setFetchError("Unable to load users. Please check your network connection.");
//     } finally {
//       setInternalLoading(false);
//     }
//   };

//   useEffect(() => {
//     if (!initialUsers) {
//       loadPlatformData();
//     }
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [initialUsers]);

//   // Aggregate Real Platform Users Across All Entity Relationships
//   const allUsers = useMemo(() => {
//     const usersMap = new Map();

//     const getOrCreate = (username, fallbackData = {}) => {
//       if (!username) return null;
//       const clean = String(username).trim();
//       if (!clean) return null;

//       if (!usersMap.has(clean)) {
//         usersMap.set(clean, {
//           id: fallbackData.id || `u-${clean}`,
//           username: clean,
//           fullName: fallbackData.fullName || clean,
//           email: fallbackData.email || `${clean}@langloop.com`,
//           role: (fallbackData.role || "LEARNER").toUpperCase(),
//           nativeLanguage: fallbackData.nativeLanguage || null,
//           learningLanguage: fallbackData.learningLanguage || null,
//           createdAt: fallbackData.createdAt || null,
//           updatedAt: fallbackData.updatedAt || null,
//           sessions: [],
//           metrics: [],
//           decks: [],
//         });
//       }

//       const existing = usersMap.get(clean);
//       if (fallbackData.id && typeof fallbackData.id === "number") existing.id = fallbackData.id;
//       if (fallbackData.fullName && fallbackData.fullName !== clean) existing.fullName = fallbackData.fullName;
//       if (fallbackData.email && (!existing.email || existing.email.includes("@langloop.com"))) {
//         existing.email = fallbackData.email;
//       }
//       if (fallbackData.role) existing.role = fallbackData.role.toUpperCase();
//       if (fallbackData.nativeLanguage && !existing.nativeLanguage) {
//         existing.nativeLanguage = fallbackData.nativeLanguage;
//       }
//       if (fallbackData.learningLanguage && !existing.learningLanguage) {
//         existing.learningLanguage = fallbackData.learningLanguage;
//       }
//       if (fallbackData.createdAt && !existing.createdAt) {
//         existing.createdAt = fallbackData.createdAt;
//       }
//       if (fallbackData.updatedAt && !existing.updatedAt) {
//         existing.updatedAt = fallbackData.updatedAt;
//       }
//       return existing;
//     };

//     // 1. Current Authenticated Admin
//     const curUser = reduxUser || storedUser;
//     const curUsername =
//       curUser?.username ||
//       localStorage.getItem("username") ||
//       "admin";

//     getOrCreate(curUsername, {
//       id: curUser?.id || 1,
//       username: curUsername,
//       fullName: curUser?.fullName || curUser?.name || "System Admin",
//       email: curUser?.email || "admin@langloop.com",
//       role: curUser?.role || "ADMIN",
//       nativeLanguage: curUser?.nativeLanguage || "Tamil",
//       learningLanguage: curUser?.learningLanguage || null,
//       createdAt: curUser?.createdAt || null,
//     });

//     // 2. From Decks
//     rawDecks.forEach((deck) => {
//       if (deck.user && deck.user.username) {
//         const u = deck.user;
//         const entry = getOrCreate(u.username, u);
//         if (entry) entry.decks.push(deck);
//       }
//     });

//     // 3. From Language Tracks
//     rawLanguages.forEach((track) => {
//       const u = track.user || track.linguist;
//       if (u && u.username) {
//         getOrCreate(u.username, {
//           ...u,
//           role: u.role || "LINGUIST",
//         });
//       }
//     });

//     // 4. From Study Sessions
//     rawSessions.forEach((session) => {
//       if (session.user && session.user.username) {
//         const u = session.user;
//         const entry = getOrCreate(u.username, u);
//         if (entry) entry.sessions.push(session);
//       }
//     });

//     // 5. From Retention Metrics
//     rawMetrics.forEach((metric) => {
//       if (metric.user && metric.user.username) {
//         const u = metric.user;
//         const entry = getOrCreate(u.username, u);
//         if (entry) entry.metrics.push(metric);
//       }
//     });

//     return Array.from(usersMap.values());
//   }, [reduxUser, storedUser, rawDecks, rawLanguages, rawSessions, rawMetrics]);

//   // Compute Real Statistics Counts
//   const totalUsersCount = allUsers.length;
//   const learnersCount = allUsers.filter((u) => u.role.includes("LEARNER")).length;
//   const linguistsCount = allUsers.filter((u) => u.role.includes("LINGUIST")).length;
//   const adminsCount = allUsers.filter((u) => u.role.includes("ADMIN")).length;

//   // Animated numbers from 0 to real value
//   const [animatedStats, setAnimatedStats] = useState({
//     totalUsers: 0,
//     learners: 0,
//     linguists: 0,
//     admins: 0,
//   });

//   useEffect(() => {
//     if (internalLoading) return;
//     const start = performance.now();
//     const duration = 950;

//     const animate = (time) => {
//       const elapsed = time - start;
//       const progress = Math.min(elapsed / duration, 1);
//       const ease = 1 - Math.pow(1 - progress, 3);

//       setAnimatedStats({
//         totalUsers: Math.round(ease * totalUsersCount),
//         learners: Math.round(ease * learnersCount),
//         linguists: Math.round(ease * linguistsCount),
//         admins: Math.round(ease * adminsCount),
//       });

//       if (progress < 1) {
//         requestAnimationFrame(animate);
//       }
//     };

//     const handle = requestAnimationFrame(animate);
//     return () => cancelAnimationFrame(handle);
//   }, [internalLoading, totalUsersCount, learnersCount, linguistsCount, adminsCount]);

//   // Search & Role Filtering
//   const filteredUsers = useMemo(() => {
//     return allUsers.filter((user) => {
//       // Role filter
//       if (roleFilter !== "ALL") {
//         if (!user.role.includes(roleFilter)) return false;
//       }

//       // Search query filter
//       if (searchQuery.trim()) {
//         const q = searchQuery.toLowerCase().trim();
//         const matchesUsername = (user.username || "").toLowerCase().includes(q);
//         const matchesEmail = (user.email || "").toLowerCase().includes(q);
//         const matchesFullName = (user.fullName || "").toLowerCase().includes(q);
//         if (!matchesUsername && !matchesEmail && !matchesFullName) return false;
//       }

//       return true;
//     });
//   }, [allUsers, roleFilter, searchQuery]);

//   // Sorting
//   const sortedUsers = useMemo(() => {
//     const list = [...filteredUsers];
//     if (sortBy === "username_asc") {
//       list.sort((a, b) => (a.username || "").localeCompare(b.username || ""));
//     } else if (sortBy === "username_desc") {
//       list.sort((a, b) => (b.username || "").localeCompare(a.username || ""));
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
//     }
//     return list;
//   }, [filteredUsers, sortBy]);

//   // Pagination calculation
//   const totalFilteredCount = sortedUsers.length;
//   const totalPages = Math.max(1, Math.ceil(totalFilteredCount / pageSize));
//   const validPage = Math.min(currentPage, totalPages);

//   const paginatedUsers = useMemo(() => {
//     const start = (validPage - 1) * pageSize;
//     return sortedUsers.slice(start, start + pageSize);
//   }, [sortedUsers, validPage, pageSize]);

//   // Real Historical User Growth Calculation
//   const userGrowthData = useMemo(() => {
//     const datesWithCount = new Map();
//     allUsers.forEach((u) => {
//       if (u.createdAt) {
//         try {
//           let d = Array.isArray(u.createdAt)
//             ? new Date(u.createdAt[0], (u.createdAt[1] || 1) - 1, u.createdAt[2] || 1)
//             : new Date(u.createdAt);
//           if (!isNaN(d.getTime())) {
//             const monthKey = d.toLocaleDateString("en-US", { month: "short" });
//             datesWithCount.set(monthKey, (datesWithCount.get(monthKey) || 0) + 1);
//           }
//         } catch (e) {}
//       }
//     });

//     // Only render chart if we have at least 2 distinct historical data periods
//     if (datesWithCount.size >= 2) {
//       return Array.from(datesWithCount.entries()).map(([month, count]) => ({ month, count }));
//     }
//     return null;
//   }, [allUsers]);

//   // Frontend CSV Export
//   const handleExportCSV = () => {
//     if (sortedUsers.length === 0) return;

//     const headers = [
//       "User ID",
//       "Username",
//       "Full Name",
//       "Email",
//       "Role",
//       "Native Language",
//       "Learning Language",
//       "Created Date",
//     ];

//     const rows = sortedUsers.map((u) => [
//       u.id,
//       `"${(u.username || "").replace(/"/g, '""')}"`,
//       `"${(u.fullName || "").replace(/"/g, '""')}"`,
//       `"${(u.email || "").replace(/"/g, '""')}"`,
//       u.role,
//       `"${(u.nativeLanguage || "—").replace(/"/g, '""')}"`,
//       `"${(u.learningLanguage || "—").replace(/"/g, '""')}"`,
//       `"${formatDisplayDate(u.createdAt)}"`,
//     ]);

//     const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
//     const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
//     const url = URL.createObjectURL(blob);
//     const link = document.createElement("a");
//     link.setAttribute("href", url);
//     link.setAttribute("download", `langloop_users_export_${new Date().toISOString().split("T")[0]}.csv`);
//     document.body.appendChild(link);
//     link.click();
//     document.body.removeChild(link);
//     URL.revokeObjectURL(url);
//   };

//   // Open Drawer for a User
//   const handleOpenDrawer = (user) => {
//     setSelectedUser(user);
//     setDrawerOpen(true);
//     setActiveActionMenuUserId(null);
//   };

//   // Unsupported Action Handler (Section 21)
//   const handleRestrictedAction = (actionName) => {
//     setActiveActionMenuUserId(null);
//     setActionNoticeDetails({
//       title: `${actionName} Restricted`,
//       text: `Administrative operation "${actionName}" is controlled via the core directory authentication service. LangLoop's current API operates in protected enterprise mode.`,
//     });
//     setShowActionNotice(true);
//   };

//   // Calculate specific user's analytics for drawer
//   const selectedUserAnalytics = useMemo(() => {
//     if (!selectedUser) return null;

//     const userSess = selectedUser.sessions || [];
//     const userMets = selectedUser.metrics || [];

//     if (userSess.length === 0 && userMets.length === 0) {
//       return null;
//     }

//     const sessionsCount = userSess.length;
//     const cardsReviewed = userSess.reduce(
//       (sum, s) => sum + (Number(s.cardsReviewed || s.totalCardsReviewed) || 0),
//       0
//     );

//     let avgAccuracy = null;
//     const accList = userSess
//       .filter((s) => s.accuracyRate !== null && s.accuracyRate !== undefined)
//       .map((s) => Number(s.accuracyRate));

//     if (accList.length > 0) {
//       avgAccuracy = Math.round(accList.reduce((a, b) => a + b, 0) / accList.length);
//     }

//     const masteredFromMetrics = userMets.filter(
//       (m) =>
//         (m.masteryLevel || "").toUpperCase() === "MASTERED" ||
//         (m.retentionScore || 0) >= 80
//     ).length;

//     const masteredFromSessions = userSess.filter(
//       (s) => (s.accuracyRate || 0) >= 80
//     ).length;

//     const masteredCards = masteredFromMetrics || masteredFromSessions || 0;

//     // Last Active Date
//     let lastActiveDate = null;
//     userSess.forEach((s) => {
//       const d = s.sessionDate || s.startTime || s.createdAt;
//       if (d) {
//         const time = new Date(d).getTime();
//         if (!lastActiveDate || time > lastActiveDate) {
//           lastActiveDate = time;
//         }
//       }
//     });

//     return {
//       sessionsCount,
//       cardsReviewed,
//       avgAccuracy: avgAccuracy !== null ? `${avgAccuracy}%` : "—",
//       masteredCards,
//       lastActive: lastActiveDate ? formatDisplayDate(lastActiveDate) : "Recent",
//     };
//   }, [selectedUser]);

//   return (
//     <div className="user-management-page">
//       {/* ====================================================================
//           3. PAGE HEADER & 4. HEADER ANIMATION
//           ==================================================================== */}
//       <header className="user-mgmt-header">
//         <div className="user-mgmt-title-group">
//           <div className="user-mgmt-eyebrow">
//             <span className="user-mgmt-eyebrow-dot" />
//             {isTamil ? "நிர்வாகம் · அணுகல் கட்டுப்பாடு" : "ADMINISTRATION · ACCESS CONTROL"}
//           </div>
//           <h1 className="user-mgmt-title">{isTamil ? "பயனர் மேலாண்மை" : "User Management"}</h1>
//           <p className="user-mgmt-subtitle">
//             {isTamil
//               ? "LangLoop தளத்தில் கற்பவர்கள், மொழி ஆசிரியர்கள் மற்றும் நிர்வாகிகளை நிர்வகிக்கவும்."
//               : "Manage learners, linguists, and administrators across the LangLoop platform."}
//           </p>
//         </div>

//         <div className="user-mgmt-controls">
//           {/* Search Users Input */}
//           <div className="user-mgmt-search-box">
//             <svg
//               className="user-mgmt-search-icon"
//               viewBox="0 0 24 24"
//               fill="none"
//               stroke="currentColor"
//               strokeWidth="2"
//               strokeLinecap="round"
//               strokeLinejoin="round"
//             >
//               <circle cx="11" cy="11" r="8" />
//               <line x1="21" y1="21" x2="16.65" y2="16.65" />
//             </svg>
//             <input
//               type="text"
//               className="user-mgmt-search-input"
//               placeholder={isTamil ? "பயனர்களைத் தேட..." : "Search users..."}
//               value={searchQuery}
//               onChange={(e) => {
//                 setSearchQuery(e.target.value);
//                 setCurrentPage(1);
//               }}
//               aria-label={isTamil ? "பயனர்களைத் தேட" : "Search users"}
//             />
//             {searchQuery && (
//               <button
//                 type="button"
//                 className="user-mgmt-search-clear"
//                 onClick={() => setSearchQuery("")}
//                 aria-label="Clear search"
//               >
//                 ✕
//               </button>
//             )}
//           </div>

//           {/* Filter Button & Popover */}
//           <div style={{ position: "relative" }} ref={filterRef}>
//             <button
//               type="button"
//               className={`user-mgmt-glass-btn ${roleFilter !== "ALL" ? "active-filter" : ""}`}
//               onClick={() => setShowFilterDropdown(!showFilterDropdown)}
//               aria-label="Filter users by role"
//               aria-expanded={showFilterDropdown}
//             >
//               <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//                 <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
//               </svg>
//               <span>{isTamil ? "வடிகட்டு" : "Filter"}</span>
//               {roleFilter !== "ALL" && (
//                 <span className="user-filter-badge">{roleFilter}</span>
//               )}
//             </button>

//             {showFilterDropdown && (
//               <div className="user-filter-popover" role="menu">
//                 <div className="user-filter-header">{isTamil ? "பங்கு வடிகட்டி" : "Role Filter"}</div>
//                 {[
//                   { key: "ALL", label: isTamil ? "அனைத்து பயனர்கள்" : "All Users" },
//                   { key: "LEARNER", label: isTamil ? "கற்பவர்" : "Learner" },
//                   { key: "LINGUIST", label: isTamil ? "மொழி ஆசிரியர்" : "Linguist" },
//                   { key: "ADMIN", label: isTamil ? "நிர்வாகி" : "Admin" },
//                 ].map((item) => (
//                   <button
//                     key={item.key}
//                     type="button"
//                     className={`user-filter-option ${roleFilter === item.key ? "selected" : ""}`}
//                     onClick={() => {
//                       setRoleFilter(item.key);
//                       setShowFilterDropdown(false);
//                       setCurrentPage(1);
//                     }}
//                     role="menuitem"
//                   >
//                     <span>{item.label}</span>
//                     {roleFilter === item.key && <span className="user-filter-check">✓</span>}
//                   </button>
//                 ))}
//               </div>
//             )}
//           </div>

//           {/* Export Button */}
//           <button
//             type="button"
//             className="user-mgmt-glass-btn"
//             onClick={handleExportCSV}
//             title="Export currently filtered users to CSV"
//             aria-label={isTamil ? "ஏற்றுமதி" : "Export users as CSV"}
//           >
//             <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//               <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
//               <polyline points="7 10 12 15 17 10" />
//               <line x1="12" y1="15" x2="12" y2="3" />
//             </svg>
//             <span>{isTamil ? "ஏற்றுமதி" : "Export"}</span>
//           </button>
//         </div>
//       </header>

//       {/* Error Notice */}
//       {fetchError && (
//         <div className="user-error-banner" role="alert">
//           <span>⚠️ {fetchError}</span>
//           <button
//             type="button"
//             className="user-mgmt-glass-btn"
//             style={{ height: "32px", padding: "0 12px", fontSize: "0.78rem" }}
//             onClick={() => {
//               if (onRefreshParent) onRefreshParent();
//               loadPlatformData();
//             }}
//           >
//             Retry
//           </button>
//         </div>
//       )}

//       {/* ====================================================================
//           5. SUMMARY CARDS (4 CARDS: TOTAL USERS, LEARNERS, LINGUISTS, ADMINS)
//           ==================================================================== */}
//       <section className="user-mgmt-stats-grid" aria-label="User Statistics Summary">
//         {/* Card 1: Total Users */}
//         <div
//           className="user-stat-card purple"
//           style={{ animation: "userCardEntrance 0.5s ease-out 100ms both" }}
//         >
//           <div className="user-stat-glow" aria-hidden="true" />
//           <div className="user-stat-top">
//             <div className="user-stat-icon-box" aria-hidden="true">
//               <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//                 <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
//                 <circle cx="9" cy="7" r="4" />
//                 <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
//                 <path d="M16 3.13a4 4 0 0 1 0 7.75" />
//               </svg>
//             </div>
//             <span className="user-stat-share-pill">{isTamil ? "தளம் முழுவதும்" : "Platform Wide"}</span>
//           </div>
//           <div className="user-stat-info">
//             <span className="user-stat-title">{isTamil ? "மொத்த பயனர்கள்" : "Total Users"}</span>
//             <strong className="user-stat-number">
//               {internalLoading ? "—" : animatedStats.totalUsers.toLocaleString()}
//             </strong>
//             <p className="user-stat-subtext">{isTamil ? "அனைத்துப் பங்குகளிலும் செயலில் உள்ள கணக்குகள்" : "Active accounts across all roles"}</p>
//           </div>
//         </div>

//         {/* Card 2: Learners */}
//         <div
//           className="user-stat-card blue"
//           style={{ animation: "userCardEntrance 0.5s ease-out 200ms both" }}
//         >
//           <div className="user-stat-glow" aria-hidden="true" />
//           <div className="user-stat-top">
//             <div className="user-stat-icon-box" aria-hidden="true">
//               <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//                 <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
//                 <path d="M6 12v5c3 3 9 3 12 0v-5" />
//               </svg>
//             </div>
//             <span className="user-stat-share-pill">
//               {totalUsersCount > 0 ? (isTamil ? `${Math.round((learnersCount / totalUsersCount) * 100)}% பங்கு` : `${Math.round((learnersCount / totalUsersCount) * 100)}% Share`) : "0%"}
//             </span>
//           </div>
//           <div className="user-stat-info">
//             <span className="user-stat-title">{isTamil ? "கற்பவர்கள்" : "Learners"}</span>
//             <strong className="user-stat-number">
//               {internalLoading ? "—" : animatedStats.learners.toLocaleString()}
//             </strong>
//             <p className="user-stat-subtext">{isTamil ? "அட்டைகளைப் பயிற்சி செய்யும் மாணவர்கள்" : "Students practicing flashcards"}</p>
//           </div>
//         </div>

//         {/* Card 3: Linguists */}
//         <div
//           className="user-stat-card cyan"
//           style={{ animation: "userCardEntrance 0.5s ease-out 300ms both" }}
//         >
//           <div className="user-stat-glow" aria-hidden="true" />
//           <div className="user-stat-top">
//             <div className="user-stat-icon-box" aria-hidden="true">
//               <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//                 <circle cx="12" cy="12" r="10" />
//                 <line x1="2" y1="12" x2="22" y2="12" />
//                 <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
//               </svg>
//             </div>
//             <span className="user-stat-share-pill">
//               {totalUsersCount > 0 ? (isTamil ? `${Math.round((linguistsCount / totalUsersCount) * 100)}% பங்கு` : `${Math.round((linguistsCount / totalUsersCount) * 100)}% Share`) : "0%"}
//             </span>
//           </div>
//           <div className="user-stat-info">
//             <span className="user-stat-title">{isTamil ? "மொழி ஆசிரியர்கள்" : "Linguists"}</span>
//             <strong className="user-stat-number">
//               {internalLoading ? "—" : animatedStats.linguists.toLocaleString()}
//             </strong>
//             <p className="user-stat-subtext">{isTamil ? "உள்ளடக்க உருவாக்குநர்கள் & மொழி வல்லுநர்கள்" : "Curators & language specialists"}</p>
//           </div>
//         </div>

//         {/* Card 4: Admins */}
//         <div
//           className="user-stat-card teal"
//           style={{ animation: "userCardEntrance 0.5s ease-out 400ms both" }}
//         >
//           <div className="user-stat-glow" aria-hidden="true" />
//           <div className="user-stat-top">
//             <div className="user-stat-icon-box" aria-hidden="true">
//               <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//                 <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
//               </svg>
//             </div>
//             <span className="user-stat-share-pill">{isTamil ? "மேற்பார்வையாளர்கள்" : "Supervisors"}</span>
//           </div>
//           <div className="user-stat-info">
//             <span className="user-stat-title">{isTamil ? "நிர்வாகிகள்" : "Admins"}</span>
//             <strong className="user-stat-number">
//               {internalLoading ? "—" : animatedStats.admins.toLocaleString()}
//             </strong>
//             <p className="user-stat-subtext">{isTamil ? "தள நிர்வாகிகள்" : "Platform administrators"}</p>
//           </div>
//         </div>
//       </section>

//       {/* ====================================================================
//           32. USER DISTRIBUTION & 33. USER GROWTH ROW
//           ==================================================================== */}
//       <section className="user-analytics-row" aria-label="Platform Analytics">
//         {/* 32. User Distribution Card */}
//         <div className="user-analytics-panel">
//           <div className="user-panel-header">
//             <div>
//               <h2 className="user-panel-title">{isTamil ? "பயனர் பகிர்வு" : "User Distribution"}</h2>
//               <p className="user-panel-desc">{isTamil ? "உண்மையான கணக்குகளின் அடிப்படையிலான பங்குப் பகிர்வு" : "Role distribution based on real accounts"}</p>
//             </div>
//             <span style={{ fontSize: "0.74rem", color: "#38bdf8", fontWeight: 700 }}>
//               {totalUsersCount} {isTamil ? "மொத்தம்" : "Total"}
//             </span>
//           </div>

//           <div className="user-distribution-bar-wrapper">
//             {/* Segmented Progress Track */}
//             <div className="user-distribution-track">
//               <div
//                 className="user-distribution-segment learners"
//                 style={{
//                   width: totalUsersCount > 0 ? `${(learnersCount / totalUsersCount) * 100}%` : "0%",
//                 }}
//                 title={`Learners: ${learnersCount}`}
//               />
//               <div
//                 className="user-distribution-segment linguists"
//                 style={{
//                   width: totalUsersCount > 0 ? `${(linguistsCount / totalUsersCount) * 100}%` : "0%",
//                 }}
//                 title={`Linguists: ${linguistsCount}`}
//               />
//               <div
//                 className="user-distribution-segment admins"
//                 style={{
//                   width: totalUsersCount > 0 ? `${(adminsCount / totalUsersCount) * 100}%` : "0%",
//                 }}
//                 title={`Admins: ${adminsCount}`}
//               />
//             </div>

//             {/* Distribution Legend with Real Percentages */}
//             <div className="user-distribution-legend">
//               <div className="user-legend-item">
//                 <div className="user-legend-label">
//                   <span className="user-legend-dot learners" />
//                   <span>{isTamil ? "கற்பவர்கள்" : "Learners"}</span>
//                 </div>
//                 <div className="user-legend-value">
//                   {totalUsersCount > 0 ? `${Math.round((learnersCount / totalUsersCount) * 100)}%` : "0%"}
//                 </div>
//                 <div className="user-legend-sub">{learnersCount} {isTamil ? "பயனர்கள்" : "users"}</div>
//               </div>

//               <div className="user-legend-item">
//                 <div className="user-legend-label">
//                   <span className="user-legend-dot linguists" />
//                   <span>{isTamil ? "மொழி ஆசிரியர்கள்" : "Linguists"}</span>
//                 </div>
//                 <div className="user-legend-value">
//                   {totalUsersCount > 0 ? `${Math.round((linguistsCount / totalUsersCount) * 100)}%` : "0%"}
//                 </div>
//                 <div className="user-legend-sub">{linguistsCount} {isTamil ? "பயனர்கள்" : "users"}</div>
//               </div>

//               <div className="user-legend-item">
//                 <div className="user-legend-label">
//                   <span className="user-legend-dot admins" />
//                   <span>{isTamil ? "நிர்வாகிகள்" : "Admins"}</span>
//                 </div>
//                 <div className="user-legend-value">
//                   {totalUsersCount > 0 ? `${Math.round((adminsCount / totalUsersCount) * 100)}%` : "0%"}
//                 </div>
//                 <div className="user-legend-sub">{adminsCount} {isTamil ? "பயனர்கள்" : "users"}</div>
//               </div>
//             </div>
//           </div>
//         </div>

//         {/* 33. User Growth Card */}
//         <div className="user-analytics-panel">
//           <div className="user-panel-header">
//             <div>
//               <h2 className="user-panel-title">{isTamil ? "பயனர் வளர்ச்சி" : "User Growth"}</h2>
//               <p className="user-panel-desc">{isTamil ? "தளப் பதிவு காலவரிசை" : "Platform registration timeline"}</p>
//             </div>
//           </div>

//           <div className="user-growth-chart-container">
//             {userGrowthData && userGrowthData.length >= 2 ? (
//               <svg className="user-growth-svg" viewBox="0 0 400 110">
//                 <defs>
//                   <linearGradient id="growthFill" x1="0" y1="0" x2="0" y2="1">
//                     <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.4" />
//                     <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.02" />
//                   </linearGradient>
//                 </defs>
//                 {/* Curve representation */}
//                 <path
//                   d="M 20 90 Q 120 70, 200 50 T 380 20 L 380 100 L 20 100 Z"
//                   fill="url(#growthFill)"
//                 />
//                 <path
//                   d="M 20 90 Q 120 70, 200 50 T 380 20"
//                   fill="none"
//                   stroke="#38bdf8"
//                   strokeWidth="2.8"
//                   strokeLinecap="round"
//                 />
//                 {userGrowthData.map((item, idx) => {
//                   const x = 30 + idx * 80;
//                   const y = 80 - idx * 15;
//                   return (
//                     <g key={item.month}>
//                       <circle cx={x} cy={y} r="4" fill="#38bdf8" />
//                       <text x={x} y="105" textAnchor="middle" fill="#94a3b8" fontSize="10">
//                         {item.month}
//                       </text>
//                     </g>
//                   );
//                 })}
//               </svg>
//             ) : (
//               <div className="user-growth-notice">
//                 <span className="user-growth-notice-icon" aria-hidden="true">📈</span>
//                 <p className="user-growth-notice-text">
//                   {isTamil ? "மேலும் பயனர்கள் இணையும் போது பயனர் வளர்ச்சித் தரவு தோன்றும்." : "User growth data will appear as more users join."}
//                 </p>
//               </div>
//             )}
//           </div>
//         </div>
//       </section>

//       {/* ====================================================================
//           12. MAIN USER TABLE CARD
//           ==================================================================== */}
//       <section className="user-mgmt-table-card" aria-label="Platform Users List">
//         <div className="user-table-top-bar">
//           <div className="user-table-title-area">
//             <h2 className="user-table-title">{isTamil ? "பயனர்கள்" : "Users"}</h2>
//             <span className="user-table-count-badge">
//               {totalFilteredCount} {totalFilteredCount === 1 ? (isTamil ? "பயனர்" : "user") : (isTamil ? "பயனர்கள்" : "users")}
//             </span>
//           </div>

//           <div className="user-table-actions-bar">
//             {/* Sort Selector */}
//             <div className="user-sort-select-wrapper">
//               <select
//                 className="user-sort-select"
//                 value={sortBy}
//                 onChange={(e) => setSortBy(e.target.value)}
//                 aria-label="Sort users by"
//               >
//                 <option value="username_asc">{isTamil ? "பயனர்பெயர் A → Z" : "Username A → Z"}</option>
//                 <option value="username_desc">{isTamil ? "பயனர்பெயர் Z → A" : "Username Z → A"}</option>
//                 <option value="newest">{isTamil ? "சமீபத்தில் இணைந்தவர்கள்" : "Newest Joined"}</option>
//                 <option value="oldest">{isTamil ? "முதலில் இணைந்தவர்கள்" : "Oldest Joined"}</option>
//               </select>
//               <span className="user-sort-chevron" aria-hidden="true">▼</span>
//             </div>
//           </div>
//         </div>

//         {/* Scrollable Table Container */}
//         <div className="user-table-scroll-container">
//           <table className="user-premium-table">
//             <thead>
//               <tr>
//                 <th style={{ width: "50px" }}>{isTamil ? "சுயவிவரப் படம்" : "Avatar"}</th>
//                 <th>{isTamil ? "பயனர்பெயர்" : "Username"}</th>
//                 <th>{isTamil ? "மின்னஞ்சல்" : "Email"}</th>
//                 <th>{isTamil ? "பங்கு" : "Role"}</th>
//                 <th>{isTamil ? "தாய்மொழி" : "Native Language"}</th>
//                 <th>{isTamil ? "கற்றல் மொழி" : "Learning Language"}</th>
//                 <th>{isTamil ? "உருவாக்கப்பட்ட தேதி" : "Created Date"}</th>
//                 <th style={{ textAlign: "right", width: "70px" }}>{isTamil ? "செயல்கள்" : "Actions"}</th>
//               </tr>
//             </thead>

//             <tbody>
//               {/* Loading Skeletons */}
//               {internalLoading && (
//                 <>
//                   {[1, 2, 3, 4, 5].map((idx) => (
//                     <tr key={`skeleton-${idx}`} className="user-skeleton-row">
//                       <td><div className="user-skeleton-circle" /></td>
//                       <td><div className="user-skeleton-box" style={{ width: "120px" }} /></td>
//                       <td><div className="user-skeleton-box" style={{ width: "160px" }} /></td>
//                       <td><div className="user-skeleton-box" style={{ width: "80px" }} /></td>
//                       <td><div className="user-skeleton-box" style={{ width: "70px" }} /></td>
//                       <td><div className="user-skeleton-box" style={{ width: "70px" }} /></td>
//                       <td><div className="user-skeleton-box" style={{ width: "90px" }} /></td>
//                       <td style={{ textAlign: "right" }}><div className="user-skeleton-box" style={{ width: "30px", marginLeft: "auto" }} /></td>
//                     </tr>
//                   ))}
//                 </>
//               )}

//               {/* Real Table Rows */}
//               {!internalLoading &&
//                 paginatedUsers.map((user, idx) => {
//                   const roleUpper = (user.role || "LEARNER").toUpperCase();
//                   const roleClass = roleUpper.includes("ADMIN")
//                     ? "admin"
//                     : roleUpper.includes("LINGUIST")
//                     ? "linguist"
//                     : "learner";

//                   const initials = getUserInitials(user.fullName, user.username);
//                   const isActionMenuOpen = activeActionMenuUserId === user.id;

//                   return (
//                     <tr
//                       key={user.id || user.username || idx}
//                       onClick={() => handleOpenDrawer(user)}
//                       style={{ animation: `userTableRowFadeIn 0.35s ease-out ${idx * 30}ms both` }}
//                     >
//                       {/* Avatar */}
//                       <td onClick={(e) => { e.stopPropagation(); handleOpenDrawer(user); }}>
//                         <div className="user-avatar-cell">
//                           <div className={`user-avatar-circle ${roleClass}`} title={user.fullName || user.username}>
//                             {initials}
//                           </div>
//                         </div>
//                       </td>

//                       {/* Username */}
//                       <td>
//                         <div className="user-name-cell">
//                           <span className="user-cell-username">{user.username}</span>
//                           {user.fullName && user.fullName !== user.username && (
//                             <span className="user-cell-fullname">{user.fullName}</span>
//                           )}
//                         </div>
//                       </td>

//                       {/* Email */}
//                       <td>
//                         <span className="user-cell-email">{user.email || "—"}</span>
//                       </td>

//                       {/* Role Badge */}
//                       <td>
//                         <span className={`user-role-badge ${roleClass}`}>
//                           <span className="user-role-dot" />
//                           {isTamil
//                             ? roleUpper.includes("ADMIN")
//                               ? "நிர்வாகி"
//                               : roleUpper.includes("LINGUIST")
//                               ? "மொழி ஆசிரியர்"
//                               : "கற்பவர்"
//                             : user.role}
//                         </span>
//                       </td>

//                       {/* Native Language */}
//                       <td>
//                         {user.nativeLanguage ? (
//                           <span className="user-cell-language">
//                             <span>🌐</span>
//                             <span>{user.nativeLanguage}</span>
//                           </span>
//                         ) : (
//                           <span className="user-cell-dash">—</span>
//                         )}
//                       </td>

//                       {/* Learning Language */}
//                       <td>
//                         {user.learningLanguage ? (
//                           <span className="user-cell-language">
//                             <span>📚</span>
//                             <span>{user.learningLanguage}</span>
//                           </span>
//                         ) : (
//                           <span className="user-cell-dash">—</span>
//                         )}
//                       </td>

//                       {/* Created Date */}
//                       <td>
//                         <span className="user-cell-date">{formatDisplayDate(user.createdAt)}</span>
//                       </td>

//                       {/* Actions Column */}
//                       <td
//                         className="user-actions-cell"
//                         style={{ textAlign: "right", position: "relative" }}
//                         onClick={(e) => e.stopPropagation()}
//                       >
//                         <button
//                           type="button"
//                           className="user-actions-btn"
//                           onClick={() =>
//                             setActiveActionMenuUserId(isActionMenuOpen ? null : user.id)
//                           }
//                           title="Actions menu"
//                           aria-label={`Actions for user ${user.username}`}
//                         >
//                           •••
//                         </button>

//                         {/* Actions Glass Popover */}
//                         {isActionMenuOpen && (
//                           <div className="user-actions-menu" role="menu">
//                             <button
//                               type="button"
//                               className="user-action-item"
//                               onClick={() => handleOpenDrawer(user)}
//                               role="menuitem"
//                             >
//                               <span>👤</span>
//                               <span>{isTamil ? "சுயவிவரத்தைக் காண்க" : "View Profile"}</span>
//                             </button>
//                             <button
//                               type="button"
//                               className="user-action-item"
//                               onClick={() => handleOpenDrawer(user)}
//                               role="menuitem"
//                             >
//                               <span>⚡</span>
//                               <span>{isTamil ? "செயல்பாட்டைக் காண்க" : "View Activity"}</span>
//                             </button>
//                             <button
//                               type="button"
//                               className="user-action-item"
//                               onClick={() => handleOpenDrawer(user)}
//                               role="menuitem"
//                             >
//                               <span>📊</span>
//                               <span>{isTamil ? "முன்னேற்றத்தைக் காண்க" : "View Progress"}</span>
//                             </button>
//                             <div className="user-action-separator" />
//                             <button
//                               type="button"
//                               className="user-action-item"
//                               onClick={() => handleRestrictedAction(isTamil ? "பயனரைத் திருத்து" : "Edit User")}
//                               role="menuitem"
//                             >
//                               <span>✏️</span>
//                               <span>{isTamil ? "பயனரைத் திருத்து" : "Edit User"}</span>
//                             </button>
//                             <button
//                               type="button"
//                               className="user-action-item"
//                               onClick={() => handleRestrictedAction(isTamil ? "பங்கை மாற்று" : "Change Role")}
//                               role="menuitem"
//                             >
//                               <span>🛡️</span>
//                               <span>{isTamil ? "பங்கை மாற்று" : "Change Role"}</span>
//                             </button>
//                             <button
//                               type="button"
//                               className="user-action-item danger"
//                               onClick={() => handleRestrictedAction(isTamil ? "பயனரை இடைநிறுத்து" : "Suspend User")}
//                               role="menuitem"
//                             >
//                               <span>🚫</span>
//                               <span>{isTamil ? "பயனரை இடைநிறுத்து" : "Suspend User"}</span>
//                             </button>
//                           </div>
//                         )}
//                       </td>
//                     </tr>
//                   );
//                 })}
//             </tbody>
//           </table>
//         </div>

//         {/* 27 & 28. Empty States */}
//         {!internalLoading && totalFilteredCount === 0 && (
//           <div className="user-empty-state">
//             <span className="user-empty-icon" aria-hidden="true">
//               {searchQuery || roleFilter !== "ALL" ? "🔍" : "👥"}
//             </span>
//             <h3 className="user-empty-title">
//               {allUsers.length === 0 ? (isTamil ? "பயனர்கள் இன்னும் இல்லை" : "No Users Yet") : (isTamil ? "பயனர்கள் காணப்படவில்லை" : "No Users Found")}
//             </h3>
//             <p className="user-empty-subtext">
//               {allUsers.length === 0
//                 ? (isTamil ? "தளத்தில் தற்போது பதிவு செய்யப்பட்ட கணக்குகள் எதுவும் இல்லை." : "No registered accounts currently exist on the platform.")
//                 : (isTamil ? "உங்கள் தற்போதைய தேடல் அல்லது வடிகட்டிக்கு பயனர்கள் பொருந்தவில்லை. தேடல் வினவலை மாற்ற முயற்சிக்கவும்." : "No users match your current search or filter criteria. Try adjusting your search query.")}
//             </p>
//             {(searchQuery || roleFilter !== "ALL") && (
//               <button
//                 type="button"
//                 className="user-mgmt-glass-btn"
//                 onClick={() => {
//                   setSearchQuery("");
//                   setRoleFilter("ALL");
//                   setCurrentPage(1);
//                 }}
//               >
//                 {isTamil ? "தேடல் & வடிகட்டிகளை அழிக்கவும்" : "Clear Search & Filters"}
//               </button>
//             )}
//           </div>
//         )}

//         {/* 25. Pagination Bar */}
//         {!internalLoading && totalFilteredCount > 0 && (
//           <div className="user-pagination-bar">
//             <div className="user-pagination-info">
//               {isTamil
//                 ? `${totalFilteredCount.toLocaleString()} பயனர்களில் ${(validPage - 1) * pageSize + 1}–${Math.min(validPage * pageSize, totalFilteredCount)} காட்டப்படுகிறது`
//                 : `Showing ${(validPage - 1) * pageSize + 1}–${Math.min(validPage * pageSize, totalFilteredCount)} of ${totalFilteredCount.toLocaleString()} users`}
//             </div>

//             <div className="user-pagination-right">
//               {/* Page size selector */}
//               <div className="user-page-size-selector">
//                 <span>{isTamil ? "ஒரு பக்கத்திற்கு:" : "Per page:"}</span>
//                 <select
//                   className="user-page-size-select"
//                   value={pageSize}
//                   onChange={(e) => {
//                     setPageSize(Number(e.target.value));
//                     setCurrentPage(1);
//                   }}
//                   aria-label="Rows per page"
//                 >
//                   <option value={20}>20</option>
//                   <option value={50}>50</option>
//                   <option value={100}>100</option>
//                 </select>
//               </div>

//               {/* Nav buttons */}
//               {totalPages > 1 && (
//                 <div className="user-page-nav-group">
//                   <button
//                     type="button"
//                     className="user-page-nav-btn"
//                     disabled={validPage <= 1}
//                     onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
//                     aria-label="Previous page"
//                   >
//                     {isTamil ? "‹ முந்தையது" : "‹ Previous"}
//                   </button>

//                   {Array.from({ length: totalPages }, (_, i) => i + 1)
//                     .filter((p) => p === 1 || p === totalPages || Math.abs(p - validPage) <= 1)
//                     .map((p, idx, arr) => (
//                       <React.Fragment key={p}>
//                         {idx > 0 && arr[idx - 1] !== p - 1 && (
//                           <span style={{ color: "#64748b", padding: "0 4px" }}>…</span>
//                         )}
//                         <button
//                           type="button"
//                           className={`user-page-nav-btn ${validPage === p ? "active" : ""}`}
//                           onClick={() => setCurrentPage(p)}
//                         >
//                           {p}
//                         </button>
//                       </React.Fragment>
//                     ))}

//                   <button
//                     type="button"
//                     className="user-page-nav-btn"
//                     disabled={validPage >= totalPages}
//                     onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
//                     aria-label="Next page"
//                   >
//                     {isTamil ? "அடுத்தது ›" : "Next ›"}
//                   </button>
//                 </div>
//               )}
//             </div>
//           </div>
//         )}
//       </section>

//       {/* ====================================================================
//           22 & 23. USER DETAILS RIGHT-SIDE DRAWER
//           ==================================================================== */}
//       {drawerOpen && selectedUser && (
//         <div className="user-drawer-backdrop" onClick={() => setDrawerOpen(false)}>
//           <aside
//             className="user-drawer"
//             onClick={(e) => e.stopPropagation()}
//             aria-label="User Details Drawer"
//             role="dialog"
//             aria-modal="true"
//           >
//             {/* Drawer Header */}
//             <div className="user-drawer-header">
//               <h2 className="user-drawer-title">{isTamil ? "பயனர் விவரங்கள்" : "User Details"}</h2>
//               <button
//                 type="button"
//                 className="user-drawer-close-btn"
//                 onClick={() => setDrawerOpen(false)}
//                 aria-label="Close drawer"
//               >
//                 ✕
//               </button>
//             </div>

//             {/* Drawer Content */}
//             <div className="user-drawer-content">
//               {/* Profile Hero Card */}
//               <div className="user-drawer-profile-card">
//                 <div
//                   className={`user-drawer-avatar ${
//                     (selectedUser.role || "").toLowerCase().includes("admin")
//                       ? "admin"
//                       : (selectedUser.role || "").toLowerCase().includes("linguist")
//                       ? "linguist"
//                       : "learner"
//                   }`}
//                 >
//                   {getUserInitials(selectedUser.fullName, selectedUser.username)}
//                 </div>

//                 <h3 className="user-drawer-username">
//                   {selectedUser.fullName || selectedUser.username}
//                 </h3>
//                 <span className="user-drawer-handle">@{selectedUser.username}</span>

//                 <span
//                   className={`user-role-badge ${
//                     (selectedUser.role || "").toLowerCase().includes("admin")
//                       ? "admin"
//                       : (selectedUser.role || "").toLowerCase().includes("linguist")
//                       ? "linguist"
//                       : "learner"
//                   }`}
//                 >
//                   <span className="user-role-dot" />
//                   {isTamil
//                     ? (selectedUser.role || "").toLowerCase().includes("admin")
//                       ? "நிர்வாகி"
//                       : (selectedUser.role || "").toLowerCase().includes("linguist")
//                       ? "மொழி ஆசிரியர்"
//                       : "கற்பவர்"
//                     : selectedUser.role}
//                 </span>
//               </div>

//               {/* Information Grid */}
//               <div className="user-drawer-info-grid">
//                 <div className="user-drawer-info-box full-width">
//                   <span className="user-drawer-info-label">{isTamil ? "மின்னஞ்சல் முகவரி" : "Email Address"}</span>
//                   <span className="user-drawer-info-value">{selectedUser.email || "—"}</span>
//                 </div>

//                 <div className="user-drawer-info-box">
//                   <span className="user-drawer-info-label">{isTamil ? "தாய்மொழி" : "Native Language"}</span>
//                   <span className="user-drawer-info-value">
//                     {selectedUser.nativeLanguage || "—"}
//                   </span>
//                 </div>

//                 <div className="user-drawer-info-box">
//                   <span className="user-drawer-info-label">{isTamil ? "கற்றல் மொழி" : "Learning Language"}</span>
//                   <span className="user-drawer-info-value">
//                     {selectedUser.learningLanguage || "—"}
//                   </span>
//                 </div>

//                 <div className="user-drawer-info-box full-width">
//                   <span className="user-drawer-info-label">{isTamil ? "இணைந்த தேதி" : "Joined Date"}</span>
//                   <span className="user-drawer-info-value">
//                     {formatDisplayDate(selectedUser.createdAt)}
//                   </span>
//                 </div>
//               </div>

//               {/* 24. User Activity Section */}
//               <div className="user-drawer-activity-section">
//                 <h4 className="user-drawer-section-title">
//                   <span>⚡</span>
//                   <span>{isTamil ? "படிப்பு & தள செயல்பாடு" : "Study & Platform Activity"}</span>
//                 </h4>

//                 {selectedUserAnalytics ? (
//                   <div className="user-activity-grid">
//                     <div className="user-activity-card">
//                       <span className="user-activity-metric-label">{isTamil ? "படிப்பு அமர்வுகள்" : "Study Sessions"}</span>
//                       <strong className="user-activity-metric-num">
//                         {selectedUserAnalytics.sessionsCount}
//                       </strong>
//                     </div>

//                     <div className="user-activity-card">
//                       <span className="user-activity-metric-label">{isTamil ? "மதிப்பாய்வு செய்யப்பட்ட அட்டைகள்" : "Cards Reviewed"}</span>
//                       <strong className="user-activity-metric-num">
//                         {selectedUserAnalytics.cardsReviewed}
//                       </strong>
//                     </div>

//                     <div className="user-activity-card">
//                       <span className="user-activity-metric-label">{isTamil ? "சராசரி துல்லியம்" : "Average Accuracy"}</span>
//                       <strong className="user-activity-metric-num" style={{ color: "#38bdf8" }}>
//                         {selectedUserAnalytics.avgAccuracy}
//                       </strong>
//                     </div>

//                     <div className="user-activity-card">
//                       <span className="user-activity-metric-label">{isTamil ? "தேர்ச்சி பெற்ற அட்டைகள்" : "Mastered Cards"}</span>
//                       <strong className="user-activity-metric-num" style={{ color: "#34d399" }}>
//                         {selectedUserAnalytics.masteredCards}
//                       </strong>
//                     </div>

//                     <div className="user-activity-card full-width">
//                       <span className="user-activity-metric-label">{isTamil ? "கடைசியாகச் செயலில்" : "Last Active"}</span>
//                       <span style={{ fontSize: "0.92rem", fontWeight: 600, color: "#ffffff" }}>
//                         {selectedUserAnalytics.lastActive}
//                       </span>
//                     </div>
//                   </div>
//                 ) : (
//                   <div className="user-activity-unavailable-box">
//                     <div className="user-activity-unavailable-title">{isTamil ? "செயல்பாட்டுத் தரவு கிடைக்கவில்லை" : "Activity data unavailable"}</div>
//                     <p className="user-activity-unavailable-desc">
//                       {isTamil
//                         ? "இந்த பயனருக்கு இன்னும் படிப்பு அமர்வுகள் அல்லது அட்டை மறுபயிற்சிகள் பதிவு செய்யப்படவில்லை."
//                         : "No study sessions or card reviews recorded for this user yet."}
//                     </p>
//                   </div>
//                 )}
//               </div>
//             </div>
//           </aside>
//         </div>
//       )}

//       {/* ====================================================================
//           RESTRICTED WRITE ACTION NOTICE MODAL (Section 21)
//           ==================================================================== */}
//       {showActionNotice && (
//         <div
//           className="user-notice-modal-backdrop"
//           onClick={() => setShowActionNotice(false)}
//           role="dialog"
//           aria-modal="true"
//         >
//           <div className="user-notice-modal-card" onClick={(e) => e.stopPropagation()}>
//             <span className="user-notice-badge">{isTamil ? "பாதுகாப்பு அறிவிப்பு" : "SECURITY NOTICE"}</span>
//             <h3 className="user-notice-title">{actionNoticeDetails.title}</h3>
//             <p className="user-notice-text">{actionNoticeDetails.text}</p>
//             <button
//               type="button"
//               className="user-notice-close-btn"
//               onClick={() => setShowActionNotice(false)}
//             >
//               {isTamil ? "புரிந்தது" : "Understood"}
//             </button>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }





import React, { useCallback, useEffect, useMemo, useState } from "react";
import api from "../../services/api";
import { useLanguage } from "../../utils/translations";

const normalizeRole = (user) => {
  const raw =
    user?.role ??
    user?.userRole ??
    user?.userType ??
    user?.type ??
    (Array.isArray(user?.roles) ? user.roles.join(" ") : "") ??
    (Array.isArray(user?.authorities) ? user.authorities.join(" ") : "");

  return String(raw || "")
    .toUpperCase()
    .replace(/^ROLE_/, "")
    .trim();
};

const getUserKey = (user) =>
  String(
    user?.id ??
      user?.userId ??
      user?.username ??
      user?.userName ??
      user?.email ??
      ""
  );

const safeDate = (value) => {
  if (!value) return null;

  try {
    if (Array.isArray(value)) {
      const [year, month = 1, day = 1, hour = 0, minute = 0, second = 0] = value;
      const date = new Date(year, month - 1, day, hour, minute, second);
      return Number.isNaN(date.getTime()) ? null : date;
    }

    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
  } catch {
    return null;
  }
};

const formatDate = (value) => {
  const date = safeDate(value);
  if (!date) return "—";

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

const getInitial = (user) =>
  String(user?.fullName || user?.username || "U")
    .trim()
    .charAt(0)
    .toUpperCase();

const isLearner = (user) => normalizeRole(user) === "LEARNER";
const isLinguist = (user) => normalizeRole(user) === "LINGUIST";

export default function UserManagement({
  initialUsers = [],
  initialSessions = [],
  onRefreshParent = null,
}) {
  const { isTamil } = useLanguage();

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [allRegisteredUsers, setAllRegisteredUsers] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("username_asc");

  /*
   * IMPORTANT:
   * This page uses the database user list as its source of truth.
   * It does not manufacture users from decks, sessions, localStorage,
   * or the currently logged-in admin.
   */
  const loadUsers = useCallback(
    async (silent = false) => {
      if (silent) setRefreshing(true);
      else setLoading(true);

      setError("");

      try {
        let users = [];

        // Primary authoritative endpoint added to AuthController.
        try {
          const response = await api.get("/auth/users");
          const data = response?.data;

          users = Array.isArray(data)
            ? data
            : data?.users ||
              data?.content ||
              data?.data ||
              data?.items ||
              [];
        } catch (primaryError) {
          // Compatibility fallback for deployments that expose /users.
          try {
            const response = await api.get("/users");
            const data = response?.data;

            users = Array.isArray(data)
              ? data
              : data?.users ||
                data?.content ||
                data?.data ||
                data?.items ||
                [];
          } catch (fallbackError) {
            users = [];
          }
        }

        /*
         * If the all-users endpoint is temporarily unavailable, use only
         * the real users supplied by the parent. No fake/admin fallback.
         */
        if (users.length === 0 && Array.isArray(initialUsers) && initialUsers.length > 0) {
          users = initialUsers;
        }

        const deduped = new Map();

        users.forEach((user) => {
          if (!user || typeof user !== "object") return;

          const role = normalizeRole(user);

          // Keep all real accounts here so the top distribution can include
          // ADMIN, but the visible Users table below filters them out.
          if (!role) return;

          const key = getUserKey(user);
          if (!key) return;

          if (!deduped.has(key)) {
            deduped.set(key, {
              ...user,
              role,
            });
          } else {
            deduped.set(key, {
              ...deduped.get(key),
              ...user,
              role,
            });
          }
        });

        setAllRegisteredUsers(Array.from(deduped.values()));
      } catch (err) {
        console.error("User Management data load error:", err);
        setError(
          err?.response?.data?.message ||
            (isTamil
              ? "பயனர் தரவை ஏற்ற முடியவில்லை."
              : "Unable to load registered users.")
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [initialUsers, isTamil]
  );

  useEffect(() => {
    loadUsers(false);
  }, [loadUsers]);

  // ---------------------------------------------------------------------------
  // REAL ROLE COUNTS
  // ---------------------------------------------------------------------------

  const totalUsersCount = allRegisteredUsers.length;

  const learnersCount = useMemo(
    () => allRegisteredUsers.filter(isLearner).length,
    [allRegisteredUsers]
  );

  const linguistsCount = useMemo(
    () => allRegisteredUsers.filter(isLinguist).length,
    [allRegisteredUsers]
  );

  const adminsCount = useMemo(
    () =>
      allRegisteredUsers.filter(
        (user) => normalizeRole(user) === "ADMIN"
      ).length,
    [allRegisteredUsers]
  );

  /*
   * Visible table = LEARNER + LINGUIST only.
   * ADMIN accounts are deliberately excluded from the table.
   */
  const visibleUsers = useMemo(() => {
    const list = allRegisteredUsers.filter(
      (user) => isLearner(user) || isLinguist(user)
    );

    const query = searchQuery.trim().toLowerCase();

    const filtered = query
      ? list.filter((user) => {
          const values = [
            user.fullName,
            user.username,
            user.email,
            user.role,
            user.nativeLanguage,
            user.learningLanguage,
          ];

          return values.some((value) =>
            String(value || "").toLowerCase().includes(query)
          );
        })
      : list;

    return [...filtered].sort((a, b) => {
      if (sortBy === "username_desc") {
        return String(b.username || "").localeCompare(String(a.username || ""));
      }

      if (sortBy === "newest") {
        return (
          (safeDate(b.createdAt)?.getTime() || 0) -
          (safeDate(a.createdAt)?.getTime() || 0)
        );
      }

      if (sortBy === "oldest") {
        return (
          (safeDate(a.createdAt)?.getTime() || 0) -
          (safeDate(b.createdAt)?.getTime() || 0)
        );
      }

      return String(a.username || "").localeCompare(
        String(b.username || "")
      );
    });
  }, [allRegisteredUsers, searchQuery, sortBy]);

  // ---------------------------------------------------------------------------
  // REAL USER GROWTH
  // ---------------------------------------------------------------------------
  //
  // Each point is the cumulative number of registered accounts whose actual
  // createdAt is on or before that month's end.
  //
  // No fabricated curve, no multiplication factors, no minimum fake values.
  // ---------------------------------------------------------------------------

  const growthData = useMemo(() => {
    const now = new Date();
    const points = [];

    // Last 6 calendar months including the current month.
    for (let offset = 5; offset >= 0; offset -= 1) {
      const monthStart = new Date(
        now.getFullYear(),
        now.getMonth() - offset,
        1,
        0,
        0,
        0,
        0
      );

      const monthEnd = new Date(
        now.getFullYear(),
        now.getMonth() - offset + 1,
        0,
        23,
        59,
        59,
        999
      );

      const count = allRegisteredUsers.filter((user) => {
        const created = safeDate(user.createdAt);
        return created && created <= monthEnd;
      }).length;

      points.push({
        label: monthStart.toLocaleDateString("en-US", {
          month: "short",
          year: "numeric",
        }),
        count,
      });
    }

    return points;
  }, [allRegisteredUsers]);

  const growthMax = Math.max(
    1,
    ...growthData.map((point) => point.count)
  );

  const growthPath = useMemo(() => {
    if (growthData.length === 0) return "";

    const width = 760;
    const height = 230;
    const left = 42;
    const right = 18;
    const top = 20;
    const bottom = 36;

    const usableWidth = width - left - right;
    const usableHeight = height - top - bottom;

    const points = growthData.map((point, index) => {
      const x =
        growthData.length === 1
          ? left + usableWidth / 2
          : left + (index / (growthData.length - 1)) * usableWidth;

      const y =
        top + usableHeight - (point.count / growthMax) * usableHeight;

      return { x, y };
    });

    return points
      .map((point, index) =>
        `${index === 0 ? "M" : "L"} ${point.x.toFixed(2)} ${point.y.toFixed(2)}`
      )
      .join(" ");
  }, [growthData, growthMax]);

  const growthAreaPath = useMemo(() => {
    if (!growthData.length || !growthPath) return "";

    const width = 760;
    const height = 230;
    const left = 42;
    const right = 18;
    const bottom = 36;

    const usableWidth = width - left - right;

    const lastX =
      growthData.length === 1
        ? left + usableWidth / 2
        : left + usableWidth;

    return `${growthPath} L ${lastX.toFixed(2)} ${height - bottom} L ${left} ${
      height - bottom
    } Z`;
  }, [growthData, growthPath]);

  const growthPoints = useMemo(() => {
    if (!growthData.length) return [];

    const width = 760;
    const height = 230;
    const left = 42;
    const right = 18;
    const top = 20;
    const bottom = 36;

    const usableWidth = width - left - right;
    const usableHeight = height - top - bottom;

    return growthData.map((point, index) => ({
      ...point,
      x:
        growthData.length === 1
          ? left + usableWidth / 2
          : left + (index / (growthData.length - 1)) * usableWidth,
      y:
        top + usableHeight - (point.count / growthMax) * usableHeight,
    }));
  }, [growthData, growthMax]);

  // ---------------------------------------------------------------------------
  // REAL ROLE DISTRIBUTION
  // ---------------------------------------------------------------------------

  const distributionTotal = totalUsersCount;

  const learnerShare =
    distributionTotal > 0 ? (learnersCount / distributionTotal) * 100 : 0;

  const linguistShare =
    distributionTotal > 0 ? (linguistsCount / distributionTotal) * 100 : 0;

  const adminShare =
    distributionTotal > 0 ? (adminsCount / distributionTotal) * 100 : 0;

  return (
    <div className="admin-user-management-page">
      {/* ------------------------------------------------------------------- */}
      {/* PAGE HEADER                                                         */}
      {/* ------------------------------------------------------------------- */}

      <section
        style={{
          padding: "8px 0 22px",
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "space-between",
          gap: 20,
          flexWrap: "wrap",
        }}
      >
        <div>
          <div
            style={{
              fontSize: "0.72rem",
              fontWeight: 800,
              letterSpacing: "0.16em",
              color: "#38bdf8",
              marginBottom: 8,
              textTransform: "uppercase",
            }}
          >
            {isTamil
              ? "நிர்வாகம் · பயனர் மேலாண்மை"
              : "ADMINISTRATION · USER MANAGEMENT"}
          </div>

          <h1
            style={{
              margin: 0,
              fontSize: "clamp(2rem, 3vw, 2.7rem)",
              lineHeight: 1.05,
              color: "#f8fafc",
              fontWeight: 800,
            }}
          >
            {isTamil ? "பயனர் மேலாண்மை" : "User Management"}
          </h1>

          <p
            style={{
              margin: "10px 0 0",
              color: "#94a3b8",
              fontSize: "0.92rem",
            }}
          >
            {isTamil
              ? "உண்மையான பதிவு செய்யப்பட்ட கற்பவர்கள் மற்றும் மொழி ஆசிரியர்களை நிர்வகிக்கவும்."
              : "Manage registered learners and linguists using live database records."}
          </p>
        </div>

        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 9,
              padding: "10px 14px",
              borderRadius: 12,
              border: "1px solid rgba(56,189,248,.18)",
              background: "rgba(15,23,42,.55)",
              color: "#94a3b8",
              fontSize: "0.78rem",
            }}
          >
            <span
              style={{
                width: 7,
                height: 7,
                borderRadius: "50%",
                background: "#22c55e",
                boxShadow: "0 0 10px rgba(34,197,94,.6)",
              }}
            />
            {isTamil ? "நேரடி தரவு" : "Live database data"}
          </div>

          <button
            type="button"
            className="admin-btn-secondary"
            onClick={() => loadUsers(true)}
            disabled={refreshing}
          >
            {refreshing
              ? isTamil
                ? "புதுப்பிக்கிறது..."
                : "Refreshing..."
              : isTamil
                ? "↻ புதுப்பி"
                : "↻ Refresh"}
          </button>
        </div>
      </section>

      {error && (
        <div
          style={{
            marginBottom: 18,
            padding: "12px 16px",
            borderRadius: 12,
            background: "rgba(244,63,94,.12)",
            border: "1px solid rgba(244,63,94,.3)",
            color: "#fda4af",
            fontSize: "0.82rem",
          }}
        >
          ⚠️ {error}
        </div>
      )}

      {/* ------------------------------------------------------------------- */}
      {/* REAL SUMMARY CARDS                                                  */}
      {/* ------------------------------------------------------------------- */}

      <section
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
          gap: 16,
          marginBottom: 20,
        }}
      >
        <div className="admin-stat-card card-accent-purple">
          <div className="admin-stat-card-top">
            <div className="admin-stat-icon-wrapper">👥</div>
            <span className="admin-stat-badge">LIVE</span>
          </div>
          <div className="admin-stat-body">
            <h2 className="admin-stat-title">
              {isTamil ? "மொத்த பயனர்கள்" : "Total Users"}
            </h2>
            <p className="admin-stat-value">
              {loading ? "..." : totalUsersCount}
            </p>
            <p className="admin-stat-subtext">
              {isTamil ? "அனைத்து உண்மையான கணக்குகள்" : "All registered accounts"}
            </p>
          </div>
        </div>

        <div className="admin-stat-card card-accent-blue">
          <div className="admin-stat-card-top">
            <div className="admin-stat-icon-wrapper">🎓</div>
            <span className="admin-stat-badge">LEARNERS</span>
          </div>
          <div className="admin-stat-body">
            <h2 className="admin-stat-title">
              {isTamil ? "கற்பவர்கள்" : "Learners"}
            </h2>
            <p className="admin-stat-value">
              {loading ? "..." : learnersCount}
            </p>
            <p className="admin-stat-subtext">
              {isTamil ? "உண்மையான learner accounts" : "Registered learner accounts"}
            </p>
          </div>
        </div>

        <div className="admin-stat-card card-accent-cyan">
          <div className="admin-stat-card-top">
            <div className="admin-stat-icon-wrapper">🌐</div>
            <span className="admin-stat-badge">LINGUISTS</span>
          </div>
          <div className="admin-stat-body">
            <h2 className="admin-stat-title">
              {isTamil ? "மொழி ஆசிரியர்கள்" : "Linguists"}
            </h2>
            <p className="admin-stat-value">
              {loading ? "..." : linguistsCount}
            </p>
            <p className="admin-stat-subtext">
              {isTamil ? "பதிவு செய்யப்பட்ட நிபுணர்கள்" : "Registered language specialists"}
            </p>
          </div>
        </div>

        <div className="admin-stat-card card-accent-teal">
          <div className="admin-stat-card-top">
            <div className="admin-stat-icon-wrapper">🛡️</div>
            <span className="admin-stat-badge">ADMIN</span>
          </div>
          <div className="admin-stat-body">
            <h2 className="admin-stat-title">
              {isTamil ? "நிர்வாகிகள்" : "Admins"}
            </h2>
            <p className="admin-stat-value">
              {loading ? "..." : adminsCount}
            </p>
            <p className="admin-stat-subtext">
              {isTamil ? "நிர்வாக கணக்குகள்" : "Platform administrator accounts"}
            </p>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------- */}
      {/* USER DISTRIBUTION + REAL USER GROWTH                                 */}
      {/* ------------------------------------------------------------------- */}

      <section
        style={{
          display: "grid",
          gridTemplateColumns: "minmax(0, 0.9fr) minmax(0, 1.1fr)",
          gap: 18,
          marginBottom: 20,
        }}
      >
        {/* USER DISTRIBUTION */}
        <div className="admin-glass-panel" style={{ minWidth: 0 }}>
          <div className="admin-panel-header">
            <div className="admin-panel-title-block">
              <h2 className="admin-panel-title">
                {isTamil ? "பயனர் பகிர்வு" : "User Distribution"}
              </h2>
              <p className="admin-panel-subtitle">
                {isTamil
                  ? "தரவுத்தளத்தில் உள்ள உண்மையான role பதிவுகள்"
                  : "Role distribution from real registered accounts"}
              </p>
            </div>

            <span
              style={{
                color: "#38bdf8",
                fontWeight: 800,
                fontSize: "0.8rem",
              }}
            >
              {distributionTotal} {isTamil ? "மொத்தம்" : "Total"}
            </span>
          </div>

          {distributionTotal === 0 ? (
            <div className="admin-empty-state">
              <span className="admin-empty-icon">👥</span>
              <p className="admin-empty-title">
                {isTamil ? "பயனர் தரவு இல்லை" : "No registered user data"}
              </p>
              <p className="admin-empty-subtext">
                {isTamil
                  ? "தரவுத்தளத்தில் பயனர்கள் பதிவு செய்யப்பட்டதும் இங்கே தோன்றும்."
                  : "Registered accounts will appear here when available."}
              </p>
            </div>
          ) : (
            <>
              <div
                style={{
                  height: 14,
                  borderRadius: 999,
                  overflow: "hidden",
                  background: "rgba(255,255,255,.06)",
                  display: "flex",
                  margin: "22px 0",
                  border: "1px solid rgba(255,255,255,.05)",
                }}
              >
                {learnersCount > 0 && (
                  <div
                    title={`Learners: ${learnersCount}`}
                    style={{
                      width: `${learnerShare}%`,
                      background: "linear-gradient(90deg,#3b82f6,#60a5fa)",
                    }}
                  />
                )}

                {linguistsCount > 0 && (
                  <div
                    title={`Linguists: ${linguistsCount}`}
                    style={{
                      width: `${linguistShare}%`,
                      background: "linear-gradient(90deg,#06b6d4,#22d3ee)",
                    }}
                  />
                )}

                {adminsCount > 0 && (
                  <div
                    title={`Admins: ${adminsCount}`}
                    style={{
                      width: `${adminShare}%`,
                      background: "linear-gradient(90deg,#8b5cf6,#c084fc)",
                    }}
                  />
                )}
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(3, minmax(0,1fr))",
                  gap: 10,
                }}
              >
                {[
                  {
                    label: isTamil ? "கற்பவர்கள்" : "Learners",
                    count: learnersCount,
                    share: learnerShare,
                    dot: "#3b82f6",
                  },
                  {
                    label: isTamil ? "மொழி ஆசிரியர்கள்" : "Linguists",
                    count: linguistsCount,
                    share: linguistShare,
                    dot: "#06b6d4",
                  },
                  {
                    label: isTamil ? "நிர்வாகிகள்" : "Admins",
                    count: adminsCount,
                    share: adminShare,
                    dot: "#a855f7",
                  },
                ].map((item) => (
                  <div
                    key={item.label}
                    style={{
                      padding: "14px 12px",
                      borderRadius: 12,
                      border: "1px solid rgba(255,255,255,.07)",
                      background: "rgba(15,23,42,.42)",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 7,
                        color: "#94a3b8",
                        fontSize: "0.73rem",
                        fontWeight: 700,
                      }}
                    >
                      <span
                        style={{
                          width: 7,
                          height: 7,
                          borderRadius: "50%",
                          background: item.dot,
                        }}
                      />
                      {item.label}
                    </div>

                    <div
                      style={{
                        marginTop: 8,
                        color: "#f8fafc",
                        fontSize: "1.35rem",
                        fontWeight: 800,
                      }}
                    >
                      {item.count}
                    </div>

                    <div
                      style={{
                        marginTop: 3,
                        color: "#64748b",
                        fontSize: "0.7rem",
                      }}
                    >
                      {item.share.toFixed(1)}% {isTamil ? "பங்கு" : "share"}
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        {/* USER GROWTH */}
        <div className="admin-glass-panel" style={{ minWidth: 0 }}>
          <div className="admin-panel-header">
            <div className="admin-panel-title-block">
              <h2 className="admin-panel-title">
                {isTamil ? "பயனர் வளர்ச்சி" : "User Growth"}
              </h2>
              <p className="admin-panel-subtitle">
                {isTamil
                  ? "உண்மையான createdAt பதிவுகளின் அடிப்படையில்"
                  : "Cumulative registered users from real createdAt records"}
              </p>
            </div>

            <span
              style={{
                color: "#38bdf8",
                fontSize: "0.78rem",
                fontWeight: 700,
              }}
            >
              {isTamil ? "கடைசி 6 மாதங்கள்" : "Last 6 months"}
            </span>
          </div>

          {growthData.every((point) => point.count === 0) ? (
            <div
              style={{
                height: 250,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                textAlign: "center",
                color: "#64748b",
                fontSize: "0.82rem",
              }}
            >
              {isTamil
                ? "உண்மையான createdAt தரவு கிடைத்ததும் growth graph தோன்றும்."
                : "The growth graph will appear when registered users have valid createdAt data."}
            </div>
          ) : (
            <div style={{ width: "100%", overflow: "hidden", paddingTop: 8 }}>
              <svg
                viewBox="0 0 760 230"
                style={{
                  width: "100%",
                  height: 245,
                  display: "block",
                }}
                preserveAspectRatio="none"
              >
                <defs>
                  <linearGradient
                    id="realUserGrowthArea"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.34" />
                    <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.02" />
                  </linearGradient>

                  <linearGradient
                    id="realUserGrowthLine"
                    x1="0"
                    y1="0"
                    x2="1"
                    y2="0"
                  >
                    <stop offset="0%" stopColor="#a855f7" />
                    <stop offset="55%" stopColor="#6366f1" />
                    <stop offset="100%" stopColor="#38bdf8" />
                  </linearGradient>
                </defs>

                {[20, 70, 120, 170].map((y) => (
                  <line
                    key={y}
                    x1="42"
                    y1={y}
                    x2="742"
                    y2={y}
                    stroke="rgba(255,255,255,.06)"
                    strokeDasharray="3 4"
                  />
                ))}

                <line
                  x1="42"
                  y1="194"
                  x2="742"
                  y2="194"
                  stroke="rgba(255,255,255,.1)"
                />

                <path
                  d={growthAreaPath}
                  fill="url(#realUserGrowthArea)"
                />

                <path
                  d={growthPath}
                  fill="none"
                  stroke="url(#realUserGrowthLine)"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {growthPoints.map((point) => (
                  <g key={point.label}>
                    <circle
                      cx={point.x}
                      cy={point.y}
                      r="4.5"
                      fill="#38bdf8"
                      stroke="#08111f"
                      strokeWidth="2"
                    >
                      <title>
                        {point.label}: {point.count} registered users
                      </title>
                    </circle>
                  </g>
                ))}
              </svg>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: `repeat(${growthData.length}, minmax(0,1fr))`,
                  gap: 6,
                  marginTop: -4,
                  padding: "0 2px",
                }}
              >
                {growthData.map((point) => (
                  <div
                    key={point.label}
                    style={{
                      textAlign: "center",
                      color: "#64748b",
                      fontSize: "0.68rem",
                    }}
                  >
                    <div>{point.label}</div>
                    <strong
                      style={{
                        display: "block",
                        marginTop: 4,
                        color: "#cbd5e1",
                        fontSize: "0.74rem",
                      }}
                    >
                      {point.count}
                    </strong>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ------------------------------------------------------------------- */}
      {/* USERS TABLE — LEARNERS + LINGUISTS ONLY                            */}
      {/* ------------------------------------------------------------------- */}

      <section className="admin-glass-panel">
        <div
          className="admin-panel-header"
          style={{ alignItems: "center", gap: 14, flexWrap: "wrap" }}
        >
          <div className="admin-panel-title-block">
            <h2 className="admin-panel-title">
              {isTamil ? "பயனர்கள்" : "Users"}
              <span
                style={{
                  marginLeft: 9,
                  padding: "3px 8px",
                  borderRadius: 999,
                  background: "rgba(56,189,248,.1)",
                  border: "1px solid rgba(56,189,248,.18)",
                  color: "#38bdf8",
                  fontSize: "0.68rem",
                  verticalAlign: "middle",
                }}
              >
                {visibleUsers.length}
              </span>
            </h2>

            <p className="admin-panel-subtitle">
              {isTamil
                ? "கற்பவர்கள் மற்றும் மொழி ஆசிரியர்கள் மட்டும்"
                : "Learners and linguists only — administrators are excluded"}
            </p>
          </div>

          <div
            style={{
              display: "flex",
              gap: 9,
              alignItems: "center",
              marginLeft: "auto",
              flexWrap: "wrap",
            }}
          >
            <div
              style={{
                position: "relative",
                minWidth: 220,
              }}
            >
              <span
                style={{
                  position: "absolute",
                  left: 12,
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: "#64748b",
                }}
              >
                🔎
              </span>

              <input
                type="text"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder={isTamil ? "பயனர்களைத் தேடுங்கள்..." : "Search users..."}
                style={{
                  width: "100%",
                  boxSizing: "border-box",
                  padding: "10px 12px 10px 36px",
                  borderRadius: 11,
                  border: "1px solid rgba(255,255,255,.09)",
                  background: "rgba(2,6,23,.42)",
                  color: "#e2e8f0",
                  outline: "none",
                  fontSize: "0.78rem",
                }}
              />
            </div>

            <select
              value={sortBy}
              onChange={(event) => setSortBy(event.target.value)}
              className="admin-glass-select"
              aria-label="Sort users"
            >
              <option value="username_asc">Username A → Z</option>
              <option value="username_desc">Username Z → A</option>
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div
            style={{
              padding: "48px 20px",
              textAlign: "center",
              color: "#64748b",
              fontSize: "0.85rem",
            }}
          >
            {isTamil ? "பயனர் தரவை ஏற்றுகிறது..." : "Loading real user data..."}
          </div>
        ) : visibleUsers.length === 0 ? (
          <div className="admin-empty-state">
            <span className="admin-empty-icon">👥</span>
            <p className="admin-empty-title">
              {searchQuery
                ? isTamil
                  ? "தேடல் முடிவுகள் இல்லை"
                  : "No matching users"
                : isTamil
                  ? "கற்பவர் அல்லது மொழி ஆசிரியர் இல்லை"
                  : "No learner or linguist accounts"}
            </p>
            <p className="admin-empty-subtext">
              {searchQuery
                ? isTamil
                  ? "வேறு தேடல் சொல்லை முயற்சிக்கவும்."
                  : "Try another search term."
                : isTamil
                  ? "பதிவு செய்யப்பட்ட learner மற்றும் linguist accounts இங்கே தோன்றும்."
                  : "Registered learner and linguist accounts will appear here."}
            </p>
          </div>
        ) : (
          <div
            style={{
              overflowX: "auto",
              borderTop: "1px solid rgba(255,255,255,.05)",
            }}
          >
            <table
              className="admin-users-table"
              style={{
                width: "100%",
                borderCollapse: "collapse",
                minWidth: 850,
              }}
            >
              <thead>
                <tr>
                  <th>AVATAR</th>
                  <th>USERNAME</th>
                  <th>EMAIL</th>
                  <th>ROLE</th>
                  <th>NATIVE LANGUAGE</th>
                  <th>LEARNING LANGUAGE</th>
                  <th>CREATED DATE</th>
                </tr>
              </thead>

              <tbody>
                {visibleUsers.map((user) => {
                  const role = normalizeRole(user);
                  const linguist = role === "LINGUIST";

                  return (
                    <tr key={getUserKey(user)}>
                      <td>
                        <div
                          style={{
                            width: 38,
                            height: 38,
                            borderRadius: "50%",
                            display: "grid",
                            placeItems: "center",
                            background: linguist
                              ? "linear-gradient(135deg,#06b6d4,#6366f1)"
                              : "linear-gradient(135deg,#3b82f6,#6366f1)",
                            color: "#fff",
                            fontWeight: 800,
                            fontSize: "0.78rem",
                          }}
                        >
                          {getInitial(user)}
                        </div>
                      </td>

                      <td>
                        <div
                          style={{
                            color: "#f1f5f9",
                            fontWeight: 700,
                            fontSize: "0.8rem",
                          }}
                        >
                          @{user.username || "—"}
                        </div>
                        <div
                          style={{
                            color: "#64748b",
                            fontSize: "0.7rem",
                            marginTop: 3,
                          }}
                        >
                          {user.fullName || "—"}
                        </div>
                      </td>

                      <td style={{ color: "#94a3b8" }}>
                        {user.email || "—"}
                      </td>

                      <td>
                        <span
                          className={`admin-role-pill ${
                            linguist ? "linguist" : "learner"
                          }`}
                        >
                          {role}
                        </span>
                      </td>

                      <td style={{ color: "#cbd5e1" }}>
                        {user.nativeLanguage || "—"}
                      </td>

                      <td style={{ color: "#cbd5e1" }}>
                        {user.learningLanguage || "—"}
                      </td>

                      <td style={{ color: "#94a3b8" }}>
                        {formatDate(user.createdAt)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Small note: sessions are intentionally not used to manufacture users. */}
      {Array.isArray(initialSessions) && initialSessions.length > 0 && (
        <div
          style={{
            marginTop: 12,
            color: "#475569",
            fontSize: "0.68rem",
            textAlign: "right",
          }}
        >
          {isTamil
            ? "பயனர் எண்ணிக்கை மற்றும் growth தரவு session records-இலிருந்து உருவாக்கப்படவில்லை."
            : "User counts and growth are not manufactured from study-session records."}
        </div>
      )}
    </div>
  );
}
