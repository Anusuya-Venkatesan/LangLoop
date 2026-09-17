
// import React, { useState } from "react";
// import { Link, useNavigate } from "react-router-dom";
// import api from "../../services/api";
// import { useLanguage } from "../../utils/translations";
// import { evaluatePasswordStrength } from "../../utils/passwordStrength";
// import bgImage from "../../assets/images/mountain_lake_study.jpg";

// function Register() {
//   const navigate = useNavigate();
//   const { isTamil, setNativeLanguage } = useLanguage();

//   const [theme, setTheme] = useState(() => {
//     return localStorage.getItem("langloop_theme") || "dark";
//   });

//   const [formData, setFormData] = useState({
//     username: "",
//     email: "",
//     password: "",
//     confirmPassword: "",
//     role: "LEARNER",
//     nativeLanguage: "English",
//     learningLanguage: "Spanish",
//   });

//   const [showPassword, setShowPassword] = useState(false);
//   const [showConfirmPassword, setShowConfirmPassword] = useState(false);
//   const [error, setError] = useState("");
//   const [loading, setLoading] = useState(false);

//   const passwordEvaluation = evaluatePasswordStrength(formData.password);

//   const {
//     requirements,
//     isStrong,
//     strengthState,
//     score,
//     feedbackMessage,
//   } = passwordEvaluation;

//   const passwordsMatch =
//     formData.confirmPassword.length > 0 &&
//     formData.password === formData.confirmPassword;

//   const toggleTheme = () => {
//     const nextTheme = theme === "dark" ? "light" : "dark";
//     setTheme(nextTheme);
//     localStorage.setItem("langloop_theme", nextTheme);
//     if (typeof document !== "undefined") {
//       document.documentElement.setAttribute("data-theme", nextTheme);
//     }
//   };

//   const toggleLang = () => {
//     setNativeLanguage(isTamil ? "English" : "Tamil");
//   };

//   const handleChange = (e) => {
//     const { name, value, type, checked } = e.target;
//     setFormData((prev) => ({
//       ...prev,
//       [name]: type === "checkbox" ? checked : value,
//     }));
//   };

//   const handleSubmit = async (event) => {
//     event.preventDefault();
//     setError("");

//     // 1. Required fields check
//     if (!formData.username || !formData.username.trim()) {
//       setError("Please enter a username.");
//       return;
//     }

//     if (!formData.email || !formData.email.trim()) {
//       setError("Please enter an email address.");
//       return;
//     }

//     if (!formData.password) {
//       setError("Please enter a password.");
//       return;
//     }

//     // 2. Reject weak or incomplete password requirements
//     if (!isStrong) {
//       setError("Use at least 8 characters with uppercase, lowercase, number and special character.");
//       return;
//     }

//     // 3. Validate Passwords Match
//     if (formData.password !== formData.confirmPassword) {
//       setError("Passwords do not match.");
//       return;
//     }

//     setLoading(true);

//     try {
//       // Language preferences are required only for learners.
//       // Linguists register without native/learning language fields.
//       const registerData = {
//         username: formData.username.trim(),
//         fullName: formData.username.trim(),
//         email: formData.email.trim(),
//         password: formData.password,
//         role: formData.role,
//         ...(formData.role === "LEARNER"
//           ? {
//               nativeLanguage: formData.nativeLanguage,
//               learningLanguage: formData.learningLanguage,
//             }
//           : {}),
//       };

//       await api.post("/auth/register", registerData);

//       if (formData.role === "LEARNER") {
//         if (formData.nativeLanguage) {
//           localStorage.setItem("langloop_native_language", formData.nativeLanguage);
//         }
//         if (formData.learningLanguage) {
//           localStorage.setItem("langloop_learning_language", formData.learningLanguage);
//           localStorage.setItem(
//             "langloop_current_learning_language",
//             formData.learningLanguage
//           );
//         }
//       }

//       navigate("/login");
//     } catch (err) {
//       const backendError = err.response?.data;

//       if (typeof backendError === "string") {
//         setError(backendError);
//       } else if (backendError?.message) {
//         setError(backendError.message);
//       } else if (backendError?.error) {
//         setError(backendError.error);
//       } else if (err.response?.status) {
//         setError(`Registration failed. Server returned status ${err.response.status}.`);
//       } else {
//         setError("Registration failed. Please check the backend connection.");
//       }
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <main
//       className="cinematic-register-viewport"
//       style={{ backgroundImage: `url(${bgImage})` }}
//       data-theme={theme}
//     >
//       {/* Dark Ambient Overlay */}
//       <div className="cinematic-dark-overlay" aria-hidden="true" />

