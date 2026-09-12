import React from "react";
import "./ProgressDashboard.css";

/**
 * ProgressDashboard: Empty User Dashboard Progress Section
 *
 * Keeps the progress container and header intact so it can be populated
 * with real progress data later. Currently renders only a clean minimal
 * empty state without any progress cards, numbers, charts, decks, or achievements.
 */
export default function ProgressDashboard({
  id = "progress-section",
  isTamil = false,
}) {
  return (
    <section className="progress-dashboard-section" id={id}>
      <div id="progress" className="progress-anchor" />

      {/* Progress Main Header */}
      <div className="progress-main-header">
        <div className="progress-header-left">
          <span className="progress-badge-tag">
            <span className="progress-badge-dot" />
            {isTamil ? "கற்றல் முன்னேற்றம்" : "PROGRESS"}
          </span>
          <h2 className="progress-section-title">
            {isTamil ? "முன்னேற்றம்" : "Progress"}
          </h2>
          <p className="progress-section-subtitle">
            {isTamil
              ? "நீங்கள் என்ன கற்றுக்கொண்டீர்கள், எவ்வளவு முடித்துள்ளீர்கள், மற்றும் உங்கள் தற்போதைய கற்றல் செயல்பாடு ஆகியவற்றைக் கண்காணிக்கவும்."
              : "Track what you learned, how much you completed, and your current learning activity."}
          </p>
        </div>
      </div>

      {/* Clean Minimal Empty State */}
      <div className="progress-glass-panel progress-empty-card">
        <div className="progress-empty-inner">
          <p className="progress-empty-text">
            {isTamil
              ? "முன்னேற்றத் தரவு எதுவும் இதுவரை கிடைக்கவில்லை."
              : "No progress data available yet."}
          </p>
        </div>
      </div>
    </section>
  );
}
