// import React, { useState, useEffect, useMemo } from "react";
// import { Link, useLocation, useNavigate } from "react-router-dom";
// import { useSelector, useDispatch } from "react-redux";
// import { useLanguage } from "../../utils/translations";
// import "./Sidebar.css";

// // Navigation configurations strictly adhering to prompt specifications
// const NAV_CONFIGS = {
//   LEARNER: [
//     { id: "dashboard", label: "Dashboard", path: "/dashboard", icon: "dashboard" },
//     { id: "decks", label: "My Decks", path: "/decks", icon: "decks" },
//     { id: "study", label: "Study", path: "/study", icon: "study", badge: "Active" },
//     { id: "progress", label: "Progress", path: "/dashboard/progress", icon: "progress" },
//     { id: "analytics", label: "Analytics", path: "/dashboard/analytics", icon: "analytics" },
//     { id: "languages", label: "Languages", path: "/languages", icon: "languages" },
//     { id: "settings", label: "Settings", icon: "settings" },
//   ],
//   LINGUIST: [
//     { id: "dashboard", label: "Dashboard", path: "/dashboard", icon: "dashboard" },
//     { id: "languages", label: "My Languages", path: "/languages", icon: "languages" },
//     { id: "decks", label: "My Decks", path: "/decks", icon: "decks" },
//     { id: "flashcards", label: "Flashcards", path: "/flashcards", icon: "flashcards" },
//     { id: "analytics", label: "Learner Analytics", path: "/linguist/analytics", icon: "analytics" },
//     { id: "library", label: "Content Library", path: "/linguist/content-library", icon: "library" },
//     { id: "profile_settings", label: "Profile & Settings", icon: "settings" },
//   ],
//   ADMIN: [
//     { id: "dashboard", label: "Dashboard", icon: "dashboard" },
//     { id: "users", label: "User Management", icon: "users" },
//     { id: "languages", label: "Languages", icon: "languages" },
//     { id: "decks", label: "My Decks", icon: "decks" },
//     { id: "linguists", label: "Linguists", icon: "linguists" },
//     { id: "analytics", label: "Analytics", icon: "analytics" },
//     { id: "reports", label: "Reports", icon: "reports" },
//     { id: "settings", label: "System Settings", icon: "settings" },
//   ],
// };

// // Line Icon Renderer: Elegant, consistent modern stroke line icons (20-22px)
// function renderNavIcon(iconType) {
//   switch (iconType) {
//     case "dashboard":
//       return (
//         <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//           <rect x="3" y="3" width="7" height="7" rx="1.5" />
//           <rect x="14" y="3" width="7" height="7" rx="1.5" />
//           <rect x="14" y="14" width="7" height="7" rx="1.5" />
//           <rect x="3" y="14" width="7" height="7" rx="1.5" />
//         </svg>
//       );
//     case "study":
//       return (
//         <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//           <polygon points="5 3 19 12 5 21 5 3" />
//         </svg>
//       );
//     case "decks":
//       return (
//         <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//           <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
//           <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
//         </svg>
//       );
//     case "progress":
//       return (
//         <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//           <line x1="18" y1="20" x2="18" y2="10" />
//           <line x1="12" y1="20" x2="12" y2="4" />
//           <line x1="6" y1="20" x2="6" y2="14" />
//         </svg>
//       );
//     case "languages":
//       return (
//         <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//           <circle cx="12" cy="12" r="10" />
//           <line x1="2" y1="12" x2="22" y2="12" />
//           <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
//         </svg>
//       );
//     case "analytics":
//       return (
//         <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//           <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
//         </svg>
//       );
//     case "settings":
//       return (
//         <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//           <circle cx="12" cy="12" r="3" />
//           <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
//         </svg>
//       );
//     case "flashcards":
//       return (
//         <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//           <polygon points="12 2 2 7 12 12 22 7 12 2" />
//           <polyline points="2 17 12 22 22 17" />
//           <polyline points="2 12 12 17 22 12" />
//         </svg>
//       );
//     case "library":
//       return (
//         <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//           <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
//         </svg>
//       );
//     case "messages":
//       return (
//         <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//           <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
//         </svg>
//       );
//     case "users":
//       return (
//         <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//           <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
//           <circle cx="9" cy="7" r="4" />
//           <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
//           <path d="M16 3.13a4 4 0 0 1 0 7.75" />
//         </svg>
//       );
//     case "linguists":
//       return (
//         <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//           <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
//           <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
//         </svg>
//       );
//     case "reports":
//       return (
//         <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//           <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
//           <polyline points="14 2 14 8 20 8" />
//           <line x1="16" y1="13" x2="8" y2="13" />
//           <line x1="16" y1="17" x2="8" y2="17" />
//           <polyline points="10 9 9 9 8 9" />
//         </svg>
//       );
//     default:
//       return (
//         <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//           <circle cx="12" cy="12" r="10" />
//         </svg>
//       );
//   }
// }

// /**
//  * Reusable Common Premium Dark Glassmorphic Left Sidebar
//  * Used across:
//  * 1. Learner Dashboard
//  * 2. Linguist Dashboard
//  * 3. Admin Dashboard
//  */
// export default function Sidebar({
//   role: propRole,
//   activeNav,
//   onNavClick,
//   mobileOpen = false,
//   onCloseMobile,
//   onSettingsClick,
//   onLogout,
//   onToggleTheme,
//   theme: propTheme,
// }) {
//   const navigate = useNavigate();
//   const location = useLocation();
//   const dispatch = useDispatch();

//   // Retrieve authenticated state dynamically from Redux and localStorage
//   const reduxUser = useSelector((state) => state.auth?.user);
//   const selectedDeck = useSelector(
//     (state) => state.decks?.selectedDeck || state.deck?.selectedDeck
//   );
//   const currentDeckId =
//     selectedDeck?.id || localStorage.getItem("selectedDeckId");

//   let storedUser = null;
//   try {
//     const raw = localStorage.getItem("user");
//     if (raw) storedUser = JSON.parse(raw);
//   } catch (e) {
//     storedUser = null;
//   }

//   // Determine active authenticated role
//   const resolvedRole = (
//     propRole ||
//     reduxUser?.role ||
//     storedUser?.role ||
//     localStorage.getItem("role") ||
//     localStorage.getItem("langloop_role") ||
//     "LEARNER"
//   ).toUpperCase();