//       {/* ========================================================
//           3. TOP LEFT BRANDING & 4. TOP RIGHT CONTROLS
//       ======================================================== */}
//       <header className="cinematic-top-nav">
//         <div className="top-branding-group">
//           <div className="brand-logo-wrapper">
//             <svg
//               viewBox="0 0 32 32"
//               fill="none"
//               xmlns="http://www.w3.org/2000/svg"
//               width="36"
//               height="36"
//               className="brand-infinity-svg"
//             >
//               <path
//                 d="M8.5 12C6.01472 12 4 14.0147 4 16.5C4 18.9853 6.01472 21 8.5 21C11.3789 21 13.5684 18.8471 16 16C18.4316 13.1529 20.6211 11 23.5 11C25.9853 11 28 13.0147 28 15.5C28 17.9853 25.9853 20 23.5 20C20.6211 20 18.4316 17.8471 16 15"
//                 stroke="url(#brandLoopGradRegister)"
//                 strokeWidth="3.2"
//                 strokeLinecap="round"
//               />
//               <defs>
//                 <linearGradient
//                   id="brandLoopGradRegister"
//                   x1="4"
//                   y1="11"
//                   x2="28"
//                   y2="21"
//                   gradientUnits="userSpaceOnUse"
//                 >
//                   <stop stopColor="#4F7CFF" />
//                   <stop offset="1" stopColor="#8B5CF6" />
//                 </linearGradient>
//               </defs>
//             </svg>
//           </div>
//           <div className="brand-titles">
//             <span className="brand-heading-text">LangLoop</span>
//             <span className="brand-sub-tagline">Learn · Practice · Grow</span>
//           </div>
//         </div>

//         <div className="top-quick-actions">
//           <button
//             type="button"
//             className="glass-action-pill theme-toggle-btn"
//             onClick={toggleTheme}
//             aria-label="Toggle dark/light theme"
//             title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
//           >
//             <span className="theme-toggle-label">☀️ / 🌙</span>
//           </button>
//           <button
//             type="button"
//             className="glass-action-pill lang-toggle-btn"
//             onClick={toggleLang}
//             aria-label="Language selector"
//             title={isTamil ? "Switch to English UI" : "தமிழுக்கு மாற்றவும்"}
//           >
//             <span>🌐 {isTamil ? "TA" : "EN"}</span>
//           </button>
//         </div>
//       </header>

//       {/* ========================================================
//           MAIN CINEMATIC STAGE:
//           LEFT MARKETING + CENTER-RIGHT GLASS REGISTRATION CARD + FAR-RIGHT DECORATIVE
//       ======================================================== */}
//       <div className="cinematic-stage-container register-stage">
//         {/* ======================================================
//             5. LEFT SIDE MARKETING CONTENT + 6. QUOTE + 7. STATS
//         ====================================================== */}
//         <section className="marketing-left-column">
//           <div className="marketing-eyebrow">
//             LANGUAGES BRING PEOPLE CLOSER
//           </div>

//           <h1 className="marketing-main-headline">
//             Start Your<br />
//             Language Journey<br />
//             <span className="highlight-gradient-text">Today.</span>
//           </h1>

//           <p className="marketing-lead-desc">
//             Create an account and unlock a world of opportunities.
//           </p>

//           {/* 6. Quote Section */}
//           <div className="cinematic-quote-box">
//             <div className="quote-decorative-glyph" aria-hidden="true">“</div>
//             <blockquote className="quote-body">
//               "A new language is a new life."
//             </blockquote>
//             <cite className="quote-attribution">— Czech Proverb</cite>
//           </div>

//           {/* 7. Bottom Left Statistics */}
//           <div className="marketing-stats-row">
//             <div className="stat-item">
//               <span className="stat-big-num">50K+</span>
//               <span className="stat-sub-label">Active Learners</span>
//             </div>
//             <div className="stat-vertical-sep" aria-hidden="true" />
//             <div className="stat-item">
//               <span className="stat-big-num">100+</span>
//               <span className="stat-sub-label">Language Decks</span>
//             </div>
//             <div className="stat-vertical-sep" aria-hidden="true" />
//             <div className="stat-item">
//               <span className="stat-big-num">25+</span>
//               <span className="stat-sub-label">Countries</span>
//             </div>
//           </div>
//         </section>

//         {/* ======================================================
//             9. CENTER-RIGHT GLASSMORPHISM REGISTRATION CARD
//         ====================================================== */}
//         <section className="login-card-anchor register-card-anchor">
//           <div className="glass-login-card glass-register-card">
//             {/* 11. Card Header */}
//             <div className="login-card-header">
//               <h2 className="login-card-title register-title">
//                 Create <span className="highlight-gradient-text">Your</span> Account
//               </h2>
//               <p className="login-card-subtitle">
//                 Take the first step toward a more connected, brighter you.
//               </p>
//             </div>

//             {/* Error Message */}
//             {error && (
//               <div className="login-error-alert" role="alert">
//                 <span className="error-icon" aria-hidden="true">⚠️</span>
//                 <span className="error-text">{error}</span>
//               </div>
//             )}

