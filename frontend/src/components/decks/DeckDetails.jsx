import React, {
  useEffect,
  useState,
} from "react";
import {
  useNavigate,
  useParams,
} from "react-router-dom";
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

      const response = await api.get(
        `/decks/${id}`
      );

      setDeck(response.data);
    } catch (err) {
      setDeck(null);

      setError(
        err.response?.data?.message ||
          "Failed to load deck details."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDeck();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  if (loading) {
    return <p>Loading deck details...</p>;
  }

  if (error) {
    return (
      <div>
        <p role="alert">{error}</p>

        <button
          type="button"
          onClick={fetchDeck}
        >
          Retry
        </button>
      </div>
    );
  }

  if (!deck) {
    return (
      <div>
        <p role="alert">
          Failed to load deck details.
        </p>

        <button
          type="button"
          onClick={fetchDeck}
        >
          Retry
        </button>
      </div>
    );
  }

  const flashcards = Array.isArray(
    deck.flashcards
  )
    ? deck.flashcards
    : [];

  return (
    <div>
      <h1>{deck.title}</h1>

      <p>
        {deck.description || ""}
      </p>

      <p>
        Public:{" "}
        {deck.isPublic ? "Yes" : "No"}
      </p>

      <h2>Flashcards</h2>

      {flashcards.length === 0 ? (
        <p>No flashcards available.</p>
      ) : (
        <div>
          {flashcards.map((card) => (
            <div key={card.id}>
              <p>
                <strong>Front:</strong>{" "}
                {card.front}
              </p>

              <p>
                <strong>Back:</strong>{" "}
                {card.back}
              </p>
            </div>
          ))}
        </div>
      )}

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
        Back
      </button>
    </div>
  );
}

export default DeckDetails;