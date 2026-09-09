import React, { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../../services/api";

function CreateDeck() {
  const navigate = useNavigate();
  const { id } = useParams();

  const isEditMode = Boolean(id);
  const titleRef = useRef(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [languageTrack, setLanguageTrack] = useState("");
  const [isPublic, setIsPublic] = useState(false);

  const [front, setFront] = useState("");
  const [back, setBack] = useState("");
  const [flashcards, setFlashcards] = useState([]);

  const [loading, setLoading] = useState(false);
  const [loadingDeck, setLoadingDeck] = useState(false);
  const [error, setError] = useState("");

  // ============================================
  // LOAD DECK FOR EDIT MODE
  // ============================================
  useEffect(() => {
    if (!isEditMode) {
      return;
    }

    const loadDeck = async () => {
      try {
        setLoadingDeck(true);
        setError("");

        const response = await api.get(`/decks/${id}`);

        const deck = response.data || {};

        setTitle(deck.title || "");
        setDescription(deck.description || "");

        setLanguageTrack(
          deck.languageTrack ??
            deck.language?.id ??
            deck.languageId ??
            deck.language ??
            ""
        );

        setIsPublic(Boolean(deck.isPublic));

        if (Array.isArray(deck.flashcards)) {
          setFlashcards(
            deck.flashcards.map((card) => ({
              ...card,
              front:
                card.front ??
                card.question ??
                "",
              back:
                card.back ??
                card.answer ??
                "",
            }))
          );
        }

        setTimeout(() => {
          if (titleRef.current) {
            titleRef.current.focus();
          }
        }, 0);
      } catch (err) {
        if (err.response?.status === 401) {
          localStorage.removeItem("langloop_token");
          localStorage.removeItem("langloop_role");
        }

        setError(
          err.response?.data?.message ||
            "Failed to load deck details."
        );
      } finally {
        setLoadingDeck(false);
      }
    };

    loadDeck();
  }, [id, isEditMode]);

  // ============================================
  // ADD FLASHCARD
  // ============================================
  const handleAddFlashcard = () => {
    if (!front.trim() || !back.trim()) {
      return;
    }

    setFlashcards((current) => [
      ...current,
      {
        front: front.trim(),
        back: back.trim(),
      },
    ]);

    setFront("");
    setBack("");
  };

  // ============================================
  // REMOVE FLASHCARD
  // ============================================
  const handleRemoveFlashcard = (index) => {
    setFlashcards((current) =>
      current.filter((_, i) => i !== index)
    );
  };

  // ============================================
  // SUBMIT
  // ============================================
  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");

    if (!title.trim()) {
      setError("Deck title is required.");
      return;
    }

    if (!languageTrack) {
      setError("Please select a language track.");
      return;
    }

    const payload = {
      title: title.trim(),
      description: description.trim(),
      languageTrack: languageTrack,
      isPublic: isPublic,
      flashcards: flashcards,
    };

    try {
      setLoading(true);

      if (isEditMode) {
        await api.put(`/decks/${id}`, payload);
        alert("StudyDeck updated successfully.");
      } else {
        await api.post("/decks", payload);
        alert("StudyDeck created successfully.");
      }

      navigate("/decks");
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem("langloop_token");
        localStorage.removeItem("langloop_role");
      }

      setError(
        err.response?.data?.message ||
          (isEditMode
            ? "Failed to update deck."
            : "Failed to create deck.")
      );
    } finally {
      setLoading(false);
    }
  };

  // ============================================
  // RETRY
  // ============================================
  const handleRetry = () => {
    if (isEditMode) {
      window.location.reload();
    }
  };

  // ============================================
  // LOADING
  // ============================================
  if (loadingDeck) {
    return (
      <main className="create-deck-page">
        <div className="create-deck-container">
          <div className="create-deck-loading">
            <div className="create-deck-loading-icon">📚</div>
            <h1>Loading Deck</h1>
            <p>Please wait while we load your deck details...</p>
          </div>
        </div>
      </main>
    );
  }

  // ============================================
  // UI
  // ============================================
  return (
    <main className="create-deck-page">
      <div className="create-deck-container">

        {/* HEADER */}
        <section className="create-deck-header">
          <div>
            <span className="create-deck-eyebrow">
              {isEditMode ? "DECK MANAGEMENT" : "NEW STUDY DECK"}
            </span>

            <h1>
              {isEditMode
                ? "Edit Deck"
                : "Create New Deck"}
            </h1>

            <p>
              {isEditMode
                ? "Update your deck details and manage its flashcards."
                : "Create a personalized deck and start building your language learning collection."}
            </p>
          </div>

          <button
            type="button"
            className="create-deck-back-button"
            onClick={() => navigate("/decks")}
          >
            ← Back to Decks
          </button>
        </section>

        {/* ERROR */}
        {error && (
          <div className="create-deck-error">
            <div className="create-deck-error-icon">!</div>

            <div>
              <strong>Something went wrong</strong>
              <p role="alert">{error}</p>
            </div>

            {isEditMode && (
              <button
                type="button"
                onClick={handleRetry}
              >
                Retry
              </button>
            )}
          </div>
        )}

        <form
          className="create-deck-form"
          onSubmit={handleSubmit}
        >

          {/* ============================================
              BASIC INFORMATION
          ============================================ */}
          <section className="create-deck-section">
            <div className="create-deck-section-heading">
              <div className="create-deck-section-number">
                01
              </div>

              <div>
                <h2>Deck Information</h2>
                <p>
                  Give your study deck a clear name and
                  description.
                </p>
              </div>
            </div>

            <div className="create-deck-fields">

              <div className="create-deck-field create-deck-field-full">
                <label htmlFor="deck-title">
                  Deck Title
                </label>

                <input
                  ref={titleRef}
                  id="deck-title"
                  type="text"
                  placeholder="e.g., Java Basics"
                  value={title}
                  onChange={(event) =>
                    setTitle(event.target.value)
                  }
                  required
                />
              </div>

              <div className="create-deck-field create-deck-field-full">
                <label htmlFor="deck-description">
                  Description
                </label>

                <textarea
                  id="deck-description"
                  placeholder="Describe what you will learn with this deck..."
                  value={description}
                  onChange={(event) =>
                    setDescription(event.target.value)
                  }
                  rows="4"
                />
              </div>

            </div>
          </section>

          {/* ============================================
              LANGUAGE
          ============================================ */}
          <section className="create-deck-section">
            <div className="create-deck-section-heading">
              <div className="create-deck-section-number">
                02
              </div>

              <div>
                <h2>Language Track</h2>
                <p>
                  Select the language you want to practice.
                </p>
              </div>
            </div>

            <div className="create-deck-language-row">

              <div className="create-deck-field">
                <label htmlFor="language-track">
                  Target Language
                </label>

                <select
                  id="language-track"
                  value={languageTrack}
                  onChange={(event) =>
                    setLanguageTrack(event.target.value)
                  }
                  required
                >
                  <option value="">
                    Select Language
                  </option>

                  <option value="1">
                    English
                  </option>

                  <option value="2">
                    Spanish
                  </option>

                  <option value="3">
                    French
                  </option>

                  <option value="4">
                    German
                  </option>

                  <option value="5">
                    Tamil
                  </option>

                  <option value="6">
                    Hindi
                  </option>

                  <option value="7">
                    Japanese
                  </option>
                </select>
              </div>

              <div className="create-deck-language-info">
                <span className="create-deck-info-icon">
                  🌐
                </span>

                <div>
                  <strong>Language Track</strong>
                  <p>
                    This determines the language associated
                    with your study deck.
                  </p>
                </div>
              </div>

            </div>
          </section>

          {/* ============================================
              VISIBILITY
          ============================================ */}
          <section className="create-deck-section">
            <div className="create-deck-section-heading">
              <div className="create-deck-section-number">
                03
              </div>

              <div>
                <h2>Visibility</h2>
                <p>
                  Choose whether other learners can discover
                  this deck.
                </p>
              </div>
            </div>

            <label
              className={`create-deck-public-card ${
                isPublic ? "active" : ""
              }`}
              htmlFor="public-deck"
            >
              <div className="create-deck-checkbox-wrap">
                <input
                  id="public-deck"
                  type="checkbox"
                  checked={isPublic}
                  onChange={(event) =>
                    setIsPublic(event.target.checked)
                  }
                />

                <span className="create-deck-custom-checkbox">
                  ✓
                </span>
              </div>

              <div className="create-deck-public-content">
                <strong>Make this deck public</strong>
                <span>
                  Allow other learners to discover and study
                  this deck.
                </span>
              </div>

              <span className="create-deck-public-badge">
                {isPublic ? "PUBLIC" : "PRIVATE"}
              </span>
            </label>
          </section>

          {/* ============================================
              FLASHCARDS
          ============================================ */}
          <section className="create-deck-section create-deck-flashcards-section">

            <div className="create-deck-section-heading">
              <div className="create-deck-section-number">
                04
              </div>

              <div>
                <h2>Flashcards</h2>
                <p>
                  Add questions and answers to your study deck.
                </p>
              </div>
            </div>

            {/* ADD FLASHCARD */}
            <div className="create-deck-card-builder">

              <div className="create-deck-builder-header">
                <div>
                  <h3>Add a Flashcard</h3>
                  <p>
                    Create a question and its corresponding
                    answer.
                  </p>
                </div>

                <span className="create-deck-card-count">
                  {flashcards.length}{" "}
                  {flashcards.length === 1
                    ? "card"
                    : "cards"}
                </span>
              </div>

              <div className="create-deck-card-inputs">

                <div className="create-deck-field">
                  <label htmlFor="flashcard-front">
                    Question
                  </label>

                  <input
                    id="flashcard-front"
                    type="text"
                    placeholder="e.g., Hello"
                    value={front}
                    onChange={(event) =>
                      setFront(event.target.value)
                    }
                  />
                </div>

                <div className="create-deck-field">
                  <label htmlFor="flashcard-back">
                    Answer
                  </label>

                  <input
                    id="flashcard-back"
                    type="text"
                    placeholder="e.g., Hola"
                    value={back}
                    onChange={(event) =>
                      setBack(event.target.value)
                    }
                  />
                </div>

              </div>

              <button
                type="button"
                className="create-deck-add-card-button"
                onClick={handleAddFlashcard}
              >
                <span>+</span>
                Add Flashcard
              </button>
            </div>

            {/* ADDED FLASHCARDS */}
            {flashcards.length > 0 && (
              <div className="create-deck-added-cards">

                <div className="create-deck-added-header">
                  <div>
                    <h3>Added Flashcards</h3>
                    <p>
                      Review the cards before saving your deck.
                    </p>
                  </div>

                  <span>
                    {flashcards.length} total
                  </span>
                </div>

                <div className="create-deck-card-list">
                  {flashcards.map((card, index) => (
                    <article
                      className="create-deck-flashcard-item"
                      key={index}
                    >
                      <div className="create-deck-flashcard-index">
                        {String(index + 1).padStart(2, "0")}
                      </div>

                      <div className="create-deck-flashcard-content">
                        <div className="create-deck-flashcard-column">
                          <span>Question</span>
                          <strong>
                            {card.front ??
                              card.question ??
                              ""}
                          </strong>
                        </div>

                        <div className="create-deck-flashcard-divider" />

                        <div className="create-deck-flashcard-column">
                          <span>Answer</span>
                          <strong>
                            {card.back ??
                              card.answer ??
                              ""}
                          </strong>
                        </div>
                      </div>

                      <button
                        type="button"
                        className="create-deck-remove-button"
                        onClick={() =>
                          handleRemoveFlashcard(index)
                        }
                        aria-label={`Remove flashcard ${
                          index + 1
                        }`}
                      >
                        ×
                      </button>
                    </article>
                  ))}
                </div>
              </div>
            )}

          </section>

          {/* ============================================
              ACTIONS
          ============================================ */}
          <section className="create-deck-actions">

            <div className="create-deck-actions-info">
              <span>✓</span>

              <p>
                {isEditMode
                  ? "Your changes will be saved to this deck."
                  : "Your deck will be added to My Study Decks."}
              </p>
            </div>

            <div className="create-deck-action-buttons">

              <button
                type="button"
                className="create-deck-cancel-button"
                onClick={() => navigate("/decks")}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="create-deck-submit-button"
                disabled={loading}
              >
                {loading
                  ? "Saving..."
                  : isEditMode
                  ? "Update Deck"
                  : "Create Deck"}
              </button>

            </div>

          </section>

        </form>
      </div>
    </main>
  );
}

export default CreateDeck;