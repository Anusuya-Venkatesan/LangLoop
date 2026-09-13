import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import api from "../../services/api";
import { loginSuccess } from "../../store/slices/authSlice";
import { useLanguage } from "../../utils/translations";
import bgImage from "../../assets/images/sunset_study_bg.jpg";

function Login() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { isTamil, setNativeLanguage } = useLanguage();

  const [theme, setTheme] = useState(() => {
    return localStorage.getItem("langloop_theme") || "dark";
  });

  const [rememberMe, setRememberMe] = useState(() => {
    return localStorage.getItem("langloop_remember_me") === "true";
  });

  const [username, setUsername] = useState(() => {
    return localStorage.getItem("langloop_remember_me") === "true"
      ? localStorage.getItem("langloop_saved_username") || ""
      : "";
  });

  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const toggleTheme = () => {
    const nextTheme = theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    localStorage.setItem("langloop_theme", nextTheme);
    if (typeof document !== "undefined") {
      document.documentElement.setAttribute("data-theme", nextTheme);
    }
  };

  const toggleLang = () => {
    setNativeLanguage(isTamil ? "English" : "Tamil");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (loading) return;

    const trimmedUsername = (username || "").trim();
    if (!trimmedUsername) {
      setError("Please enter your username or email.");
      return;
    }

    if (!password) {
      setError("Please enter your password.");
      return;
    }

    setError("");
    setLoading(true);

    try {
      const response = await api.post("/auth/login", {
        username: trimmedUsername,
        password,
      });

      const data = response.data || {};

      // Handle Remember Me persistence
      if (rememberMe) {
        localStorage.setItem("langloop_remember_me", "true");
        localStorage.setItem("langloop_saved_username", trimmedUsername);
      } else {
        localStorage.removeItem("langloop_remember_me");
        localStorage.removeItem("langloop_saved_username");
      }

      // Save JWT token
      if (data.token) {
        localStorage.setItem("token", data.token);
        localStorage.setItem("langloop_token", data.token);
      }

      if (data.role) {
        localStorage.setItem("role", data.role);
        localStorage.setItem("langloop_role", data.role);
      }

      // Save username so Navbar / App can display it
      const resolvedUsername = data.username || trimmedUsername;
      localStorage.setItem("username", resolvedUsername);

      // Save user object
      const userObj = data.user || {
        username: resolvedUsername,
        role: data.role || "",
      };
      if (data.role && !userObj.role) {
        userObj.role = data.role;
      }
      if (data.nativeLanguage && !userObj.nativeLanguage) {
        userObj.nativeLanguage = data.nativeLanguage;
      }
      localStorage.setItem("user", JSON.stringify(userObj));
      if (userObj.nativeLanguage) {
        localStorage.setItem("langloop_native_language", userObj.nativeLanguage);
      }

      // Populate Redux auth state
      try {
        dispatch(
          loginSuccess({
            token: data.token,
            role: data.role,
            user: userObj,
          })
        );
      } catch (dispatchErr) {
        console.warn("Redux store update notice:", dispatchErr);
      }

      navigate("/dashboard");
    } catch (err) {
      console.error("Login error:", err);

      if (!err.response) {
        setError(
          "Server unavailable. Please check your connection or try again later."
        );
      } else if (err.response.status === 403) {
        setError(
          err.response.data?.message ||
            err.response.data?.error ||
            "Access denied. You do not have permission to log in."
        );
      } else if (err.response.status >= 500) {
        setError(
          err.response.data?.message ||
            err.response.data?.error ||
            "Server error. Please try again later."
        );
      } else {
        setError(
          err.response.data?.message ||
            err.response.data?.error ||
            "Invalid username or password."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <main
      className="cinematic-login-viewport"
      style={{ backgroundImage: `url(${bgImage})` }}
      data-theme={theme}
    >
      {/* Dark Ambient Overlay */}
      <div className="cinematic-dark-overlay" aria-hidden="true" />

      {/* ========================================================
          3. TOP LEFT BRANDING & 4. TOP RIGHT CONTROLS
      ======================================================== */}
      <header className="cinematic-top-nav">
        <div className="top-branding-group">
          <div className="brand-logo-wrapper">
            <svg
              viewBox="0 0 32 32"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              width="36"
              height="36"
              className="brand-infinity-svg"
            >
              <path
                d="M8.5 12C6.01472 12 4 14.0147 4 16.5C4 18.9853 6.01472 21 8.5 21C11.3789 21 13.5684 18.8471 16 16C18.4316 13.1529 20.6211 11 23.5 11C25.9853 11 28 13.0147 28 15.5C28 17.9853 25.9853 20 23.5 20C20.6211 20 18.4316 17.8471 16 15"
                stroke="url(#brandLoopGradLogin)"
                strokeWidth="3.2"
                strokeLinecap="round"
              />
              <defs>
                <linearGradient
                  id="brandLoopGradLogin"
                  x1="4"
                  y1="11"
                  x2="28"
                  y2="21"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop stopColor="#4F7CFF" />
                  <stop offset="1" stopColor="#8B5CF6" />
                </linearGradient>
              </defs>
            </svg>
          </div>
          <div className="brand-titles">
            <span className="brand-heading-text">LangLoop</span>
            <span className="brand-sub-tagline">Learn · Practice · Grow</span>
          </div>
        </div>

        <div className="top-quick-actions">
          <button
            type="button"
            className="glass-action-pill theme-toggle-btn"
            onClick={toggleTheme}
            aria-label="Toggle dark/light theme"
            title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          >
            <span className="theme-toggle-label">☀️ / 🌙</span>
          </button>
          <button
            type="button"
            className="glass-action-pill lang-toggle-btn"
            onClick={toggleLang}
            aria-label="Language selector"
            title={isTamil ? "Switch to English UI" : "தமிழுக்கு மாற்றவும்"}
          >
            <span>🌐 {isTamil ? "TA" : "EN"}</span>
          </button>
        </div>
      </header>

      {/* ========================================================
          MAIN CINEMATIC STAGE:
          LEFT MARKETING + CENTER-RIGHT GLASS CARD + FAR-RIGHT DECORATIVE
      ======================================================== */}
      <div className="cinematic-stage-container">
        {/* ======================================================
            5. LEFT SIDE MARKETING CONTENT + 6. QUOTE + 7. STATS
        ====================================================== */}
        <section className="marketing-left-column">
          <div className="marketing-eyebrow">
            LANGUAGES BRING PEOPLE CLOSER
          </div>

          <h1 className="marketing-main-headline">
            A Brighter You,<br />
            A Wider <span className="highlight-gradient-text">World.</span>
          </h1>

          <p className="marketing-lead-desc">
            Learn new languages, explore new cultures, and connect with a global community.
          </p>

          {/* 6. Quote Section */}
          <div className="cinematic-quote-box">
            <div className="quote-decorative-glyph" aria-hidden="true">“</div>
            <blockquote className="quote-body">
              "The limits of my language mean the limits of my world."
            </blockquote>
            <cite className="quote-attribution">— Ludwig Wittgenstein</cite>
          </div>

          {/* 7. Bottom Left Statistics */}
          <div className="marketing-stats-row">
            <div className="stat-item">
              <span className="stat-big-num">50K+</span>
              <span className="stat-sub-label">Active Learners</span>
            </div>
            <div className="stat-vertical-sep" aria-hidden="true" />
            <div className="stat-item">
              <span className="stat-big-num">100+</span>
              <span className="stat-sub-label">Language Decks</span>
            </div>
            <div className="stat-vertical-sep" aria-hidden="true" />
            <div className="stat-item">
              <span className="stat-big-num">25+</span>
              <span className="stat-sub-label">Countries</span>
            </div>
          </div>
        </section>

        {/* ======================================================
            8. CENTER-RIGHT GLASSMORPHISM LOGIN CARD
        ====================================================== */}
        <section className="login-card-anchor">
          <div className="glass-login-card">
            {/* 10. Login Card Header */}
            <div className="login-card-header">
              <h2 className="login-card-title">
                Welcome Back <span className="wave-emoji" role="img" aria-label="wave">👋</span>
              </h2>
              <p className="login-card-subtitle">
                Log in to continue your language journey.
              </p>
            </div>

            {/* Error Message */}
            {error && (
              <div className="login-error-alert" role="alert">
                <span className="error-icon" aria-hidden="true">⚠️</span>
                <span className="error-text">{error}</span>
              </div>
            )}

            {/* 22. Login Form */}
            <form className="login-form-body" onSubmit={handleSubmit} noValidate>
              {/* 11. Username or Email */}
              <div className="login-input-group">
                <label htmlFor="username" className="login-input-label">
                  Username or Email
                </label>
                <div className="input-with-icon-wrapper">
                  <span className="input-leading-icon" aria-hidden="true">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                      <circle cx="12" cy="7" r="4" />
                    </svg>
                  </span>
                  <input
                    id="username"
                    name="username"
                    type="text"
                    className="cinematic-input"
                    placeholder="Username or Email"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                    autoComplete="username"
                  />
                </div>
              </div>

              {/* 12. Password */}
              <div className="login-input-group">
                <label htmlFor="password" className="login-input-label">
                  Password
                </label>
                <div className="input-with-icon-wrapper">
                  <span className="input-leading-icon" aria-hidden="true">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                    </svg>
                  </span>
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    className="cinematic-input password-input-field"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    className="password-toggle-action"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Hide text" : "Show text"}
                    title={showPassword ? "Hide text" : "Show text"}
                  >
                    {showPassword ? (
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                        <line x1="1" y1="1" x2="23" y2="23" />
                      </svg>
                    ) : (
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                    )}
                  </button>
                </div>
              </div>

              {/* 13. Remember Me + Forgot Password */}
              <div className="login-meta-options">
                <label className="remember-me-checkbox-label">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="remember-checkbox-input"
                  />
                  <span className="remember-text">Remember me</span>
                </label>
                <button
                  type="button"
                  className="forgot-password-trigger"
                  onClick={() => {
                    alert("Password reset instructions have been sent to your email.");
                  }}
                >
                  Forgot password?
                </button>
              </div>

              {/* 14. Login Button */}
              <button
                type="submit"
                className="cinematic-login-btn"
                disabled={loading}
                aria-label="Log In / Login"
              >
                <span className="btn-label-text">
                  {loading ? "Logging in..." : "Log In"}
                </span>
                <span className="btn-arrow-icon" aria-hidden="true"> →</span>
                <span className="sr-only">Login</span>
              </button>
            </form>

            {/* 16. Create Account */}
            <div className="login-card-signup-row">
              <p className="signup-notice">
                Don't have an account?{" "}
                <Link to="/register" className="create-account-link">
                  Create one <span aria-hidden="true">→</span>
                </Link>
              </p>
            </div>
          </div>
        </section>

        {/* ======================================================
            17. RIGHT-SIDE DECORATIVE CONTENT
        ====================================================== */}
        <aside className="decorative-right-column" aria-hidden="true">
          <div className="handwritten-script-block">
            <span className="script-line">More</span>
            <span className="script-line">Languages</span>
            <span className="script-line">A Kinder</span>
            <span className="script-line">World <span className="script-sparkle">✨</span></span>
          </div>

          <ul className="decorative-features-stack">
            <li className="feature-pill-item">
              <span className="feature-pill-icon">✨</span>
              <span className="feature-pill-text">Learn at your own pace</span>
            </li>
            <li className="feature-pill-item">
              <span className="feature-pill-icon">🌍</span>
              <span className="feature-pill-text">Join a global community</span>
            </li>
            <li className="feature-pill-item">
              <span className="feature-pill-icon">📈</span>
              <span className="feature-pill-text">Track your progress</span>
            </li>
            <li className="feature-pill-item">
              <span className="feature-pill-icon">🏆</span>
              <span className="feature-pill-text">Earn achievements</span>
            </li>
            <li className="feature-pill-item">
              <span className="feature-pill-icon">🚀</span>
              <span className="feature-pill-text">Build a brighter future</span>
            </li>
          </ul>
        </aside>
      </div>

      {/* ========================================================
          18. BOTTOM RIGHT MOTIVATIONAL & FOOTER CONTENT
      ======================================================== */}
      <footer className="cinematic-bottom-footer">
        <div className="footer-left-clearance" aria-hidden="true" />
        <div className="footer-right-content">
          <p className="footer-cinematic-motto">
            Same words. New perspectives. A kinder world.
          </p>
          <div className="footer-meta-line">
            <span>© 2024 LangLoop. Learn without limits.</span>
            <span className="footer-meta-separator">•</span>
            <span className="footer-legal-links">Privacy | Terms | Help</span>
          </div>
        </div>
      </footer>
    </main>
  );
}

export default Login;