import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";

function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();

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
        <Link to="/dashboard" className="navbar-brand">
          <span className="langloop-logo">L</span>
          <span className="langloop-name">LangLoop</span>
        </Link>

        <div className="navbar-links">
          {isLoggedIn ? (
            <>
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
                to="/study/1"
                className={`navbar-link ${isActive("/study") ? "active" : ""}`}
              >
                Study
              </Link>

              <span className="navbar-user">
                Hi, {username}
              </span>

              <button
                type="button"
                className="navbar-logout"
                onClick={handleLogout}
              >
                Logout
              </button>
            </>
          ) : (
            <>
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
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;