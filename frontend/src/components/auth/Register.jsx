// import React, { useState } from "react";
// import { useNavigate } from "react-router-dom";
// import api from "../../services/api";

// function Register() {
//   const navigate = useNavigate();

//   const [username, setUsername] = useState("");
//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");

//   const [error, setError] = useState("");
//   const [success, setSuccess] = useState("");
//   const [loading, setLoading] = useState(false);

//   const handleSubmit = async (event) => {
//     event.preventDefault();

//     setError("");
//     setSuccess("");

//     if (!username.trim() || !email.trim() || !password) {
//       setError("All fields are required.");
//       return;
//     }

//     try {
//       setLoading(true);

//       await api.post("/auth/register", {
//         username: username.trim(),
//         email: email.trim(),
//         password,
//       });

//       setSuccess("Registration successful.");

//       setTimeout(() => {
//         navigate("/login");
//       }, 500);
//     } catch (err) {
//       setError(
//         err.response?.data?.message ||
//           "Registration failed."
//       );
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div>
//       <h1>Register</h1>

//       {error && (
//         <p role="alert">
//           {error}
//         </p>
//       )}

//       {success && (
//         <p role="status">
//           {success}
//         </p>
//       )}

//       <form onSubmit={handleSubmit}>
//         <div>
//           <label htmlFor="username">
//             Username
//           </label>

//           <input
//             id="username"
//             name="username"
//             type="text"
//             value={username}
//             onChange={(event) =>
//               setUsername(event.target.value)
//             }
//             required
//           />
//         </div>

//         <div>
//           <label htmlFor="email">
//             Email
//           </label>

//           <input
//             id="email"
//             name="email"
//             type="email"
//             value={email}
//             onChange={(event) =>
//               setEmail(event.target.value)
//             }
//             required
//           />
//         </div>

//         <div>
//           <label htmlFor="password">
//             Password
//           </label>

//           <input
//             id="password"
//             name="password"
//             type="password"
//             value={password}
//             onChange={(event) =>
//               setPassword(event.target.value)
//             }
//             required
//           />
//         </div>

//         <button
//           type="submit"
//           disabled={loading}
//         >
//           {loading ? "Registering..." : "Register"}
//         </button>
//       </form>
//     </div>
//   );
// }

// export default Register;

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
//       await api.post("/auth/register", formData);

//       navigate("/login");
//     } catch (err) {
//   console.error("Registration error:", err);

//   const backendError = err.response?.data;

//   if (typeof backendError === "string") {
//     setError(backendError);
//   } else if (backendError?.message) {
//     setError(backendError.message);
//   } else if (backendError?.error) {
//     setError(backendError.error);
//   } else if (err.response?.status) {
//     setError(
//       `Registration failed. Server returned ${err.response.status}.`
//     );
//   } else {
//     setError(
//       "Registration failed. Please check the backend connection."
//     );
//   }
// } finally {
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
//               <option value="English">
//                 English
//               </option>
//               <option value="Tamil">
//                 Tamil
//               </option>
//               <option value="Hindi">
//                 Hindi
//               </option>
//               <option value="Spanish">
//                 Spanish
//               </option>
//               <option value="French">
//                 French
//               </option>
//               <option value="German">
//                 German
//               </option>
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
//               <option value="LEARNER">
//                 Learner
//               </option>
//               <option value="LINGUIST">
//                 Linguist
//               </option>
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
//           <Link to="/login">
//             Login
//           </Link>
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
    fullName: "",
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

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setLoading(true);

    try {
      await api.post("/auth/register", formData);

      navigate("/login");
    } catch (err) {
      console.error("Registration error:", err);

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
      <div className="auth-card">
        <h1>Create Account</h1>

        {error && (
          <p className="error-message" role="alert">
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit}>

          {/* Full Name */}
          <div className="form-group">
            <label htmlFor="fullName">
              Full Name
            </label>

            <input
              id="fullName"
              name="fullName"
              type="text"
              placeholder="Enter full name"
              value={formData.fullName}
              onChange={handleChange}
              required
            />
          </div>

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
              value={formData.username}
              onChange={handleChange}
              required
            />
          </div>

          {/* Email */}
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
              value={formData.password}
              onChange={handleChange}
              required
            />
          </div>

          {/* Native Language */}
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

          {/* Role */}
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

          {/* Register */}
          <button
            type="submit"
            className="primary-button"
            disabled={loading}
          >
            {loading ? "Registering..." : "Register"}
          </button>
        </form>

        <p className="auth-footer">
          Already have an account?{" "}
          <Link to="/login">
            Login
          </Link>
        </p>
      </div>
    </main>
  );
}

export default Register;