//             {/* Registration Form */}
//             <form className="login-form-body register-form-body" onSubmit={handleSubmit} noValidate>
//               {/* 12. Username */}
//               <div className="login-input-group">
//                 <label htmlFor="username" className="login-input-label">
//                   Username
//                 </label>
//                 <div className="input-with-icon-wrapper">
//                   <span className="input-leading-icon" aria-hidden="true">
//                     <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//                       <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
//                       <circle cx="12" cy="7" r="4" />
//                     </svg>
//                   </span>
//                   <input
//                     id="username"
//                     name="username"
//                     type="text"
//                     className="cinematic-input"
//                     placeholder="Choose a unique username"
//                     value={formData.username}
//                     onChange={handleChange}
//                     required
//                     autoComplete="username"
//                   />
//                 </div>
//               </div>

//               {/* 13. Email Address */}
//               <div className="login-input-group">
//                 <label htmlFor="email" className="login-input-label">
//                   Email Address
//                 </label>
//                 <div className="input-with-icon-wrapper">
//                   <span className="input-leading-icon" aria-hidden="true">
//                     <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//                       <rect x="2" y="4" width="20" height="16" rx="2" />
//                       <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
//                     </svg>
//                   </span>
//                   <input
//                     id="email"
//                     name="email"
//                     type="email"
//                     className="cinematic-input"
//                     placeholder="you@example.com"
//                     value={formData.email}
//                     onChange={handleChange}
//                     required
//                     autoComplete="email"
//                   />
//                 </div>
//               </div>

//               {/* 14. Password & Confirm Password (Side by Side on desktop) */}
//               <div className="form-two-column-grid">
//                 {/* Password */}
//                 <div className="login-input-group">
//                   <label htmlFor="password" className="login-input-label">
//                     Password
//                   </label>
//                   <div className="input-with-icon-wrapper">
//                     <span className="input-leading-icon" aria-hidden="true">
//                       <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//                         <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
//                         <path d="M7 11V7a5 5 0 0 1 10 0v4" />
//                       </svg>
//                     </span>
//                     <input
//                       id="password"
//                       name="password"
//                       type={showPassword ? "text" : "password"}
//                       className="cinematic-input password-input-field"
//                       placeholder="Create a strong password"
//                       value={formData.password}
//                       onChange={handleChange}
//                       required
//                       autoComplete="new-password"
//                     />
//                     <button
//                       type="button"
//                       className="password-toggle-action"
//                       onClick={() => setShowPassword(!showPassword)}
//                       aria-label={showPassword ? "Hide text" : "Show text"}
//                       title={showPassword ? "Hide text" : "Show text"}
//                     >
//                       {showPassword ? (
//                         <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//                           <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
//                           <line x1="1" y1="1" x2="23" y2="23" />
//                         </svg>
//                       ) : (
//                         <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//                           <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
//                           <circle cx="12" cy="12" r="3" />
//                         </svg>
//                       )}
//                     </button>
//                   </div>

//                   {/* Live Password Strength UI */}
//                   <div className="password-strength-widget">
//                     <div className="strength-status-row">
//                       <span className="strength-caption">Password strength:</span>
//                       <span className={`strength-badge strength-${strengthState.toLowerCase()}`}>
//                         {strengthState}
//                       </span>
//                     </div>

//                     <div
//                       className="strength-meter-bar"
//                       role="progressbar"
//                       aria-valuenow={score}
//                       aria-valuemin="0"
//                       aria-valuemax="3"
//                       aria-label="Password strength meter"
//                     >
//                       <div className={`meter-segment segment-1 ${score >= 1 ? `active-${strengthState.toLowerCase()}` : ""}`} />
//                       <div className={`meter-segment segment-2 ${score >= 2 ? `active-${strengthState.toLowerCase()}` : ""}`} />
//                       <div className={`meter-segment segment-3 ${score >= 3 ? `active-${strengthState.toLowerCase()}` : ""}`} />
//                     </div>

//                     <div className={`strength-feedback-message msg-${strengthState.toLowerCase()}`}>
//                       {feedbackMessage}
//                     </div>

//                     <div className="password-checklist-wrapper">
//                       <div className="checklist-heading">Password requirements:</div>
//                       <ul className="password-checklist">
//                         <li className={`checklist-item ${requirements.hasMinLength ? "checked" : "unchecked"}`}>
//                           <span className="check-icon" aria-hidden="true">
//                             {requirements.hasMinLength ? "✓" : "○"}
//                           </span>
//                           <span className="check-text">At least 8 characters</span>
//                         </li>
//                         <li className={`checklist-item ${requirements.hasUpper ? "checked" : "unchecked"}`}>
//                           <span className="check-icon" aria-hidden="true">
//                             {requirements.hasUpper ? "✓" : "○"}
//                           </span>
//                           <span className="check-text">Uppercase letter</span>
//                         </li>
//                         <li className={`checklist-item ${requirements.hasLower ? "checked" : "unchecked"}`}>
//                           <span className="check-icon" aria-hidden="true">
//                             {requirements.hasLower ? "✓" : "○"}
//                           </span>
//                           <span className="check-text">Lowercase letter</span>
//                         </li>
//                         <li className={`checklist-item ${requirements.hasNumber ? "checked" : "unchecked"}`}>
//                           <span className="check-icon" aria-hidden="true">
//                             {requirements.hasNumber ? "✓" : "○"}
//                           </span>
//                           <span className="check-text">Number</span>
//                         </li>
//                         <li className={`checklist-item ${requirements.hasSpecial ? "checked" : "unchecked"}`}>
//                           <span className="check-icon" aria-hidden="true">
//                             {requirements.hasSpecial ? "✓" : "○"}
//                           </span>
//                           <span className="check-text">Special character</span>
//                         </li>
//                       </ul>
//                     </div>
//                   </div>
//                 </div>

