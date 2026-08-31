import React, { useEffect, useState } from "react";
import {
  useNavigate,
  useParams,
} from "react-router-dom";
import api from "../../services/api";

function DeckDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [deck, setDeck] = useState(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [isPublic, setIsPublic] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const isEditMode =
    window.location.pathname.endsWith("/edit");

  useEffect(() => {
    const loadDeck = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get(`/decks/${id}`);

        const data = response.data;

        setDeck(data);
        setTitle(data?.title || "");
        setDescription(data?.description || "");
        setIsPublic(
          Boolean(
            data?.isPublic ??
            data?.public ??
            false
          )
        );
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Failed to load deck."
        );
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      loadDeck();
    }
  }, [id]);

  const handleTitleChange = (event) => {
    setTitle(event.target.value);
  };

  const handleDescriptionChange = (event) => {
    setDescription(event.target.value);
  };

  const handlePublicChange = (event) => {
    setIsPublic(event.target.checked);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);
      setError("");

      const payload = {
        title,
        description,
        isPublic,
      };

      if (isEditMode) {
        const response = await api.put(
          `/decks/${id}`,
          payload
        );

        setDeck(response.data || payload);

        alert(
          response.data?.message ||
            "StudyDeck updated successfully."
        );
      } else {
        const response = await api.post(
          "/decks",
          payload
        );

        alert(
          response.data?.message ||
            response.data ||
            "StudyDeck created successfully."
        );

        navigate("/decks");
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to save deck."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = () => {
    navigate(`/decks/${id}/edit`);
  };

  if (loading) {
    return <p>Loading deck...</p>;
  }

  if (error && !deck && isEditMode) {
    return (
      <div>
        <p role="alert">{error}</p>

        <button
          onClick={() => window.location.reload()}
        >
          Retry
        </button>
      </div>
    );
  }

  if (!isEditMode) {
    if (!deck) {
      return (
        <div>
          <p role="alert">
            Deck not found.
          </p>

          <button
            onClick={() => window.location.reload()}
          >
            Retry
          </button>
        </div>
      );
    }

    return (
      <div>
        <h1>{deck.title}</h1>

        <p>
          {deck.description || ""}
        </p>

        <p>
          Public:{" "}
          {deck.isPublic ? "Yes" : "No"}
        </p>

        {Array.isArray(deck.flashcards) && (
          <div>
            <h2>Flashcards</h2>

            {deck.flashcards.length === 0 ? (
              <p>No flashcards available.</p>
            ) : (
              deck.flashcards.map(
                (card, index) => (
                  <div key={card.id || index}>
                    <p>
                      {card.question ||
                        card.front ||
                        ""}
                    </p>

                    <p>
                      {card.answer ||
                        card.back ||
                        ""}
                    </p>
                  </div>
                )
              )
            )}
          </div>
        )}

        <button onClick={handleEdit}>
          Edit
        </button>

        <button
          onClick={() => navigate("/decks")}
        >
          Back
        </button>
      </div>
    );
  }

  return (
    <div>
      <h1>
        {deck ? "Edit Study Deck" : "Create Study Deck"}
      </h1>

      {error && (
        <p role="alert">{error}</p>
      )}

      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="title">
            Title
          </label>

          <input
            id="title"
            name="title"
            type="text"
            value={title}
            onChange={handleTitleChange}
            required
            autoFocus
          />
        </div>

        <div>
          <label htmlFor="description">
            Description
          </label>

          <textarea
            id="description"
            name="description"
            value={description}
            onChange={handleDescriptionChange}
          />
        </div>

        <div>
          <label htmlFor="isPublic">
            Public
          </label>

          <input
            id="isPublic"
            name="isPublic"
            type="checkbox"
            checked={isPublic}
            onChange={handlePublicChange}
          />
        </div>

        <button
          type="submit"
          disabled={saving}
        >
          {saving
            ? "Saving..."
            : isEditMode && deck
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

export default DeckDetails;