import React, { useState, useEffect, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { useLanguage } from "../../utils/translations";
import Sidebar from "./Sidebar";

function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const {
    languageCode,
    nativeName,
    setUiLanguage,
    supportedLanguages,
    learningLanguage,
    t,
  } = useLanguage();

  const reduxUser = useSelector((state) => state.auth?.user);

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
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);
  const [authLangDropdownOpen, setAuthLangDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const profileMenuRef = useRef(null);
  const langMenuRef = useRef(null);
  const authLangMenuRef = useRef(null);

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
      if (langMenuRef.current && !langMenuRef.current.contains(event.target)) {
        setLangDropdownOpen(false);
      }
      if (authLangMenuRef.current && !authLangMenuRef.current.contains(event.target)) {
        setAuthLangDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("touchstart", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("touchstart", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    setDropdownOpen(false);
    setLangDropdownOpen(false);
    setAuthLangDropdownOpen(false);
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

  const isActive = (path) => {
    if (path === "/study" && location.pathname.startsWith("/study")) return true;
    if (path === "/decks" && location.pathname.startsWith("/decks")) return true;
    if (path === "/languages" && location.pathname.startsWith("/languages")) return true;
    if (path === "/dashboard/progress" && (location.pathname === "/dashboard/progress" || location.pathname === "/progress")) return true;
    if (path === "/dashboard#analytics") {
      return location.pathname === "/dashboard" && location.hash === "#analytics";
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

  // If not logged in or on auth pages, show clean minimal top navbar with 4-language switcher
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
            {/* 4-Language Switcher Dropdown */}
            <div className="topbar-lang-dropdown-wrapper" ref={authLangMenuRef}>
              <button
                type="button"
                className="navbar-lang-toggle topbar-lang-toggle"
                onClick={() => setAuthLangDropdownOpen((prev) => !prev)}
                aria-label={`UI Language: ${nativeName}`}
                title={`UI Language: ${nativeName}`}
              >
                <span className="lang-globe-icon">🌐</span>
                <span className="lang-toggle-text">{nativeName}</span>
                <span className="lang-toggle-arrow">▾</span>
              </button>

              {authLangDropdownOpen && (
                <div className="topbar-lang-dropdown-menu" role="menu" aria-label="Select UI Language">
                  <div className="lang-dropdown-header">
                    <span>{t.navUiLang || "UI Language"}</span>
                  </div>
                  {supportedLanguages.map((lang) => {
                    const isSelected = languageCode === lang.code;
                    return (
                      <button
                        key={lang.code}
                        type="button"
                        className={`lang-dropdown-option ${isSelected ? "selected" : ""}`}
                        role="menuitem"
                        onClick={() => {
                          setUiLanguage(lang.code);
                          setAuthLangDropdownOpen(false);
                        }}
                      >
                        <span className="lang-option-flag">{lang.flag}</span>
                        <div className="lang-option-text">
                          <strong className="lang-option-native">{lang.nativeName}</strong>
                          <span className="lang-option-name">{lang.name}</span>
                        </div>
                        {isSelected && <span className="lang-option-check">✓</span>}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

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
      {/* Reusable Common Left Sidebar */}
      <Sidebar
        role={role}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onSettingsClick={() => setDropdownOpen((prev) => !prev)}
        onToggleTheme={toggleTheme}
      />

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
                placeholder={t.navSearchPlaceholder || "Search decks, languages, or anything..."}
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

          {/* RIGHT: Learning Language Indicator, Motivational text, Language Selector, Compact Profile */}
          <div className="topbar-right navbar-right">
            {/* Clear Separation: Current Learning Language Indicator */}
            <div
              className="topbar-learning-indicator"
              title={`Current Learning Language: ${learningLanguage}`}
              aria-label={`Current Learning Language: ${learningLanguage}`}
            >
              <span className="learning-indicator-icon">🎯</span>
              <span className="learning-indicator-label">{t.navLearningBadge || "Learning:"}</span>
              <strong className="learning-indicator-name">{learningLanguage}</strong>
            </div>

            {/* Short Motivational Text */}
            <div className="topbar-motivation-block" aria-label={`Keep going, ${formattedUsername}`}>
              <span className="topbar-moti-sub">{t.navKeepGoing || "Keep going,"}</span>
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

            {/* 4-Language UI Switcher Dropdown (Supports Tamil, English, Malayalam, Hindi) */}
            <div className="topbar-lang-dropdown-wrapper" ref={langMenuRef}>
              <button
                type="button"
                className={`topbar-lang-toggle navbar-lang-toggle ${langDropdownOpen ? "open" : ""}`}
                onClick={() => setLangDropdownOpen((prev) => !prev)}
                aria-haspopup="true"
                aria-expanded={langDropdownOpen}
                aria-label={`UI Language: ${nativeName}`}
                title={`UI Language: ${nativeName}`}
              >
                <span className="lang-globe-icon">🌐</span>
                <span className="lang-toggle-text">{nativeName}</span>
                <span className="lang-toggle-arrow">▾</span>
              </button>

              {langDropdownOpen && (
                <div className="topbar-lang-dropdown-menu" role="menu" aria-label="Select UI Language">
                  <div className="lang-dropdown-header">
                    <span>{t.navUiLang || "UI Language"}</span>
                  </div>
                  {supportedLanguages.map((lang) => {
                    const isSelected = languageCode === lang.code;
                    return (
                      <button
                        key={lang.code}
                        type="button"
                        className={`lang-dropdown-option ${isSelected ? "selected" : ""}`}
                        role="menuitem"
                        onClick={() => {
                          setUiLanguage(lang.code);
                          setLangDropdownOpen(false);
                        }}
                      >
                        <span className="lang-option-flag">{lang.flag}</span>
                        <div className="lang-option-text">
                          <strong className="lang-option-native">{lang.nativeName}</strong>
                          <span className="lang-option-name">{lang.name}</span>
                        </div>
                        {isSelected && <span className="lang-option-check">✓</span>}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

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
                  <span className="dropdown-item-text">{t.navProfile || "Profile"}</span>
                  <span className="dropdown-item-badge">Active</span>
                </button>

                <button
                  type="button"
                  className="dropdown-item"
                  role="menuitem"
                  onClick={() => {
                    setDropdownOpen(false);
                    setLangDropdownOpen(true);
                  }}
                >
                  <span className="dropdown-item-icon">🌐</span>
                  <span className="dropdown-item-text">
                    {t.navUiLang || "Language"}: {nativeName}
                  </span>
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
                  <span className="dropdown-item-text">{t.navSettings || "Settings"}</span>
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