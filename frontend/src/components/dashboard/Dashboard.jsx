
// import React, { useEffect, useState } from "react";
// import { useNavigate } from "react-router-dom";
// import Navbar from "../layout/Navbar";

// import api from "../../services/api";

// function Dashboard() {
//   const navigate = useNavigate();

//   const [username, setUsername] = useState("User");
//   const [stats, setStats] = useState({
//     totalDecks: 0,
//     masteredCards: 0,
//     dailyStreak: 0,
//   });

//   useEffect(() => {
//     // Get logged-in username
//     const storedUser = localStorage.getItem("user");

//     if (storedUser) {
//       try {
//         const user = JSON.parse(storedUser);

//         setUsername(
//           user.username ||
//           user.fullName ||
//           user.name ||
//           "User"
//         );
//       } catch (error) {
//         console.error("Could not read stored user:", error);
//       }
//     }

//     // Get username saved during login
//     const storedUsername = localStorage.getItem("username");

//     if (storedUsername) {
//       setUsername(storedUsername);
//     }

//     loadDashboardData();
//   }, []);

//   const loadDashboardData = async () => {
//     try {
//       const response = await api.get("/decks");

//       const decks = Array.isArray(response.data)
//         ? response.data
//         : response.data?.decks || [];

//       setStats((previous) => ({
//         ...previous,
//         totalDecks: decks.length,
//       }));
//     } catch (error) {
//       console.log("Dashboard data could not be loaded.");
//     }
//   };

//   const handleStartSession = () => {
//     navigate("/study");
//   };

//   return (
//     <div className="dashboard-page">
//       <Navbar />

//       <main className="dashboard-container">

//         {/* Welcome Section */}
//         <section className="dashboard-welcome">
//           <h1>Hello, {username}!</h1>
//           <p>Welcome back to your language journey.</p>
//         </section>

//         {/* Statistics */}
//         <section className="dashboard-stats">

//           <div className="dashboard-stat-card stat-blue">
//             <span className="stat-label">Total Decks</span>
//             <strong className="stat-value">
//               {stats.totalDecks}
//             </strong>
//           </div>

//           <div className="dashboard-stat-card stat-green">
//             <span className="stat-label">Mastered Cards</span>
//             <strong className="stat-value">
//               {stats.masteredCards}
//             </strong>
//           </div>

//           <div className="dashboard-stat-card stat-yellow">
//             <span className="stat-label">Daily Streak</span>
//             <strong className="stat-value">
//               {stats.dailyStreak} Days
//             </strong>
//           </div>

//         </section>

//         {/* Ready to Study */}
//         <section className="ready-study-section">
//           <h2>Ready to study?</h2>

//           <p>
//             You have 0 cards waiting for review.
//           </p>

//           <button
//             type="button"
//             className="start-session-button"
//             onClick={handleStartSession}
//           >
//             Start Session
//           </button>
//         </section>

//       </main>
//     </div>
//   );
// }

// export default Dashboard;

import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";

function Dashboard() {
  const navigate = useNavigate();

  const [username, setUsername] = useState("User");

  const [stats, setStats] = useState({
    totalDecks: 0,
    masteredCards: 0,
    dailyStreak: 0,
  });

  useEffect(() => {
    const storedUser = localStorage.getItem("user");

    if (storedUser) {
      try {
        const user = JSON.parse(storedUser);

        setUsername(
          user.username ||
            user.fullName ||
            user.name ||
            "User"
        );
      } catch (error) {
        console.error("Could not read stored user:", error);
      }
    }

    const storedUsername = localStorage.getItem("username");

    if (storedUsername) {
      setUsername(storedUsername);
    }

    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const response = await api.get("/decks");

      const decks = Array.isArray(response.data)
        ? response.data
        : response.data?.decks || [];

      setStats((previous) => ({
        ...previous,
        totalDecks: decks.length,
      }));
    } catch (error) {
      console.log("Dashboard data could not be loaded.");
    }
  };

  const handleStartSession = () => {
    navigate("/study");
  };

  return (
    <main className="dashboard-page">
      <div className="dashboard-container">

        {/* Welcome */}
        <section className="dashboard-welcome">
          <h1>Hello, {username}!</h1>
          <p>
            Welcome back to your language journey.
          </p>
        </section>

        {/* Statistics */}
        <section className="dashboard-stats">

          <div className="dashboard-stat-card">
            <span className="stat-label">
              Total Decks
            </span>

            <strong className="stat-value">
              {stats.totalDecks}
            </strong>
          </div>

          <div className="dashboard-stat-card">
            <span className="stat-label">
              Mastered Cards
            </span>

            <strong className="stat-value">
              {stats.masteredCards}
            </strong>
          </div>

          <div className="dashboard-stat-card">
            <span className="stat-label">
              Daily Streak
            </span>

            <strong className="stat-value">
              {stats.dailyStreak} Days
            </strong>
          </div>

        </section>

        {/* Study Section */}
        <section className="ready-study-section">
          <h2>Ready to study?</h2>

          <p>
            You have 0 cards waiting for review.
          </p>

          <button
            type="button"
            className="start-session-button"
            onClick={handleStartSession}
          >
            Start Session
          </button>
        </section>

      </div>
    </main>
  );
}

export default Dashboard;