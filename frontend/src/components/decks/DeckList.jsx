import React, { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";

function DeckList() {
  const navigate = useNavigate();

  const [decks, setDecks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDecks = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/decks");

      const data = response.data;

      if (Array.isArray(data)) {
        setDecks(data);
      } else if (Array.isArray(data?.content)) {
        setDecks(data.content);
      } else {
        setDecks([]);
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.response?.data ||
          "Failed to load decks."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDecks();
  }, [fetchDecks]);

  const handleDelete = async (id) => {
    try {
      setError("");

      const response = await api.delete(
        `/decks/${id}`
      );

      alert(
        response.data?.message ||
          response.data ||
          "StudyDeck deleted successfully."
      );

      setDecks((currentDecks) =>
        currentDecks.filter(
          (deck) => deck.id !== id
        )
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.response?.data ||
          "Failed to delete deck."
      );
    }
  };

  const handleView = (id) => {
    navigate(`/decks/${id}`);
  };

  const handleEdit = (id) => {
    navigate(`/decks/${id}/edit`);
  };

  if (loading) {
    return (
      <div>
        <h1>Study Decks</h1>
        <p>Loading decks...</p>
      </div>
    );
  }

  return (
    <div>
      <h1>Study Decks</h1>

      {error && (
        <div>
          <p role="alert">{error}</p>

          <button
            type="button"
            onClick={fetchDecks}
          >
            Retry
          </button>
        </div>
      )}

      {decks.length === 0 ? (
        <div>
          <p>No decks available.</p>

          <button
            type="button"
            onClick={() =>
              navigate("/decks/create")
            }
          >
            Create Deck
          </button>
        </div>
      ) : (
        <div>
          {decks.map((deck) => (
            <div key={deck.id}>
              <h2>{deck.title}</h2>

              <p>
                {deck.description || ""}
              </p>

              <p>
                Public:{" "}
                {deck.isPublic
                  ? "Yes"
                  : "No"}
              </p>

              <button
                type="button"
                onClick={() =>
                  handleView(deck.id)
                }
              >
                View
              </button>

              <button
                type="button"
                onClick={() =>
                  handleEdit(deck.id)
                }
              >
                Edit
              </button>

              <button
                type="button"
                onClick={() =>
                  handleDelete(deck.id)
                }
              >
                Delete
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default DeckList;