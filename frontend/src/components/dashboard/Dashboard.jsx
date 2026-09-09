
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

  const handleViewDecks = () => {
    navigate("/decks");
  };

  return (
    <main className="dashboard-page">
      <div className="dashboard-container">

        {/* =====================================================
            HERO SECTION
        ===================================================== */}

        <section className="dashboard-hero">

          <div className="dashboard-hero-content">

            <span className="dashboard-eyebrow">
              LANGLOOP · LANGUAGE LEARNING
            </span>

            <h1>
              Empower your future
              <br />
              with a new language.
            </h1>

            <p>
              Build your vocabulary, practice regularly,
              and track your progress with personalized
              language learning decks.
            </p>

            <div className="dashboard-hero-actions">

              <button
                type="button"
                className="dashboard-primary-button"
                onClick={handleStartSession}
              >
                Start Learning
              </button>

              <button
                type="button"
                className="dashboard-demo-button"
                onClick={handleViewDecks}
              >
                <span className="dashboard-play-icon">
                  →
                </span>
                View My Decks
              </button>

            </div>

          </div>


          {/* =================================================
              PROGRESS CARD
          ================================================= */}

          <div className="dashboard-progress-card">

            <div className="dashboard-progress-header">
              <div>
                <span className="dashboard-card-label">
                  PROGRESS STATISTICS
                </span>

                <h2>
                  {stats.totalDecks > 0 ? "70%" : "0%"}
                </h2>
              </div>

              <span className="dashboard-progress-small">
                Total
                <br />
                activity
              </span>
            </div>


            <div className="dashboard-progress-bars">

              <div className="dashboard-progress-bar">
                <span
                  className="dashboard-progress-fill purple"
                  style={{ width: "70%" }}
                />
              </div>

              <div className="dashboard-progress-bar">
                <span
                  className="dashboard-progress-fill blue"
                  style={{ width: "45%" }}
                />
              </div>

              <div className="dashboard-progress-bar">
                <span
                  className="dashboard-progress-fill orange"
                  style={{ width: "56%" }}
                />
              </div>

            </div>


            <div className="dashboard-progress-percentages">
              <span>30%</span>
              <span>45%</span>
              <span>56%</span>
            </div>


            <div className="dashboard-mini-stats">

              <div className="dashboard-mini-stat">

                <div className="dashboard-mini-icon purple">
                  ✓
                </div>

                <strong>
                  {stats.totalDecks}
                </strong>

                <span>
                  Lessons
                </span>

                <small>
                  In progress
                </small>

              </div>


              <div className="dashboard-mini-stat">

                <div className="dashboard-mini-icon blue">
                  ✓
                </div>

                <strong>
                  {stats.masteredCards}
                </strong>

                <span>
                  Lessons
                </span>

                <small>
                  Complete
                </small>

              </div>


              <div className="dashboard-mini-stat">

                <div className="dashboard-mini-icon orange">
                  ★
                </div>

                <strong>
                  {stats.dailyStreak}
                </strong>

                <span>
                  Lessons
                </span>

                <small>
                  Up coming
                </small>

              </div>

            </div>

          </div>

        </section>


        {/* =====================================================
            STATISTICS
        ===================================================== */}

        <section className="dashboard-stats">

          <div className="dashboard-stat-card">

            <div className="dashboard-stat-icon purple">
              📚
            </div>

            <div>
              <span className="stat-label">
                Total Decks
              </span>

              <strong className="stat-value">
                {stats.totalDecks}
              </strong>
            </div>

          </div>


          <div className="dashboard-stat-card">

            <div className="dashboard-stat-icon blue">
              ✓
            </div>

            <div>
              <span className="stat-label">
                Mastered Cards
              </span>

              <strong className="stat-value">
                {stats.masteredCards}
              </strong>
            </div>

          </div>


          <div className="dashboard-stat-card">

            <div className="dashboard-stat-icon orange">
              🔥
            </div>

            <div>
              <span className="stat-label">
                Daily Streak
              </span>

              <strong className="stat-value">
                {stats.dailyStreak}
              </strong>

              <small>
                Days
              </small>
            </div>

          </div>

        </section>


        {/* =====================================================
            LOWER DASHBOARD
        ===================================================== */}

        <section className="dashboard-lower-grid">

          {/* Workload Card */}

          <div className="dashboard-workload-card">

            <div className="dashboard-section-header">

              <div>
                <h2>
                  Learning workload
                </h2>

                <p>
                  Your recent learning activity
                </p>
              </div>

              <span className="dashboard-more">
                ⋮
              </span>

            </div>


            <div className="dashboard-chart">

              <div className="dashboard-chart-y">

                <span>10</span>
                <span>8</span>
                <span>6</span>
                <span>4</span>
                <span>2</span>
                <span>0</span>

              </div>


              <div className="dashboard-chart-area">

                <div className="dashboard-chart-lines">
                  <span />
                  <span />
                  <span />
                  <span />
                  <span />
                </div>


                <div className="dashboard-bars">

                  <div className="dashboard-bar-column">
                    <div
                      className="dashboard-bar purple"
                      style={{ height: "45%" }}
                    />
                    <span>Sat</span>
                  </div>

                  <div className="dashboard-bar-column">
                    <div
                      className="dashboard-bar orange"
                      style={{ height: "65%" }}
                    />
                    <span>Sun</span>
                  </div>

                  <div className="dashboard-bar-column">
                    <div
                      className="dashboard-bar purple"
                      style={{ height: "35%" }}
                    />
                    <span>Mon</span>
                  </div>

                  <div className="dashboard-bar-column">
                    <div
                      className="dashboard-bar orange"
                      style={{ height: "80%" }}
                    />
                    <span>Tue</span>
                  </div>

                  <div className="dashboard-bar-column">
                    <div
                      className="dashboard-bar purple"
                      style={{ height: "20%" }}
                    />
                    <span>Wed</span>
                  </div>

                  <div className="dashboard-bar-column">
                    <div
                      className="dashboard-bar orange"
                      style={{ height: "60%" }}
                    />
                    <span>Thu</span>
                  </div>

                </div>

              </div>

            </div>

          </div>


          {/* Start Learning Card */}

          <div className="dashboard-learning-card">

            <span className="dashboard-learning-time">
              START LEARNING
            </span>

            <h3>
              Build your
              <br />
              vocabulary
            </h3>

            <span className="dashboard-level">
              BEGINNER
            </span>

            <div className="dashboard-learning-footer">

              <div className="dashboard-avatar">
                {username.charAt(0).toUpperCase()}
              </div>

              <div>
                <strong>
                  {username}
                </strong>

                <small>
                  Language learner
                </small>
              </div>

            </div>

          </div>


          {/* Quick Study Card */}

          <div className="dashboard-quick-card">

            <span className="dashboard-learning-time">
              QUICK STUDY
            </span>

            <h3>
              Practice
              <br />
              your cards
            </h3>

            <span className="dashboard-level blue">
              {stats.totalDecks} DECKS
            </span>

            <button
              type="button"
              className="dashboard-quick-button"
              onClick={handleStartSession}
            >
              →
            </button>

          </div>

        </section>


        {/* =====================================================
            READY TO STUDY
        ===================================================== */}

        <section className="ready-study-section">

          <div>

            <span className="ready-study-label">
              KEEP LEARNING
            </span>

            <h2>
              Ready to study?
            </h2>

            <p>
              You have 0 cards waiting for review.
              Start a session and continue your
              language learning journey.
            </p>

          </div>


          <button
            type="button"
            className="start-session-button"
            onClick={handleStartSession}
          >
            Start Session
            <span>→</span>
          </button>

        </section>

      </div>
    </main>
  );
}

export default Dashboard;