//                 {/* Confirm Password */}
//                 <div className="login-input-group">
//                   <label htmlFor="confirmPassword" className="login-input-label">
//                     Confirm Password
//                   </label>
//                   <div className="input-with-icon-wrapper">
//                     <span className="input-leading-icon" aria-hidden="true">
//                       <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//                         <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
//                         <path d="M7 11V7a5 5 0 0 1 10 0v4" />
//                       </svg>
//                     </span>
//                     <input
//                       id="confirmPassword"
//                       name="confirmPassword"
//                       type={showConfirmPassword ? "text" : "password"}
//                       className="cinematic-input password-input-field"
//                       placeholder="Re-enter your password"
//                       value={formData.confirmPassword}
//                       onChange={handleChange}
//                       required
//                       autoComplete="new-password"
//                     />
//                     <button
//                       type="button"
//                       className="password-toggle-action"
//                       onClick={() => setShowConfirmPassword(!showConfirmPassword)}
//                       aria-label={showConfirmPassword ? "Hide text" : "Show text"}
//                       title={showConfirmPassword ? "Hide text" : "Show text"}
//                     >
//                       {showConfirmPassword ? (
//                         <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//                           <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
//                           <line x1="1" y1="1" x2="23" y2="23" />
//                         </svg>
//                       ) : (
//                         <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//                           <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
//                           <circle cx="12" cy="12" r="3" />
//                         </svg>
//                       )}
//                     </button>
//                   </div>

//                   {/* Confirm Password Feedback */}
//                   {formData.confirmPassword ? (
//                     <div
//                       className={`confirm-password-status ${
//                         passwordsMatch ? "status-match" : "status-mismatch"
//                       }`}
//                     >
//                       <span className="status-icon" aria-hidden="true">
//                         {passwordsMatch ? "✓" : "✕"}
//                       </span>
//                       <span className="status-text">
//                         {passwordsMatch ? "Passwords match" : "Passwords do not match."}
//                       </span>
//                     </div>
//                   ) : null}
//                 </div>
//               </div>

//               {formData.role === "LEARNER" && (
//                 <>
//                               {/* 16. Native Language & 17. Learning Language (Side by side on desktop) */}
//                               <div className="form-two-column-grid">
//                                 {/* Native Language */}
//                                 <div className="login-input-group">
//                                   <label htmlFor="nativeLanguage" className="login-input-label">
//                                     Native Language
//                                   </label>
//                                   <div className="input-with-icon-wrapper">
//                                     <span className="input-leading-icon" aria-hidden="true">
//                                       <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//                                         <circle cx="12" cy="12" r="10" />
//                                         <line x1="2" y1="12" x2="22" y2="12" />
//                                         <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
//                                       </svg>
//                                     </span>
//                                     <select
//                                       id="nativeLanguage"
//                                       name="nativeLanguage"
//                                       className="cinematic-input cinematic-select"
//                                       value={formData.nativeLanguage}
//                                       onChange={handleChange}
//                                     >
//                                       <option value="English">English</option>
//                                       <option value="Tamil">Tamil</option>
//                                       <option value="Spanish">Spanish</option>
//                                       <option value="French">French</option>
//                                       <option value="German">German</option>
//                                       <option value="Hindi">Hindi</option>
//                                       <option value="Italian">Italian</option>
//                                       <option value="Japanese">Japanese</option>
//                                     </select>
//                                   </div>
//                                 </div>

//                                 {/* Learning Language */}
//                                 <div className="login-input-group">
//                                   <label htmlFor="learningLanguage" className="login-input-label">
//                                     Learning Language
//                                   </label>
//                                   <div className="input-with-icon-wrapper">
//                                     <span className="input-leading-icon" aria-hidden="true">
//                                       <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//                                         <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
//                                         <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
//                                       </svg>
//                                     </span>
//                                     <select
//                                       id="learningLanguage"
//                                       name="learningLanguage"
//                                       className="cinematic-input cinematic-select"
//                                       value={formData.learningLanguage}
//                                       onChange={handleChange}
//                                     >
//                                       <option value="Spanish">Spanish</option>
//                                       <option value="French">French</option>
//                                       <option value="German">German</option>
//                                       <option value="Italian">Italian</option>
//                                       <option value="Japanese">Japanese</option>
//                                       <option value="English">English</option>
//                                       <option value="Tamil">Tamil</option>
//                                     </select>
//                                   </div>
//                                 </div>
//                               </div>
//                 </>
//               )}

