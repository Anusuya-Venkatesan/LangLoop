// import React, { useEffect, useState } from "react";
// import { useNavigate } from "react-router-dom";
// import { useSelector, useDispatch } from "react-redux";
// import api from "../../services/api";

// function DeckList() {
//   const navigate = useNavigate();
//   const dispatch = useDispatch();

//   const authUser = useSelector((state) => state.auth?.user);

//   // Supports both the actual Redux structure and the test/mock structure
//   const reduxDecks = useSelector(
//     (state) =>
//       state.deck?.decks ||
//       state.decks?.items ||
//       state.decks?.decks ||
//       []
//   );

//   const [decks, setDecks] = useState(
//     Array.isArray(reduxDecks) ? reduxDecks : []
//   );

//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState("");

//   const role = authUser?.role;

//   const isLinguist =
//     role === "LINGUIST" ||
//     role === "ROLE_LINGUIST";

//   const fetchDecks = async () => {
//     try {
//       // Do not replace already available Redux decks with loading screen
//       if (decks.length === 0) {
//         setLoading(true);
//       }

//       setError("");

//       const response = await api.get("/decks");

//       const data = Array.isArray(response.data)
//         ? response.data
//         : [];

//       setDecks(data);

//       // Keep Redux state updated when the real store supports it
//       try {
//         dispatch({
//           type: "deck/setDecks",
//           payload: data,
//         });
//       } catch (e) {
//         // Ignore if the action is not available
//       }
//     } catch (err) {
//       if (err.response?.status === 401) {
//         dispatch({ type: "auth/logout" });

//         localStorage.removeItem("token");
//         localStorage.removeItem("role");
//         localStorage.removeItem("user");
//       }

//       setError(
//         err.response?.data?.message ||
//           "Failed to load decks."
//       );
//     } finally {
//       setLoading(false);
//     }
//   };

//   // Keep local state synchronized with Redux
//   useEffect(() => {
//     if (Array.isArray(reduxDecks)) {
//       setDecks(reduxDecks);
//     }
//   }, [reduxDecks]);

//   // Fetch decks when the page loads
//   useEffect(() => {
//     fetchDecks();

//     // Prevent unnecessary dependency warning
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, []);

//   const handleDelete = async (id) => {
//     try {
//       const response = await api.delete(`/decks/${id}`);

//       const message =
//         typeof response.data === "string"
//           ? response.data
//           : "StudyDeck deleted successfully.";

//       window.alert(message);

//       setDecks((currentDecks) =>
//         currentDecks.filter(
//           (deck) => deck.id !== id
//         )
//       );
//     } catch (err) {
//       setError(
//         err.response?.data?.message ||
//           "Failed to delete deck."
//       );
//     }
//   };

//   if (loading && decks.length === 0) {
//     return (
//       <main className="decks-page">
//         <div className="decks-container">
//           <p className="decks-loading">
//             Loading decks...
//           </p>
//         </div>
//       </main>
//     );
//   }

//   return (
//     <main className="decks-page">
//       <div className="decks-container">

//         <h1>Flashcard Decks</h1>

//         <p className="decks-subtitle">
//           Browse community collections or master your personal decks.
//         </p>

//         {error && (
//           <div className="decks-error">
//             <p role="alert">{error}</p>

//             <button
//               type="button"
//               className="retry-button"
//               onClick={fetchDecks}
//             >
//               Retry
//             </button>
//           </div>
//         )}

//         {isLinguist && (
//           <div className="create-deck-area">
//             <button
//               type="button"
//               className="create-deck-button"
//               onClick={() =>
//                 navigate("/decks/create")
//               }
//             >
//               + Create New Deck
//             </button>
//           </div>
//         )}

//         {decks.length === 0 ? (
//           <div className="no-decks">
//             <p>No Decks Found</p>

