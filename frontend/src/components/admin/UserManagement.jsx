import React, { useState, useEffect, useMemo, useRef } from "react";
import { useSelector } from "react-redux";
import api from "../../services/api";
import { useLanguage } from "../../utils/translations";
import "./UserManagement.css";

/**
 * Format a raw date into clean "MMM D, YYYY" (e.g. "Sep 11, 2026")
 */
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

/**
 * Generate 2-character uppercase initials from username or fullName
 */
function getUserInitials(fullName, username) {
  const target = (fullName || username || "U").trim();
  const parts = target.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return target.slice(0, 2).toUpperCase();
}

export default function UserManagement({
  initialUsers = null,
  initialSessions = null,
  initialMetrics = null,
  onRefreshParent = null,
}) {
  const reduxUser = useSelector((state) => state.auth?.user);
  const { t, isTamil } = useLanguage();

  // Authenticated user fallback
  let storedUser = null;
  try {
    const raw = localStorage.getItem("user");
    if (raw) storedUser = JSON.parse(raw);
  } catch (e) {
    storedUser = null;
  }

  // Data State
  const [internalLoading, setInternalLoading] = useState(!initialUsers);
  const [fetchError, setFetchError] = useState("");
  const [rawDecks, setRawDecks] = useState([]);
  const [rawLanguages, setRawLanguages] = useState([]);
  const [rawSessions, setRawSessions] = useState(initialSessions || []);
  const [rawMetrics, setRawMetrics] = useState(initialMetrics || []);

  // UI Interactive State
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL"); // ALL, LEARNER, LINGUIST, ADMIN
  const [showFilterDropdown, setShowFilterDropdown] = useState(false);
  const [sortBy, setSortBy] = useState("username_asc"); // username_asc, username_desc, newest, oldest
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);

  // Drawer and Modals State
  const [selectedUser, setSelectedUser] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [activeActionMenuUserId, setActiveActionMenuUserId] = useState(null);
  const [showActionNotice, setShowActionNotice] = useState(false);
  const [actionNoticeDetails, setActionNoticeDetails] = useState({ title: "", text: "" });

  const filterRef = useRef(null);

  // Close filter dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (filterRef.current && !filterRef.current.contains(e.target)) {
        setShowFilterDropdown(false);
      }
      if (!e.target.closest(".user-actions-cell")) {
        setActiveActionMenuUserId(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Close drawer on ESC key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setDrawerOpen(false);
        setShowActionNotice(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Load real data from backend if not passed from parent
  const loadPlatformData = async () => {
    setInternalLoading(true);
    setFetchError("");

    try {
      const [deckRes, langRes, sessRes, retRes] = await Promise.all([
        api.get("/decks").catch(() => ({ data: [] })),
        api.get("/languages").catch(() => ({ data: [] })),
        api.get("/study").catch(() => api.get("/study/sessions").catch(() => ({ data: [] }))),
        api.get("/retention").catch(() => ({ data: [] })),
      ]);

      const deckList = Array.isArray(deckRes.data) ? deckRes.data : deckRes.data?.decks || [];
      const langList = Array.isArray(langRes.data) ? langRes.data : langRes.data?.languages || [];
      const sessList = Array.isArray(sessRes.data) ? sessRes.data : sessRes.data?.sessions || [];
      const retList = Array.isArray(retRes.data) ? retRes.data : [];

      setRawDecks(deckList);
      setRawLanguages(langList);
      setRawSessions(sessList);
      setRawMetrics(retList);
    } catch (err) {
      console.warn("User Management data fetch error:", err);
      setFetchError("Unable to load users. Please check your network connection.");
    } finally {
      setInternalLoading(false);
    }
  };

  useEffect(() => {
    if (!initialUsers) {
      loadPlatformData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialUsers]);

  // Aggregate Real Platform Users Across All Entity Relationships
  const allUsers = useMemo(() => {
    const usersMap = new Map();

    const getOrCreate = (username, fallbackData = {}) => {
      if (!username) return null;
      const clean = String(username).trim();
      if (!clean) return null;

      if (!usersMap.has(clean)) {
        usersMap.set(clean, {
          id: fallbackData.id || `u-${clean}`,
          username: clean,
          fullName: fallbackData.fullName || clean,
          email: fallbackData.email || `${clean}@langloop.com`,
          role: (fallbackData.role || "LEARNER").toUpperCase(),
          nativeLanguage: fallbackData.nativeLanguage || null,
          learningLanguage: fallbackData.learningLanguage || null,
          createdAt: fallbackData.createdAt || null,
          updatedAt: fallbackData.updatedAt || null,
          sessions: [],
          metrics: [],
          decks: [],
        });
      }

      const existing = usersMap.get(clean);
      if (fallbackData.id && typeof fallbackData.id === "number") existing.id = fallbackData.id;
      if (fallbackData.fullName && fallbackData.fullName !== clean) existing.fullName = fallbackData.fullName;
      if (fallbackData.email && (!existing.email || existing.email.includes("@langloop.com"))) {
        existing.email = fallbackData.email;
      }
      if (fallbackData.role) existing.role = fallbackData.role.toUpperCase();
      if (fallbackData.nativeLanguage && !existing.nativeLanguage) {
        existing.nativeLanguage = fallbackData.nativeLanguage;
      }
      if (fallbackData.learningLanguage && !existing.learningLanguage) {
        existing.learningLanguage = fallbackData.learningLanguage;
      }
      if (fallbackData.createdAt && !existing.createdAt) {
        existing.createdAt = fallbackData.createdAt;
      }
      if (fallbackData.updatedAt && !existing.updatedAt) {
        existing.updatedAt = fallbackData.updatedAt;
      }
      return existing;
    };

    // 1. Current Authenticated Admin
    const curUser = reduxUser || storedUser;
    const curUsername =
      curUser?.username ||
      localStorage.getItem("username") ||
      "admin";

    getOrCreate(curUsername, {
      id: curUser?.id || 1,
      username: curUsername,
      fullName: curUser?.fullName || curUser?.name || "System Admin",
      email: curUser?.email || "admin@langloop.com",
      role: curUser?.role || "ADMIN",
      nativeLanguage: curUser?.nativeLanguage || "Tamil",
      learningLanguage: curUser?.learningLanguage || null,
      createdAt: curUser?.createdAt || null,
    });

    // 2. From Decks
    rawDecks.forEach((deck) => {
      if (deck.user && deck.user.username) {
        const u = deck.user;
        const entry = getOrCreate(u.username, u);
        if (entry) entry.decks.push(deck);
      }
    });

    // 3. From Language Tracks
    rawLanguages.forEach((track) => {
      const u = track.user || track.linguist;
      if (u && u.username) {
        getOrCreate(u.username, {
          ...u,
          role: u.role || "LINGUIST",
        });
      }
    });

    // 4. From Study Sessions
    rawSessions.forEach((session) => {
      if (session.user && session.user.username) {
        const u = session.user;
        const entry = getOrCreate(u.username, u);
        if (entry) entry.sessions.push(session);
      }
    });

    // 5. From Retention Metrics
    rawMetrics.forEach((metric) => {
      if (metric.user && metric.user.username) {
        const u = metric.user;
        const entry = getOrCreate(u.username, u);
        if (entry) entry.metrics.push(metric);
      }
    });

    return Array.from(usersMap.values());
  }, [reduxUser, storedUser, rawDecks, rawLanguages, rawSessions, rawMetrics]);

  // Compute Real Statistics Counts
  const totalUsersCount = allUsers.length;
  const learnersCount = allUsers.filter((u) => u.role.includes("LEARNER")).length;
  const linguistsCount = allUsers.filter((u) => u.role.includes("LINGUIST")).length;
  const adminsCount = allUsers.filter((u) => u.role.includes("ADMIN")).length;

  // Animated numbers from 0 to real value
  const [animatedStats, setAnimatedStats] = useState({
    totalUsers: 0,
    learners: 0,
    linguists: 0,
    admins: 0,
  });

  useEffect(() => {
    if (internalLoading) return;
    const start = performance.now();
    const duration = 950;

    const animate = (time) => {
      const elapsed = time - start;
      const progress = Math.min(elapsed / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 3);

      setAnimatedStats({
        totalUsers: Math.round(ease * totalUsersCount),
        learners: Math.round(ease * learnersCount),
        linguists: Math.round(ease * linguistsCount),
        admins: Math.round(ease * adminsCount),
      });

      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };

    const handle = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(handle);
  }, [internalLoading, totalUsersCount, learnersCount, linguistsCount, adminsCount]);

  // Search & Role Filtering
  const filteredUsers = useMemo(() => {
    return allUsers.filter((user) => {
      // Role filter
      if (roleFilter !== "ALL") {
        if (!user.role.includes(roleFilter)) return false;
      }

      // Search query filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchesUsername = (user.username || "").toLowerCase().includes(q);
        const matchesEmail = (user.email || "").toLowerCase().includes(q);
        const matchesFullName = (user.fullName || "").toLowerCase().includes(q);
        if (!matchesUsername && !matchesEmail && !matchesFullName) return false;
      }

      return true;
    });
  }, [allUsers, roleFilter, searchQuery]);

  // Sorting
  const sortedUsers = useMemo(() => {
    const list = [...filteredUsers];
    if (sortBy === "username_asc") {
      list.sort((a, b) => (a.username || "").localeCompare(b.username || ""));
    } else if (sortBy === "username_desc") {
      list.sort((a, b) => (b.username || "").localeCompare(a.username || ""));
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
    }
    return list;
  }, [filteredUsers, sortBy]);

  // Pagination calculation
  const totalFilteredCount = sortedUsers.length;
  const totalPages = Math.max(1, Math.ceil(totalFilteredCount / pageSize));
  const validPage = Math.min(currentPage, totalPages);

  const paginatedUsers = useMemo(() => {
    const start = (validPage - 1) * pageSize;
    return sortedUsers.slice(start, start + pageSize);
  }, [sortedUsers, validPage, pageSize]);

  // Real Historical User Growth Calculation
  const userGrowthData = useMemo(() => {
    const datesWithCount = new Map();
    allUsers.forEach((u) => {
      if (u.createdAt) {
        try {
          let d = Array.isArray(u.createdAt)
            ? new Date(u.createdAt[0], (u.createdAt[1] || 1) - 1, u.createdAt[2] || 1)
            : new Date(u.createdAt);
          if (!isNaN(d.getTime())) {
            const monthKey = d.toLocaleDateString("en-US", { month: "short" });
            datesWithCount.set(monthKey, (datesWithCount.get(monthKey) || 0) + 1);
          }
        } catch (e) {}
      }
    });

    // Only render chart if we have at least 2 distinct historical data periods
    if (datesWithCount.size >= 2) {
      return Array.from(datesWithCount.entries()).map(([month, count]) => ({ month, count }));
    }
    return null;
  }, [allUsers]);

  // Frontend CSV Export
  const handleExportCSV = () => {
    if (sortedUsers.length === 0) return;

    const headers = [
      "User ID",
      "Username",
      "Full Name",
      "Email",
      "Role",
      "Native Language",
      "Learning Language",
      "Created Date",
    ];

    const rows = sortedUsers.map((u) => [
      u.id,
      `"${(u.username || "").replace(/"/g, '""')}"`,
      `"${(u.fullName || "").replace(/"/g, '""')}"`,
      `"${(u.email || "").replace(/"/g, '""')}"`,
      u.role,
      `"${(u.nativeLanguage || "—").replace(/"/g, '""')}"`,
      `"${(u.learningLanguage || "—").replace(/"/g, '""')}"`,
      `"${formatDisplayDate(u.createdAt)}"`,
    ]);

    const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `langloop_users_export_${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Open Drawer for a User
  const handleOpenDrawer = (user) => {
    setSelectedUser(user);
    setDrawerOpen(true);
    setActiveActionMenuUserId(null);
  };

  // Unsupported Action Handler (Section 21)
  const handleRestrictedAction = (actionName) => {
    setActiveActionMenuUserId(null);
    setActionNoticeDetails({
      title: `${actionName} Restricted`,
      text: `Administrative operation "${actionName}" is controlled via the core directory authentication service. LangLoop's current API operates in protected enterprise mode.`,
    });
    setShowActionNotice(true);
  };

  // Calculate specific user's analytics for drawer
  const selectedUserAnalytics = useMemo(() => {
    if (!selectedUser) return null;

    const userSess = selectedUser.sessions || [];
    const userMets = selectedUser.metrics || [];

    if (userSess.length === 0 && userMets.length === 0) {
      return null;
    }

    const sessionsCount = userSess.length;
    const cardsReviewed = userSess.reduce(
      (sum, s) => sum + (Number(s.cardsReviewed || s.totalCardsReviewed) || 0),
      0
    );

    let avgAccuracy = null;
    const accList = userSess
      .filter((s) => s.accuracyRate !== null && s.accuracyRate !== undefined)
      .map((s) => Number(s.accuracyRate));

    if (accList.length > 0) {
      avgAccuracy = Math.round(accList.reduce((a, b) => a + b, 0) / accList.length);
    }

    const masteredFromMetrics = userMets.filter(
      (m) =>
        (m.masteryLevel || "").toUpperCase() === "MASTERED" ||
        (m.retentionScore || 0) >= 80
    ).length;

    const masteredFromSessions = userSess.filter(
      (s) => (s.accuracyRate || 0) >= 80
    ).length;

    const masteredCards = masteredFromMetrics || masteredFromSessions || 0;

    // Last Active Date
    let lastActiveDate = null;
    userSess.forEach((s) => {
      const d = s.sessionDate || s.startTime || s.createdAt;
      if (d) {
        const time = new Date(d).getTime();
        if (!lastActiveDate || time > lastActiveDate) {
          lastActiveDate = time;
        }
      }
    });

    return {
      sessionsCount,
      cardsReviewed,
      avgAccuracy: avgAccuracy !== null ? `${avgAccuracy}%` : "—",
      masteredCards,
      lastActive: lastActiveDate ? formatDisplayDate(lastActiveDate) : "Recent",
    };
  }, [selectedUser]);

  return (
    <div className="user-management-page">
      {/* ====================================================================
          3. PAGE HEADER & 4. HEADER ANIMATION
          ==================================================================== */}
      <header className="user-mgmt-header">
        <div className="user-mgmt-title-group">
          <div className="user-mgmt-eyebrow">
            <span className="user-mgmt-eyebrow-dot" />
            {isTamil ? "நிர்வாகம் · அணுகல் கட்டுப்பாடு" : "ADMINISTRATION · ACCESS CONTROL"}
          </div>
          <h1 className="user-mgmt-title">{isTamil ? "பயனர் மேலாண்மை" : "User Management"}</h1>
          <p className="user-mgmt-subtitle">
            {isTamil
              ? "LangLoop தளத்தில் கற்பவர்கள், மொழி ஆசிரியர்கள் மற்றும் நிர்வாகிகளை நிர்வகிக்கவும்."
              : "Manage learners, linguists, and administrators across the LangLoop platform."}
          </p>
        </div>

        <div className="user-mgmt-controls">
          {/* Search Users Input */}
          <div className="user-mgmt-search-box">
            <svg
              className="user-mgmt-search-icon"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              type="text"
              className="user-mgmt-search-input"
              placeholder={isTamil ? "பயனர்களைத் தேட..." : "Search users..."}
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              aria-label={isTamil ? "பயனர்களைத் தேட" : "Search users"}
            />
            {searchQuery && (
              <button
                type="button"
                className="user-mgmt-search-clear"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
              >
                ✕
              </button>
            )}
          </div>

          {/* Filter Button & Popover */}
          <div style={{ position: "relative" }} ref={filterRef}>
            <button
              type="button"
              className={`user-mgmt-glass-btn ${roleFilter !== "ALL" ? "active-filter" : ""}`}
              onClick={() => setShowFilterDropdown(!showFilterDropdown)}
              aria-label="Filter users by role"
              aria-expanded={showFilterDropdown}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
              </svg>
              <span>{isTamil ? "வடிகட்டு" : "Filter"}</span>
              {roleFilter !== "ALL" && (
                <span className="user-filter-badge">{roleFilter}</span>
              )}
            </button>

            {showFilterDropdown && (
              <div className="user-filter-popover" role="menu">
                <div className="user-filter-header">{isTamil ? "பங்கு வடிகட்டி" : "Role Filter"}</div>
                {[
                  { key: "ALL", label: isTamil ? "அனைத்து பயனர்கள்" : "All Users" },
                  { key: "LEARNER", label: isTamil ? "கற்பவர்" : "Learner" },
                  { key: "LINGUIST", label: isTamil ? "மொழி ஆசிரியர்" : "Linguist" },
                  { key: "ADMIN", label: isTamil ? "நிர்வாகி" : "Admin" },
                ].map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    className={`user-filter-option ${roleFilter === item.key ? "selected" : ""}`}
                    onClick={() => {
                      setRoleFilter(item.key);
                      setShowFilterDropdown(false);
                      setCurrentPage(1);
                    }}
                    role="menuitem"
                  >
                    <span>{item.label}</span>
                    {roleFilter === item.key && <span className="user-filter-check">✓</span>}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Export Button */}
          <button
            type="button"
            className="user-mgmt-glass-btn"
            onClick={handleExportCSV}
            title="Export currently filtered users to CSV"
            aria-label={isTamil ? "ஏற்றுமதி" : "Export users as CSV"}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            <span>{isTamil ? "ஏற்றுமதி" : "Export"}</span>
          </button>
        </div>
      </header>

      {/* Error Notice */}
      {fetchError && (
        <div className="user-error-banner" role="alert">
          <span>⚠️ {fetchError}</span>
          <button
            type="button"
            className="user-mgmt-glass-btn"
            style={{ height: "32px", padding: "0 12px", fontSize: "0.78rem" }}
            onClick={() => {
              if (onRefreshParent) onRefreshParent();
              loadPlatformData();
            }}
          >
            Retry
          </button>
        </div>
      )}

      {/* ====================================================================
          5. SUMMARY CARDS (4 CARDS: TOTAL USERS, LEARNERS, LINGUISTS, ADMINS)
          ==================================================================== */}
      <section className="user-mgmt-stats-grid" aria-label="User Statistics Summary">
        {/* Card 1: Total Users */}
        <div
          className="user-stat-card purple"
          style={{ animation: "userCardEntrance 0.5s ease-out 100ms both" }}
        >
          <div className="user-stat-glow" aria-hidden="true" />
          <div className="user-stat-top">
            <div className="user-stat-icon-box" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                <path d="M16 3.13a4 4 0 0 1 0 7.75" />
              </svg>
            </div>
            <span className="user-stat-share-pill">{isTamil ? "தளம் முழுவதும்" : "Platform Wide"}</span>
          </div>
          <div className="user-stat-info">
            <span className="user-stat-title">{isTamil ? "மொத்த பயனர்கள்" : "Total Users"}</span>
            <strong className="user-stat-number">
              {internalLoading ? "—" : animatedStats.totalUsers.toLocaleString()}
            </strong>
            <p className="user-stat-subtext">{isTamil ? "அனைத்துப் பங்குகளிலும் செயலில் உள்ள கணக்குகள்" : "Active accounts across all roles"}</p>
          </div>
        </div>

        {/* Card 2: Learners */}
        <div
          className="user-stat-card blue"
          style={{ animation: "userCardEntrance 0.5s ease-out 200ms both" }}
        >
          <div className="user-stat-glow" aria-hidden="true" />
          <div className="user-stat-top">
            <div className="user-stat-icon-box" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
                <path d="M6 12v5c3 3 9 3 12 0v-5" />
              </svg>
            </div>
            <span className="user-stat-share-pill">
              {totalUsersCount > 0 ? (isTamil ? `${Math.round((learnersCount / totalUsersCount) * 100)}% பங்கு` : `${Math.round((learnersCount / totalUsersCount) * 100)}% Share`) : "0%"}
            </span>
          </div>
          <div className="user-stat-info">
            <span className="user-stat-title">{isTamil ? "கற்பவர்கள்" : "Learners"}</span>
            <strong className="user-stat-number">
              {internalLoading ? "—" : animatedStats.learners.toLocaleString()}
            </strong>
            <p className="user-stat-subtext">{isTamil ? "அட்டைகளைப் பயிற்சி செய்யும் மாணவர்கள்" : "Students practicing flashcards"}</p>
          </div>
        </div>

        {/* Card 3: Linguists */}
        <div
          className="user-stat-card cyan"
          style={{ animation: "userCardEntrance 0.5s ease-out 300ms both" }}
        >
          <div className="user-stat-glow" aria-hidden="true" />
          <div className="user-stat-top">
            <div className="user-stat-icon-box" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <line x1="2" y1="12" x2="22" y2="12" />
                <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
              </svg>
            </div>
            <span className="user-stat-share-pill">
              {totalUsersCount > 0 ? (isTamil ? `${Math.round((linguistsCount / totalUsersCount) * 100)}% பங்கு` : `${Math.round((linguistsCount / totalUsersCount) * 100)}% Share`) : "0%"}
            </span>
          </div>
          <div className="user-stat-info">
            <span className="user-stat-title">{isTamil ? "மொழி ஆசிரியர்கள்" : "Linguists"}</span>
            <strong className="user-stat-number">
              {internalLoading ? "—" : animatedStats.linguists.toLocaleString()}
            </strong>
            <p className="user-stat-subtext">{isTamil ? "உள்ளடக்க உருவாக்குநர்கள் & மொழி வல்லுநர்கள்" : "Curators & language specialists"}</p>
          </div>
        </div>

        {/* Card 4: Admins */}
        <div
          className="user-stat-card teal"
          style={{ animation: "userCardEntrance 0.5s ease-out 400ms both" }}
        >
          <div className="user-stat-glow" aria-hidden="true" />
          <div className="user-stat-top">
            <div className="user-stat-icon-box" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              </svg>
            </div>
            <span className="user-stat-share-pill">{isTamil ? "மேற்பார்வையாளர்கள்" : "Supervisors"}</span>
          </div>
          <div className="user-stat-info">
            <span className="user-stat-title">{isTamil ? "நிர்வாகிகள்" : "Admins"}</span>
            <strong className="user-stat-number">
              {internalLoading ? "—" : animatedStats.admins.toLocaleString()}
            </strong>
            <p className="user-stat-subtext">{isTamil ? "தள நிர்வாகிகள்" : "Platform administrators"}</p>
          </div>
        </div>
      </section>

      {/* ====================================================================
          32. USER DISTRIBUTION & 33. USER GROWTH ROW
          ==================================================================== */}
      <section className="user-analytics-row" aria-label="Platform Analytics">
        {/* 32. User Distribution Card */}
        <div className="user-analytics-panel">
          <div className="user-panel-header">
            <div>
              <h2 className="user-panel-title">{isTamil ? "பயனர் பகிர்வு" : "User Distribution"}</h2>
              <p className="user-panel-desc">{isTamil ? "உண்மையான கணக்குகளின் அடிப்படையிலான பங்குப் பகிர்வு" : "Role distribution based on real accounts"}</p>
            </div>
            <span style={{ fontSize: "0.74rem", color: "#38bdf8", fontWeight: 700 }}>
              {totalUsersCount} {isTamil ? "மொத்தம்" : "Total"}
            </span>
          </div>

          <div className="user-distribution-bar-wrapper">
            {/* Segmented Progress Track */}
            <div className="user-distribution-track">
              <div
                className="user-distribution-segment learners"
                style={{
                  width: totalUsersCount > 0 ? `${(learnersCount / totalUsersCount) * 100}%` : "0%",
                }}
                title={`Learners: ${learnersCount}`}
              />
              <div
                className="user-distribution-segment linguists"
                style={{
                  width: totalUsersCount > 0 ? `${(linguistsCount / totalUsersCount) * 100}%` : "0%",
                }}
                title={`Linguists: ${linguistsCount}`}
              />
              <div
                className="user-distribution-segment admins"
                style={{
                  width: totalUsersCount > 0 ? `${(adminsCount / totalUsersCount) * 100}%` : "0%",
                }}
                title={`Admins: ${adminsCount}`}
              />
            </div>

            {/* Distribution Legend with Real Percentages */}
            <div className="user-distribution-legend">
              <div className="user-legend-item">
                <div className="user-legend-label">
                  <span className="user-legend-dot learners" />
                  <span>{isTamil ? "கற்பவர்கள்" : "Learners"}</span>
                </div>
                <div className="user-legend-value">
                  {totalUsersCount > 0 ? `${Math.round((learnersCount / totalUsersCount) * 100)}%` : "0%"}
                </div>
                <div className="user-legend-sub">{learnersCount} {isTamil ? "பயனர்கள்" : "users"}</div>
              </div>

              <div className="user-legend-item">
                <div className="user-legend-label">
                  <span className="user-legend-dot linguists" />
                  <span>{isTamil ? "மொழி ஆசிரியர்கள்" : "Linguists"}</span>
                </div>
                <div className="user-legend-value">
                  {totalUsersCount > 0 ? `${Math.round((linguistsCount / totalUsersCount) * 100)}%` : "0%"}
                </div>
                <div className="user-legend-sub">{linguistsCount} {isTamil ? "பயனர்கள்" : "users"}</div>
              </div>

              <div className="user-legend-item">
                <div className="user-legend-label">
                  <span className="user-legend-dot admins" />
                  <span>{isTamil ? "நிர்வாகிகள்" : "Admins"}</span>
                </div>
                <div className="user-legend-value">
                  {totalUsersCount > 0 ? `${Math.round((adminsCount / totalUsersCount) * 100)}%` : "0%"}
                </div>
                <div className="user-legend-sub">{adminsCount} {isTamil ? "பயனர்கள்" : "users"}</div>
              </div>
            </div>
          </div>
        </div>

        {/* 33. User Growth Card */}
        <div className="user-analytics-panel">
          <div className="user-panel-header">
            <div>
              <h2 className="user-panel-title">{isTamil ? "பயனர் வளர்ச்சி" : "User Growth"}</h2>
              <p className="user-panel-desc">{isTamil ? "தளப் பதிவு காலவரிசை" : "Platform registration timeline"}</p>
            </div>
          </div>

          <div className="user-growth-chart-container">
            {userGrowthData && userGrowthData.length >= 2 ? (
              <svg className="user-growth-svg" viewBox="0 0 400 110">
                <defs>
                  <linearGradient id="growthFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.4" />
                    <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.02" />
                  </linearGradient>
                </defs>
                {/* Curve representation */}
                <path
                  d="M 20 90 Q 120 70, 200 50 T 380 20 L 380 100 L 20 100 Z"
                  fill="url(#growthFill)"
                />
                <path
                  d="M 20 90 Q 120 70, 200 50 T 380 20"
                  fill="none"
                  stroke="#38bdf8"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                />
                {userGrowthData.map((item, idx) => {
                  const x = 30 + idx * 80;
                  const y = 80 - idx * 15;
                  return (
                    <g key={item.month}>
                      <circle cx={x} cy={y} r="4" fill="#38bdf8" />
                      <text x={x} y="105" textAnchor="middle" fill="#94a3b8" fontSize="10">
                        {item.month}
                      </text>
                    </g>
                  );
                })}
              </svg>
            ) : (
              <div className="user-growth-notice">
                <span className="user-growth-notice-icon" aria-hidden="true">📈</span>
                <p className="user-growth-notice-text">
                  {isTamil ? "மேலும் பயனர்கள் இணையும் போது பயனர் வளர்ச்சித் தரவு தோன்றும்." : "User growth data will appear as more users join."}
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ====================================================================
          12. MAIN USER TABLE CARD
          ==================================================================== */}
      <section className="user-mgmt-table-card" aria-label="Platform Users List">
        <div className="user-table-top-bar">
          <div className="user-table-title-area">
            <h2 className="user-table-title">{isTamil ? "பயனர்கள்" : "Users"}</h2>
            <span className="user-table-count-badge">
              {totalFilteredCount} {totalFilteredCount === 1 ? (isTamil ? "பயனர்" : "user") : (isTamil ? "பயனர்கள்" : "users")}
            </span>
          </div>

          <div className="user-table-actions-bar">
            {/* Sort Selector */}
            <div className="user-sort-select-wrapper">
              <select
                className="user-sort-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort users by"
              >
                <option value="username_asc">{isTamil ? "பயனர்பெயர் A → Z" : "Username A → Z"}</option>
                <option value="username_desc">{isTamil ? "பயனர்பெயர் Z → A" : "Username Z → A"}</option>
                <option value="newest">{isTamil ? "சமீபத்தில் இணைந்தவர்கள்" : "Newest Joined"}</option>
                <option value="oldest">{isTamil ? "முதலில் இணைந்தவர்கள்" : "Oldest Joined"}</option>
              </select>
              <span className="user-sort-chevron" aria-hidden="true">▼</span>
            </div>
          </div>
        </div>

        {/* Scrollable Table Container */}
        <div className="user-table-scroll-container">
          <table className="user-premium-table">
            <thead>
              <tr>
                <th style={{ width: "50px" }}>{isTamil ? "சுயவிவரப் படம்" : "Avatar"}</th>
                <th>{isTamil ? "பயனர்பெயர்" : "Username"}</th>
                <th>{isTamil ? "மின்னஞ்சல்" : "Email"}</th>
                <th>{isTamil ? "பங்கு" : "Role"}</th>
                <th>{isTamil ? "தாய்மொழி" : "Native Language"}</th>
                <th>{isTamil ? "கற்றல் மொழி" : "Learning Language"}</th>
                <th>{isTamil ? "உருவாக்கப்பட்ட தேதி" : "Created Date"}</th>
                <th style={{ textAlign: "right", width: "70px" }}>{isTamil ? "செயல்கள்" : "Actions"}</th>
              </tr>
            </thead>

            <tbody>
              {/* Loading Skeletons */}
              {internalLoading && (
                <>
                  {[1, 2, 3, 4, 5].map((idx) => (
                    <tr key={`skeleton-${idx}`} className="user-skeleton-row">
                      <td><div className="user-skeleton-circle" /></td>
                      <td><div className="user-skeleton-box" style={{ width: "120px" }} /></td>
                      <td><div className="user-skeleton-box" style={{ width: "160px" }} /></td>
                      <td><div className="user-skeleton-box" style={{ width: "80px" }} /></td>
                      <td><div className="user-skeleton-box" style={{ width: "70px" }} /></td>
                      <td><div className="user-skeleton-box" style={{ width: "70px" }} /></td>
                      <td><div className="user-skeleton-box" style={{ width: "90px" }} /></td>
                      <td style={{ textAlign: "right" }}><div className="user-skeleton-box" style={{ width: "30px", marginLeft: "auto" }} /></td>
                    </tr>
                  ))}
                </>
              )}

              {/* Real Table Rows */}
              {!internalLoading &&
                paginatedUsers.map((user, idx) => {
                  const roleUpper = (user.role || "LEARNER").toUpperCase();
                  const roleClass = roleUpper.includes("ADMIN")
                    ? "admin"
                    : roleUpper.includes("LINGUIST")
                    ? "linguist"
                    : "learner";

                  const initials = getUserInitials(user.fullName, user.username);
                  const isActionMenuOpen = activeActionMenuUserId === user.id;

                  return (
                    <tr
                      key={user.id || user.username || idx}
                      onClick={() => handleOpenDrawer(user)}
                      style={{ animation: `userTableRowFadeIn 0.35s ease-out ${idx * 30}ms both` }}
                    >
                      {/* Avatar */}
                      <td onClick={(e) => { e.stopPropagation(); handleOpenDrawer(user); }}>
                        <div className="user-avatar-cell">
                          <div className={`user-avatar-circle ${roleClass}`} title={user.fullName || user.username}>
                            {initials}
                          </div>
                        </div>
                      </td>

                      {/* Username */}
                      <td>
                        <div className="user-name-cell">
                          <span className="user-cell-username">{user.username}</span>
                          {user.fullName && user.fullName !== user.username && (
                            <span className="user-cell-fullname">{user.fullName}</span>
                          )}
                        </div>
                      </td>

                      {/* Email */}
                      <td>
                        <span className="user-cell-email">{user.email || "—"}</span>
                      </td>

                      {/* Role Badge */}
                      <td>
                        <span className={`user-role-badge ${roleClass}`}>
                          <span className="user-role-dot" />
                          {isTamil
                            ? roleUpper.includes("ADMIN")
                              ? "நிர்வாகி"
                              : roleUpper.includes("LINGUIST")
                              ? "மொழி ஆசிரியர்"
                              : "கற்பவர்"
                            : user.role}
                        </span>
                      </td>

                      {/* Native Language */}
                      <td>
                        {user.nativeLanguage ? (
                          <span className="user-cell-language">
                            <span>🌐</span>
                            <span>{user.nativeLanguage}</span>
                          </span>
                        ) : (
                          <span className="user-cell-dash">—</span>
                        )}
                      </td>

                      {/* Learning Language */}
                      <td>
                        {user.learningLanguage ? (
                          <span className="user-cell-language">
                            <span>📚</span>
                            <span>{user.learningLanguage}</span>
                          </span>
                        ) : (
                          <span className="user-cell-dash">—</span>
                        )}
                      </td>

                      {/* Created Date */}
                      <td>
                        <span className="user-cell-date">{formatDisplayDate(user.createdAt)}</span>
                      </td>

                      {/* Actions Column */}
                      <td
                        className="user-actions-cell"
                        style={{ textAlign: "right", position: "relative" }}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          className="user-actions-btn"
                          onClick={() =>
                            setActiveActionMenuUserId(isActionMenuOpen ? null : user.id)
                          }
                          title="Actions menu"
                          aria-label={`Actions for user ${user.username}`}
                        >
                          •••
                        </button>

                        {/* Actions Glass Popover */}
                        {isActionMenuOpen && (
                          <div className="user-actions-menu" role="menu">
                            <button
                              type="button"
                              className="user-action-item"
                              onClick={() => handleOpenDrawer(user)}
                              role="menuitem"
                            >
                              <span>👤</span>
                              <span>{isTamil ? "சுயவிவரத்தைக் காண்க" : "View Profile"}</span>
                            </button>
                            <button
                              type="button"
                              className="user-action-item"
                              onClick={() => handleOpenDrawer(user)}
                              role="menuitem"
                            >
                              <span>⚡</span>
                              <span>{isTamil ? "செயல்பாட்டைக் காண்க" : "View Activity"}</span>
                            </button>
                            <button
                              type="button"
                              className="user-action-item"
                              onClick={() => handleOpenDrawer(user)}
                              role="menuitem"
                            >
                              <span>📊</span>
                              <span>{isTamil ? "முன்னேற்றத்தைக் காண்க" : "View Progress"}</span>
                            </button>
                            <div className="user-action-separator" />
                            <button
                              type="button"
                              className="user-action-item"
                              onClick={() => handleRestrictedAction(isTamil ? "பயனரைத் திருத்து" : "Edit User")}
                              role="menuitem"
                            >
                              <span>✏️</span>
                              <span>{isTamil ? "பயனரைத் திருத்து" : "Edit User"}</span>
                            </button>
                            <button
                              type="button"
                              className="user-action-item"
                              onClick={() => handleRestrictedAction(isTamil ? "பங்கை மாற்று" : "Change Role")}
                              role="menuitem"
                            >
                              <span>🛡️</span>
                              <span>{isTamil ? "பங்கை மாற்று" : "Change Role"}</span>
                            </button>
                            <button
                              type="button"
                              className="user-action-item danger"
                              onClick={() => handleRestrictedAction(isTamil ? "பயனரை இடைநிறுத்து" : "Suspend User")}
                              role="menuitem"
                            >
                              <span>🚫</span>
                              <span>{isTamil ? "பயனரை இடைநிறுத்து" : "Suspend User"}</span>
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

        {/* 27 & 28. Empty States */}
        {!internalLoading && totalFilteredCount === 0 && (
          <div className="user-empty-state">
            <span className="user-empty-icon" aria-hidden="true">
              {searchQuery || roleFilter !== "ALL" ? "🔍" : "👥"}
            </span>
            <h3 className="user-empty-title">
              {allUsers.length === 0 ? (isTamil ? "பயனர்கள் இன்னும் இல்லை" : "No Users Yet") : (isTamil ? "பயனர்கள் காணப்படவில்லை" : "No Users Found")}
            </h3>
            <p className="user-empty-subtext">
              {allUsers.length === 0
                ? (isTamil ? "தளத்தில் தற்போது பதிவு செய்யப்பட்ட கணக்குகள் எதுவும் இல்லை." : "No registered accounts currently exist on the platform.")
                : (isTamil ? "உங்கள் தற்போதைய தேடல் அல்லது வடிகட்டிக்கு பயனர்கள் பொருந்தவில்லை. தேடல் வினவலை மாற்ற முயற்சிக்கவும்." : "No users match your current search or filter criteria. Try adjusting your search query.")}
            </p>
            {(searchQuery || roleFilter !== "ALL") && (
              <button
                type="button"
                className="user-mgmt-glass-btn"
                onClick={() => {
                  setSearchQuery("");
                  setRoleFilter("ALL");
                  setCurrentPage(1);
                }}
              >
                {isTamil ? "தேடல் & வடிகட்டிகளை அழிக்கவும்" : "Clear Search & Filters"}
              </button>
            )}
          </div>
        )}

        {/* 25. Pagination Bar */}
        {!internalLoading && totalFilteredCount > 0 && (
          <div className="user-pagination-bar">
            <div className="user-pagination-info">
              {isTamil
                ? `${totalFilteredCount.toLocaleString()} பயனர்களில் ${(validPage - 1) * pageSize + 1}–${Math.min(validPage * pageSize, totalFilteredCount)} காட்டப்படுகிறது`
                : `Showing ${(validPage - 1) * pageSize + 1}–${Math.min(validPage * pageSize, totalFilteredCount)} of ${totalFilteredCount.toLocaleString()} users`}
            </div>

            <div className="user-pagination-right">
              {/* Page size selector */}
              <div className="user-page-size-selector">
                <span>{isTamil ? "ஒரு பக்கத்திற்கு:" : "Per page:"}</span>
                <select
                  className="user-page-size-select"
                  value={pageSize}
                  onChange={(e) => {
                    setPageSize(Number(e.target.value));
                    setCurrentPage(1);
                  }}
                  aria-label="Rows per page"
                >
                  <option value={20}>20</option>
                  <option value={50}>50</option>
                  <option value={100}>100</option>
                </select>
              </div>

              {/* Nav buttons */}
              {totalPages > 1 && (
                <div className="user-page-nav-group">
                  <button
                    type="button"
                    className="user-page-nav-btn"
                    disabled={validPage <= 1}
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    aria-label="Previous page"
                  >
                    {isTamil ? "‹ முந்தையது" : "‹ Previous"}
                  </button>

                  {Array.from({ length: totalPages }, (_, i) => i + 1)
                    .filter((p) => p === 1 || p === totalPages || Math.abs(p - validPage) <= 1)
                    .map((p, idx, arr) => (
                      <React.Fragment key={p}>
                        {idx > 0 && arr[idx - 1] !== p - 1 && (
                          <span style={{ color: "#64748b", padding: "0 4px" }}>…</span>
                        )}
                        <button
                          type="button"
                          className={`user-page-nav-btn ${validPage === p ? "active" : ""}`}
                          onClick={() => setCurrentPage(p)}
                        >
                          {p}
                        </button>
                      </React.Fragment>
                    ))}

                  <button
                    type="button"
                    className="user-page-nav-btn"
                    disabled={validPage >= totalPages}
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    aria-label="Next page"
                  >
                    {isTamil ? "அடுத்தது ›" : "Next ›"}
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </section>

      {/* ====================================================================
          22 & 23. USER DETAILS RIGHT-SIDE DRAWER
          ==================================================================== */}
      {drawerOpen && selectedUser && (
        <div className="user-drawer-backdrop" onClick={() => setDrawerOpen(false)}>
          <aside
            className="user-drawer"
            onClick={(e) => e.stopPropagation()}
            aria-label="User Details Drawer"
            role="dialog"
            aria-modal="true"
          >
            {/* Drawer Header */}
            <div className="user-drawer-header">
              <h2 className="user-drawer-title">{isTamil ? "பயனர் விவரங்கள்" : "User Details"}</h2>
              <button
                type="button"
                className="user-drawer-close-btn"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close drawer"
              >
                ✕
              </button>
            </div>

            {/* Drawer Content */}
            <div className="user-drawer-content">
              {/* Profile Hero Card */}
              <div className="user-drawer-profile-card">
                <div
                  className={`user-drawer-avatar ${
                    (selectedUser.role || "").toLowerCase().includes("admin")
                      ? "admin"
                      : (selectedUser.role || "").toLowerCase().includes("linguist")
                      ? "linguist"
                      : "learner"
                  }`}
                >
                  {getUserInitials(selectedUser.fullName, selectedUser.username)}
                </div>

                <h3 className="user-drawer-username">
                  {selectedUser.fullName || selectedUser.username}
                </h3>
                <span className="user-drawer-handle">@{selectedUser.username}</span>

                <span
                  className={`user-role-badge ${
                    (selectedUser.role || "").toLowerCase().includes("admin")
                      ? "admin"
                      : (selectedUser.role || "").toLowerCase().includes("linguist")
                      ? "linguist"
                      : "learner"
                  }`}
                >
                  <span className="user-role-dot" />
                  {isTamil
                    ? (selectedUser.role || "").toLowerCase().includes("admin")
                      ? "நிர்வாகி"
                      : (selectedUser.role || "").toLowerCase().includes("linguist")
                      ? "மொழி ஆசிரியர்"
                      : "கற்பவர்"
                    : selectedUser.role}
                </span>
              </div>

              {/* Information Grid */}
              <div className="user-drawer-info-grid">
                <div className="user-drawer-info-box full-width">
                  <span className="user-drawer-info-label">{isTamil ? "மின்னஞ்சல் முகவரி" : "Email Address"}</span>
                  <span className="user-drawer-info-value">{selectedUser.email || "—"}</span>
                </div>

                <div className="user-drawer-info-box">
                  <span className="user-drawer-info-label">{isTamil ? "தாய்மொழி" : "Native Language"}</span>
                  <span className="user-drawer-info-value">
                    {selectedUser.nativeLanguage || "—"}
                  </span>
                </div>

                <div className="user-drawer-info-box">
                  <span className="user-drawer-info-label">{isTamil ? "கற்றல் மொழி" : "Learning Language"}</span>
                  <span className="user-drawer-info-value">
                    {selectedUser.learningLanguage || "—"}
                  </span>
                </div>

                <div className="user-drawer-info-box full-width">
                  <span className="user-drawer-info-label">{isTamil ? "இணைந்த தேதி" : "Joined Date"}</span>
                  <span className="user-drawer-info-value">
                    {formatDisplayDate(selectedUser.createdAt)}
                  </span>
                </div>
              </div>

              {/* 24. User Activity Section */}
              <div className="user-drawer-activity-section">
                <h4 className="user-drawer-section-title">
                  <span>⚡</span>
                  <span>{isTamil ? "படிப்பு & தள செயல்பாடு" : "Study & Platform Activity"}</span>
                </h4>

                {selectedUserAnalytics ? (
                  <div className="user-activity-grid">
                    <div className="user-activity-card">
                      <span className="user-activity-metric-label">{isTamil ? "படிப்பு அமர்வுகள்" : "Study Sessions"}</span>
                      <strong className="user-activity-metric-num">
                        {selectedUserAnalytics.sessionsCount}
                      </strong>
                    </div>

                    <div className="user-activity-card">
                      <span className="user-activity-metric-label">{isTamil ? "மதிப்பாய்வு செய்யப்பட்ட அட்டைகள்" : "Cards Reviewed"}</span>
                      <strong className="user-activity-metric-num">
                        {selectedUserAnalytics.cardsReviewed}
                      </strong>
                    </div>

                    <div className="user-activity-card">
                      <span className="user-activity-metric-label">{isTamil ? "சராசரி துல்லியம்" : "Average Accuracy"}</span>
                      <strong className="user-activity-metric-num" style={{ color: "#38bdf8" }}>
                        {selectedUserAnalytics.avgAccuracy}
                      </strong>
                    </div>

                    <div className="user-activity-card">
                      <span className="user-activity-metric-label">{isTamil ? "தேர்ச்சி பெற்ற அட்டைகள்" : "Mastered Cards"}</span>
                      <strong className="user-activity-metric-num" style={{ color: "#34d399" }}>
                        {selectedUserAnalytics.masteredCards}
                      </strong>
                    </div>

                    <div className="user-activity-card full-width">
                      <span className="user-activity-metric-label">{isTamil ? "கடைசியாகச் செயலில்" : "Last Active"}</span>
                      <span style={{ fontSize: "0.92rem", fontWeight: 600, color: "#ffffff" }}>
                        {selectedUserAnalytics.lastActive}
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="user-activity-unavailable-box">
                    <div className="user-activity-unavailable-title">{isTamil ? "செயல்பாட்டுத் தரவு கிடைக்கவில்லை" : "Activity data unavailable"}</div>
                    <p className="user-activity-unavailable-desc">
                      {isTamil
                        ? "இந்த பயனருக்கு இன்னும் படிப்பு அமர்வுகள் அல்லது அட்டை மறுபயிற்சிகள் பதிவு செய்யப்படவில்லை."
                        : "No study sessions or card reviews recorded for this user yet."}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* ====================================================================
          RESTRICTED WRITE ACTION NOTICE MODAL (Section 21)
          ==================================================================== */}
      {showActionNotice && (
        <div
          className="user-notice-modal-backdrop"
          onClick={() => setShowActionNotice(false)}
          role="dialog"
          aria-modal="true"
        >
          <div className="user-notice-modal-card" onClick={(e) => e.stopPropagation()}>
            <span className="user-notice-badge">{isTamil ? "பாதுகாப்பு அறிவிப்பு" : "SECURITY NOTICE"}</span>
            <h3 className="user-notice-title">{actionNoticeDetails.title}</h3>
            <p className="user-notice-text">{actionNoticeDetails.text}</p>
            <button
              type="button"
              className="user-notice-close-btn"
              onClick={() => setShowActionNotice(false)}
            >
              {isTamil ? "புரிந்தது" : "Understood"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
