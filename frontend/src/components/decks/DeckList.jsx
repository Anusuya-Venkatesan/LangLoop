import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import api from "../../services/api";
import { setSelectedDeck } from "../../store/slices/deckSlice";

function DeckList() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const authUser = useSelector((state) => state.auth?.user);
  const reduxDecks = useSelector(
    (state) =>
      state.deck?.decks ||
      state.decks?.items ||
      state.decks?.decks ||
      []
  );
  const reduxLoading = useSelector(
    (state) => state.deck?.loading || state.decks?.loading || false
  );

  const [decks, setDecks] = useState(
    Array.isArray(reduxDecks) ? reduxDecks : []
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const role =
    authUser?.role ||
    localStorage.getItem("role") ||
    localStorage.getItem("langloop_role") ||
    "";

  const isLinguist =
    String(role).toUpperCase() === "LINGUIST" ||
    String(role).toUpperCase() === "ROLE_LINGUIST";

  const normalizeDecks = (data) => {
    if (Array.isArray(data)) {
      return data;
    }

    if (Array.isArray(data?.decks)) {
      return data.decks;
    }

    if (Array.isArray(data?.content)) {
      return data.content;
    }

    return [];
  };

  const getCardCount = (deck) => {
    if (Array.isArray(deck?.flashcards)) {
      return deck.flashcards.length;
    }

    if (Array.isArray(deck?.cards)) {
      return deck.cards.length;
    }

    if (typeof deck?.cardCount === "number") {
      return deck.cardCount;
    }

    if (typeof deck?.flashcardCount === "number") {
      return deck.flashcardCount;
    }

    return 0;
  };

  const fetchDecks = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/decks");
      const fetchedDecks = normalizeDecks(response?.data);

      setDecks(fetchedDecks);

      try {
        dispatch({
          type: "deck/setDecks",
          payload: fetchedDecks,
        });
      } catch (e) {}
    } catch (err) {
      console.error("Fetch decks error:", err);

      if (err?.response?.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("langloop_token");
        localStorage.removeItem("user");
        localStorage.removeItem("username");
        localStorage.removeItem("role");
        localStorage.removeItem("langloop_role");
      }

      setError(
        err?.response?.data?.message ||
          "Failed to load decks."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDecks();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (Array.isArray(reduxDecks) && reduxDecks.length > 0) {
      setDecks(reduxDecks);
    }
  }, [reduxDecks]);

  const handleDelete = async (deckId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this deck?"
    );

    if (!confirmed) {
      return;
    }

    try {
      await api.delete(`/decks/${deckId}`);

      window.alert("StudyDeck deleted successfully.");

      setDecks((currentDecks) =>
        currentDecks.filter((deck) => deck.id !== deckId)
      );
    } catch (err) {
      console.error("Delete deck error:", err);

      window.alert(
        err?.response?.data?.message ||
          "Failed to delete deck."
      );
    }
  };

  const handleClone = async (deckId) => {
    try {
      await api.post(`/decks/${deckId}/clone`);
      window.alert("StudyDeck cloned successfully.");
      fetchDecks();
    } catch (err) {
      console.error("Clone deck error:", err);
      window.alert(
        err?.response?.data?.message ||
          "Failed to clone deck."
      );
    }
  };

  const handleStudyNow = (deck) => {
    try {
      dispatch(setSelectedDeck(deck));
    } catch (e) {}
    if (deck?.id) {
      localStorage.setItem("selectedDeckId", String(deck.id));
      try {
        localStorage.setItem("selectedDeck", JSON.stringify(deck));
      } catch (e) {}
    }
    navigate(`/study/${deck.id}`);
  };

  const visibleDecks = decks;

  if ((loading || reduxLoading) && visibleDecks.length === 0) {
    return (
      <main className="deck-list-page">
        <div className="deck-list-container">
          <div className="deck-loading-state">
            <div className="deck-loading-spinner" />
            <p>Loading decks...</p>
          </div>
        </div>
      </main>
    );
  }

  if (error && visibleDecks.length === 0) {
    return (
      <main className="deck-list-page">
        <div className="deck-list-container">
          <div className="deck-error-state">
            <h2>Unable to Load Decks</h2>
            <p role="alert">{error}</p>

            <button
              type="button"
              onClick={fetchDecks}
              className="retry-button"
            >
              Retry
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="deck-list-page">
      <div className="deck-list-container">

        <section className="deck-list-header">
          <div>
            <h1>My Study Decks</h1>

            <p>
              Create, manage and study your language
              learning decks.
            </p>
          </div>

          {isLinguist && (
            <button
              type="button"
              className="create-deck-button"
              onClick={() => navigate("/decks/create")}
            >
              + Create New Deck
            </button>
          )}
        </section>

        {visibleDecks.length === 0 ? (
          <section className="deck-empty-state">
            <div className="deck-empty-icon">
              📚
            </div>

            <h2>No Decks Found</h2>

            <p>
              You don't have any study decks yet.
            </p>

            {isLinguist && (
              <button
                type="button"
                className="create-first-deck-button"
                onClick={() => navigate("/decks/create")}
              >
                Create Your First Deck
              </button>
            )}
          </section>
        ) : (
          <section className="deck-grid">
            {visibleDecks.map((deck) => {
              const cardCount = getCardCount(deck);
              const level = deck.level?.toLowerCase() || "beginner";

              return (
                <article
                  key={deck.id}
                  className="deck-card"
                >
                  <div className="deck-card-header">
                    <h2>
                      {deck.title || "Untitled Deck"}
                    </h2>

                    {(deck.isPublic || deck.public === true) && (
                      <span className="public-badge">
                        Public
                      </span>
                    )}
                  </div>

                  <p className="deck-description">
                    {deck.description || "No description available."}
                  </p>

                  <div className="deck-card-meta">
                    <span
                      className={`deck-level-badge ${level}`}
                    >
                      <span className="level-dot" />
                      {level === "advanced"
                        ? "Advanced"
                        : level === "intermediate"
                        ? "Intermediate"
                        : "Beginner"}
                    </span>

                    <span className="deck-card-count-badge">
                      📚 {cardCount} {cardCount === 1 ? "card" : "cards"}
                    </span>
                  </div>

                  <div className="deck-card-actions">
                    <button
                      type="button"
                      className="study-deck-button"
                      onClick={() => handleStudyNow(deck)}
                    >
                      ▶ Study Now
                    </button>

                    <button
                      type="button"
                      className="manage-cards-button"
                      onClick={() => navigate(`/decks/${deck.id}`)}
                    >
                      Manage Cards
                    </button>

                    <button
                      type="button"
                      className="clone-deck-button"
                      onClick={() => handleClone(deck.id)}
                    >
                      Clone Deck
                    </button>

                    {isLinguist && (
                      <>
                        <button
                          type="button"
                          className="edit-deck-button"
                          onClick={() => navigate(`/decks/${deck.id}/edit`)}
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          className="delete-deck-button"
                          onClick={() => handleDelete(deck.id)}
                        >
                          Delete
                        </button>
                      </>
                    )}
                  </div>
                </article>
              );
            })}
          </section>
        )}

      </div>
    </main>
  );
}

export { DeckList };
export default DeckList;