//   const isLinguist = resolvedRole.includes("LINGUIST");
//   const isAdmin = resolvedRole.includes("ADMIN");
//   const normalizedRole = isAdmin ? "ADMIN" : isLinguist ? "LINGUIST" : "LEARNER";

//   // Authenticated display name
//   const rawUsername =
//     reduxUser?.fullName ||
//     reduxUser?.name ||
//     reduxUser?.username ||
//     storedUser?.fullName ||
//     storedUser?.name ||
//     storedUser?.username ||
//     localStorage.getItem("username") ||
//     (normalizedRole === "ADMIN" ? "Administrator" : normalizedRole === "LINGUIST" ? "Linguist" : "Learner");

//   const formattedUsername = rawUsername.charAt(0).toUpperCase() + rawUsername.slice(1);
//   const avatarLetter = formattedUsername.charAt(0).toUpperCase();

//   // UI Localization
//   const { t, isTamil } = useLanguage();

//   // Role display label
//   const roleDisplayLabel =
//     normalizedRole === "ADMIN"
//       ? (isTamil ? "நிர்வாகி" : "ADMIN")
//       : normalizedRole === "LINGUIST"
//       ? (isTamil ? "மொழி ஆசிரியர்" : "LINGUIST")
//       : (isTamil ? "கற்பவர்" : "LEARNER");

//   // Theme Management
//   const [themeState, setThemeState] = useState(() => {
//     return localStorage.getItem("langloop_theme") || "dark";
//   });
//   const theme = propTheme || themeState;

//   const handleToggleTheme = () => {
//     if (onToggleTheme) {
//       onToggleTheme();
//     } else {
//       const nextTheme = theme === "dark" ? "light" : "dark";
//       setThemeState(nextTheme);
//       localStorage.setItem("langloop_theme", nextTheme);
//       document.documentElement.setAttribute("data-theme", nextTheme);
//     }
//   };

//   useEffect(() => {
//     document.documentElement.setAttribute("data-theme", theme);
//   }, [theme]);

//   // Logout Handler
//   const handleLogout = () => {
//     if (onLogout) {
//       onLogout();
//       return;
//     }
//     if (onCloseMobile) onCloseMobile();
//     localStorage.removeItem("token");
//     localStorage.removeItem("langloop_token");
//     localStorage.removeItem("user");
//     localStorage.removeItem("username");
//     localStorage.removeItem("role");
//     localStorage.removeItem("langloop_role");

//     try {
//       dispatch({ type: "auth/logout" });
//     } catch (e) {}

//     navigate("/login");
//   };

//   // Nav Items based on role (dynamically localized)
//   const navItems = useMemo(() => {
//     const baseItems = NAV_CONFIGS[normalizedRole] || NAV_CONFIGS.LEARNER;

//     return baseItems.map((item) => {
//       let label = item.label;
//       let badge = item.badge;
//       if (item.id === "dashboard") label = t.navDashboard || (isTamil ? "டேஷ்போர்டு" : item.label);
//       if (item.id === "decks") label = t.navDecks || (isTamil ? "எனது தொகுப்புகள்" : item.label);
//       if (item.id === "study") {
//         label = t.navStudy || (isTamil ? "படிப்பு" : item.label);
//         badge = t.navStudyActive || (isTamil ? "செயலில்" : item.badge);
//       }
//       if (item.id === "progress") label = t.navProgress || (isTamil ? "முன்னேற்றம்" : item.label);
//       if (item.id === "analytics") {
//         label = normalizedRole === "LINGUIST"
//           ? (t.learnerEngagement || (isTamil ? "கற்றவர் பகுப்பாய்வு" : item.label))
//           : (t.navAnalytics || (isTamil ? "பகுப்பாய்வு" : item.label));
//       }
//       if (item.id === "languages") {
//         label = normalizedRole === "LINGUIST"
//           ? (t.myLanguages || (isTamil ? "எனது மொழிகள்" : item.label))
//           : (t.navLanguages || (isTamil ? "மொழிகள்" : item.label));
//       }
//       if (item.id === "settings" || item.id === "profile_settings") {
//         label = t.navSettings || (isTamil ? "அமைப்புகள்" : item.label);
//       }
//       if (item.id === "users") label = t.navUserManagement || (isTamil ? "பயனர் மேலாண்மை" : item.label);
//       if (item.id === "linguists") label = t.navLinguists || (isTamil ? "மொழி ஆசிரியர்கள்" : item.label);
//       if (item.id === "reports") label = t.navReports || (isTamil ? "அறிக்கைகள்" : item.label);
//       if (item.id === "flashcards") label = t.navFlashcards || (isTamil ? "ஃப்ளாஷ்கார்டுகள்" : item.label);
//       if (item.id === "library") label = t.navContentLibrary || (isTamil ? "உள்ளடக்க நூலகம்" : item.label);
//       return { ...item, label, badge };
//     });
//   }, [normalizedRole, t, isTamil]);

//   // Active status check
//   const checkIsActive = (item) => {
//     if (activeNav) {
//       if (item.id === activeNav) return true;
//       if (item.id === "profile_settings" && (activeNav === "feedback" || activeNav === "settings")) return true;
//       if (item.id === "settings" && activeNav === "settings") return true;
//       if (item.id === "dashboard" && activeNav === "dashboard") return true;
//     }

//     if (normalizedRole === "LEARNER") {
//       if (item.id === "dashboard") {
//         return location.pathname === "/dashboard" && !location.hash;
//       }
//       if (item.id === "study") {
//         return location.pathname.startsWith("/study");
//       }
//       if (item.id === "decks") {
//         return location.pathname.startsWith("/decks") && !location.pathname.includes("/decks/create");
//       }
//       if (item.id === "progress") {
//         return (
//           location.pathname === "/dashboard/progress" ||
//           location.pathname === "/progress"
//         );
//       }
//       if (item.id === "languages") {
//         return location.pathname.startsWith("/languages");
//       }
//       if (item.id === "analytics") {
//         return (
//           location.pathname === "/dashboard/analytics" ||
//           location.pathname === "/analytics" ||
//           (location.pathname === "/dashboard" && location.hash === "#analytics")
//         );
//       }
//       if (item.id === "settings") {
//         return activeNav === "settings";
//       }
//     }