//               {/* 15. Role */}
//               <div className="login-input-group">
//                 <label htmlFor="role" className="login-input-label">
//                   Role
//                 </label>
//                 <div className="input-with-icon-wrapper">
//                   <span className="input-leading-icon" aria-hidden="true">
//                     <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//                       <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
//                       <circle cx="8.5" cy="7" r="4" />
//                       <polyline points="17 11 19 13 23 9" />
//                     </svg>
//                   </span>
//                   <select
//                     id="role"
//                     name="role"
//                     className="cinematic-input cinematic-select"
//                     value={formData.role}
//                     onChange={handleChange}
//                   >
//                     <option value="LEARNER">Learner</option>
//                     <option value="LINGUIST">Linguist</option>
//                   </select>
//                 </div>
//               </div>

//               {/* 19. Create Account Button */}
//               <button
//                 type="submit"
//                 className="cinematic-login-btn register-submit-btn"
//                 disabled={loading}
//               >
//                 <span className="btn-label-text">
//                   {loading ? "Creating Account..." : "Create Account"}
//                 </span>
//                 <span className="btn-arrow-icon" aria-hidden="true"> →</span>
//               </button>
//             </form>

//             {/* 21. Login Link */}
//             <div className="login-card-signup-row">
//               <p className="signup-notice">
//                 Already have an account?{" "}
//                 <Link to="/login" className="create-account-link">
//                   Log in <span aria-hidden="true">→</span>
//                 </Link>
//               </p>
//             </div>
//           </div>
//         </section>

//         {/* ======================================================
//             22. RIGHT-SIDE DECORATIVE CONTENT
//         ====================================================== */}
//         <aside className="decorative-right-column" aria-hidden="true">
//           <div className="handwritten-script-block">
//             <span className="script-line">Same</span>
//             <span className="script-line">People</span>
//             <span className="script-line">New</span>
//             <span className="script-line">Perspectives <span className="script-sparkle">♡</span></span>
//           </div>

//           <ul className="decorative-features-stack">
//             <li className="feature-pill-item">
//               <span className="feature-pill-icon">✨</span>
//               <span className="feature-pill-text">Learn new cultures</span>
//             </li>
//             <li className="feature-pill-item">
//               <span className="feature-pill-icon">🎴</span>
//               <span className="feature-pill-text">Practice with flashcards</span>
//             </li>
//             <li className="feature-pill-item">
//               <span className="feature-pill-icon">📈</span>
//               <span className="feature-pill-text">Track your progress</span>
//             </li>
//             <li className="feature-pill-item">
//               <span className="feature-pill-icon">🌍</span>
//               <span className="feature-pill-text">Join a global community</span>
//             </li>
//             <li className="feature-pill-item">
//               <span className="feature-pill-icon">🤝</span>
//               <span className="feature-pill-text">Make real connections</span>
//             </li>
//           </ul>

//           {/* 23. Right Bottom Extra Decoration */}
//           <div className="script-doors-quote">
//             <p className="doors-text">Language opens<br />new doors.</p>
//             <div className="doors-purple-line" />
//           </div>
//         </aside>
//       </div>

//       {/* ========================================================
//           23. BOTTOM RIGHT MOTIVATIONAL & FOOTER CONTENT
//       ======================================================== */}
//       <footer className="cinematic-bottom-footer">
//         <div className="footer-left-clearance" aria-hidden="true" />
//         <div className="footer-right-content">
//           <p className="footer-cinematic-motto">
//             Start your language journey in a beautiful world.
//           </p>
//           <div className="footer-meta-line">
//             <span>© 2024 LangLoop. Learn without limits.</span>
//             <span className="footer-meta-separator">•</span>
//             <span className="footer-legal-links">Privacy | Terms | Help</span>
//           </div>
//         </div>
//       </footer>
//     </main>
//   );
// }

// export default Register;







import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../../services/api";
import { useLanguage } from "../../utils/translations";
import { evaluatePasswordStrength } from "../../utils/passwordStrength";
import bgImage from "../../assets/images/mountain_lake_study.jpg";

