import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../../services/api";

function Login() {
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setLoading(true);

    try {
      const response = await api.post("/auth/login", {
        username,
        password,
      });

      const data = response.data || {};

      // Save JWT token
      if (data.token) {
        localStorage.setItem("token", data.token);
        localStorage.setItem("langloop_token", data.token);
      }

      if (data.role) {
        localStorage.setItem("role", data.role);
        localStorage.setItem("langloop_role", data.role);
      }

      // Save username so Navbar can display it
      localStorage.setItem("username", username);

      // Save user object
      const userObj = data.user || {
        username: username,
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

      navigate("/dashboard");
    } catch (err) {
      console.error("Login error:", err);

      setError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          "Invalid username or password."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <div className="auth-card">

        <div className="auth-brand">
          <span className="langloop-logo">L</span>
          <span className="langloop-name">LangLoop</span>
        </div>

        <h1>Login to LangLoop</h1>
        <p className="auth-subtitle">Welcome back! Please enter your details.</p>

        {error && (
          <p className="error-message" role="alert">
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit}>
          {/* Username */}
          <div className="form-group">
            <label htmlFor="username">
              Username
            </label>

            <input
              id="username"
              name="username"
              type="text"
              placeholder="Enter username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>

          {/* Password */}
          <div className="form-group">
            <label htmlFor="password">
              Password
            </label>

            <input
              id="password"
              name="password"
              type="password"
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {/* Login Button */}
          <button
            type="submit"
            className="primary-button"
            disabled={loading}
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        <p className="auth-footer">
          Don't have an account?{" "}
          <Link to="/register">
            Register
          </Link>
        </p>

      </div>
    </main>
  );
}

export default Login;