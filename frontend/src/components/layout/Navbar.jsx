import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";

function Navbar() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const reduxUser = useSelector(
    (state) => state.auth?.user
  );

  let storedUser = null;

  try {
    const savedUser = localStorage.getItem("user");

    if (savedUser) {
      storedUser = JSON.parse(savedUser);
    }
  } catch (error) {
    storedUser = null;
  }

  const token = localStorage.getItem("token");

  const username =
    reduxUser?.username ||
    reduxUser?.fullName ||
    reduxUser?.name ||
    storedUser?.username ||
    storedUser?.fullName ||
    storedUser?.name ||
    localStorage.getItem("username") ||
    "User";

  const isLoggedIn = Boolean(token);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("username");
    localStorage.removeItem("role");

    try {
      dispatch({ type: "auth/logout" });
    } catch (error) {
      // Ignore logout reducer errors
    }

    navigate("/login");
  };

  return (
    <nav className="navbar">

      <Link
        to="/dashboard"
        className="navbar-brand"
      >
        LangLoop
      </Link>

      <div className="navbar-links">

        {isLoggedIn ? (
          <>
            <Link to="/dashboard">
              Dashboard
            </Link>

            <Link to="/decks">
              Decks
            </Link>

            <Link to="/study/1">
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
           <Link to="/dashboard" className="navbar-brand">
  <span className="langloop-logo">
    <span className="logo-l">L</span>
    <span className="logo-loop">↗</span>
  </span>

  <span className="langloop-name">
    Lang<span>Loop</span>
  </span>
</Link>
          </>
        )}

      </div>

    </nav>
  );
}

export default Navbar;