//     if (normalizedRole === "LINGUIST") {
//       if (item.id === "dashboard") {
//         return (activeNav === "dashboard" || (!activeNav && location.pathname === "/dashboard"));
//       }
//       if (item.id === "languages") {
//         return activeNav === "languages" || location.pathname.startsWith("/languages");
//       }
//       if (item.id === "decks") {
//         return activeNav === "decks" || (location.pathname === "/decks" && !activeNav);
//       }
//       if (item.id === "flashcards") {
//         return activeNav === "flashcards" || location.pathname.startsWith("/flashcards") || location.pathname.startsWith("/linguist/flashcards");
//       }
//       if (item.id === "analytics") {
//         return (
//           activeNav === "analytics" ||
//           location.pathname.startsWith("/linguist/analytics") ||
//           (location.pathname === "/analytics" && !activeNav)
//         );
//       }
//       if (item.id === "library") {
//         return (
//           activeNav === "library" ||
//           location.pathname.startsWith("/linguist/content-library") ||
//           location.pathname === "/content-library"
//         );
//       }
//       if (item.id === "profile_settings") {
//         return activeNav === "profile_settings" || activeNav === "feedback" || activeNav === "settings";
//       }
//     }

//     if (normalizedRole === "ADMIN") {
//       if (item.id === "dashboard") {
//         return (activeNav === "dashboard" || (!activeNav && location.pathname === "/dashboard"));
//       }
//       if (item.id === "users") {
//         return (
//           activeNav === "users" ||
//           location.pathname === "/admin/users" ||
//           location.pathname === "/users"
//         );
//       }
//       if (item.id === "languages") {
//         return (
//           activeNav === "languages" ||
//           location.pathname === "/admin/languages"
//         );
//       }
//       if (item.id === "decks") {
//         return (
//           activeNav === "decks" ||
//           location.pathname === "/admin/decks"
//         );
//       }
//       if (item.id === "linguists") {
//         return (
//           activeNav === "linguists" ||
//           location.pathname === "/admin/linguists" ||
//           location.pathname === "/linguists"
//         );
//       }
//       if (item.id === "analytics") {
//         return (
//           activeNav === "analytics" ||
//           location.pathname === "/admin/analytics" ||
//           location.pathname === "/analytics"
//         );
//       }
//       if (item.id === "reports") {
//         return (
//           activeNav === "reports" ||
//           location.pathname === "/admin/reports" ||
//           location.pathname === "/reports"
//         );
//       }
//       return activeNav === item.id;
//     }

//     return false;
//   };

//   // Nav item click handler
//   const handleItemClick = (item) => {
//     if (onCloseMobile) onCloseMobile();

//     if (onNavClick) {
//       onNavClick(item.id, item);
//       return;
//     }

//     // Default route navigation
//     if (normalizedRole === "LEARNER") {
//       if (item.id === "dashboard") {
//         navigate("/dashboard");
//       } else if (item.id === "study") {
//         navigate(currentDeckId ? `/study/${currentDeckId}` : "/study");
//       } else if (item.id === "decks") {
//         navigate("/decks");
//       } else if (item.id === "progress") {
//         navigate("/dashboard/progress");
//       } else if (item.id === "languages") {
//         navigate("/languages");
//       } else if (item.id === "analytics") {
//         navigate("/dashboard/analytics");
//       } else if (item.id === "settings") {
//         if (onSettingsClick) onSettingsClick();
//         else navigate("/dashboard");
//       }
//     } else if (normalizedRole === "LINGUIST") {
//       if (item.id === "dashboard") {
//         navigate("/dashboard");
//       } else if (item.id === "languages") {
//         navigate("/languages");
//       } else if (item.id === "decks") {
//         navigate("/decks");
//       } else if (item.id === "library") {
//         navigate("/linguist/content-library");
//       } else if (item.id === "flashcards") {
//         navigate("/flashcards");
//       } else if (item.id === "analytics") {
//         navigate("/linguist/analytics");
//       } else {
//         navigate("/dashboard");
//       }
//     } else if (normalizedRole === "ADMIN") {
//       if (item.id === "users") {
//         navigate("/admin/users");
//       } else if (item.id === "languages") {
//         navigate("/admin/languages");
//       } else if (item.id === "decks") {
//         navigate("/admin/decks");
//       } else if (item.id === "linguists") {
//         navigate("/admin/linguists");
//       } else if (item.id === "analytics") {
//         navigate("/admin/analytics");
//       } else if (item.id === "dashboard") {
//         navigate("/dashboard");
//       } else {
//         navigate("/dashboard");
//       }
//     }
//   };

//   return (
//     <>
//       {/* Reusable Premium Glassmorphic Left Sidebar */}
//       <aside
//         className={`langloop-premium-sidebar app-sidebar linguist-sidebar admin-sidebar ${mobileOpen ? "mobile-open" : ""}`}
//         aria-label="Main Navigation"
//       >
//         {/* Ambient Backlight Glows */}
//         <div className="sidebar-ambient-light" aria-hidden="true" />
//         <div className="sidebar-ambient-light-bottom" aria-hidden="true" />

//         {/* =================================================================
//             1. SIDEBAR HEADER / EXACT SAME BRANDING ACROSS ALL ROLES
//             ================================================================= */}
//         <div className="sidebar-brand-wrapper">
//           <Link
//             to="/dashboard"
//             className="sidebar-brand-link navbar-brand"
//             onClick={onCloseMobile}
//             aria-label="LangLoop Home"
//           >
//             {/* LangLoop Premium Gradient Loop Logo */}
//             <div className="sidebar-logo-container brand-logo-container brand-logo-glow" aria-hidden="true">
//               <svg
//                 className="sidebar-logo-svg brand-loop-svg"
//                 viewBox="0 0 36 36"
//                 fill="none"
//                 xmlns="http://www.w3.org/2000/svg"
//               >
//                 <path
//                   d="M10 13.5C7.23858 13.5 5 15.7386 5 18.5C5 21.2614 7.23858 23.5 10 23.5C13.2 23.5 15.6 21.1 18 18C20.4 14.9 22.8 12.5 26 12.5C28.7614 12.5 31 14.7386 31 17.5C31 20.2614 28.7614 22.5 26 22.5C22.8 22.5 20.4 20.1 18 17"
//                   stroke="url(#premiumSharedLoopGrad)"
//                   strokeWidth="3.6"
//                   strokeLinecap="round"
//                 />
//                 <circle cx="26" cy="12.5" r="2.2" fill="#38BDF8" />
//                 <circle cx="10" cy="23.5" r="2.2" fill="#8B5CF6" />
//                 <defs>
//                   <linearGradient
//                     id="premiumSharedLoopGrad"
//                     x1="5"
//                     y1="12.5"
//                     x2="31"
//                     y2="23.5"
//                     gradientUnits="userSpaceOnUse"
//                   >
//                     <stop stopColor="#4F7CFF" />
//                     <stop offset="0.48" stopColor="#8B5CF6" />
//                     <stop offset="1" stopColor="#38BDF8" />
//                   </linearGradient>
//                 </defs>
//               </svg>
//             </div>

