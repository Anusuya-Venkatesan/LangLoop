import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../../services/api";

function CreateDeck() {
  const navigate = useNavigate();
  const { id } = useParams();

  const isEditMode = Boolean(id);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [isPublic, setIsPublic] = useState(false);
  const [languageId, setLanguageId] = useState("");

  const [languages, setLanguages] = useState([]);

  const [loading, setLoading] = useState(
    isEditMode
  );

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  /*
   * Load languages.
   */
  const fetchLanguages = async () => {
    try {
      const response = await api.get("/languages");

      setLanguages(
        Array.isArray(response.data)
          ? response.data
          : []
      );
    } catch (err) {
      /*
       * Language loading should not prevent
       * the form from rendering.
       */
      setLanguages([]);
    }
  };

  /*
   * Load existing deck when editing.
   */
  const fetchDeck = async () => {
    if (!id) {
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await api.get(
        `/decks/${id}`
      );

      const deck = response.data || {};

      setTitle(deck.title || "");
      setDescription(deck.description || "");
      setIsPublic(Boolean(deck.isPublic));

      if (deck.language?.id != null) {
        setLanguageId(
          String(deck.language.id)
        );
      } else if (deck.languageId != null) {
        setLanguageId(
          String(deck.languageId)
        );
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to load deck details."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLanguages();
    fetchDeck();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");

    if (!title.trim()) {
      setError("Deck title is required.");
      return;
    }

    try {
      setSubmitting(true);

      const payload = {
        title: title.trim(),
        description: description.trim(),
        isPublic: isPublic,
      };

      if (languageId) {
        payload.languageId = Number(languageId);
      }

      let response;

      if (isEditMode) {
        response = await api.put(
          `/decks/${id}`,
          payload
        );

        window.alert(
          response.data ||
            "StudyDeck updated successfully."
        );
      } else {
        response = await api.post(
          "/decks",
          payload
        );

        window.alert(
          response.data ||
            "StudyDeck created successfully."
        );
      }

      navigate("/decks");
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem(
          "langloop_token"
        );
        localStorage.removeItem(
          "langloop_role"
        );
      }

      setError(
        err.response?.data?.message ||
          (isEditMode
            ? "Failed to update deck."
            : "Failed to create deck.")
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = () => {
    navigate("/decks");
  };

  if (loading) {
    return <p>Loading deck...</p>;
  }

  return (
    <div>
      <h1>
        {isEditMode
          ? "Edit Study Deck"
          : "Create Study Deck"}
      </h1>

      {error && (
        <p role="alert">{error}</p>
      )}

      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="title">
            Deck Title
          </label>

          <input
            id="title"
            name="title"
            type="text"
            required
            value={title}
            onChange={(event) =>
              setTitle(event.target.value)
            }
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
          <label htmlFor="language">
            Language Track
          </label>

          <select
            id="language"
            name="language"
            value={languageId}
            onChange={(event) =>
              setLanguageId(event.target.value)
            }
          >
            <option value="">
              Select Language
            </option>

            {languages.map((language) => (
              <option
                key={language.id}
                value={language.id}
              >
                {language.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="isPublic">
            Make this deck public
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
          disabled={submitting}
        >
          {isEditMode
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