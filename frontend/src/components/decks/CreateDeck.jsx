import React, { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../../services/api";

function CreateDeck() {
  const navigate = useNavigate();
  const { id } = useParams();

  const titleInputRef = useRef(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [isPublic, setIsPublic] = useState(false);

  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const isEditMode = Boolean(id);

  useEffect(() => {
    if (!isEditMode) {
      return;
    }

    const fetchDeck = async () => {
      try {
        setFetching(true);
        setError("");

        const response = await api.get(`/decks/${id}`);
        const deck = response.data;

        setTitle(deck?.title || "");
        setDescription(deck?.description || "");
        setIsPublic(
          deck?.isPublic === true || deck?.public === true
        );
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Failed to load deck."
        );
      } finally {
        setFetching(false);
      }
    };

    fetchDeck();
  }, [id, isEditMode]);

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!title.trim()) {
      setError("Title is required.");
      return;
    }

    const deckData = {
      title: title.trim(),
      description: description.trim(),
      isPublic: isPublic,
    };

    try {
      setLoading(true);

      if (isEditMode) {
        await api.put(`/decks/${id}`, deckData);

        setSuccess("StudyDeck updated successfully.");

        setTimeout(() => {
          navigate("/decks");
        }, 500);
      } else {
        await api.post("/decks", deckData);

        setSuccess("StudyDeck created successfully.");

        setTitle("");
        setDescription("");
        setIsPublic(false);
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to save deck."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    navigate("/decks");
  };

  if (fetching) {
    return <p>Loading deck...</p>;
  }

  return (
    <div>
      <h1>
        {isEditMode ? "Edit Study Deck" : "Create Study Deck"}
      </h1>

      {error && (
        <p role="alert">
          {error}
        </p>
      )}

      {success && (
        <p role="alert">
          {success}
        </p>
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
            onChange={(event) =>
              setTitle(event.target.value)
            }
            ref={titleInputRef}
            required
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
            onChange={(event) =>
              setDescription(event.target.value)
            }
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
            onChange={(event) =>
              setIsPublic(event.target.checked)
            }
          />
        </div>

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
          onClick={handleCancel}
        >
          Cancel
        </button>
      </form>
    </div>
  );
}

export default CreateDeck;