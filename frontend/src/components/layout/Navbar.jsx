import React, { useState, useEffect, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { useLanguage } from "../../utils/translations";

function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const { isTamil, t, setNativeLanguage } = useLanguage();

  const reduxUser = useSelector((state) => state.auth?.user);
  const selectedDeck = useSelector(
    (state) => state.decks?.selectedDeck || state.deck?.selectedDeck
  );
  const currentDeckId =
    selectedDeck?.id || localStorage.getItem("selectedDeckId");

  let storedUser = null;
  try {
    const savedUser = localStorage.getItem("user");
    if (savedUser) {
      storedUser = JSON.parse(savedUser);
    }
  } catch (error) {
    storedUser = null;
  }

  const token =
    localStorage.getItem("token") ||
    localStorage.getItem("langloop_token");

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const profileMenuRef = useRef(null);

  const [theme, setTheme] = useState(() => {
    return localStorage.getItem("langloop_theme") || "dark";
  });

  const toggleTheme = () => {
    const nextTheme = theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    localStorage.setItem("langloop_theme", nextTheme);
    document.documentElement.setAttribute("data-theme", nextTheme);
  };

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };

    if (dropdownOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("touchstart", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("touchstart", handleClickOutside);
    };
  }, [dropdownOpen]);

  useEffect(() => {
    setDropdownOpen(false);
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const rawUsername =
    reduxUser?.fullName ||
    reduxUser?.name ||
    reduxUser?.username ||
    storedUser?.fullName ||
    storedUser?.name ||
    storedUser?.username ||
    localStorage.getItem("username") ||
    "Learner";

  const formattedUsername =
    rawUsername.charAt(0).toUpperCase() + rawUsername.slice(1);
  const avatarLetter = formattedUsername.charAt(0).toUpperCase();

  const role = (
    reduxUser?.role ||
    storedUser?.role ||
    localStorage.getItem("role") ||
    localStorage.getItem("langloop_role") ||
    "LEARNER"
  ).toUpperCase();

  const isLinguistOrAdmin =
    role === "LINGUIST" ||
    role === "ROLE_LINGUIST" ||
    role === "ADMIN" ||
    role === "ROLE_ADMIN";

  const isLoggedIn = Boolean(token || reduxUser);
  const isAuthPage = location.pathname === "/login" || location.pathname === "/register";

  const handleLogout = () => {
    setDropdownOpen(false);
    localStorage.removeItem("token");
    localStorage.removeItem("langloop_token");
    localStorage.removeItem("user");
    localStorage.removeItem("username");
    localStorage.removeItem("role");
    localStorage.removeItem("langloop_role");

    try {
      dispatch({ type: "auth/logout" });
    } catch (error) {}

    navigate("/login");
  };

  const toggleLanguage = () => {
    setNativeLanguage(isTamil ? "English" : "Tamil");
  };

  const isActive = (path) => {
    if (path === "/study" && location.pathname.startsWith("/study")) return true;
    if (path === "/decks" && location.pathname.startsWith("/decks")) return true;
    if (path === "/languages" && location.pathname.startsWith("/languages")) return true;
    if (path === "/dashboard#progress" || path === "/dashboard#analytics") {
      return location.pathname === "/dashboard" && location.hash === path.replace("/dashboard", "");
    }
    return location.pathname === path;
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/decks?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  // If on login or register page, let auth components render full-screen cinematic layout
  if (location.pathname === "/login" || location.pathname === "/register") {
    return null;
  }

  // If on linguist dashboard, let the Linguist dashboard's dedicated left sidebar and top header render
  if (isLinguistOrAdmin && location.pathname === "/dashboard") {
    return null;
  }

  // If not logged in or on auth pages, show clean minimal top navbar
  if (!isLoggedIn || isAuthPage) {
    return (
      <nav className="navbar auth-navbar">
        <div className="navbar-container">
          <div className="navbar-left">
            <Link to="/login" className="navbar-brand">
              <span className="langloop-logo modern-loop-logo">
                <svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" width="22" height="22">
                  <path
                    d="M8.5 12C6.01472 12 4 14.0147 4 16.5C4 18.9853 6.01472 21 8.5 21C11.3789 21 13.5684 18.8471 16 16C18.4316 13.1529 20.6211 11 23.5 11C25.9853 11 28 13.0147 28 15.5C28 17.9853 25.9853 20 23.5 20C20.6211 20 18.4316 17.8471 16 15"
                    stroke="url(#brandLoopGradAuth)"
                    strokeWidth="3.2"
                    strokeLinecap="round"
                  />
                  <defs>
                    <linearGradient id="brandLoopGradAuth" x1="4" y1="11" x2="28" y2="21" gradientUnits="userSpaceOnUse">
                      <stop stopColor="#4F7CFF" />
                      <stop offset="1" stopColor="#8B5CF6" />
                    </linearGradient>
                  </defs>
                </svg>
              </span>
              <div className="brand-text-block">
                <span className="langloop-name">LangLoop</span>
                <span className="brand-tagline">Learn · Practice · Grow</span>
              </div>
            </Link>
          </div>

          <div className="navbar-right">
            <button
              type="button"
              className="navbar-lang-toggle"
              onClick={toggleLanguage}
              title={isTamil ? "Switch to English UI" : "தமிழுக்கு மாற்றவும்"}
            >
              🌐 {isTamil ? "English" : "தமிழ்"}
            </button>

            <div className="navbar-auth-links">
              <Link
                to="/login"
                className={`navbar-login ${isActive("/login") ? "active" : ""}`}
              >
                {t.navLogin || "Log In"}
              </Link>

              <Link
                to="/register"
                className="navbar-signup"
              >
                {t.navRegister || "Register"}
              </Link>
            </div>
          </div>
        </div>
      </nav>
    );
  }

  return (
    <>
      {/* =====================================================
          1. DARK NAVY LEFT SIDEBAR (FIXED 250px-270px)
      ===================================================== */}
      <aside className={`app-sidebar ${mobileMenuOpen ? "mobile-open" : ""}`} aria-label="Main Navigation">
        {/* Background decorative ambient glow */}
        <div className="sidebar-ambient-glow" aria-hidden="true" />

        {/* LANGLOOP BRANDING */}
        <div className="sidebar-header">
          <Link to="/dashboard" className="sidebar-brand navbar-brand" onClick={() => setMobileMenuOpen(false)}>
            <div className="brand-logo-container">
              <svg
                className="brand-loop-svg"
                viewBox="0 0 36 36"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M10 13.5C7.23858 13.5 5 15.7386 5 18.5C5 21.2614 7.23858 23.5 10 23.5C13.2 23.5 15.6 21.1 18 18C20.4 14.9 22.8 12.5 26 12.5C28.7614 12.5 31 14.7386 31 17.5C31 20.2614 28.7614 22.5 26 22.5C22.8 22.5 20.4 20.1 18 17"
                  stroke="url(#sidebarLoopGrad)"
                  strokeWidth="3.6"
                  strokeLinecap="round"
                />
                <circle cx="26" cy="12.5" r="2" fill="#38BDF8" />
                <circle cx="10" cy="23.5" r="2" fill="#6D5DFB" />
                <defs>
                  <linearGradient id="sidebarLoopGrad" x1="5" y1="12.5" x2="31" y2="23.5" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#4F7CFF" />
                    <stop offset="0.5" stopColor="#6D5DFB" />
                    <stop offset="1" stopColor="#38BDF8" />
                  </linearGradient>
                </defs>
              </svg>
            </div>
            <div className="sidebar-brand-text">
              <span className="sidebar-brand-name langloop-name">LangLoop</span>
              <span className="sidebar-tagline">Learn · Practice · Grow</span>
            </div>
          </Link>

          {/* Close button for mobile */}
          <button
            type="button"
            className="sidebar-mobile-close"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close menu"
          >
            ✕
          </button>
        </div>

        {/* SIDEBAR NAVIGATION */}
        <nav className="sidebar-nav">
          <div className="sidebar-nav-section-label">MAIN MENU</div>

          {/* 1. Dashboard */}
          <Link
            to="/dashboard"
            className={`sidebar-nav-item navbar-link ${isActive("/dashboard") ? "active" : ""}`}
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Dashboard"
          >
            <span className="sidebar-item-indicator" />
            <span className="sidebar-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="7" height="7" rx="2" />
                <rect x="14" y="3" width="7" height="7" rx="2" />
                <rect x="14" y="14" width="7" height="7" rx="2" />
                <rect x="3" y="14" width="7" height="7" rx="2" />
              </svg>
            </span>
            <span className="sidebar-label">{t.navDashboard || "Dashboard"}</span>
          </Link>

          {/* 2. Study */}
          <Link
            to={currentDeckId ? `/study/${currentDeckId}` : "/study"}
            className={`sidebar-nav-item navbar-link ${isActive("/study") ? "active" : ""}`}
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Study"
          >
            <span className="sidebar-item-indicator" />
            <span className="sidebar-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="5 3 19 12 5 21 5 3" />
              </svg>
            </span>
            <span className="sidebar-label">{t.navStudy || "Study"}</span>
            <span className="sidebar-badge-pill accent-cyan">Active</span>
          </Link>

          {/* 3. My Decks */}
          <Link
            to="/decks"
            className={`sidebar-nav-item navbar-link ${isActive("/decks") ? "active" : ""}`}
            onClick={() => setMobileMenuOpen(false)}
            aria-label="My Decks"
          >
            <span className="sidebar-item-indicator" />
            <span className="sidebar-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
              </svg>
            </span>
            <span className="sidebar-label">{t.navDecks || "My Decks"}</span>
          </Link>

          {/* 4. Progress */}
          <a
            href="#progress"
            onClick={(e) => {
              e.preventDefault();
              setMobileMenuOpen(false);
              navigate("/dashboard");
              setTimeout(() => {
                const el = document.getElementById("progress-section");
                if (el) el.scrollIntoView({ behavior: "smooth" });
              }, 100);
            }}
            className="sidebar-nav-item"
            aria-label="Progress"
          >
            <span className="sidebar-item-indicator" />
            <span className="sidebar-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="20" x2="18" y2="10" />
                <line x1="12" y1="20" x2="12" y2="4" />
                <line x1="6" y1="20" x2="6" y2="14" />
              </svg>
            </span>
            <span className="sidebar-label">{isTamil ? "முன்னேற்றம்" : "Progress"}</span>
          </a>

          {/* 5. Languages */}
          <Link
            to="/languages"
            className={`sidebar-nav-item navbar-link ${isActive("/languages") ? "active" : ""}`}
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Languages"
          >
            <span className="sidebar-item-indicator" />
            <span className="sidebar-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <line x1="2" y1="12" x2="22" y2="12" />
                <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
              </svg>
            </span>
            <span className="sidebar-label">{t.navLanguages || "Languages"}</span>
          </Link>

          {/* 6. Analytics */}
          <a
            href="#analytics"
            onClick={(e) => {
              e.preventDefault();
              setMobileMenuOpen(false);
              navigate("/dashboard");
              setTimeout(() => {
                const el = document.getElementById("analytics-section");
                if (el) el.scrollIntoView({ behavior: "smooth" });
              }, 100);
            }}
            className="sidebar-nav-item"
            aria-label="Analytics"
          >
            <span className="sidebar-item-indicator" />
            <span className="sidebar-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21.21 15.89A10 10 0 1 1 8 2.83" />
                <path d="M22 12A10 10 0 0 0 12 2v10z" />
              </svg>
            </span>
            <span className="sidebar-label">{isTamil ? "பகுப்பாய்வு" : "Analytics"}</span>
          </a>

          {/* 7. Settings */}
          <button
            type="button"
            className="sidebar-nav-item sidebar-button-item"
            onClick={() => {
              setMobileMenuOpen(false);
              setDropdownOpen((prev) => !prev);
            }}
            aria-label="Settings"
          >
            <span className="sidebar-item-indicator" />
            <span className="sidebar-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="3" />
                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
              </svg>
            </span>
            <span className="sidebar-label">{isTamil ? "அமைப்புகள்" : "Settings"}</span>
          </button>
        </nav>

        {/* LINGUIST / ADMIN SPECIAL ACCESS PILL */}
        {isLinguistOrAdmin && (
          <div className="sidebar-curator-card">
            <div className="curator-badge-row">
              <span className="curator-dot" />
              <span className="curator-badge-text">CREATOR PORTAL</span>
            </div>
            <p className="curator-desc">
              {role === "ADMIN" ? "Full administrative access" : "Content authoring tools enabled"}
            </p>
            <Link to="/decks/create" className="curator-quick-action" onClick={() => setMobileMenuOpen(false)}>
              + Create Deck
            </Link>
          </div>
        )}

        {/* SIDEBAR BOTTOM: MOTIVATIONAL QUOTE */}
        <div className="sidebar-quote-card">
          <div className="sidebar-quote-mountain-bg" aria-hidden="true">
            <svg viewBox="0 0 220 50" fill="none" preserveAspectRatio="none">
              <path d="M0 50 L40 24 L80 40 L125 14 L165 34 L195 20 L220 30 L220 50 Z" fill="rgba(255,255,255,0.06)" />
              <path d="M25 50 L65 30 L105 44 L145 22 L180 38 L220 28 L220 50 Z" fill="rgba(109,93,251,0.12)" />
            </svg>
          </div>
          <p className="sidebar-quote-text">
            <em>“A new language<br />is a new world.”</em>
          </p>
        </div>

        {/* LIGHT / DARK THEME SWITCH */}
        <div className="sidebar-theme-row">
          <button
            type="button"
            className="sidebar-theme-switch"
            onClick={toggleTheme}
            aria-label="Toggle dark and light theme"
            title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          >
            <span className="theme-switch-indicator">
              <span className="theme-switch-icon">{theme === "dark" ? "🌙" : "☀️"}</span>
              <span className="theme-switch-text">{theme === "dark" ? "Dark Mode" : "Light Mode"}</span>
            </span>
            <span className={`theme-switch-pill ${theme}`}>
              <span className="theme-switch-knob" />
            </span>
          </button>
        </div>

        {/* SIDEBAR BOTTOM PROFILE */}
        <div className="sidebar-footer">
          <div className="sidebar-profile-card">
            <div className="sidebar-avatar navbar-avatar">
              {avatarLetter}
            </div>
            <div className="sidebar-profile-info">
              <span className="sidebar-username">{formattedUsername}</span>
              <span className="sidebar-role-pill">{role}</span>
            </div>
            <button
              type="button"
              className="sidebar-logout-btn"
              onClick={handleLogout}
              title="Logout"
              aria-label="Logout"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" y1="12" x2="9" y2="12" />
              </svg>
            </button>
          </div>
        </div>
      </aside>

      {/* Backdrop for mobile sidebar drawer */}
      {mobileMenuOpen && (
        <div
          className="sidebar-backdrop"
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* =====================================================
          2. COMPACT TOP BAR (ACROSS MAIN APPLICATION AREA)
      ===================================================== */}
      <header className="app-topbar navbar" role="banner">
        <div className="topbar-inner navbar-container">
          {/* LEFT: Mobile Menu Button & Large Search Box */}
          <div className="topbar-left">
            <button
              type="button"
              className="topbar-mobile-toggle"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </svg>
            </button>

            {/* LARGE GLASS SEARCH BOX WITH KEYBOARD SHORTCUT */}
            <form className="topbar-search-form" onSubmit={handleSearchSubmit} role="search">
              <span className="search-icon-wrapper" aria-hidden="true">
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="11" cy="11" r="8" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
              </span>
              <input
                type="search"
                className="topbar-search-input"
                placeholder={isTamil ? "தொகுப்புகள், மொழிகளைத் தேட..." : "Search decks, languages, or anything..."}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search decks and languages"
              />
              <span className="topbar-search-shortcut" aria-hidden="true">
                <kbd className="kbd-shortcut">⌘</kbd>
                <kbd className="kbd-shortcut">K</kbd>
              </span>
            </form>
          </div>

          {/* RIGHT: Motivational text, Notifications, Language Selector, Compact Profile */}
          <div className="topbar-right navbar-right">
            {/* Short Motivational Text */}
            <div className="topbar-motivation-block" aria-label={`Keep going, ${formattedUsername}`}>
              <span className="topbar-moti-sub">Keep going,</span>
              <span className="topbar-moti-name">{formattedUsername} ✨</span>
            </div>

            {/* Notification Button */}
            <button
              type="button"
              className="topbar-icon-btn navbar-icon-btn"
              aria-label="Notifications"
              title="Notifications"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                <path d="M13.73 21a2 2 0 0 1-3.46 0" />
              </svg>
              <span className="notification-dot" />
            </button>

            {/* Language Selector */}
            <button
              type="button"
              className="topbar-lang-toggle navbar-lang-toggle"
              onClick={toggleLanguage}
              title={isTamil ? "Switch to English UI" : "தமிழுக்கு மாற்றவும்"}
            >
              <span className="lang-globe-icon">🌐</span>
              <span className="lang-toggle-text">{isTamil ? "English" : "தமிழ்"}</span>
            </button>

            {/* Compact Profile with Dropdown */}
            <div className="topbar-profile-wrapper navbar-profile-wrapper" ref={profileMenuRef}>
              <button
                type="button"
                className={`topbar-user-chip navbar-user-chip ${dropdownOpen ? "active" : ""}`}
                onClick={() => setDropdownOpen((prev) => !prev)}
                aria-haspopup="true"
                aria-expanded={dropdownOpen}
                aria-label={`User menu for ${formattedUsername}`}
              >
                <span className="topbar-avatar navbar-avatar">
                  {avatarLetter}
                </span>
                <span className="topbar-user-name navbar-user">
                  {formattedUsername}
                </span>
                <span className={`topbar-dropdown-arrow navbar-dropdown-arrow ${dropdownOpen ? "open" : ""}`} aria-hidden="true">
                  ▾
                </span>
              </button>

              {/* Profile Dropdown Menu */}
              <div
                className={`topbar-dropdown navbar-profile-dropdown ${dropdownOpen ? "open" : ""}`}
                role="menu"
                aria-label="User profile options"
              >
                <div className="dropdown-user-header">
                  <span className="dropdown-avatar">{avatarLetter}</span>
                  <div className="dropdown-user-details">
                    <strong className="dropdown-user-name">{formattedUsername}</strong>
                    <span className="dropdown-user-role">{role}</span>
                  </div>
                </div>

                <div className="dropdown-divider" />

                <button
                  type="button"
                  className="dropdown-item"
                  role="menuitem"
                  onClick={() => {
                    setDropdownOpen(false);
                    navigate("/dashboard");
                  }}
                >
                  <span className="dropdown-item-icon">👤</span>
                  <span className="dropdown-item-text">Profile</span>
                  <span className="dropdown-item-badge">Active</span>
                </button>

                <button
                  type="button"
                  className="dropdown-item"
                  role="menuitem"
                  onClick={() => {
                    setDropdownOpen(false);
                    toggleLanguage();
                  }}
                >
                  <span className="dropdown-item-icon">🌐</span>
                  <span className="dropdown-item-text">Language ({isTamil ? "தமிழ்" : "English"})</span>
                </button>

                <button
                  type="button"
                  className="dropdown-item"
                  role="menuitem"
                  onClick={() => {
                    setDropdownOpen(false);
                    navigate("/decks");
                  }}
                >
                  <span className="dropdown-item-icon">⚙️</span>
                  <span className="dropdown-item-text">Settings</span>
                  <span className="dropdown-item-badge">Soon</span>
                </button>

                <div className="dropdown-divider" />

                <button
                  type="button"
                  className="dropdown-item dropdown-logout"
                  onClick={handleLogout}
                  role="menuitem"
                  aria-label="Logout"
                >
                  <span className="dropdown-item-icon">🚪</span>
                  <span className="dropdown-item-text">{t.navLogout || "Logout"}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>
    </>
  );
}

export default Navbar;