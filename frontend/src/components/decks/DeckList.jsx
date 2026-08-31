import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";

function DeckList() {
  const navigate = useNavigate();

  const [decks, setDecks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDecks = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/decks");

      const data = Array.isArray(response.data)
        ? response.data
        : [];

      setDecks(data);
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("role");
        localStorage.removeItem("username");
      }

      setError(
        err.response?.data?.message ||
          "Failed to load decks."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDecks();
  }, []);

  const handleDelete = async (id) => {
    try {
      setError("");

      const response = await api.delete(`/decks/${id}`);

      alert(
        response.data || "StudyDeck deleted successfully."
      );

      setDecks((currentDecks) =>
        currentDecks.filter(
          (deck) => deck.id !== id
        )
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to delete deck."
      );
    }
  };

  if (loading) {
    return <p>Loading decks...</p>;
  }

  return (
    <div>
      <h1>Study Decks</h1>

      {error && (
        <div>
          <p role="alert">{error}</p>

          <button onClick={fetchDecks}>
            Retry
          </button>
        </div>
      )}

      {decks.length === 0 ? (
        <div>
          <p>No decks available.</p>

          <button onClick={() => navigate("/decks/create")}>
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
                {deck.isPublic ? "Yes" : "No"}
              </p>

              <button
                onClick={() =>
                  navigate(`/decks/${deck.id}`)
                }
              >
                View
              </button>

              <button
                onClick={() =>
                  navigate(`/decks/${deck.id}/edit`)
                }
              >
                Edit
              </button>

              <button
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