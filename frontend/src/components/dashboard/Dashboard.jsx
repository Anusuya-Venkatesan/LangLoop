import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";

function Dashboard() {
  const navigate = useNavigate();

  const [username, setUsername] = useState("User");
  const [timeframe, setTimeframe] = useState("7d");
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
        totalDecks:
          response.data?.totalDecks !== undefined
            ? response.data.totalDecks
            : decks.length,
        masteredCards:
          response.data?.masteredCards !== undefined
            ? response.data.masteredCards
            : previous.masteredCards,
        dailyStreak:
          response.data?.streak !== undefined
            ? response.data.streak
            : previous.dailyStreak,
      }));
    } catch (error) {
      console.log("Dashboard data could not be loaded.");
    }
  };

  const handleStartSession = () => {
    navigate("/study/1");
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
              <span className="eyebrow-pulse" />
              LANGLOOP · AI-POWERED PLATFORM
            </span>

            <h1>
              Empower your future
              <br />
              with a <span className="hero-gradient-text">new language.</span>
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
                <span>Start Learning</span>
                <span className="button-arrow">→</span>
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

          {/* =====================================================
              PROGRESS STATISTICS CARD
          ===================================================== */}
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
                  style={{ width: stats.totalDecks > 0 ? "70%" : "15%" }}
                />
              </div>

              <div className="dashboard-progress-bar">
                <span
                  className="dashboard-progress-fill blue"
                  style={{ width: stats.totalDecks > 0 ? "45%" : "10%" }}
                />
              </div>

              <div className="dashboard-progress-bar">
                <span
                  className="dashboard-progress-fill orange"
                  style={{ width: stats.totalDecks > 0 ? "56%" : "20%" }}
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
            <div className="stat-card-left">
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

            <span className="stat-action-arrow">→</span>
          </div>

          <div className="dashboard-stat-card">
            <div className="stat-card-left">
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

            <span className="stat-action-arrow">→</span>
          </div>

          <div className="dashboard-stat-card">
            <div className="stat-card-left">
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

            <span className="stat-action-arrow">→</span>
          </div>
        </section>

        {/* =====================================================
            LOWER DASHBOARD (LEARNING WORKLOAD & ACTION CARDS)
        ===================================================== */}
        <section className="dashboard-lower-grid">
          {/* Workload Card */}
          <div className="dashboard-workload-card">
            <div className="dashboard-section-header">
              <div>
                <h2>
                  Learning Progress
                </h2>

                <p>
                  Your recent learning activity
                </p>
              </div>

              <div className="dashboard-timeframe-wrapper">
                <select
                  className="dashboard-timeframe-selector"
                  value={timeframe}
                  onChange={(e) => setTimeframe(e.target.value)}
                  aria-label="Select timeframe"
                >
                  <option value="7d">Last 7 days</option>
                  <option value="14d">Last 14 days</option>
                  <option value="30d">Last 30 days</option>
                </select>
              </div>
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
                      data-value="4.5 hrs"
                    />
                    <span>Sat</span>
                  </div>

                  <div className="dashboard-bar-column">
                    <div
                      className="dashboard-bar orange"
                      style={{ height: "65%" }}
                      data-value="6.5 hrs"
                    />
                    <span>Sun</span>
                  </div>

                  <div className="dashboard-bar-column">
                    <div
                      className="dashboard-bar purple"
                      style={{ height: "35%" }}
                      data-value="3.5 hrs"
                    />
                    <span>Mon</span>
                  </div>

                  <div className="dashboard-bar-column">
                    <div
                      className="dashboard-bar orange"
                      style={{ height: "80%" }}
                      data-value="8.0 hrs"
                    />
                    <span>Tue</span>
                  </div>

                  <div className="dashboard-bar-column">
                    <div
                      className="dashboard-bar purple"
                      style={{ height: "20%" }}
                      data-value="2.0 hrs"
                    />
                    <span>Wed</span>
                  </div>

                  <div className="dashboard-bar-column">
                    <div
                      className="dashboard-bar orange"
                      style={{ height: "60%" }}
                      data-value="6.0 hrs"
                    />
                    <span>Thu</span>
                  </div>

                  <div className="dashboard-bar-column">
                    <div
                      className="dashboard-bar purple"
                      style={{ height: "75%" }}
                      data-value="7.5 hrs"
                    />
                    <span>Fri</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Build Your Vocabulary Action Card */}
          <div className="dashboard-learning-card">
            <span className="dashboard-learning-time">
              BUILD YOUR VOCABULARY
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
              <div className="dashboard-avatar-wrapper">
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

              <button
                type="button"
                className="dashboard-quick-button"
                onClick={handleViewDecks}
                aria-label="Build your vocabulary"
              >
                →
              </button>
            </div>
          </div>

          {/* Quick Study / Practice Your Cards Card */}
          <div className="dashboard-quick-card">
            <span className="dashboard-learning-time">
              PRACTICE YOUR CARDS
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
              aria-label="Start quick study session"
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