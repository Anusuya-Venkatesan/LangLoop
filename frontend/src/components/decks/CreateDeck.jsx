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
  const [language, setLanguage] = useState("");
  const [isPublic, setIsPublic] = useState(false);

  const [flashcards, setFlashcards] = useState([]);

  const [front, setFront] = useState("");
  const [back, setBack] = useState("");

  const [loading, setLoading] = useState(false);
  const [loadingDeck, setLoadingDeck] = useState(false);
  const [error, setError] = useState("");

  // --------------------------------------------------
  // LOAD EXISTING DECK WHEN EDITING
  // --------------------------------------------------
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
        setLanguage(deck.language || "");
        setIsPublic(Boolean(deck.isPublic));

        if (Array.isArray(deck.flashcards)) {
          setFlashcards(deck.flashcards);
        }

        // Focus title input after existing data is loaded
        setTimeout(() => {
          titleRef.current?.focus();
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

  // --------------------------------------------------
  // ADD FLASHCARD
  // --------------------------------------------------
  const handleAddFlashcard = () => {
    if (!front.trim() || !back.trim()) {
      return;
    }

    const newFlashcard = {
      front: front.trim(),
      back: back.trim(),
    };

    setFlashcards((currentCards) => [
      ...currentCards,
      newFlashcard,
    ]);

    setFront("");
    setBack("");
  };

  // --------------------------------------------------
  // DELETE FLASHCARD
  // --------------------------------------------------
  const handleRemoveFlashcard = (index) => {
    setFlashcards((currentCards) =>
      currentCards.filter((_, i) => i !== index)
    );
  };

  // --------------------------------------------------
  // SUBMIT CREATE / UPDATE
  // --------------------------------------------------
  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");

    if (!title.trim()) {
      setError("Deck title is required.");
      return;
    }

    const payload = {
      title: title.trim(),
      description: description.trim(),
      language: language,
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

  // --------------------------------------------------
  // RETRY LOADING DECK
  // --------------------------------------------------
  const handleRetry = () => {
    if (!isEditMode) {
      return;
    }

    window.location.reload();
  };

  // --------------------------------------------------
  // LOADING EDIT DECK
  // --------------------------------------------------
  if (loadingDeck) {
    return (
      <div>
        <h1>{isEditMode ? "Edit Deck" : "Create New Deck"}</h1>
        <p>Loading deck...</p>
      </div>
    );
  }

  // --------------------------------------------------
  // UI
  // --------------------------------------------------
  return (
    <div>
      <h1>{isEditMode ? "Edit Deck" : "Create New Deck"}</h1>

      {error && (
        <div>
          <p role="alert">{error}</p>

          {isEditMode && (
            <button type="button" onClick={handleRetry}>
              Retry
            </button>
          )}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        {/* --------------------------------------------
            DECK TITLE
        --------------------------------------------- */}
        <div>
          <label htmlFor="deck-title">
            Deck Title
          </label>

          <input
            ref={titleRef}
            id="deck-title"
            type="text"
            value={title}
            onChange={(event) =>
              setTitle(event.target.value)
            }
            required
          />
        </div>

        {/* --------------------------------------------
            DESCRIPTION
        --------------------------------------------- */}
        <div>
          <label htmlFor="deck-description">
            Description
          </label>

          <textarea
            id="deck-description"
            value={description}
            onChange={(event) =>
              setDescription(event.target.value)
            }
          />
        </div>

        {/* --------------------------------------------
            LANGUAGE
        --------------------------------------------- */}
        <div>
          <label htmlFor="deck-language">
            Language
          </label>

          <select
            id="deck-language"
            value={language}
            onChange={(event) =>
              setLanguage(event.target.value)
            }
          >
            <option value="">
              Select Language
            </option>

            <option value="English">
              English
            </option>

            <option value="Spanish">
              Spanish
            </option>

            <option value="French">
              French
            </option>

            <option value="German">
              German
            </option>

            <option value="Tamil">
              Tamil
            </option>

            <option value="Hindi">
              Hindi
            </option>

            <option value="Japanese">
              Japanese
            </option>
          </select>
        </div>

        {/* --------------------------------------------
            PUBLIC TOGGLE
        --------------------------------------------- */}
        <div>
          <label htmlFor="public-deck">
            Make this deck public
          </label>

          <input
            id="public-deck"
            type="checkbox"
            checked={isPublic}
            onChange={(event) =>
              setIsPublic(event.target.checked)
            }
          />
        </div>

        {/* --------------------------------------------
            FLASHCARD SECTION
        --------------------------------------------- */}
        <hr />

        <h2>Flashcards</h2>

        <div>
          <div>
            <label htmlFor="flashcard-front">
              Front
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

          <div>
            <label htmlFor="flashcard-back">
              Back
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

          <button
            type="button"
            onClick={handleAddFlashcard}
          >
            + Add to Deck
          </button>
        </div>

        {/* --------------------------------------------
            FLASHCARD LIST
        --------------------------------------------- */}
        {flashcards.length > 0 && (
          <div>
            <h3>Added Flashcards</h3>

            {flashcards.map((card, index) => (
              <div key={index}>
                <p>
                  <strong>Front:</strong>{" "}
                  {card.front}
                </p>

                <p>
                  <strong>Back:</strong>{" "}
                  {card.back}
                </p>

                <button
                  type="button"
                  onClick={() =>
                    handleRemoveFlashcard(index)
                  }
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        )}

        {/* --------------------------------------------
            BUTTONS
        --------------------------------------------- */}
        <hr />

        <button
          type="submit"
          disabled={loading}
        >
          {loading
            ? "Saving..."
            : isEditMode
            ? "Update Deck"
            : "Create Deck"}
        </button>

        <button
          type="button"
          onClick={() => navigate("/decks")}
        >
          Cancel
        </button>
      </form>
    </div>
  );
}

export default CreateDeck;