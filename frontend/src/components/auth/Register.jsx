// import React, { useState } from "react";
// import { Link, useNavigate } from "react-router-dom";
// import api from "../../services/api";

// function Register() {
//   const navigate = useNavigate();

//   const [formData, setFormData] = useState({
//     username: "",
//     email: "",
//     password: "",
//     nativeLanguage: "English",
//     role: "LEARNER",
//   });

//   const [error, setError] = useState("");
//   const [loading, setLoading] = useState(false);

//   const handleChange = (event) => {
//     const { name, value } = event.target;

//     setFormData((previous) => ({
//       ...previous,
//       [name]: value,
//     }));
//   };

//   const handleSubmit = async (event) => {
//     event.preventDefault();

//     setError("");
//     setLoading(true);

//     try {
//       // Data sent to Spring Boot
//       const registerData = {
//         username: formData.username,
//         fullName: formData.username,
//         email: formData.email,
//         password: formData.password,
//         role: formData.role,
//       };

//       console.log("REGISTER DATA:", registerData);

//       const response = await api.post(
//         "/auth/register",
//         registerData
//       );

//       console.log("REGISTER RESPONSE:", response.data);

//       navigate("/login");
//     } catch (err) {
//       console.error("REGISTRATION ERROR:", err);

//       const backendError = err.response?.data;

//       if (typeof backendError === "string") {
//         setError(backendError);
//       } else if (backendError?.message) {
//         setError(backendError.message);
//       } else if (backendError?.error) {
//         setError(backendError.error);
//       } else if (err.response?.status) {
//         setError(
//           `Registration failed. Server returned ${err.response.status}.`
//         );
//       } else {
//         setError(
//           "Registration failed. Please check the backend connection."
//         );
//       }
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <main className="auth-page">
//       <div className="auth-card">
//         <h1>Create Account</h1>

//         {error && (
//           <p className="error-message" role="alert">
//             {error}
//           </p>
//         )}

//         <form onSubmit={handleSubmit}>

//           <div className="form-group">
//             <label htmlFor="username">
//               Username
//             </label>

//             <input
//               id="username"
//               name="username"
//               type="text"
//               placeholder="Enter username"
//               value={formData.username}
//               onChange={handleChange}
//               required
//             />
//           </div>

//           <div className="form-group">
//             <label htmlFor="email">
//               Email
//             </label>

//             <input
//               id="email"
//               name="email"
//               type="email"
//               placeholder="Enter email"
//               value={formData.email}
//               onChange={handleChange}
//               required
//             />
//           </div>

//           <div className="form-group">
//             <label htmlFor="password">
//               Password
//             </label>

//             <input
//               id="password"
//               name="password"
//               type="password"
//               placeholder="Enter password"
//               value={formData.password}
//               onChange={handleChange}
//               required
//             />
//           </div>

//           <div className="form-group">
//             <label htmlFor="nativeLanguage">
//               Native Language
//             </label>

//             <select
//               id="nativeLanguage"
//               name="nativeLanguage"
//               value={formData.nativeLanguage}
//               onChange={handleChange}
//             >
//               <option value="English">English</option>
//               <option value="Tamil">Tamil</option>
//               <option value="Hindi">Hindi</option>
//               <option value="Spanish">Spanish</option>
//               <option value="French">French</option>
//               <option value="German">German</option>
//             </select>
//           </div>

//           <div className="form-group">
//             <label htmlFor="role">
//               Role
//             </label>

//             <select
//               id="role"
//               name="role"
//               value={formData.role}
//               onChange={handleChange}
//             >
//               <option value="LEARNER">Learner</option>
//               <option value="LINGUIST">Linguist</option>
//             </select>
//           </div>

//           <button
//             type="submit"
//             className="primary-button"
//             disabled={loading}
//           >
//             {loading ? "Registering..." : "Register"}
//           </button>

//         </form>

//         <p className="auth-footer">
//           Already have an account?{" "}
//           <Link to="/login">Login</Link>
//         </p>
//       </div>
//     </main>
//   );
// }

// export default Register;
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../../services/api";

