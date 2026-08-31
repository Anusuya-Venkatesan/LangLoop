import React from "react";
import { useSelector } from "react-redux";

function Dashboard() {
  const decks = useSelector((state) => state.deck?.decks || []);

  const totalDecks = decks.length;

  const totalFlashcards = decks.reduce((total, deck) => {
    if (Array.isArray(deck.flashcards)) {
      return total + deck.flashcards.length;
    }

    return total;
  }, 0);

  const completedSessions = 0;
  const retentionScore = 0;

  return (
    <div>
      <h1>Dashboard</h1>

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
    </div>
  );
}

export default Dashboard;