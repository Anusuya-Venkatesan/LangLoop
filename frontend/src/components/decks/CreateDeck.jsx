import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";

function CreateDeck() {
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [isPublic, setIsPublic] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleTitleChange = (e) => {
    setTitle(e.target.value);
  };

  const handleDescriptionChange = (e) => {
    setDescription(e.target.value);
  };

  const handlePublicChange = (e) => {
    setIsPublic(e.target.checked);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!title.trim()) {
      setError("Title is required.");
      return;
    }

    try {
      setLoading(true);

      const response = await api.post("/decks", {
        title: title.trim(),
        description: description.trim(),
        isPublic: isPublic,
      });

      setSuccess(
        response.data?.message ||
          "StudyDeck created successfully."
      );

      setTitle("");
      setDescription("");
      setIsPublic(false);

      // Navigate after successful creation
      if (response.data?.id) {
        navigate(`/decks/${response.data.id}`);
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to create deck."
      );
    } finally {
      setLoading(false);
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
        <p role="status">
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
            onChange={handleTitleChange}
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
          disabled={loading}
        >
          {loading ? "Creating..." : "Create Deck"}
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