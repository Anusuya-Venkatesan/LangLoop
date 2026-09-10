import React from "react";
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

  const [dropdownOpen, setDropdownOpen] = React.useState(false);
  const profileMenuRef = React.useRef(null);

  React.useEffect(() => {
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

  React.useEffect(() => {
    setDropdownOpen(false);
  }, [location.pathname]);

  const rawUsername =
    reduxUser?.fullName ||
    reduxUser?.name ||
    reduxUser?.username ||
    storedUser?.fullName ||
    storedUser?.name ||
    storedUser?.username ||
    localStorage.getItem("username") ||
    "User";

  const formattedUsername =
    rawUsername.charAt(0).toUpperCase() + rawUsername.slice(1);
  const avatarLetter = formattedUsername.charAt(0).toUpperCase();

  const isLoggedIn = Boolean(token || reduxUser);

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
    return location.pathname === path;
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        {/* LEFT: Logo & Brand */}
        <div className="navbar-left">
          <Link to="/dashboard" className="navbar-brand">
            <span className="langloop-logo">L</span>
            <span className="langloop-name">LangLoop</span>
          </Link>
        </div>

        {/* CENTER: Navigation items */}
        {isLoggedIn && (
          <div className="navbar-center">
            <Link
              to="/dashboard"
              className={`navbar-link ${isActive("/dashboard") ? "active" : ""}`}
              aria-label="Dashboard"
            >
              {t.navDashboard}
            </Link>

            <Link
              to="/decks"
              className={`navbar-link ${isActive("/decks") ? "active" : ""}`}
              aria-label="Decks"
            >
              {t.navDecks}
            </Link>

            <Link
              to="/languages"
              className={`navbar-link ${isActive("/languages") ? "active" : ""}`}
              aria-label="Languages"
            >
              {t.navLanguages}
            </Link>

            <Link
              to={currentDeckId ? `/study/${currentDeckId}` : "/study"}
              className={`navbar-link ${isActive("/study") ? "active" : ""}`}
              aria-label="Study"
            >
              {t.navStudy}
            </Link>
          </div>
        )}

        {/* RIGHT: Language Toggle, Notifications, Profile Dropdown */}
        <div className="navbar-right">
          {/* Quick UI Language Switcher */}
          <button
            type="button"
            className="navbar-lang-toggle"
            onClick={toggleLanguage}
            title={isTamil ? "Switch to English UI" : "தமிழுக்கு மாற்றவும்"}
            style={{
              background: "rgba(99, 102, 241, 0.08)",
              border: "1px solid rgba(99, 102, 241, 0.25)",
              color: "#4f46e5",
              borderRadius: "20px",
              padding: "4px 10px",
              fontSize: "0.8rem",
              fontWeight: 600,
              cursor: "pointer",
              display: "inline-flex",
              alignItems: "center",
              gap: "4px",
              marginRight: "6px"
            }}
          >
            🌐 {isTamil ? "English" : "தமிழ்"}
          </button>

          {isLoggedIn ? (
            <>
              <button
                type="button"
                className="navbar-icon-btn"
                aria-label="Notifications"
                title="Notifications"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
                  <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
                </svg>
                <span className="notification-dot" />
              </button>

              {/* Clean Profile Area with Dropdown */}
              <div className="navbar-profile-wrapper" ref={profileMenuRef}>
                <button
                  type="button"
                  className={`navbar-user-chip ${dropdownOpen ? "active" : ""}`}
                  onClick={() => setDropdownOpen((prev) => !prev)}
                  aria-haspopup="true"
                  aria-expanded={dropdownOpen}
                  aria-label={`User menu for ${formattedUsername}`}
                >
                  <span className="navbar-avatar">
                    {avatarLetter}
                  </span>
                  <span className="navbar-user">
                    Hi, {formattedUsername}
                  </span>
                  <span className={`navbar-dropdown-arrow ${dropdownOpen ? "open" : ""}`} aria-hidden="true">
                    ▾
                  </span>
                </button>

                <div
                  className={`navbar-profile-dropdown ${dropdownOpen ? "open" : ""}`}
                  role="menu"
                  aria-label="User profile options"
                >
                  <div className="dropdown-user-header">
                    <span className="dropdown-avatar">{avatarLetter}</span>
                    <div className="dropdown-user-details">
                      <strong className="dropdown-user-name">{formattedUsername}</strong>
                      <span className="dropdown-user-role">
                        {reduxUser?.role || localStorage.getItem("role") || "Learner"}
                      </span>
                    </div>
                  </div>

                  <div className="dropdown-divider" />

                  <button
                    type="button"
                    className="dropdown-item disabled"
                    disabled
                    role="menuitem"
                    title="Profile page is coming soon"
                    onClick={() => setDropdownOpen(false)}
                  >
                    <span className="dropdown-item-icon">👤</span>
                    <span className="dropdown-item-text">Profile</span>
                    <span className="dropdown-item-badge">Soon</span>
                  </button>

                  <button
                    type="button"
                    className="dropdown-item disabled"
                    disabled
                    role="menuitem"
                    title="Settings page is coming soon"
                    onClick={() => setDropdownOpen(false)}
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
            </>
          ) : (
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
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;