//             {/* Brand Title & Uniform Tagline */}
//             <div className="sidebar-brand-info brand-text-container">
//               <span className="sidebar-brand-title langloop-name brand-title admin-brand-name">
//                 LangLoop
//               </span>
//               <span className="sidebar-brand-tagline brand-tagline admin-brand-tagline">
//                 LEARN &nbsp;PRACTICE &nbsp;GROW
//               </span>
//             </div>
//           </Link>

//           {/* Mobile Close Button */}
//           <button
//             type="button"
//             className="sidebar-close-btn sidebar-mobile-close"
//             onClick={onCloseMobile}
//             aria-label="Close menu"
//           >
//             ✕
//           </button>
//         </div>

//         {/* Role Portal Indicator Strip */}
//         <div className="sidebar-role-indicator-pill">
//           <div className="sidebar-role-indicator-left">
//             <span
//               className={`sidebar-role-dot ${
//                 normalizedRole === "ADMIN"
//                   ? "admin"
//                   : normalizedRole === "LINGUIST"
//                   ? "linguist"
//                   : "learner"
//               }`}
//             />
//             <span className="sidebar-role-label">
//               {normalizedRole === "ADMIN"
//                 ? (isTamil ? "நிர்வாகக் கட்டுப்பாட்டு மையம்" : "ADMIN CONSOLE")
//                 : normalizedRole === "LINGUIST"
//                 ? (isTamil ? "மொழி ஆசிரியர் தளம்" : "LINGUIST PORTAL")
//                 : (isTamil ? "கற்பவர் தளம்" : (t.navLearnerSpace || "LEARNER SPACE"))}
//             </span>
//           </div>
//           <span className="sidebar-role-tag">PRO</span>
//         </div>

//         {/* =================================================================
//             2. ROLE-SPECIFIC NAVIGATION ITEMS
//             ================================================================= */}
//         <nav className="sidebar-nav-container sidebar-nav admin-nav-menu" aria-label="Sidebar Menu">
//           {navItems.map((item, index) => {
//             const isActive = checkIsActive(item);

//             return (
//               <button
//                 key={item.id}
//                 type="button"
//                 className={`sidebar-nav-btn sidebar-nav-item nav-link-btn admin-nav-item navbar-link ${
//                   isActive ? "active" : ""
//                 }`}
//                 onClick={() => handleItemClick(item)}
//                 aria-label={item.label}
//                 aria-current={isActive ? "page" : undefined}
//                 style={{ animationDelay: `${index * 35}ms` }}
//               >
//                 {/* Thin Glowing Left Active Indicator */}
//                 <span className="sidebar-nav-active-bar sidebar-item-indicator admin-active-strip nav-active-pill" />

//                 {/* Line Icon */}
//                 <span className="sidebar-nav-icon sidebar-icon nav-icon admin-nav-icon">
//                   {renderNavIcon(item.icon)}
//                 </span>

//                 {/* Label */}
//                 <span className="sidebar-nav-label sidebar-label nav-label">
//                   {item.label}
//                 </span>

//                 {/* Optional Badge */}
//                 {item.badge && (
//                   <span className="sidebar-nav-badge sidebar-badge-pill accent-cyan">
//                     {item.badge}
//                   </span>
//                 )}
//               </button>
//             );
//           })}
//         </nav>

//         {/* =================================================================
//             3. INSPIRATIONAL QUOTE CARD
//             ================================================================= */}
//         <div className="sidebar-inspiration-card sidebar-quote-box sidebar-quote-card" aria-hidden="true">
//           <div className="sidebar-inspiration-bg quote-scenic-overlay" aria-hidden="true">
//             <svg viewBox="0 0 220 40" fill="none" preserveAspectRatio="none">
//               <path
//                 d="M0 40 L35 18 L75 32 L115 10 L155 26 L185 14 L220 22 L220 40 Z"
//                 fill="rgba(255,255,255,0.05)"
//               />
//               <path
//                 d="M20 40 L55 22 L95 35 L135 16 L170 30 L220 20 L220 40 Z"
//                 fill="rgba(139,92,246,0.14)"
//               />
//             </svg>
//           </div>
//           <p className="sidebar-inspiration-text sidebar-quote-text">
//             {normalizedRole === "ADMIN"
//               ? (isTamil ? "“மொழிகள் வழியாக மேலும் இணைந்த ஓர் உலகம்.”" : "“A more connected world through language.”")
//               : normalizedRole === "LINGUIST"
//               ? (isTamil ? "“மொழிகள் பாலங்களை உருவாக்குகின்றன, தடைகளை அல்ல.”" : "“Languages build bridges, not borders.”")
//               : (isTamil ? "“ஒரு புதிய மொழி ஒரு புதிய உலகம்.”" : (t.navQuote || "“A new language is a new world.”"))}
//           </p>
//         </div>

//         {/* =================================================================
//             4. THEME TOGGLE & AUTHENTICATED USER PROFILE
//             ================================================================= */}
//         <div className="sidebar-bottom-section sidebar-footer admin-sidebar-footer">
//           {/* Light / Dark Mode Toggle */}
//           <div className="sidebar-theme-wrapper sidebar-theme-row">
//             <div className="sidebar-theme-card">
//               <span className="sidebar-theme-label theme-switch-indicator">
//                 <span className="sidebar-theme-icon">{theme === "dark" ? "🌙" : "☀️"}</span>
//                 <span>{theme === "dark" ? (t.navThemeDark || (isTamil ? "இருண்ட தீம்" : "Dark Theme")) : (t.navThemeLight || (isTamil ? "வெளிச்ச தீம்" : "Light Theme"))}</span>
//               </span>
//               <button
//                 type="button"
//                 className={`sidebar-theme-toggle-pill theme-switch-pill ${theme}`}
//                 onClick={handleToggleTheme}
//                 aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
//                 title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
//               >
//                 <span className="sidebar-theme-toggle-knob theme-switch-knob" />
//               </button>
//             </div>
//           </div>

