import React, { useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";

function DeckForm() {
  const navigate = useNavigate();

  const role = useSelector(
    (state) => state.auth?.role || localStorage.getItem("role")
  );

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
      await api.post("/decks", {
        title,
        description,
        isPublic,
      });

      setSuccess("StudyDeck created successfully.");

      setTitle("");
      setDescription("");
      setIsPublic(false);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to create deck."
      );
    }
  };

  if (role !== "LINGUIST") {
    return (
      <div>
        <h1>Create Deck</h1>
        <p>Only a linguist can create a deck.</p>
      </div>
    );
  }

  return (
    <div>
      <h1>Create Deck</h1>

      {success && <p role="alert">{success}</p>}
      {error && <p role="alert">{error}</p>}

      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="title">Title</label>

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
          <label htmlFor="description">Description</label>

          <textarea
            id="description"
            name="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        <div>
          <label htmlFor="isPublic">
            <input
              id="isPublic"
              name="isPublic"
              type="checkbox"
              checked={isPublic}
              onChange={(e) => setIsPublic(e.target.checked)}
            />

            Public
          </label>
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

export { DeckForm };
export default DeckForm;