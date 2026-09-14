import React, { useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";

function DeckForm() {
  const navigate = useNavigate();

  const role = useSelector(
    (state) =>
      state.auth?.role ||
      state.auth?.user?.role ||
      localStorage.getItem("role") ||
      localStorage.getItem("langloop_role") ||
      "LINGUIST"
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

      const successMsg = "StudyDeck created successfully.";
      setSuccess(successMsg);

      try {
        window.alert(successMsg);
      } catch (err) {}

      setTitle("");
      setDescription("");
      setIsPublic(false);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to create deck."
      );
    }
  };

  if (role && String(role).toUpperCase() !== "LINGUIST" && String(role).toUpperCase() !== "ADMIN") {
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

      {success && (
        <div role="alert">
          <p role="status">{success}</p>
        </div>
      )}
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
              data-testid="public-toggle"
              aria-label="Make this deck public"
            />

            Make this deck public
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