//           {/* Actual Logged-In User Profile Card */}
//           <div className="sidebar-profile-card profile-card admin-user-profile-strip">
//             <div className="sidebar-avatar-circle navbar-avatar admin-avatar-orb">
//               {avatarLetter}
//             </div>

//             <div className="sidebar-profile-text sidebar-profile-info admin-profile-names">
//               <span className="sidebar-profile-username sidebar-username admin-profile-name" title={formattedUsername}>
//                 {formattedUsername}
//               </span>
//               <span className="sidebar-profile-role sidebar-role-pill admin-profile-role-badge">
//                 {roleDisplayLabel}
//               </span>
//             </div>

//             {/* Logout Button */}
//             <button
//               type="button"
//               className="sidebar-logout-btn admin-logout-mini-btn"
//               onClick={handleLogout}
//               title={t.navLogout || (isTamil ? "வெளியேறு" : "Logout")}
//               aria-label={t.navLogout || (isTamil ? "வெளியேறு" : "Logout")}
//             >
//               <svg
//                 width="16"
//                 height="16"
//                 viewBox="0 0 24 24"
//                 fill="none"
//                 stroke="currentColor"
//                 strokeWidth="2"
//                 strokeLinecap="round"
//                 strokeLinejoin="round"
//               >
//                 <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
//                 <polyline points="16 17 21 12 16 7" />
//                 <line x1="21" y1="12" x2="9" y2="12" />
//               </svg>
//             </button>
//           </div>
//         </div>
//       </aside>

//       {/* Mobile Drawer Backdrop */}
//       {mobileOpen && (
//         <div
//           className="sidebar-backdrop-overlay sidebar-backdrop"
//           onClick={onCloseMobile}
//           aria-hidden="true"
//         />
//       )}
//     </>
//   );
// }



import React, { useState, useEffect, useMemo } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { useLanguage } from "../../utils/translations";
import "./Sidebar.css";

// Navigation configurations strictly adhering to prompt specifications
const NAV_CONFIGS = {
  LEARNER: [
    { id: "dashboard", label: "Dashboard", path: "/dashboard", icon: "dashboard" },
    { id: "decks", label: "My Decks", path: "/decks", icon: "decks" },
    { id: "study", label: "Study", path: "/study", icon: "study", badge: "Active" },
    { id: "progress", label: "Progress", path: "/dashboard/progress", icon: "progress" },
    { id: "analytics", label: "Analytics", path: "/dashboard/analytics", icon: "analytics" },
    { id: "languages", label: "Languages", path: "/languages", icon: "languages" },
    { id: "settings", label: "Settings", icon: "settings" },
  ],
  LINGUIST: [
    { id: "dashboard", label: "Dashboard", path: "/dashboard", icon: "dashboard" },
    { id: "languages", label: "My Languages", path: "/languages", icon: "languages" },
    { id: "decks", label: "My Decks", path: "/decks", icon: "decks" },
    { id: "flashcards", label: "Flashcards", path: "/flashcards", icon: "flashcards" },
    { id: "analytics", label: "Learner Analytics", path: "/linguist/analytics", icon: "analytics" },
  ],
  ADMIN: [
    { id: "dashboard", label: "Dashboard", icon: "dashboard" },
    { id: "users", label: "User Management", icon: "users" },
    { id: "languages", label: "Languages", icon: "languages" },
    { id: "decks", label: "My Decks", icon: "decks" },
    { id: "linguists", label: "Linguists", icon: "linguists" },
    { id: "analytics", label: "Analytics", icon: "analytics" },
    { id: "reports", label: "Reports", icon: "reports" },
    { id: "settings", label: "System Settings", icon: "settings" },
  ],
};

// Line Icon Renderer: Elegant, consistent modern stroke line icons (20-22px)
function renderNavIcon(iconType) {
  switch (iconType) {
    case "dashboard":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="14" width="7" height="7" rx="1.5" />
          <rect x="3" y="14" width="7" height="7" rx="1.5" />
        </svg>
      );
    case "study":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="5 3 19 12 5 21 5 3" />
        </svg>
      );
    case "decks":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
          <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
        </svg>
      );
    case "progress":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <line x1="18" y1="20" x2="18" y2="10" />
          <line x1="12" y1="20" x2="12" y2="4" />
          <line x1="6" y1="20" x2="6" y2="14" />
        </svg>
      );
    case "languages":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" />
          <line x1="2" y1="12" x2="22" y2="12" />
          <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
        </svg>
      );
    case "analytics":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
        </svg>
      );
    case "settings":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="3" />
          <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
        </svg>
      );
    case "flashcards":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="12 2 2 7 12 12 22 7 12 2" />
          <polyline points="2 17 12 22 22 17" />
          <polyline points="2 12 12 17 22 12" />
        </svg>
      );
    case "library":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
        </svg>
      );
    case "messages":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        </svg>
      );
    case "users":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      );
    case "linguists":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
          <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
        </svg>
      );
    case "reports":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
          <line x1="16" y1="13" x2="8" y2="13" />
          <line x1="16" y1="17" x2="8" y2="17" />
          <polyline points="10 9 9 9 8 9" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" />
        </svg>
      );
  }
}

/**
 * Reusable Common Premium Dark Glassmorphic Left Sidebar
 * Used across:
 * 1. Learner Dashboard
 * 2. Linguist Dashboard
 * 3. Admin Dashboard
 */