function Register() {
  const navigate = useNavigate();
  const { isTamil, setNativeLanguage } = useLanguage();

  const [theme, setTheme] = useState(() => {
    return localStorage.getItem("langloop_theme") || "dark";
  });

  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "LEARNER",
    nativeLanguage: "English",
    learningLanguage: "Spanish",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const passwordEvaluation = evaluatePasswordStrength(formData.password);

  const {
    requirements,
    isStrong,
    strengthState,
    score,
    feedbackMessage,
  } = passwordEvaluation;

  const passwordsMatch =
    formData.confirmPassword.length > 0 &&
    formData.password === formData.confirmPassword;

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

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    // 1. Required fields check
    if (!formData.username || !formData.username.trim()) {
      setError("Please enter a username.");
      return;
    }

    if (!formData.email || !formData.email.trim()) {
      setError("Please enter an email address.");
      return;
    }

    if (!formData.password) {
      setError("Please enter a password.");
      return;
    }

    // 2. Reject weak or incomplete password requirements
    if (!isStrong) {
      setError("Use at least 8 characters with uppercase, lowercase, number and special character.");
      return;
    }

    // 3. Validate Passwords Match
    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      // Language preferences are required only for learners.
      // Linguists register without native/learning language fields.
      const registerData = {
        username: formData.username.trim(),
        fullName: formData.username.trim(),
        email: formData.email.trim(),
        password: formData.password,
        role: formData.role,
        ...(formData.role === "LEARNER"
          ? {
              nativeLanguage: formData.nativeLanguage,
              learningLanguage: formData.learningLanguage,
            }
          : {}),
      };

      await api.post("/auth/register", registerData);

      if (formData.role === "LEARNER") {
        if (formData.nativeLanguage) {
          localStorage.setItem("langloop_native_language", formData.nativeLanguage);
        }
        if (formData.learningLanguage) {
          localStorage.setItem("langloop_learning_language", formData.learningLanguage);
          localStorage.setItem(
            "langloop_current_learning_language",
            formData.learningLanguage
          );
        }
      }

      navigate("/login");
    } catch (err) {
      const backendError = err.response?.data;

      if (typeof backendError === "string") {
        setError(backendError);
      } else if (backendError?.message) {
        setError(backendError.message);
      } else if (backendError?.error) {
        setError(backendError.error);
      } else if (err.response?.status) {
        setError(`Registration failed. Server returned status ${err.response.status}.`);
      } else {
        setError("Registration failed. Please check the backend connection.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <main
      className="cinematic-register-viewport"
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
                stroke="url(#brandLoopGradRegister)"
                strokeWidth="3.2"
                strokeLinecap="round"
              />
              <defs>
                <linearGradient
                  id="brandLoopGradRegister"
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
          LEFT MARKETING + CENTER-RIGHT GLASS REGISTRATION CARD + FAR-RIGHT DECORATIVE
      ======================================================== */}
      <div className="cinematic-stage-container register-stage">
        {/* ======================================================
            5. LEFT SIDE MARKETING CONTENT + 6. QUOTE + 7. STATS
        ====================================================== */}
        <section className="marketing-left-column">
          <div className="marketing-eyebrow">
            LANGUAGES BRING PEOPLE CLOSER
          </div>

          <h1 className="marketing-main-headline">
            Start Your<br />
            Language Journey<br />
            <span className="highlight-gradient-text">Today.</span>
          </h1>

          <p className="marketing-lead-desc">
            Create an account and unlock a world of opportunities.
          </p>

          {/* 6. Quote Section */}
          <div className="cinematic-quote-box">
            <div className="quote-decorative-glyph" aria-hidden="true">“</div>
            <blockquote className="quote-body">
              "A new language is a new life."
            </blockquote>
            <cite className="quote-attribution">— Czech Proverb</cite>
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
            9. CENTER-RIGHT GLASSMORPHISM REGISTRATION CARD
        ====================================================== */}
        <section className="login-card-anchor register-card-anchor">
          <div className="glass-login-card glass-register-card">
            {/* 11. Card Header */}
            <div className="login-card-header">
              <h2 className="login-card-title register-title">
                Create <span className="highlight-gradient-text">Your</span> Account
              </h2>
              <p className="login-card-subtitle">
                Take the first step toward a more connected, brighter you.
              </p>
            </div>

            {/* Error Message */}
            {error && (
              <div className="login-error-alert" role="alert">
                <span className="error-icon" aria-hidden="true">⚠️</span>
                <span className="error-text">{error}</span>
              </div>
            )}

            {/* Registration Form */}
            <form className="login-form-body register-form-body" onSubmit={handleSubmit} noValidate>
              {/* 12. Username */}
              <div className="login-input-group">
                <label htmlFor="username" className="login-input-label">
                  Username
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
                    placeholder="Choose a unique username"
                    value={formData.username}
                    onChange={handleChange}
                    required
                    autoComplete="username"
                  />
                </div>
              </div>

              {/* 13. Email Address */}
              <div className="login-input-group">
                <label htmlFor="email" className="login-input-label">
                  Email Address
                </label>
                <div className="input-with-icon-wrapper">
                  <span className="input-leading-icon" aria-hidden="true">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="2" y="4" width="20" height="16" rx="2" />
                      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                    </svg>
                  </span>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    className="cinematic-input"
                    placeholder="you@example.com"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    autoComplete="email"
                  />
                </div>
              </div>

              {/* 14. Password & Confirm Password (Side by Side on desktop) */}
              <div className="form-two-column-grid">
                {/* Password */}
                <div className="login-input-group">
                  <label htmlFor="password" className="login-input-label">
                    Password
                  </label>
                  <div className="input-with-icon-wrapper">
                    <span className="input-leading-icon" aria-hidden="true">
                      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                        <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                      </svg>
                    </span>
                    <input
                      id="password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      className="cinematic-input password-input-field"
                      placeholder="Create a strong password"
                      value={formData.password}
                      onChange={handleChange}
                      required
                      autoComplete="new-password"
                    />
                    <button
                      type="button"
                      className="password-toggle-action"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={showPassword ? "Hide text" : "Show text"}
                      title={showPassword ? "Hide text" : "Show text"}
                    >
                      {showPassword ? (
                        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                          <line x1="1" y1="1" x2="23" y2="23" />
                        </svg>
                      ) : (
                        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                          <circle cx="12" cy="12" r="3" />
                        </svg>
                      )}
                    </button>
                  </div>

                  {/* Live Password Strength UI */}
                  <div className="password-strength-widget">
                    <div className="strength-status-row">
                      <span className="strength-caption">Password strength:</span>
                      <span className={`strength-badge strength-${strengthState.toLowerCase()}`}>
                        {strengthState}
                      </span>
                    </div>

                    <div
                      className="strength-meter-bar"
                      role="progressbar"
                      aria-valuenow={score}
                      aria-valuemin="0"
                      aria-valuemax="3"
                      aria-label="Password strength meter"
                    >
                      <div className={`meter-segment segment-1 ${score >= 1 ? `active-${strengthState.toLowerCase()}` : ""}`} />
                      <div className={`meter-segment segment-2 ${score >= 2 ? `active-${strengthState.toLowerCase()}` : ""}`} />
                      <div className={`meter-segment segment-3 ${score >= 3 ? `active-${strengthState.toLowerCase()}` : ""}`} />
                    </div>

                    <div className={`strength-feedback-message msg-${strengthState.toLowerCase()}`}>
                      {feedbackMessage}
                    </div>

                    <div className="password-checklist-wrapper">
                      <div className="checklist-heading">Password requirements:</div>
                      <ul className="password-checklist">
                        <li className={`checklist-item ${requirements.hasMinLength ? "checked" : "unchecked"}`}>
                          <span className="check-icon" aria-hidden="true">
                            {requirements.hasMinLength ? "✓" : "○"}
                          </span>
                          <span className="check-text">At least 8 characters</span>
                        </li>
                        <li className={`checklist-item ${requirements.hasUpper ? "checked" : "unchecked"}`}>
                          <span className="check-icon" aria-hidden="true">
                            {requirements.hasUpper ? "✓" : "○"}
                          </span>
                          <span className="check-text">Uppercase letter</span>
                        </li>
                        <li className={`checklist-item ${requirements.hasLower ? "checked" : "unchecked"}`}>
                          <span className="check-icon" aria-hidden="true">
                            {requirements.hasLower ? "✓" : "○"}
                          </span>
                          <span className="check-text">Lowercase letter</span>
                        </li>
                        <li className={`checklist-item ${requirements.hasNumber ? "checked" : "unchecked"}`}>
                          <span className="check-icon" aria-hidden="true">
                            {requirements.hasNumber ? "✓" : "○"}
                          </span>
                          <span className="check-text">Number</span>
                        </li>
                        <li className={`checklist-item ${requirements.hasSpecial ? "checked" : "unchecked"}`}>
                          <span className="check-icon" aria-hidden="true">
                            {requirements.hasSpecial ? "✓" : "○"}
                          </span>
                          <span className="check-text">Special character</span>
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>

                {/* Confirm Password */}
                <div className="login-input-group">
                  <label htmlFor="confirmPassword" className="login-input-label">
                    Confirm Password
                  </label>
                  <div className="input-with-icon-wrapper">
                    <span className="input-leading-icon" aria-hidden="true">
                      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                        <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                      </svg>
                    </span>
                    <input
                      id="confirmPassword"
                      name="confirmPassword"
                      type={showConfirmPassword ? "text" : "password"}
                      className="cinematic-input password-input-field"
                      placeholder="Re-enter your password"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      required
                      autoComplete="new-password"
                    />
                    <button
                      type="button"
                      className="password-toggle-action"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      aria-label={showConfirmPassword ? "Hide text" : "Show text"}
                      title={showConfirmPassword ? "Hide text" : "Show text"}
                    >
                      {showConfirmPassword ? (
                        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                          <line x1="1" y1="1" x2="23" y2="23" />
                        </svg>
                      ) : (
                        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                          <circle cx="12" cy="12" r="3" />
                        </svg>
                      )}
                    </button>
                  </div>

                  {/* Confirm Password Feedback */}
                  {formData.confirmPassword ? (
                    <div
                      className={`confirm-password-status ${
                        passwordsMatch ? "status-match" : "status-mismatch"
                      }`}
                    >
                      <span className="status-icon" aria-hidden="true">
                        {passwordsMatch ? "✓" : "✕"}
                      </span>
                      <span className="status-text">
                        {passwordsMatch ? "Passwords match" : "Passwords do not match."}
                      </span>
                    </div>
                  ) : null}
                </div>
              </div>

              {formData.role === "LEARNER" && (
                <>
                              {/* 16. Native Language & 17. Learning Language (Side by side on desktop) */}
                              <div className="form-two-column-grid">
                                {/* Native Language */}
                                <div className="login-input-group">
                                  <label htmlFor="nativeLanguage" className="login-input-label">
                                    Native Language
                                  </label>
                                  <div className="input-with-icon-wrapper">
                                    <span className="input-leading-icon" aria-hidden="true">
                                      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <circle cx="12" cy="12" r="10" />
                                        <line x1="2" y1="12" x2="22" y2="12" />
                                        <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                                      </svg>
                                    </span>
                                    <select
                                      id="nativeLanguage"
                                      name="nativeLanguage"
                                      className="cinematic-input cinematic-select"
                                      value={formData.nativeLanguage}
                                      onChange={handleChange}
                                    >
                                      <option value="English">English</option>
                                    </select>
                                  </div>
                                </div>

                                {/* Learning Language */}
                                <div className="login-input-group">
                                  <label htmlFor="learningLanguage" className="login-input-label">
                                    Learning Language
                                  </label>
                                  <div className="input-with-icon-wrapper">
                                    <span className="input-leading-icon" aria-hidden="true">
                                      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                                        <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                                      </svg>
                                    </span>
                                    <select
                                      id="learningLanguage"
                                      name="learningLanguage"
                                      className="cinematic-input cinematic-select"
                                      value={formData.learningLanguage}
                                      onChange={handleChange}
                                    >
                                      <option value="Tamil">Tamil</option>
                                      <option value="English">English</option>
                                      <option value="Malayalam">Malayalam</option>
                                    </select>
                                  </div>
                                </div>
                              </div>
                </>
              )}

              {/* 15. Role */}
              <div className="login-input-group">
                <label htmlFor="role" className="login-input-label">
                  Role
                </label>
                <div className="input-with-icon-wrapper">
                  <span className="input-leading-icon" aria-hidden="true">
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                      <circle cx="8.5" cy="7" r="4" />
                      <polyline points="17 11 19 13 23 9" />
                    </svg>
                  </span>
                  <select
                    id="role"
                    name="role"
                    className="cinematic-input cinematic-select"
                    value={formData.role}
                    onChange={handleChange}
                  >
                    <option value="LEARNER">Learner</option>
                    <option value="LINGUIST">Linguist</option>
                  </select>
                </div>
              </div>

              {/* 19. Create Account Button */}
              <button
                type="submit"
                className="cinematic-login-btn register-submit-btn"
                disabled={loading}
              >
                <span className="btn-label-text">
                  {loading ? "Creating Account..." : "Create Account"}
                </span>
                <span className="btn-arrow-icon" aria-hidden="true"> →</span>
              </button>
            </form>

            {/* 21. Login Link */}
            <div className="login-card-signup-row">
              <p className="signup-notice">
                Already have an account?{" "}
                <Link to="/login" className="create-account-link">
                  Log in <span aria-hidden="true">→</span>
                </Link>
              </p>
            </div>
          </div>
        </section>

        {/* ======================================================
            22. RIGHT-SIDE DECORATIVE CONTENT
        ====================================================== */}
        <aside className="decorative-right-column" aria-hidden="true">
          <div className="handwritten-script-block">
            <span className="script-line">Same</span>
            <span className="script-line">People</span>
            <span className="script-line">New</span>
            <span className="script-line">Perspectives <span className="script-sparkle">♡</span></span>
          </div>

          <ul className="decorative-features-stack">
            <li className="feature-pill-item">
              <span className="feature-pill-icon">✨</span>
              <span className="feature-pill-text">Learn new cultures</span>
            </li>
            <li className="feature-pill-item">
              <span className="feature-pill-icon">🎴</span>
              <span className="feature-pill-text">Practice with flashcards</span>
            </li>
            <li className="feature-pill-item">
              <span className="feature-pill-icon">📈</span>
              <span className="feature-pill-text">Track your progress</span>
            </li>
            <li className="feature-pill-item">
              <span className="feature-pill-icon">🌍</span>
              <span className="feature-pill-text">Join a global community</span>
            </li>
            <li className="feature-pill-item">
              <span className="feature-pill-icon">🤝</span>
              <span className="feature-pill-text">Make real connections</span>
            </li>
          </ul>

          {/* 23. Right Bottom Extra Decoration */}
          <div className="script-doors-quote">
            <p className="doors-text">Language opens<br />new doors.</p>
            <div className="doors-purple-line" />
          </div>
        </aside>
      </div>

      {/* ========================================================
          23. BOTTOM RIGHT MOTIVATIONAL & FOOTER CONTENT
      ======================================================== */}
      <footer className="cinematic-bottom-footer">
        <div className="footer-left-clearance" aria-hidden="true" />
        <div className="footer-right-content">
          <p className="footer-cinematic-motto">
            Start your language journey in a beautiful world.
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

export default Register;
