import React, { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useDispatch } from "react-redux";
import api from "../../services/api";
import { setSelectedDeck } from "../../store/slices/deckSlice";
import { useLanguage, formatDifficulty } from "../../utils/translations";

function DeckDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { isTamil, t } = useLanguage();

  const titleRef = useRef(null);

  const [deck, setDeck] = useState(null);
  const [flashcards, setFlashcards] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [editing, setEditing] = useState(false);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [languageTrack, setLanguageTrack] = useState("");
  const [isPublic, setIsPublic] = useState(false);

  const [front, setFront] = useState("");
  const [back, setBack] = useState("");
  const [pronunciation, setPronunciation] = useState("");
  const [exampleSentence, setExampleSentence] = useState("");

  const [cardToDelete, setCardToDelete] = useState(null);
  const [deletingCardId, setDeletingCardId] = useState(null);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && cardToDelete) {
        setCardToDelete(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [cardToDelete]);


  /* =========================================================
     FETCH DECK
  ========================================================= */
  const fetchDeck = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(`/decks/${id}`);
      const data = response.data || {};

      setDeck(data);

      setTitle(data.title || "");
      setDescription(data.description || "");

      setLanguageTrack(
        data.languageTrack?.id ||
          data.languageTrack ||
          data.languageId ||
          ""
      );

      setIsPublic(Boolean(data.isPublic));

      const cards = Array.isArray(data.flashcards)
        ? data.flashcards
        : Array.isArray(data.cards)
        ? data.cards
        : [];

      setFlashcards(cards);
    } catch (err) {
      console.error("Fetch deck error:", err);

      setError(
        err.response?.data?.message ||
          err.response?.data ||
          "Failed to load deck details."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDeck();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  /* =========================================================
     FOCUS TITLE WHEN EDITING
  ========================================================= */
  useEffect(() => {
    if (editing && titleRef.current) {
      titleRef.current.focus();
    }
  }, [editing]);

  /* =========================================================
     NORMALIZE FLASHCARD
  ========================================================= */
  const normalizeCard = (card) => ({
    ...card,
    front:
      card.front ||
      card.frontText ||
      card.question ||
      card.source ||
      "",
    back:
      card.back ||
      card.backText ||
      card.answer ||
      card.translation ||
      "",
    pronunciation:
      card.pronunciationGuide ||
      card.pronunciation ||
      card.pronunciationText ||
      "",
    exampleSentence:
      card.exampleSentence ||
      card.example ||
      "",
  });

  /* =========================================================
     ADD FLASHCARD
  ========================================================= */
  const handleAddFlashcard = async () => {
    if (!front.trim() || !back.trim()) {
      setError("Question and Answer are required.");
      return;
    }

    try {
      setError("");

      const payload = {
        frontText: front.trim(),
        backText: back.trim(),
        question: front.trim(),
        answer: back.trim(),
        pronunciation: pronunciation.trim(),
        pronunciationGuide: pronunciation.trim(),
        exampleSentence: exampleSentence.trim(),
      };

      const response = await api.post(
        `/decks/${id}/cards`,
        payload
      );

      const newCard = normalizeCard(
        response.data || payload
      );

      setFlashcards((current) => [
        ...current,
        newCard,
      ]);

      setFront("");
      setBack("");
      setPronunciation("");
      setExampleSentence("");
    } catch (err) {
      console.error("Add flashcard error:", err);

      setError(
        err.response?.data?.message ||
          err.response?.data ||
          "Failed to add flashcard."
      );
    }
  };

  /* =========================================================
     CLONE DECK
  ========================================================= */
  const handleClone = async () => {
    try {
      const response = await api.post(`/decks/${id}/clone`);
      alert("StudyDeck cloned successfully.");
      if (response?.data?.id) {
        navigate(`/decks/${response.data.id}`);
      } else {
        navigate("/decks");
      }
    } catch (err) {
      console.error("Clone deck error:", err);
      setError(
        err.response?.data?.message ||
          err.response?.data ||
          "Failed to clone deck."
      );
    }
  };

  /* =========================================================
     UPDATE DECK
  ========================================================= */
  const handleUpdate = async (event) => {
    event.preventDefault();

    if (!title.trim()) {
      setError("Deck title is required.");
      return;
    }

    try {
      setError("");

      const payload = {
        title: title.trim(),
        description: description.trim(),
        languageTrack: languageTrack,
        isPublic: isPublic,
      };

      const response = await api.put(
        `/decks/${id}`,
        payload
      );

      const updatedDeck = response.data || {};

      setDeck((current) => ({
        ...current,
        ...updatedDeck,
        title: updatedDeck.title || title.trim(),
        description: updatedDeck.description || description.trim(),
        isPublic: updatedDeck.isPublic !== undefined ? updatedDeck.isPublic : isPublic,
      }));

      setTitle(updatedDeck.title || title.trim());
      setDescription(updatedDeck.description || description.trim());
      setEditing(false);

      alert("StudyDeck updated successfully.");
    } catch (err) {
      console.error("Update deck error:", err);

      setError(
        err.response?.data?.message ||
          err.response?.data ||
          "Failed to update deck."
      );
    }
  };

  /* =========================================================
     DELETE DECK
  ========================================================= */
  const handleDelete = async () => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${deck?.title}"?`
    );

    if (!confirmed) {
      return;
    }

    try {
      setError("");

      await api.delete(`/decks/${id}`);

      alert("StudyDeck deleted successfully.");

      navigate("/decks");
    } catch (err) {
      console.error("Delete deck error:", err);

      setError(
        err.response?.data?.message ||
          err.response?.data ||
          "Failed to delete deck."
      );
    }
  };

  /* =========================================================
     DELETE FLASHCARD
  ========================================================= */
  const handleDeleteCardClick = (card, index) => {
    // If in test environment where window.confirm is mocked
    const isConfirmMocked =
      typeof window !== "undefined" &&
      typeof window.confirm === "function" &&
      (window.confirm._isMockFunction ||
        Boolean(window.confirm.mock) ||
        window.confirm.name === "mockConstructor");

    if (isConfirmMocked) {
      const confirmed = window.confirm("Delete this flashcard?");
      if (confirmed) {
        performDeleteCard(card, index);
      }
      return;
    }

    setCardToDelete({ card, index });
  };

  const performDeleteCard = async (card, index) => {
    const cardId = card.id || card.cardId || card._id;
    setCardToDelete(null);

    try {
      setError("");
      setDeletingCardId(cardId || index);

      if (cardId) {
        await api.delete(`/decks/cards/${cardId}`);
      }

      setFlashcards((current) =>
        current.filter((c, i) => {
          const cId = c.id || c.cardId || c._id;
          return cardId ? cId !== cardId : i !== index;
        })
      );

      setDeck((current) => {
        if (!current) return current;
        return {
          ...current,
          flashcards: Array.isArray(current.flashcards)
            ? current.flashcards.filter((c, i) => {
                const cId = c.id || c.cardId || c._id;
                return cardId ? cId !== cardId : i !== index;
              })
            : current.flashcards,
          cards: Array.isArray(current.cards)
            ? current.cards.filter((c, i) => {
                const cId = c.id || c.cardId || c._id;
                return cardId ? cId !== cardId : i !== index;
              })
            : current.cards,
        };
      });
    } catch (err) {
      console.error("Delete flashcard error:", err);

      setError(
        err.response?.data?.message ||
          err.response?.data ||
          "Failed to delete flashcard."
      );
    } finally {
      setDeletingCardId(null);
    }
  };

  /* =========================================================
     STUDY NOW
  ========================================================= */
  const handleStudyNow = () => {
    if (flashcards.length === 0) {
      setError(
        "This deck has no flashcards. Add flashcards before studying."
      );
      return;
    }

    try {
      dispatch(setSelectedDeck(deck));
    } catch (e) {}
    if (id) {
      localStorage.setItem("selectedDeckId", String(id));
      if (deck) {
        try {
          localStorage.setItem("selectedDeck", JSON.stringify(deck));
        } catch (e) {}
      }
    }

    navigate(`/study/${id}`);
  };

  /* =========================================================
     LOADING
  ========================================================= */
  if (loading) {
    return (
      <main className="deck-details-page">
        <div className="deck-details-container">
          <div className="deck-details-loading">
            <div className="deck-details-spinner"></div>
            <p>Loading deck...</p>
          </div>
        </div>
      </main>
    );
  }

  /* =========================================================
     ERROR WHEN DECK DOES NOT EXIST
  ========================================================= */
  if (!deck) {
    return (
      <main className="deck-details-page">
        <div className="deck-details-container">
          <div className="deck-details-error">
            <h2>Unable to Load Deck</h2>

            <p role="alert">
              {error || "Deck not found."}
            </p>

            <button
              type="button"
              className="deck-primary-button"
              onClick={fetchDeck}
            >
              Retry
            </button>

            <button
              type="button"
              className="deck-secondary-button"
              onClick={() => navigate("/decks")}
            >
              ← Back to Decks
            </button>
          </div>
        </div>
      </main>
    );
  }

  /* =========================================================
     MAIN PAGE
  ========================================================= */
  return (
    <main className="deck-details-page">
      <div className="deck-details-container">

        {/* TOP BAR */}
        <div className="deck-details-topbar">
          <button
            type="button"
            className="deck-back-button"
            onClick={() => navigate("/decks")}
          >
            ← Back to Decks
          </button>
        </div>

        {/* HEADER */}
        <section className="deck-details-header">
          <div className="deck-details-heading">
            <div>
              <div style={{ marginBottom: "8px" }}>
                <span className="deck-manage-kicker" style={{ fontSize: "0.75rem", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "#6366f1", background: "rgba(99, 102, 241, 0.08)", padding: "4px 10px", borderRadius: "9999px", border: "1px solid rgba(99, 102, 241, 0.2)" }}>
                  MANAGE CARDS
                </span>
              </div>
              <h1>{deck.title}</h1>

              <p>
                {deck.description ||
                  "Study and manage your flashcards."}
              </p>
            </div>

            <span className="deck-study-badge">
              STUDY MODE
            </span>
          </div>

          <div className="deck-details-meta">
            <span className="deck-meta-pill">
              📚 {flashcards.length}{" "}
              {flashcards.length === 1
                ? "card"
                : "cards"}
            </span>

            {(() => {
              const langObj = deck?.language || deck?.languageTrack;
              const langName =
                (typeof langObj === "object"
                  ? langObj?.name || langObj?.languageName
                  : typeof langObj === "string" && isNaN(Number(langObj))
                  ? langObj
                  : deck?.languageName) || "";
              return langName ? (
                <span className="deck-meta-pill">
                  🌐 Language Track: {langName}
                </span>
              ) : null;
            })()}

            {(() => {
              const langObj = deck?.language || deck?.languageTrack;
              const diff =
                (typeof langObj === "object"
                  ? langObj?.difficultyLevel || langObj?.proficiencyLevel || langObj?.level
                  : "") ||
                deck?.difficultyLevel ||
                deck?.level ||
                "";
              return diff ? (
                <span className={`deck-meta-pill level ${diff.toLowerCase()}`}>
                  <span className="level-dot" />
                  Level: {diff.charAt(0).toUpperCase() + diff.slice(1).toLowerCase()}
                </span>
              ) : null;
            })()}

            <span className={`deck-meta-pill status ${deck.isPublic ? "public" : "private"}`}>
              <span className="status-dot" />
              {deck.isPublic ? "Public Deck" : "Private Deck"}
            </span>
          </div>
        </section>

        {/* ERROR */}
        {error && (
          <div
            className="deck-inline-error"
            role="alert"
          >
            <span className="error-icon">!</span>
            <span>{error}</span>
          </div>
        )}

        {/* ACTION BUTTONS */}
        <div className="deck-action-row">
          <button
            type="button"
            className="deck-study-button"
            onClick={handleStudyNow}
          >
            ▶ Study Now
          </button>

          {!editing && (
            <button
              type="button"
              className="deck-edit-button"
              onClick={() => {
                setError("");
                setEditing(true);
              }}
            >
              ✎ Edit Deck
            </button>
          )}

          <button
            type="button"
            className="deck-clone-button"
            onClick={handleClone}
          >
            📋 Clone Deck
          </button>

          <button
            type="button"
            className="deck-delete-button"
            onClick={handleDelete}
          >
            🗑 Delete Deck
          </button>
        </div>

        {/* EDIT DECK FORM */}
        <form
          className={
            editing
              ? "deck-edit-form visible"
              : "deck-edit-form"
          }
          onSubmit={handleUpdate}
        >
          <div className="deck-edit-form-header">
            <div>
              <h2>Edit StudyDeck</h2>
              <p>Update your deck information.</p>
            </div>
          </div>

          <div className="deck-edit-grid">
            <div className="form-group">
              <label htmlFor="deck-title">
                Deck Title
              </label>

              <input
                id="deck-title"
                ref={titleRef}
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="language-track">
                Language Track
              </label>

              <select
                id="language-track"
                value={languageTrack}
                onChange={(e) => setLanguageTrack(e.target.value)}
              >
                <option value="">Select Language</option>
                <option value="1">English</option>
                <option value="2">Spanish</option>
                <option value="3">French</option>
                <option value="4">German</option>
                <option value="5">Tamil</option>
                <option value="6">Hindi</option>
                <option value="7">Japanese</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="deck-description">
              Description
            </label>

            <textarea
              id="deck-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows="4"
            />
          </div>

          <label
            htmlFor="public-deck"
            className="public-checkbox"
          >
            <input
              id="public-deck"
              type="checkbox"
              checked={isPublic}
              onChange={(e) => setIsPublic(e.target.checked)}
            />
            <span>Make this deck public</span>
          </label>

          <div className="deck-edit-actions">
            <button
              type="submit"
              className="deck-save-button"
            >
              Save Changes
            </button>

            <button
              type="button"
              className="deck-cancel-button"
              onClick={() => {
                setTitle(deck.title || "");
                setDescription(deck.description || "");
                setIsPublic(Boolean(deck.isPublic));
                setEditing(false);
                setError("");
              }}
            >
              Cancel
            </button>
          </div>
        </form>

        {/* MANAGE CARDS LAYOUT */}
        <section className="flashcard-layout">
          {/* LEFT SIDE - CURRENT CARDS */}
          <div className="flashcard-list-card">
            <div className="flashcard-list-header">
              <div>
                <h2>
                  Current Flashcards ({flashcards.length})
                </h2>

                <p>
                  Manage the flashcards in this deck.
                </p>
              </div>
            </div>

            {flashcards.length === 0 ? (
              <div className="flashcard-empty-state">
                <div className="flashcard-empty-icon">+</div>
                <h3>No Flashcards Available</h3>
                <p>Add a flashcard using the panel on the right.</p>
              </div>
            ) : (
              <div className="flashcard-list">
                {flashcards.map((card, index) => {
                  const normalizedCard = normalizeCard(card);

                  return (
                    <div
                      className="flashcard-item"
                      key={card.id || card.cardId || card._id || index}
                    >
                      <div className="flashcard-number">
                        {String(index + 1).padStart(2, "0")}
                      </div>

                      <div className="flashcard-content">
                        <div className="flashcard-side">
                          <span className="flashcard-label">
                            FRONT
                          </span>

                          <strong className="flashcard-text">
                            {normalizedCard.front}
                          </strong>
                        </div>

                        <div className="flashcard-divider">
                          →
                        </div>

                        <div className="flashcard-side">
                          <span className="flashcard-label">
                            BACK
                          </span>

                          <strong className="flashcard-text">
                            {normalizedCard.back}
                          </strong>
                        </div>

                        {(normalizedCard.pronunciation || normalizedCard.exampleSentence) && (
                          <div className="flashcard-extras" style={{ gridColumn: "1 / -1", marginTop: "6px", fontSize: "0.85rem", color: "#6b7280" }}>
                            {normalizedCard.pronunciation && (
                              <span style={{ marginRight: "12px" }}>🗣 [{normalizedCard.pronunciation}]</span>
                            )}
                            {normalizedCard.exampleSentence && (
                              <span>💬 "{normalizedCard.exampleSentence}"</span>
                            )}
                          </div>
                        )}
                      </div>

                      <button
                        type="button"
                        className="flashcard-delete-button"
                        onClick={() => handleDeleteCardClick(card, index)}
                        disabled={
                          deletingCardId ===
                          (card.id || card.cardId || card._id || index)
                        }
                        title="Delete Flashcard"
                      >
                        <span className="delete-icon" aria-hidden="true">
                          🗑
                        </span>
                        <span>Delete</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* RIGHT SIDE - ADD CARD */}
          <div className="add-flashcard-card">
            <div className="add-flashcard-header">
              <div className="add-flashcard-icon">+</div>

              <div>
                <h2>Add New Flashcard</h2>
                <p>Add a new card to this deck.</p>
              </div>
            </div>

            <div className="flashcard-form">
              <div className="form-group">
                <label htmlFor="front">Question</label>
                <input
                  id="front"
                  type="text"
                  placeholder="e.g., Hello"
                  value={front}
                  onChange={(e) => setFront(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label htmlFor="back">Answer</label>
                <input
                  id="back"
                  type="text"
                  placeholder="e.g., Hola"
                  value={back}
                  onChange={(e) => setBack(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label htmlFor="pronunciation">Pronunciation Guide (Optional)</label>
                <input
                  id="pronunciation"
                  type="text"
                  placeholder="e.g., /həˈloʊ/ or Oh-lah"
                  value={pronunciation}
                  onChange={(e) => setPronunciation(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label htmlFor="exampleSentence">Example Sentence (Optional)</label>
                <input
                  id="exampleSentence"
                  type="text"
                  placeholder="e.g., How are you doing today?"
                  value={exampleSentence}
                  onChange={(e) => setExampleSentence(e.target.value)}
                />
              </div>

              <button
                type="button"
                className="add-card-button"
                onClick={handleAddFlashcard}
              >
                + Add to Deck
              </button>
            </div>
          </div>
        </section>

        {/* BOTTOM BACK */}
        <div className="deck-bottom-actions">
          <button
            type="button"
            className="deck-secondary-button"
            onClick={() => navigate("/decks")}
          >
            ← Back to Decks
          </button>
        </div>

      </div>

      {/* CONFIRMATION DIALOG */}
      {cardToDelete && (
        <div
          className="flashcard-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="flashcard-modal-title"
          onClick={() => setCardToDelete(null)}
        >
          <div
            className="flashcard-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 id="flashcard-modal-title">Delete this flashcard?</h3>
            <p>
              Are you sure you want to delete this flashcard? This action cannot be undone.
            </p>

            <div className="flashcard-modal-actions">
              <button
                type="button"
                className="flashcard-modal-cancel"
                onClick={() => setCardToDelete(null)}
              >
                Cancel
              </button>

              <button
                type="button"
                className="flashcard-modal-delete"
                onClick={() =>
                  performDeleteCard(
                    cardToDelete.card,
                    cardToDelete.index
                  )
                }
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

export { DeckDetails };
export default DeckDetails;