export default function Sidebar({
  role: propRole,
  activeNav,
  onNavClick,
  mobileOpen = false,
  onCloseMobile,
  onSettingsClick,
  onLogout,
  onToggleTheme,
  theme: propTheme,
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();

  // Retrieve authenticated state dynamically from Redux and localStorage
  const reduxUser = useSelector((state) => state.auth?.user);
  const selectedDeck = useSelector(
    (state) => state.decks?.selectedDeck || state.deck?.selectedDeck
  );
  const currentDeckId =
    selectedDeck?.id || localStorage.getItem("selectedDeckId");

  let storedUser = null;
  try {
    const raw = localStorage.getItem("user");
    if (raw) storedUser = JSON.parse(raw);
  } catch (e) {
    storedUser = null;
  }

  // Determine active authenticated role
  const resolvedRole = (
    propRole ||
    reduxUser?.role ||
    storedUser?.role ||
    localStorage.getItem("role") ||
    localStorage.getItem("langloop_role") ||
    "LEARNER"
  ).toUpperCase();

  const isLinguist = resolvedRole.includes("LINGUIST");
  const isAdmin = resolvedRole.includes("ADMIN");
  const normalizedRole = isAdmin ? "ADMIN" : isLinguist ? "LINGUIST" : "LEARNER";

  // Authenticated display name
  const rawUsername =
    reduxUser?.fullName ||
    reduxUser?.name ||
    reduxUser?.username ||
    storedUser?.fullName ||
    storedUser?.name ||
    storedUser?.username ||
    localStorage.getItem("username") ||
    (normalizedRole === "ADMIN" ? "Administrator" : normalizedRole === "LINGUIST" ? "Linguist" : "Learner");

  const formattedUsername = rawUsername.charAt(0).toUpperCase() + rawUsername.slice(1);
  const avatarLetter = formattedUsername.charAt(0).toUpperCase();

  // UI Localization
  const { t, isTamil } = useLanguage();

  // Role display label
  const roleDisplayLabel =
    normalizedRole === "ADMIN"
      ? (isTamil ? "நிர்வாகி" : "ADMIN")
      : normalizedRole === "LINGUIST"
      ? (isTamil ? "மொழி ஆசிரியர்" : "LINGUIST")
      : (isTamil ? "கற்பவர்" : "LEARNER");

  // Theme Management
  const [themeState, setThemeState] = useState(() => {
    return localStorage.getItem("langloop_theme") || "dark";
  });
  const theme = propTheme || themeState;

  const handleToggleTheme = () => {
    if (onToggleTheme) {
      onToggleTheme();
    } else {
      const nextTheme = theme === "dark" ? "light" : "dark";
      setThemeState(nextTheme);
      localStorage.setItem("langloop_theme", nextTheme);
      document.documentElement.setAttribute("data-theme", nextTheme);
    }
  };

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  // Logout Handler
  const handleLogout = () => {
    if (onLogout) {
      onLogout();
      return;
    }
    if (onCloseMobile) onCloseMobile();
    localStorage.removeItem("token");
    localStorage.removeItem("langloop_token");
    localStorage.removeItem("user");
    localStorage.removeItem("username");
    localStorage.removeItem("role");
    localStorage.removeItem("langloop_role");

    try {
      dispatch({ type: "auth/logout" });
    } catch (e) {}

    navigate("/login");
  };

  // Nav Items based on role (dynamically localized)
  const navItems = useMemo(() => {
    const baseItems = NAV_CONFIGS[normalizedRole] || NAV_CONFIGS.LEARNER;

    return baseItems.map((item) => {
      let label = item.label;
      let badge = item.badge;
      if (item.id === "dashboard") label = t.navDashboard || (isTamil ? "டேஷ்போர்டு" : item.label);
      if (item.id === "decks") label = t.navDecks || (isTamil ? "எனது தொகுப்புகள்" : item.label);
      if (item.id === "study") {
        label = t.navStudy || (isTamil ? "படிப்பு" : item.label);
        badge = t.navStudyActive || (isTamil ? "செயலில்" : item.badge);
      }
      if (item.id === "progress") label = t.navProgress || (isTamil ? "முன்னேற்றம்" : item.label);
      if (item.id === "analytics") {
        label = normalizedRole === "LINGUIST"
          ? (t.learnerEngagement || (isTamil ? "கற்றவர் பகுப்பாய்வு" : item.label))
          : (t.navAnalytics || (isTamil ? "பகுப்பாய்வு" : item.label));
      }
      if (item.id === "languages") {
        label = normalizedRole === "LINGUIST"
          ? (t.myLanguages || (isTamil ? "எனது மொழிகள்" : item.label))
          : (t.navLanguages || (isTamil ? "மொழிகள்" : item.label));
      }
      if (item.id === "users") label = t.navUserManagement || (isTamil ? "பயனர் மேலாண்மை" : item.label);
      if (item.id === "linguists") label = t.navLinguists || (isTamil ? "மொழி ஆசிரியர்கள்" : item.label);
      if (item.id === "reports") label = t.navReports || (isTamil ? "அறிக்கைகள்" : item.label);
      if (item.id === "flashcards") label = t.navFlashcards || (isTamil ? "ஃப்ளாஷ்கார்டுகள்" : item.label);
      return { ...item, label, badge };
    });
  }, [normalizedRole, t, isTamil]);

  // Active status check
  const checkIsActive = (item) => {
    if (activeNav) {
      if (item.id === activeNav) return true;
      if (item.id === "profile_settings" && (activeNav === "feedback" || activeNav === "settings")) return true;
      if (item.id === "settings" && activeNav === "settings") return true;
      if (item.id === "dashboard" && activeNav === "dashboard") return true;
    }

    if (normalizedRole === "LEARNER") {
      if (item.id === "dashboard") {
        return location.pathname === "/dashboard" && !location.hash;
      }
      if (item.id === "study") {
        return location.pathname.startsWith("/study");
      }
      if (item.id === "decks") {
        return location.pathname.startsWith("/decks") && !location.pathname.includes("/decks/create");
      }
      if (item.id === "progress") {
        return (
          location.pathname === "/dashboard/progress" ||
          location.pathname === "/progress"
        );
      }
      if (item.id === "languages") {
        return location.pathname.startsWith("/languages");
      }
      if (item.id === "analytics") {
        return (
          location.pathname === "/dashboard/analytics" ||
          location.pathname === "/analytics" ||
          (location.pathname === "/dashboard" && location.hash === "#analytics")
        );
      }
      if (item.id === "settings") {
        return activeNav === "settings";
      }
    }

    if (normalizedRole === "LINGUIST") {
      if (item.id === "dashboard") {
        return (activeNav === "dashboard" || (!activeNav && location.pathname === "/dashboard"));
      }
      if (item.id === "languages") {
        return activeNav === "languages" || location.pathname.startsWith("/languages");
      }
      if (item.id === "decks") {
        return activeNav === "decks" || (location.pathname === "/decks" && !activeNav);
      }
      if (item.id === "flashcards") {
        return activeNav === "flashcards" || location.pathname.startsWith("/flashcards") || location.pathname.startsWith("/linguist/flashcards");
      }
      if (item.id === "analytics") {
        return (
          activeNav === "analytics" ||
          location.pathname.startsWith("/linguist/analytics") ||
          (location.pathname === "/analytics" && !activeNav)
        );
      }
    }

    if (normalizedRole === "ADMIN") {
      if (item.id === "dashboard") {
        return (activeNav === "dashboard" || (!activeNav && location.pathname === "/dashboard"));
      }
      if (item.id === "users") {
        return (
          activeNav === "users" ||
          location.pathname === "/admin/users" ||
          location.pathname === "/users"
        );
      }
      if (item.id === "languages") {
        return (
          activeNav === "languages" ||
          location.pathname === "/admin/languages"
        );
      }
      if (item.id === "decks") {
        return (
          activeNav === "decks" ||
          location.pathname === "/admin/decks"
        );
      }
      if (item.id === "linguists") {
        return (
          activeNav === "linguists" ||
          location.pathname === "/admin/linguists" ||
          location.pathname === "/linguists"
        );
      }
      if (item.id === "analytics") {
        return (
          activeNav === "analytics" ||
          location.pathname === "/admin/analytics" ||
          location.pathname === "/analytics"
        );
      }
      if (item.id === "reports") {
        return (
          activeNav === "reports" ||
          location.pathname === "/admin/reports" ||
          location.pathname === "/reports"
        );
      }
      return activeNav === item.id;
    }

    return false;
  };

  // Nav item click handler
  const handleItemClick = (item) => {
    if (onCloseMobile) onCloseMobile();

    if (onNavClick) {
      onNavClick(item.id, item);
      return;
    }

    // Default route navigation
    if (normalizedRole === "LEARNER") {
      if (item.id === "dashboard") {
        navigate("/dashboard");
      } else if (item.id === "study") {
        navigate(currentDeckId ? `/study/${currentDeckId}` : "/study");
      } else if (item.id === "decks") {
        navigate("/decks");
      } else if (item.id === "progress") {
        navigate("/dashboard/progress");
      } else if (item.id === "languages") {
        navigate("/languages");
      } else if (item.id === "analytics") {
        navigate("/dashboard/analytics");
      } else if (item.id === "settings") {
        if (onSettingsClick) onSettingsClick();
        else navigate("/dashboard");
      }
    } else if (normalizedRole === "LINGUIST") {
      if (item.id === "dashboard") {
        navigate("/dashboard");
      } else if (item.id === "languages") {
        navigate("/languages");
      } else if (item.id === "decks") {
        navigate("/decks");
      } else if (item.id === "flashcards") {
        navigate("/flashcards");
      } else if (item.id === "analytics") {
        navigate("/linguist/analytics");
      } else {
        navigate("/dashboard");
      }
    } else if (normalizedRole === "ADMIN") {
      if (item.id === "users") {
        navigate("/admin/users");
      } else if (item.id === "languages") {
        navigate("/admin/languages");
      } else if (item.id === "decks") {
        navigate("/admin/decks");
      } else if (item.id === "linguists") {
        navigate("/admin/linguists");
      } else if (item.id === "analytics") {
        navigate("/admin/analytics");
      } else if (item.id === "dashboard") {
        navigate("/dashboard");
      } else {
        navigate("/dashboard");
      }
    }
  };

  return (
    <>
      {/* Reusable Premium Glassmorphic Left Sidebar */}
      <aside
        className={`langloop-premium-sidebar app-sidebar linguist-sidebar admin-sidebar ${mobileOpen ? "mobile-open" : ""}`}
        aria-label="Main Navigation"
      >
        {/* Ambient Backlight Glows */}
        <div className="sidebar-ambient-light" aria-hidden="true" />
        <div className="sidebar-ambient-light-bottom" aria-hidden="true" />

        {/* =================================================================
            1. SIDEBAR HEADER / EXACT SAME BRANDING ACROSS ALL ROLES
            ================================================================= */}
        <div className="sidebar-brand-wrapper">
          <Link
            to="/dashboard"
            className="sidebar-brand-link navbar-brand"
            onClick={onCloseMobile}
            aria-label="LangLoop Home"
          >
            {/* LangLoop Premium Gradient Loop Logo */}
            <div className="sidebar-logo-container brand-logo-container brand-logo-glow" aria-hidden="true">
              <svg
                className="sidebar-logo-svg brand-loop-svg"
                viewBox="0 0 36 36"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M10 13.5C7.23858 13.5 5 15.7386 5 18.5C5 21.2614 7.23858 23.5 10 23.5C13.2 23.5 15.6 21.1 18 18C20.4 14.9 22.8 12.5 26 12.5C28.7614 12.5 31 14.7386 31 17.5C31 20.2614 28.7614 22.5 26 22.5C22.8 22.5 20.4 20.1 18 17"
                  stroke="url(#premiumSharedLoopGrad)"
                  strokeWidth="3.6"
                  strokeLinecap="round"
                />
                <circle cx="26" cy="12.5" r="2.2" fill="#38BDF8" />
                <circle cx="10" cy="23.5" r="2.2" fill="#8B5CF6" />
                <defs>
                  <linearGradient
                    id="premiumSharedLoopGrad"
                    x1="5"
                    y1="12.5"
                    x2="31"
                    y2="23.5"
                    gradientUnits="userSpaceOnUse"
                  >
                    <stop stopColor="#4F7CFF" />
                    <stop offset="0.48" stopColor="#8B5CF6" />
                    <stop offset="1" stopColor="#38BDF8" />
                  </linearGradient>
                </defs>
              </svg>
            </div>

            {/* Brand Title & Uniform Tagline */}
            <div className="sidebar-brand-info brand-text-container">
              <span className="sidebar-brand-title langloop-name brand-title admin-brand-name">
                LangLoop
              </span>
              <span className="sidebar-brand-tagline brand-tagline admin-brand-tagline">
                LEARN &nbsp;PRACTICE &nbsp;GROW
              </span>
            </div>
          </Link>

          {/* Mobile Close Button */}
          <button
            type="button"
            className="sidebar-close-btn sidebar-mobile-close"
            onClick={onCloseMobile}
            aria-label="Close menu"
          >
            ✕
          </button>
        </div>

        {/* Role Portal Indicator Strip */}
        <div className="sidebar-role-indicator-pill">
          <div className="sidebar-role-indicator-left">
            <span
              className={`sidebar-role-dot ${
                normalizedRole === "ADMIN"
                  ? "admin"
                  : normalizedRole === "LINGUIST"
                  ? "linguist"
                  : "learner"
              }`}
            />
            <span className="sidebar-role-label">
              {normalizedRole === "ADMIN"
                ? (isTamil ? "நிர்வாகக் கட்டுப்பாட்டு மையம்" : "ADMIN CONSOLE")
                : normalizedRole === "LINGUIST"
                ? (isTamil ? "மொழி ஆசிரியர் தளம்" : "LINGUIST PORTAL")
                : (isTamil ? "கற்பவர் தளம்" : (t.navLearnerSpace || "LEARNER SPACE"))}
            </span>
          </div>
          <span className="sidebar-role-tag">PRO</span>
        </div>

        {/* =================================================================
            2. ROLE-SPECIFIC NAVIGATION ITEMS
            ================================================================= */}
        <nav className="sidebar-nav-container sidebar-nav admin-nav-menu" aria-label="Sidebar Menu">
          {navItems.map((item, index) => {
            const isActive = checkIsActive(item);

            return (
              <button
                key={item.id}
                type="button"
                className={`sidebar-nav-btn sidebar-nav-item nav-link-btn admin-nav-item navbar-link ${
                  isActive ? "active" : ""
                }`}
                onClick={() => handleItemClick(item)}
                aria-label={item.label}
                aria-current={isActive ? "page" : undefined}
                style={{ animationDelay: `${index * 35}ms` }}
              >
                {/* Thin Glowing Left Active Indicator */}
                <span className="sidebar-nav-active-bar sidebar-item-indicator admin-active-strip nav-active-pill" />

                {/* Line Icon */}
                <span className="sidebar-nav-icon sidebar-icon nav-icon admin-nav-icon">
                  {renderNavIcon(item.icon)}
                </span>

                {/* Label */}
                <span className="sidebar-nav-label sidebar-label nav-label">
                  {item.label}
                </span>

                {/* Optional Badge */}
                {item.badge && (
                  <span className="sidebar-nav-badge sidebar-badge-pill accent-cyan">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* =================================================================
            3. INSPIRATIONAL QUOTE CARD
            ================================================================= */}
        <div className="sidebar-inspiration-card sidebar-quote-box sidebar-quote-card" aria-hidden="true">
          <div className="sidebar-inspiration-bg quote-scenic-overlay" aria-hidden="true">
            <svg viewBox="0 0 220 40" fill="none" preserveAspectRatio="none">
              <path
                d="M0 40 L35 18 L75 32 L115 10 L155 26 L185 14 L220 22 L220 40 Z"
                fill="rgba(255,255,255,0.05)"
              />
              <path
                d="M20 40 L55 22 L95 35 L135 16 L170 30 L220 20 L220 40 Z"
                fill="rgba(139,92,246,0.14)"
              />
            </svg>
          </div>
          <p className="sidebar-inspiration-text sidebar-quote-text">
            {normalizedRole === "ADMIN"
              ? (isTamil ? "“மொழிகள் வழியாக மேலும் இணைந்த ஓர் உலகம்.”" : "“A more connected world through language.”")
              : normalizedRole === "LINGUIST"
              ? (isTamil ? "“மொழிகள் பாலங்களை உருவாக்குகின்றன, தடைகளை அல்ல.”" : "“Languages build bridges, not borders.”")
              : (isTamil ? "“ஒரு புதிய மொழி ஒரு புதிய உலகம்.”" : (t.navQuote || "“A new language is a new world.”"))}
          </p>
        </div>

        {/* =================================================================
            4. THEME TOGGLE & AUTHENTICATED USER PROFILE
            ================================================================= */}
        <div className="sidebar-bottom-section sidebar-footer admin-sidebar-footer">
          {/* Light / Dark Mode Toggle */}
          <div className="sidebar-theme-wrapper sidebar-theme-row">
            <div className="sidebar-theme-card">
              <span className="sidebar-theme-label theme-switch-indicator">
                <span className="sidebar-theme-icon">{theme === "dark" ? "🌙" : "☀️"}</span>
                <span>{theme === "dark" ? (t.navThemeDark || (isTamil ? "இருண்ட தீம்" : "Dark Theme")) : (t.navThemeLight || (isTamil ? "வெளிச்ச தீம்" : "Light Theme"))}</span>
              </span>
              <button
                type="button"
                className={`sidebar-theme-toggle-pill theme-switch-pill ${theme}`}
                onClick={handleToggleTheme}
                aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
                title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
              >
                <span className="sidebar-theme-toggle-knob theme-switch-knob" />
              </button>
            </div>
          </div>

          {/* Actual Logged-In User Profile Card */}
          <div className="sidebar-profile-card profile-card admin-user-profile-strip">
            <div className="sidebar-avatar-circle navbar-avatar admin-avatar-orb">
              {avatarLetter}
            </div>

            <div className="sidebar-profile-text sidebar-profile-info admin-profile-names">
              <span className="sidebar-profile-username sidebar-username admin-profile-name" title={formattedUsername}>
                {formattedUsername}
              </span>
              <span className="sidebar-profile-role sidebar-role-pill admin-profile-role-badge">
                {roleDisplayLabel}
              </span>
            </div>

            {/* Logout Button */}
            <button
              type="button"
              className="sidebar-logout-btn admin-logout-mini-btn"
              onClick={handleLogout}
              title={t.navLogout || (isTamil ? "வெளியேறு" : "Logout")}
              aria-label={t.navLogout || (isTamil ? "வெளியேறு" : "Logout")}
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" y1="12" x2="9" y2="12" />
              </svg>
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer Backdrop */}
      {mobileOpen && (
        <div
          className="sidebar-backdrop-overlay sidebar-backdrop"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}
    </>
  );
}
