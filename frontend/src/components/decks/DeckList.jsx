import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import api from "../../services/api";

function DeckList() {
  const navigate = useNavigate();

  const role = useSelector((state) => state.auth?.role);

  const [decks, setDecks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDecks = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/decks");

      setDecks(
        Array.isArray(response.data)
          ? response.data
          : []
      );
    } catch (err) {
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
      const response = await api.delete(`/decks/${id}`);

      alert(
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
        "Failed to delete deck."
      );
    }
  };

  if (loading) {
    return (
      <div>
        <p>Loading decks...</p>
      </div>
    );
  }

  return (
    <div>
      <h1>Study Decks</h1>

      {role === "LINGUIST" && (
        <button
          type="button"
          onClick={() => navigate("/decks/create")}
        >
          Create Deck
        </button>
      )}

      {error && (
        <div role="alert">
          {error}
        </div>
      )}

      {decks.length === 0 ? (
        <div>
          <p>No decks available.</p>

          <button
            type="button"
            onClick={fetchDecks}
          >
            Retry
          </button>
        </div>
      ) : (
        <div>
          {decks.map((deck) => (
            <div key={deck.id}>
              <h2>{deck.title}</h2>

              <p>{deck.description}</p>

              <p>
                Public:{" "}
                {deck.isPublic ? "Yes" : "No"}
              </p>

              <button
                type="button"
                onClick={() =>
                  navigate(`/decks/${deck.id}`)
                }
              >
                View
              </button>

              {role === "LINGUIST" && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      navigate(
                        `/decks/${deck.id}/edit`
                      )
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
                </>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default DeckList;