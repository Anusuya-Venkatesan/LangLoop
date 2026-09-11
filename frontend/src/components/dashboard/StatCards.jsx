import React from "react";

function StatCards({ decks = [], stats = {}, completedSessions: propCompleted, retentionScore: propRetention }) {
  const totalDecks = stats.totalDecks !== undefined ? stats.totalDecks : decks.length;

  const totalFlashcards = stats.totalFlashcards !== undefined ? stats.totalFlashcards : decks.reduce((total, deck) => {
    return total + (Array.isArray(deck.flashcards) ? deck.flashcards.length : 0);
  }, 0);

  const completedSessions = propCompleted !== undefined ? propCompleted : (stats.completedSessions ?? 0);
  const retentionScore = propRetention !== undefined ? propRetention : (stats.retentionScore ?? 0);

  return (
    <div className="stat-cards-wrapper dashboard-stats-grid">
      <div className="stat-card stat-blue">
        <h3>Total Decks</h3>
        <p className="stat-metric">{totalDecks}</p>
      </div>

      <div className="stat-card stat-violet">
        <h3>Total Flashcards</h3>
        <p className="stat-metric">{totalFlashcards}</p>
      </div>

      <div className="stat-card stat-orange">
        <h3>Completed Sessions</h3>
        <p className="stat-metric">{completedSessions}</p>
      </div>

      <div className="stat-card stat-cyan">
        <h3>Retention Score</h3>
        <p className="stat-metric">{retentionScore}</p>
      </div>
    </div>
  );
}

export default StatCards;