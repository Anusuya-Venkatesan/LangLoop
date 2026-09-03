// import React, { useState } from "react";
// import { useDispatch } from "react-redux";
// import { useNavigate } from "react-router-dom";
// import api from "../../services/api";

// const Login = () => {
//     const [username, setUsername] = useState("");
//     const [password, setPassword] = useState("");
//     const [error, setError] = useState("");

//     const dispatch = useDispatch();
//     const navigate = useNavigate();

//     const handleSubmit = async (e) => {
//         e.preventDefault();
//         setError("");

//         try {
//             const response = await api.post("/auth/login", {
//                 email: username,
//                 password: password,
//             });

//             const data = response.data;

//             if (data.token) {
//                 localStorage.setItem("token", data.token);
//             }

//             if (data.role) {
//                 localStorage.setItem("role", data.role);
//             }

//             if (data.email || username) {
//                 localStorage.setItem("username", data.email || username);
//             }

//             /*
//              * Update Redux if the auth slice supports the action.
//              * The try/catch prevents the login from breaking if the
//              * action name differs.
//              */
//             try {
//                 dispatch({
//                     type: "auth/loginSuccess",
//                     payload: {
//                         token: data.token,
//                         role: data.role,
//                         username: data.email || username,
//                     },
//                 });
//             } catch (err) {
//                 // Local storage is still updated.
//             }

//             if (data.role === "LINGUIST") {
//                 navigate("/dashboard");
//             } else {
//                 navigate("/dashboard");
//             }
//         } catch (err) {
//             if (err.response && err.response.status === 401) {
//                 localStorage.removeItem("token");
//                 localStorage.removeItem("role");
//                 localStorage.removeItem("username");

//                 dispatch({
//                     type: "auth/logout",
//                 });

//                 setError("Invalid username or password");
//             } else {
//                 setError(
//                     err.response?.data?.message ||
//                     "Login failed. Please try again."
//                 );
//             }
//         }
//     };

//     return (
//         <div className="login-container">
//             <h2>Login</h2>

//             {error && (
//                 <div role="alert">
//                     {error}
//                 </div>
//             )}

//             <form onSubmit={handleSubmit}>
//                 <div>
//                     <label htmlFor="username">Username</label>
//                     <input
//                         id="username"
//                         name="username"
//                         type="text"
//                         value={username}
//                         onChange={(e) => setUsername(e.target.value)}
//                         placeholder="Enter username"
//                     />
//                 </div>

//                 <div>
//                     <label htmlFor="password">Password</label>
//                     <input
//                         id="password"
//                         name="password"
//                         type="password"
//                         value={password}
//                         onChange={(e) => setPassword(e.target.value)}
//                         placeholder="Enter password"
//                     />
//                 </div>

//                 <button type="submit">
//                     Login
//                 </button>
//             </form>
//         </div>
//     );
// };

// export default Login;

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

      if (data.token) {
        localStorage.setItem("token", data.token);
      }

      if (data.user) {
        localStorage.setItem(
          "user",
          JSON.stringify(data.user)
        );
      }

      navigate("/dashboard");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Invalid username or password."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <div className="auth-card">
        <h1>Login to LangLoop</h1>

        {error && (
          <p className="error-message" role="alert">
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="username">
              Username
            </label>

            <input
              id="username"
              type="text"
              placeholder="Enter username"
              value={username}
              onChange={(e) =>
                setUsername(e.target.value)
              }
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">
              Password
            </label>

            <input
              id="password"
              type="password"
              placeholder="Enter password"
              value={password}
              onChange={(e) =>
                setPassword(e.target.value)
              }
            />
          </div>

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