function Register() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    nativeLanguage: "English",
    role: "LEARNER",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  /* =========================================================
     PASSWORD STRENGTH
  ========================================================= */

  const password = formData.password;

  const passwordChecks = {
    length: password.length >= 8,
    uppercase: /[A-Z]/.test(password),
    lowercase: /[a-z]/.test(password),
    number: /[0-9]/.test(password),
    special: /[^A-Za-z0-9]/.test(password),
  };

  const passwordScore =
    Object.values(passwordChecks).filter(Boolean).length;

  const getPasswordStrength = () => {
    if (password.length === 0) {
      return "";
    }

    if (passwordScore <= 2) {
      return "Weak";
    }

    if (passwordScore <= 4) {
      return "Medium";
    }

    return "Strong";
  };

  const passwordStrength = getPasswordStrength();

  const isStrongPassword =
    passwordChecks.length &&
    passwordChecks.uppercase &&
    passwordChecks.lowercase &&
    passwordChecks.number &&
    passwordChecks.special;

  /* =========================================================
     SUBMIT
  ========================================================= */

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");

    if (!isStrongPassword) {
      setError(
        "Please create a strong password that meets all the requirements."
      );
      return;
    }

    setLoading(true);

    try {
      const registerData = {
        username: formData.username,
        fullName: formData.username,
        email: formData.email,
        password: formData.password,
        role: formData.role,
      };

      console.log("REGISTER DATA:", registerData);

      const response = await api.post(
        "/auth/register",
        registerData
      );

      console.log("REGISTER RESPONSE:", response.data);

      navigate("/login");
    } catch (err) {
      console.error("REGISTRATION ERROR:", err);

      const backendError = err.response?.data;

      if (typeof backendError === "string") {
        setError(backendError);
      } else if (backendError?.message) {
        setError(backendError.message);
      } else if (backendError?.error) {
        setError(backendError.error);
      } else if (err.response?.status) {
        setError(
          `Registration failed. Server returned ${err.response.status}.`
        );
      } else {
        setError(
          "Registration failed. Please check the backend connection."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <div className="auth-container">
        <div className="auth-card">

          {/* TITLE */}

          <h1>Create Account</h1>

          {/* ERROR */}

          {error && (
            <p className="error-message" role="alert">
              {error}
            </p>
          )}

          <form onSubmit={handleSubmit}>

            {/* USERNAME */}

            <div className="form-group">
              <label htmlFor="username">
                Username
              </label>

              <input
                id="username"
                name="username"
                type="text"
                placeholder="Enter username"
                value={formData.username}
                onChange={handleChange}
                required
              />
            </div>

            {/* EMAIL */}

            <div className="form-group">
              <label htmlFor="email">
                Email
              </label>

              <input
                id="email"
                name="email"
                type="email"
                placeholder="Enter email"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>

            {/* PASSWORD */}

            <div className="form-group password-section">

              <label htmlFor="password">
                Password
              </label>

              <input
                id="password"
                name="password"
                type="password"
                placeholder="Create a strong password"
                value={formData.password}
                onChange={handleChange}
                required
              />

              {/* PASSWORD STRENGTH */}

              {password.length > 0 && (
                <div
                  className={`password-strength ${passwordStrength.toLowerCase()}`}
                >
                  Password strength:{" "}
                  <strong>{passwordStrength}</strong>
                </div>
              )}

              {/* PASSWORD REQUIREMENTS */}

              <div className="password-requirements">

                <p>
                  Your password should contain:
                </p>

                <div
                  className={
                    passwordChecks.length
                      ? "requirement valid"
                      : "requirement"
                  }
                >
                  <span>
                    {passwordChecks.length ? "✓" : "○"}
                  </span>

                  <span>
                    At least 8 characters
                  </span>
                </div>

                <div
                  className={
                    passwordChecks.uppercase
                      ? "requirement valid"
                      : "requirement"
                  }
                >
                  <span>
                    {passwordChecks.uppercase ? "✓" : "○"}
                  </span>

                  <span>
                    One uppercase letter
                  </span>
                </div>

                <div
                  className={
                    passwordChecks.lowercase
                      ? "requirement valid"
                      : "requirement"
                  }
                >
                  <span>
                    {passwordChecks.lowercase ? "✓" : "○"}
                  </span>

                  <span>
                    One lowercase letter
                  </span>
                </div>

                <div
                  className={
                    passwordChecks.number
                      ? "requirement valid"
                      : "requirement"
                  }
                >
                  <span>
                    {passwordChecks.number ? "✓" : "○"}
                  </span>

                  <span>
                    One number
                  </span>
                </div>

                <div
                  className={
                    passwordChecks.special
                      ? "requirement valid"
                      : "requirement"
                  }
                >
                  <span>
                    {passwordChecks.special ? "✓" : "○"}
                  </span>

                  <span>
                    One special character
                  </span>
                </div>

              </div>

            </div>

            {/* NATIVE LANGUAGE */}

            <div className="form-group">
              <label htmlFor="nativeLanguage">
                Native Language
              </label>

              <select
                id="nativeLanguage"
                name="nativeLanguage"
                value={formData.nativeLanguage}
                onChange={handleChange}
              >
                <option value="English">
                  English
                </option>

                <option value="Tamil">
                  Tamil
                </option>

                <option value="Hindi">
                  Hindi
                </option>

                <option value="Spanish">
                  Spanish
                </option>

                <option value="French">
                  French
                </option>

                <option value="German">
                  German
                </option>
              </select>
            </div>

            {/* ROLE */}

            <div className="form-group">
              <label htmlFor="role">
                Role
              </label>

              <select
                id="role"
                name="role"
                value={formData.role}
                onChange={handleChange}
              >
                <option value="LEARNER">
                  Learner
                </option>

                <option value="LINGUIST">
                  Linguist
                </option>
              </select>
            </div>

            {/* REGISTER BUTTON */}

            <button
              type="submit"
              className="primary-button"
              disabled={loading}
            >
              {loading
                ? "Registering..."
                : "Register"}
            </button>

          </form>

          {/* LOGIN LINK */}

          <p className="auth-footer">
            Already have an account?{" "}
            <Link to="/login">
              Login
            </Link>
          </p>

        </div>
      </div>
    </main>
  );
}

export default Register;