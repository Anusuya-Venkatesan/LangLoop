import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../../services/api";

function DeckDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [deck, setDeck] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDeck = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(`/decks/${id}`);

      setDeck(response.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.response?.data ||
          "Failed to load deck."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetchDeck();
    }
  }, [id]);

  if (loading) {
    return (
      <div>
        <h1>Deck Details</h1>
        <p>Loading deck...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <h1>Deck Details</h1>

        <p role="alert">{error}</p>

        <button
          type="button"
          onClick={fetchDeck}
        >
          Retry
        </button>

        <button
          type="button"
          onClick={() => navigate("/decks")}
        >
          Back to Decks
        </button>
      </div>
    );
  }

  if (!deck) {
    return (
      <div>
        <h1>Deck Details</h1>
        <p>No deck found.</p>

        <button
          type="button"
          onClick={() => navigate("/decks")}
        >
          Back to Decks
        </button>
      </div>
    );
  }

  const flashcards = Array.isArray(deck.flashcards)
    ? deck.flashcards
    : [];

  return (
    <div>
      <h1>Deck Details</h1>

      <div>
        <h2>{deck.title}</h2>

        <p>
          {deck.description || "No description available."}
        </p>

        <p>
          Public: {deck.isPublic ? "Yes" : "No"}
        </p>

        <p>
          Flashcards: {flashcards.length}
        </p>
      </div>

      <div>
        <h2>Flashcards</h2>

        {flashcards.length === 0 ? (
          <p>No flashcards available.</p>
        ) : (
          <div>
            {flashcards.map((flashcard, index) => (
              <div
                key={
                  flashcard.id ||
                  flashcard._id ||
                  index
                }
              >
                <p>
                  <strong>
                    Question:
                  </strong>{" "}
                  {flashcard.question ||
                    flashcard.front ||
                    flashcard.term ||
                    ""}
                </p>

                <p>
                  <strong>
                    Answer:
                  </strong>{" "}
                  {flashcard.answer ||
                    flashcard.back ||
                    flashcard.definition ||
                    ""}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      <div>
        <button
          type="button"
          onClick={() =>
            navigate(`/decks/${id}/edit`)
          }
        >
          Edit
        </button>

        <button
          type="button"
          onClick={() =>
            navigate("/decks")
          }
        >
          Back to Decks
        </button>
      </div>
    </div>
  );
}

export default DeckDetails;