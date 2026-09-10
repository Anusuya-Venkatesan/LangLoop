import React from "react";

function StatCards({ decks = [], stats = {}, completedSessions: propCompleted, retentionScore: propRetention }) {
  const totalDecks = stats.totalDecks !== undefined ? stats.totalDecks : decks.length;

  const totalFlashcards = stats.totalFlashcards !== undefined ? stats.totalFlashcards : decks.reduce((total, deck) => {
    return total + (Array.isArray(deck.flashcards) ? deck.flashcards.length : 0);
  }, 0);

  const completedSessions = propCompleted !== undefined ? propCompleted : (stats.completedSessions ?? 0);
  const retentionScore = propRetention !== undefined ? propRetention : (stats.retentionScore ?? 0);

  return (
    <div>
      <div>
        <h3>Total Decks</h3>
        <p>{totalDecks}</p>
      </div>

      <div>
        <h3>Total Flashcards</h3>
        <p>{totalFlashcards}</p>
      </div>

      <div>
        <h3>Completed Sessions</h3>
        <p>{completedSessions}</p>
      </div>

      <div>
        <h3>Retention Score</h3>
        <p>{retentionScore}</p>
      </div>
    </div>
  );
}

export default StatCards;