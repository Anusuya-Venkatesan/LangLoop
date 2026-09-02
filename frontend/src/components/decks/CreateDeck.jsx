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

        // Support different possible backend names
        setLanguageTrack(
          deck.languageTrack ??
            deck.language?.id ??
            deck.languageId ??
            deck.language ??
            ""
        );

        setIsPublic(Boolean(deck.isPublic));

        if (Array.isArray(deck.flashcards)) {
          setFlashcards(deck.flashcards);
        }

        // Focus title input after loading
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

    const payload = {
      title: title.trim(),
      description: description.trim(),

      // Important: test expects Language Track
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
      <div>
        <h1>{isEditMode ? "Edit Deck" : "Create New Deck"}</h1>
        <p>Loading deck...</p>
      </div>
    );
  }

  // ============================================
  // UI
  // ============================================
  return (
    <div>
      <h1>
        {isEditMode ? "Edit Deck" : "Create New Deck"}
      </h1>

      {error && (
        <div>
          <p role="alert">{error}</p>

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

      <form onSubmit={handleSubmit}>

        {/* ================= TITLE ================= */}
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

        {/* ================ DESCRIPTION ================ */}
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

        {/* ================ LANGUAGE TRACK ================ */}
        <div>
          <label htmlFor="language-track">
            Language Track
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

        {/* ================ PUBLIC ================ */}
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

        <hr />

        {/* ================ FLASHCARDS ================ */}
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

        {/* ================ ADDED FLASHCARDS ================ */}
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

        <hr />

        {/* ================ SUBMIT ================ */}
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

        {/* ================ CANCEL ================ */}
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
export { CreateDeck };
export default CreateDeck;