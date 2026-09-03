import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";

function Navbar() {
  const navigate = useNavigate();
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

  // Treat Redux user as logged in too.
  const isLoggedIn = Boolean(token || reduxUser);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("langloop_token");
    localStorage.removeItem("user");
    localStorage.removeItem("username");
    localStorage.removeItem("role");
    localStorage.removeItem("langloop_role");

    try {
      dispatch({
        type: "auth/logout",
      });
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
            <Link to="/login">
              Login
            </Link>

            <Link to="/register">
              Register
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}

export default Navbar;