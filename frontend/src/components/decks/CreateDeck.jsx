import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";

function CreateDeck() {
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [isPublic, setIsPublic] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    try {
      const response = await api.post("/decks", {
        title,
        description,
        isPublic,
      });

      setSuccess(
        response.data?.message ||
          response.data ||
          "StudyDeck created successfully."
      );

      setTitle("");
      setDescription("");
      setIsPublic(false);

      setTimeout(() => {
        navigate("/decks");
      }, 500);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to create deck."
      );
    }
  };

  return (
    <div>
      <h1>Create Study Deck</h1>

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
            onChange={(e) => setTitle(e.target.value)}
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
            onChange={(e) =>
              setDescription(e.target.value)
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
            onChange={(e) =>
              setIsPublic(e.target.checked)
            }
          />
        </div>

        <button type="submit">
          Create Deck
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