import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";

function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();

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

  const username =
    reduxUser?.username ||
    reduxUser?.fullName ||
    reduxUser?.name ||
    storedUser?.username ||
    storedUser?.fullName ||
    storedUser?.name ||
    localStorage.getItem("username") ||
    "User";

  const isLoggedIn = Boolean(token || reduxUser);

  const handleLogout = () => {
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
            >
              Dashboard
            </Link>

            <Link
              to="/decks"
              className={`navbar-link ${isActive("/decks") ? "active" : ""}`}
            >
              Decks
            </Link>

            <Link
              to="/languages"
              className={`navbar-link ${isActive("/languages") ? "active" : ""}`}
            >
              Languages
            </Link>

            <Link
              to={currentDeckId ? `/study/${currentDeckId}` : "/study"}
              className={`navbar-link ${isActive("/study") ? "active" : ""}`}
            >
              Study
            </Link>
          </div>
        )}

        {/* RIGHT: Notifications, Avatar, User, Logout */}
        <div className="navbar-right">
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

              <div className="navbar-user-chip">
                <span className="navbar-avatar">
                  {username.charAt(0).toUpperCase()}
                </span>
                <span className="navbar-user">
                  Hi, {username}
                </span>
                <span className="navbar-dropdown-arrow">▾</span>
              </div>

              <button
                type="button"
                className="navbar-logout"
                onClick={handleLogout}
              >
                Logout
              </button>
            </>
          ) : (
            <div className="navbar-auth-links">
              <Link
                to="/login"
                className={`navbar-login ${isActive("/login") ? "active" : ""}`}
              >
                Log In
              </Link>

              <Link
                to="/register"
                className="navbar-signup"
              >
                Register
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;