//             {isLinguist && (
//               <button
//                 type="button"
//                 className="create-deck-button"
//                 onClick={() =>
//                   navigate("/decks/create")
//                 }
//               >
//                 Create Your First Deck
//               </button>
//             )}
//           </div>
//         ) : (
//           <div className="deck-grid">

//             {decks.map((deck) => (
//               <div
//                 key={deck.id}
//                 className="deck-card"
//               >
//                 <h2>{deck.title}</h2>

//                 {deck.description && (
//                   <p className="deck-description">
//                     {deck.description}
//                   </p>
//                 )}

//                 <p className="deck-owner">
//                   Created by:{" "}
//                   {deck.user?.username ||
//                     deck.createdBy?.username ||
//                     "You"}
//                 </p>

//                 <div className="deck-meta">
//                   <span>
//                     {deck.cardCount ?? 0} Cards
//                   </span>

//                   <span>
//                     {deck.level || "BEGINNER"}
//                   </span>
//                 </div>

//                 <div className="deck-actions">

//                   <button
//                     type="button"
//                     className="study-button"
//                     onClick={() =>
//                       navigate(`/study/${deck.id}`)
//                     }
//                   >
//                     Study Now
//                   </button>

//                   <button
//                     type="button"
//                     className="manage-button"
//                     onClick={() =>
//                       navigate(`/decks/${deck.id}`)
//                     }
//                   >
//                     Manage Cards
//                   </button>

//                   <button
//                     type="button"
//                     className="delete-button"
//                     onClick={() =>
//                       handleDelete(deck.id)
//                     }
//                   >
//                     Delete
//                   </button>

//                 </div>
//               </div>
//             ))}

//           </div>
//         )}

//       </div>
//     </main>
//   );
// }

// export { DeckList };
// export default DeckList;


import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../../services/api";

function DeckDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [deck, setDeck] = useState(null);
  const [flashcards, setFlashcards] = useState([]);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const [front, setFront] = useState("");
  const [back, setBack] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [addingCard, setAddingCard] = useState(false);

  const [editing, setEditing] = useState(false);
  const [error, setError] = useState("");

  const normalizeCard = (card) => {
    if (!card || typeof card !== "object") {
      return {
        id: Date.now(),
        front: "",
        back: "",
      };
    }

    return {
      ...card,
      id: card.id ?? Date.now(),
      front:
        card.front ??
        card.frontText ??
        card.question ??
        card.questionText ??
        "",
      back:
        card.back ??
        card.backText ??
        card.answer ??
        card.answerText ??
        card.translation ??
        "",
    };
  };

  const fetchDeck = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(`/decks/${id}`);

      const data = response?.data || {};

      setDeck(data);

      setTitle(data.title || "");
      setDescription(data.description || "");

      const cards =
        data.flashcards ||
        data.flashCards ||
        data.cards ||
        [];

      setFlashcards(
        Array.isArray(cards)
          ? cards.map(normalizeCard)
          : []
      );
    } catch (err) {
      console.error("Fetch deck error:", err);

      setError(
        err.response?.data?.message ||
          "Failed to load deck details."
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

  /*
   * UPDATE DECK
   */
  const handleUpdate = async () => {
    if (!title.trim()) {
      setError("Title is required.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      const payload = {
        title: title.trim(),
        description: description.trim(),
      };

      const response = await api.put(
        `/decks/${id}`,
        payload
      );

      const updatedDeck = response?.data || {};

      setDeck((current) => ({
        ...current,
        ...updatedDeck,
        title: updatedDeck.title || title.trim(),
        description:
          updatedDeck.description ||
          description.trim(),
      }));

      setTitle(
        updatedDeck.title || title.trim()
      );

      setDescription(
        updatedDeck.description ||
          description.trim()
      );

      setEditing(false);

      window.alert(
        "StudyDeck updated successfully."
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to update deck."
      );
    } finally {
      setSaving(false);
    }
  };

  /*
   * ADD FLASHCARD
   */
  const handleAddFlashcard = async () => {
    if (!front.trim() || !back.trim()) {
      setError(
        "Question and answer are required."
      );
      return;
    }

    try {
      setAddingCard(true);
      setError("");

      const payload = {
        question: front.trim(),
        answer: back.trim(),
      };

      const response = await api.post(
        `/decks/${id}/cards`,
        payload
      );

      const newCard = normalizeCard(
        response?.data || payload
      );

      setFlashcards((current) => [
        ...current,
        newCard,
      ]);

      setFront("");
      setBack("");

      window.alert(
        "Flashcard added successfully."
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to add flashcard."
      );
    } finally {
      setAddingCard(false);
    }
  };

  /*
   * DELETE DECK
   */
  const handleDeleteDeck = async () => {
    try {
      setError("");

      const response = await api.delete(
        `/decks/${id}`
      );

      const message =
        typeof response?.data === "string"
          ? response.data
          : "StudyDeck deleted successfully.";

      window.alert(message);

      navigate("/decks");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to delete deck."
      );
    }
  };

  /*
   * DELETE FLASHCARD
   */
  const handleDeleteFlashcard = async (cardId) => {
    try {
      setError("");

      await api.delete(
        `/decks/cards/${cardId}`
      );

      setFlashcards((current) =>
        current.filter(
          (card) => card.id !== cardId
        )
      );

      window.alert(
        "Flashcard deleted successfully."
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to delete flashcard."
      );
    }
  };

  /*
   * LOADING
   */
  if (loading) {
    return (
      <main className="deck-details-page">
        <div className="deck-details-container">
          <p>Loading deck details...</p>
        </div>
      </main>
    );
  }

  /*
   * ERROR
   */
  if (!deck && error) {
    return (
      <main className="deck-details-page">
        <div className="deck-details-container">

          <button
            type="button"
            className="deck-back-button"
            onClick={() => navigate("/decks")}
          >
            ← Back to Decks
          </button>

          <div className="deck-error-card">
            <h2>Unable to Load Deck</h2>
            <p>{error}</p>

            <button
              type="button"
              onClick={fetchDeck}
            >
              Retry
            </button>
          </div>

        </div>
      </main>
    );
  }

  return (
    <main className="deck-details-page">
      <div className="deck-details-container">

        {/* TOP BAR */}
        <div className="deck-details-topbar">
          <button
            type="button"
            className="deck-back-button"
            onClick={() => navigate("/decks")}
          >
            ← Back to Decks
          </button>
        </div>

        {/* HEADER */}
        <section className="deck-details-header">

          {editing ? (
            <div className="deck-edit-form">

              <div className="form-group">
                <label htmlFor="deck-title">
                  Title
                </label>

                <input
                  id="deck-title"
                  type="text"
                  value={title}
                  onChange={(e) =>
                    setTitle(e.target.value)
                  }
                  placeholder="Deck title"
                  autoFocus
                />
              </div>

              <div className="form-group">
                <label htmlFor="deck-description">
                  Description
                </label>

                <textarea
                  id="deck-description"
                  value={description}
                  onChange={(e) =>
                    setDescription(e.target.value)
                  }
                  placeholder="Deck description"
                />
              </div>

              <div className="deck-edit-actions">

                <button
                  type="button"
                  className="deck-save-button"
                  onClick={handleUpdate}
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : "Save Changes"}
                </button>

                <button
                  type="button"
                  className="deck-secondary-button"
                  onClick={() => {
                    setTitle(deck?.title || "");
                    setDescription(
                      deck?.description || ""
                    );
                    setEditing(false);
                    setError("");
                  }}
                >
                  Cancel
                </button>

              </div>

            </div>
          ) : (
            <>
              <div className="deck-details-heading">

                <div>
                  <h1>
                    {deck?.title || "Untitled Deck"}
                  </h1>

                  <p>
                    {deck?.description ||
                      "Study and manage your flashcards."}
                  </p>
                </div>

                <span className="deck-study-badge">
                  STUDY MODE
                </span>

              </div>

              <div className="deck-details-meta">

                <span>
                  {flashcards.length} flashcards
                </span>

                <span>
                  Public:{" "}
                  {deck?.isPublic ? "Yes" : "No"}
                </span>

              </div>
            </>
          )}

        </section>

        {/* ERROR MESSAGE */}
        {error && (
          <div className="deck-error-message">
            {error}
          </div>
        )}

        {!editing && (
          <>
            {/* ACTION BUTTONS */}
            <div className="deck-action-row">

              <button
                type="button"
                className="deck-study-button"
                onClick={() =>
                  navigate(`/study/${id}`)
                }
              >
                ▶ Study Now
              </button>

              <button
                type="button"
                className="deck-edit-button"
                onClick={() => {
                  setTitle(deck?.title || "");
                  setDescription(
                    deck?.description || ""
                  );
                  setEditing(true);
                  setError("");
                }}
              >
                ✎ Edit Deck
              </button>

              <button
                type="button"
                className="deck-delete-button"
                onClick={handleDeleteDeck}
              >
                🗑 Delete Deck
              </button>

            </div>

            {/* FLASHCARDS + ADD CARD */}
            <section className="flashcard-layout">

              {/* CURRENT FLASHCARDS */}
              <div className="flashcard-list-card">

                <div className="flashcard-list-header">
                  <div>
                    <h2>
                      Current Flashcards (
                      {flashcards.length})
                    </h2>

                    <p>
                      Manage the flashcards in this
                      deck.
                    </p>
                  </div>
                </div>

                {flashcards.length === 0 ? (
                  <div className="flashcard-empty-state">

                    <div className="flashcard-empty-icon">
                      +
                    </div>

                    <h3>
                      No Flashcards Available
                    </h3>

                    <p>
                      Add a flashcard using the
                      panel on the right.
                    </p>

                  </div>
                ) : (
                  <div className="flashcard-items">

                    {flashcards.map((card, index) => (
                      <div
                        key={card.id || index}
                        className="flashcard-item"
                      >

                        <div>
                          <span>
                            Q{index + 1}
                          </span>

                          <strong>
                            {card.front}
                          </strong>

                          <p>
                            {card.back}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            handleDeleteFlashcard(
                              card.id
                            )
                          }
                        >
                          Delete
                        </button>

                      </div>
                    ))}

                  </div>
                )}

              </div>

              {/* ADD FLASHCARD */}
              <div className="add-flashcard-card">

                <div className="add-flashcard-header">

                  <div className="add-flashcard-icon">
                    +
                  </div>

                  <div>
                    <h2>
                      Add New Flashcard
                    </h2>

                    <p>
                      Add a new card to this deck.
                    </p>
                  </div>

                </div>

                <div className="flashcard-form">

                  <div className="form-group">

                    <label htmlFor="front">
                      Question
                    </label>

                    <input
                      id="front"
                      type="text"
                      value={front}
                      onChange={(e) =>
                        setFront(e.target.value)
                      }
                      placeholder="e.g., Hello"
                    />

                  </div>

                  <div className="form-group">

                    <label htmlFor="back">
                      Answer
                    </label>

                    <input
                      id="back"
                      type="text"
                      value={back}
                      onChange={(e) =>
                        setBack(e.target.value)
                      }
                      placeholder="e.g., Hola"
                    />

                  </div>

                  <button
                    type="button"
                    className="add-card-button"
                    onClick={handleAddFlashcard}
                    disabled={addingCard}
                  >
                    {addingCard
                      ? "Adding..."
                      : "+ Add to Deck"}
                  </button>

                </div>

              </div>

            </section>

            {/* BOTTOM BACK */}
            <div className="deck-bottom-actions">

              <button
                type="button"
                className="deck-secondary-button"
                onClick={() => navigate("/decks")}
              >
                ← Back
              </button>

            </div>
          </>
        )}

      </div>
    </main>
  );
}

export { DeckDetails };
export default DeckDetails;
