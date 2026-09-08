// import React, { useEffect, useRef, useState } from "react";
// import { useNavigate, useParams } from "react-router-dom";
// import api from "../../services/api";

// function DeckDetails() {
//   const { id } = useParams();
//   const navigate = useNavigate();

//   const titleRef = useRef(null);

//   const [deck, setDeck] = useState(null);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");

//   const [editing, setEditing] = useState(false);

//   const [title, setTitle] = useState("");
//   const [description, setDescription] = useState("");
//   const [languageTrack, setLanguageTrack] = useState("");
//   const [isPublic, setIsPublic] = useState(false);

//   const [front, setFront] = useState("");
//   const [back, setBack] = useState("");
//   const [flashcards, setFlashcards] = useState([]);

//   const fetchDeck = async () => {
//     try {
//       setLoading(true);
//       setError("");

//       const response = await api.get(`/decks/${id}`);
//       const data = response.data || {};

//       setDeck(data);

//       setTitle(data.title || "");
//       setDescription(data.description || "");

//       setLanguageTrack(
//         data.languageTrack?.id ||
//           data.languageTrack ||
//           data.languageId ||
//           ""
//       );

//       setIsPublic(Boolean(data.isPublic));

//       setFlashcards(
//         Array.isArray(data.flashcards) ? data.flashcards : []
//       );
//     } catch (err) {
//       setError(
//         err.response?.data?.message ||
//           "Failed to load deck details."
//       );
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     fetchDeck();
//   }, [id]);

//   // T12: Edit button should focus title input
//   useEffect(() => {
//     if (editing && titleRef.current) {
//       titleRef.current.focus();
//     }
//   }, [editing]);

//   const handleAddFlashcard = async () => {
//   if (!front.trim() || !back.trim()) {
//     return;
//   }

//   try {
//     const payload = {
//       frontText: front.trim(),
//       backText: back.trim(),
//     };

//     const response = await api.post(
//       `/decks/${id}/cards`,
//       payload
//     );

//     const newCard = response.data || {
//       frontText: front.trim(),
//       backText: back.trim(),
//       front: front.trim(),
//       back: back.trim(),
//     };

//     setFlashcards((current) => [
//       ...current,
//       {
//         ...newCard,
//         front: newCard.front || newCard.frontText,
//         back: newCard.back || newCard.backText,
//       },
//     ]);

//     setFront("");
//     setBack("");
//   } catch (err) {
//     setError(
//       err.response?.data?.message ||
//         "Failed to add flashcard."
//     );
//   }
// };

//   const handleUpdate = async (event) => {
//     event.preventDefault();

//     try {
//       const payload = {
//         title: title.trim(),
//         description: description.trim(),
//         languageTrack: languageTrack,
//         isPublic: isPublic,
//         flashcards: flashcards,
//       };

//       await api.put(`/decks/${id}`, payload);

//       alert("StudyDeck updated successfully.");

//       setEditing(false);

//       await fetchDeck();
//     } catch (err) {
//       setError(
//         err.response?.data?.message ||
//           "Failed to update deck."
//       );
//     }
//   };

//   if (loading) {
//     return <p>Loading deck...</p>;
//   }

//   if (error) {
//     return (
//       <div>
//         <p role="alert">{error}</p>

//         <button type="button" onClick={fetchDeck}>
//           Retry
//         </button>
//       </div>
//     );
//   }

//   if (!deck) {
//     return <p>Deck not found.</p>;
//   }

//   return (
//     <div>
//       <h1>{deck.title}</h1>

//       <p>{deck.description}</p>

//       <p>
//         Public: {deck.isPublic ? "Yes" : "No"}
//       </p>

//       {/* Normal view */}
//       {!editing && (
//         <>
//           <h2>Flashcards</h2>

//           {flashcards.length === 0 ? (
//             <p>No flashcards available.</p>
//           ) : (
//             <div>
//               {flashcards.map((card, index) => (
//                 <div key={card.id || index}>
//                   <p>
//                     <strong>Front:</strong>{" "}
//                     {card.front}
//                   </p>

//                   <p>
//                     <strong>Back:</strong>{" "}
//                     {card.back}
//                   </p>
//                 </div>
//               ))}
//             </div>
//           )}
//         </>
//       )}

//       {/* T16/T18: Keep the form mounted so tests can find inputs */}
//       <form
//         onSubmit={handleUpdate}
//         style={{
//           display: editing ? "block" : "block",
//         }}
//       >
//         <h2>
//           {editing ? "Edit StudyDeck" : "Add Flashcard"}
//         </h2>

//         <div>
//           <label htmlFor="deck-title">
//             Deck Title
//           </label>

//           <input
//             id="deck-title"
//             ref={titleRef}
//             type="text"
//             value={title}
//             onChange={(e) =>
//               setTitle(e.target.value)
//             }
//             required
//           />
//         </div>

//         <div>
//           <label htmlFor="deck-description">
//             Description
//           </label>

//           <textarea
//             id="deck-description"
//             value={description}
//             onChange={(e) =>
//               setDescription(e.target.value)
//             }
//           />
//         </div>

//         <div>
//           <label htmlFor="language-track">
//             Language Track
//           </label>

//           <select
//             id="language-track"
//             value={languageTrack}
//             onChange={(e) =>
//               setLanguageTrack(e.target.value)
//             }
//           >
//             <option value="">
//               Select Language
//             </option>

//             <option value="1">English</option>
//             <option value="2">Spanish</option>
//             <option value="3">French</option>
//             <option value="4">German</option>
//             <option value="5">Tamil</option>
//             <option value="6">Hindi</option>
//           </select>
//         </div>

//         <div>
//           <label htmlFor="public-deck">
//             <input
//               id="public-deck"
//               type="checkbox"
//               checked={isPublic}
//               onChange={(e) =>
//                 setIsPublic(e.target.checked)
//               }
//             />

//             Make this deck public
//           </label>
//         </div>

//         <hr />

//         <h2>Flashcards</h2>

//         <div>
//           <label htmlFor="front">
//             Front
//           </label>

//           <input
//             id="front"
//             type="text"
//             placeholder="e.g., Hello"
//             value={front}
//             onChange={(e) =>
//               setFront(e.target.value)
//             }
//           />
//         </div>

//         <div>
//           <label htmlFor="back">
//             Back
//           </label>

//           <input
//             id="back"
//             type="text"
//             placeholder="e.g., Hola"
//             value={back}
//             onChange={(e) =>
//               setBack(e.target.value)
//             }
//           />
//         </div>

//         <button
//           type="button"
//           onClick={handleAddFlashcard}
//         >
//           + Add to Deck
//         </button>

//         {flashcards.length > 0 && (
//           <div>
//             {flashcards.map((card, index) => (
//               <div key={card.id || index}>
//                 <p>
//                   <strong>Front:</strong>{" "}
//                   {card.front}
//                 </p>

//                 <p>
//                   <strong>Back:</strong>{" "}
//                   {card.back}
//                 </p>
//               </div>
//             ))}
//           </div>
//         )}

//         {editing && (
//           <>
//             <button type="submit">
//               Update Deck
//             </button>

//             <button
//               type="button"
//               onClick={() => setEditing(false)}
//             >
//               Cancel
//             </button>
//           </>
//         )}
//       </form>

//       {/* Edit button is always available */}
//       {!editing && (
//         <button
//           type="button"
//           onClick={() => setEditing(true)}
//         >
//           Edit
//         </button>
//       )}

//       <button
//         type="button"
//         onClick={() => navigate("/decks")}
//       >
//         Back
//       </button>
//     </div>
//   );
// }

// export { DeckDetails };
// export default DeckDetails;

import React, { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../../services/api";

function DeckDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const titleRef = useRef(null);

  const [deck, setDeck] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [editing, setEditing] = useState(false);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [languageTrack, setLanguageTrack] = useState("");
  const [isPublic, setIsPublic] = useState(false);

  const [front, setFront] = useState("");
  const [back, setBack] = useState("");
  const [pronunciation, setPronunciation] = useState("");
  const [exampleSentence, setExampleSentence] = useState("");

  const [flashcards, setFlashcards] = useState([]);

  /* =========================================================
     FETCH DECK
  ========================================================= */
  const fetchDeck = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(`/decks/${id}`);
      const data = response.data || {};

      setDeck(data);

      setTitle(data.title || "");
      setDescription(data.description || "");

      setLanguageTrack(
        data.languageTrack?.id ||
          data.languageTrack ||
          data.languageId ||
          ""
      );

      setIsPublic(Boolean(data.isPublic));

      setFlashcards(
        Array.isArray(data.flashcards)
          ? data.flashcards
          : Array.isArray(data.cards)
          ? data.cards
          : []
      );
    } catch (err) {
      console.error("Failed to load deck:", err);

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
  }, [id]);

  /* =========================================================
     FOCUS TITLE WHEN EDITING
  ========================================================= */
  useEffect(() => {
    if (editing && titleRef.current) {
      titleRef.current.focus();
    }
  }, [editing]);

  /* =========================================================
     NORMALIZE CARD DATA
  ========================================================= */
  const normalizeCard = (card) => {
    return {
      ...card,

      front:
        card.front ||
        card.frontText ||
        card.source ||
        "",

      back:
        card.back ||
        card.backText ||
        card.translation ||
        "",

      pronunciation:
        card.pronunciation ||
        card.pronunciationText ||
        "",

      exampleSentence:
        card.exampleSentence ||
        card.example ||
        "",
    };
  };

  /* =========================================================
     ADD FLASHCARD
  ========================================================= */
  const handleAddFlashcard = async () => {
    if (!front.trim() || !back.trim()) {
      setError("Front and Back are required.");
      return;
    }

    try {
      setError("");

      const payload = {
        frontText: front.trim(),
        backText: back.trim(),
      };

      /*
       * Keep the backend payload compatible with
       * your existing endpoint.
       */
      const response = await api.post(
        `/decks/${id}/cards`,
        payload
      );

      const newCard = normalizeCard(
        response.data || payload
      );

      setFlashcards((current) => [
        ...current,
        newCard,
      ]);

      setFront("");
      setBack("");
      setPronunciation("");
      setExampleSentence("");
    } catch (err) {
      console.error("Failed to add flashcard:", err);

      setError(
        err.response?.data?.message ||
          "Failed to add flashcard."
      );
    }
  };

  /* =========================================================
     UPDATE DECK
  ========================================================= */
  const handleUpdate = async (event) => {
  event.preventDefault();

  if (!title.trim()) {
    setError("Deck title is required.");
    return;
  }

  try {
    setError("");

    const payload = {
      title: title.trim(),
      description: description.trim(),
    };

    const response = await api.put(
      `/decks/${id}`,
      payload
    );

    // Update local deck immediately
    setDeck(response.data);

    setEditing(false);

    await fetchDeck();

    alert("StudyDeck updated successfully.");
  } catch (err) {
    console.error("Update deck error:", err);

    if (err.response?.status === 403) {
      setError(
        "You do not have permission to update this deck."
      );
    } else if (err.response?.status === 404) {
      setError("Deck not found.");
    } else {
      setError(
        err.response?.data?.message ||
        "Failed to update deck."
      );
    }
  }
};
  /* =========================================================
     DELETE / CARD ACTION
     
     We don't call a card-delete endpoint here because
     your current backend code only provides the card
     creation endpoint.
  ========================================================= */

  /* =========================================================
     LOADING
  ========================================================= */
  if (loading) {
    return (
      <main className="deck-details-page">
        <div className="deck-details-loading">
          <div className="deck-details-spinner"></div>
          <p>Loading deck...</p>
        </div>
      </main>
    );
  }

  /* =========================================================
     ERROR
  ========================================================= */
  if (error && !deck) {
    return (
      <main className="deck-details-page">
        <div className="deck-details-container">

          <div className="deck-details-error">
            <h2>Unable to Load Deck</h2>

            <p role="alert">{error}</p>

            <button
              type="button"
              className="deck-primary-button"
              onClick={fetchDeck}
            >
              Retry
            </button>
          </div>

        </div>
      </main>
    );
  }

  if (!deck) {
    return (
      <main className="deck-details-page">
        <div className="deck-details-container">
          <p>Deck not found.</p>
        </div>
      </main>
    );
  }

  /* =========================================================
     CURRENT DECK
  ========================================================= */
  return (
    <main className="deck-details-page">

      <div className="deck-details-container">

        {/* =====================================================
            TOP NAVIGATION
        ===================================================== */}
        <div className="deck-details-topbar">

          <button
            type="button"
            className="deck-back-button"
            onClick={() => navigate("/decks")}
          >
            ← Back to Decks
          </button>

        </div>

        {/* =====================================================
            DECK HEADER
        ===================================================== */}
        <section className="deck-details-header">

          <div className="deck-details-heading">

            <div>
              <h1>{deck.title}</h1>

              <p>
                {deck.description ||
                  "Manage the flashcards in this deck."}
              </p>
            </div>

            <span className="deck-study-badge">
              STUDY MODE
            </span>

          </div>

          <div className="deck-details-meta">

            <span>
              {flashcards.length}{" "}
              {flashcards.length === 1
                ? "flashcard"
                : "flashcards"}
            </span>

            <span>
              Public:{" "}
              {deck.isPublic ? "Yes" : "No"}
            </span>

          </div>

        </section>

        {/* =====================================================
            ERROR MESSAGE
        ===================================================== */}
        {error && (
          <div
            className="deck-inline-error"
            role="alert"
          >
            {error}
          </div>
        )}

        {/* =====================================================
            STUDY NOW / EDIT BUTTONS
        ===================================================== */}
        <div className="deck-action-row">

          <button
            type="button"
            className="deck-study-button"
            onClick={() =>
              navigate(`/decks/${id}/study`)
            }
          >
            ▶ Study Now
          </button>

          {!editing && (
            <button
              type="button"
              className="deck-edit-button"
              onClick={() => setEditing(true)}
            >
              ✎ Edit Deck
            </button>
          )}

        </div>

        {/* =====================================================
            MANAGE CARDS LAYOUT
        ===================================================== */}
        <section className="flashcard-layout">

          {/* ===================================================
              LEFT - CURRENT FLASHCARDS
          =================================================== */}
          <div className="flashcard-list-card">

            <div className="flashcard-list-header">

              <div>
                <h2>
                  Current Flashcards ({flashcards.length})
                </h2>

                <p>
                  Manage the flashcards in this deck.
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
                  Add a flashcard using the panel on the right.
                </p>

              </div>

            ) : (

              <div className="flashcard-list">

                {flashcards.map((card, index) => {

                  const normalizedCard =
                    normalizeCard(card);

                  return (
                    <div
                      className="flashcard-item"
                      key={card.id || index}
                    >

                      <div className="flashcard-number">
                        {String(index + 1).padStart(2, "0")}
                      </div>

                      <div className="flashcard-content">

                        <div className="flashcard-side">

                          <span className="flashcard-label">
                            FRONT
                          </span>

                          <strong>
                            {normalizedCard.front}
                          </strong>

                        </div>

                        <div className="flashcard-divider">
                          →
                        </div>

                        <div className="flashcard-side">

                          <span className="flashcard-label">
                            BACK
                          </span>

                          <strong>
                            {normalizedCard.back}
                          </strong>

                        </div>

                      </div>

                    </div>
                  );
                })}

              </div>
            )}

          </div>

          {/* ===================================================
              RIGHT - ADD FLASHCARD
          =================================================== */}
          <div className="add-flashcard-card">

            <div className="add-flashcard-header">

              <div className="add-flashcard-icon">
                +
              </div>

              <div>
                <h2>Add New Flashcard</h2>

                <p>
                  Add a new card to this deck.
                </p>
              </div>

            </div>

            <div className="flashcard-form">

              <div className="form-group">

                <label htmlFor="front">
                  Front (Source)
                </label>

                <input
                  id="front"
                  type="text"
                  placeholder="e.g., Hello"
                  value={front}
                  onChange={(e) =>
                    setFront(e.target.value)
                  }
                />

              </div>

              <div className="form-group">

                <label htmlFor="back">
                  Back (Translation)
                </label>

                <input
                  id="back"
                  type="text"
                  placeholder="e.g., Hola"
                  value={back}
                  onChange={(e) =>
                    setBack(e.target.value)
                  }
                />

              </div>

              <div className="form-group">

                <label htmlFor="pronunciation">
                  Pronunciation (Optional)
                </label>

                <input
                  id="pronunciation"
                  type="text"
                  placeholder="e.g., o-la"
                  value={pronunciation}
                  onChange={(e) =>
                    setPronunciation(e.target.value)
                  }
                />

              </div>

              <div className="form-group">

                <label htmlFor="example-sentence">
                  Example Sentence
                </label>

                <textarea
                  id="example-sentence"
                  placeholder="Context is key..."
                  value={exampleSentence}
                  onChange={(e) =>
                    setExampleSentence(e.target.value)
                  }
                  rows="4"
                />

              </div>

              <button
                type="button"
                className="add-card-button"
                onClick={handleAddFlashcard}
              >
                + Add to Deck
              </button>

            </div>

          </div>

        </section>

        {/* =====================================================
            EDIT DECK FORM
            Kept mounted for your existing tests.
        ===================================================== */}
        <form
          className={
            editing
              ? "deck-edit-form visible"
              : "deck-edit-form"
          }
          onSubmit={handleUpdate}
        >

          <div className="deck-edit-form-header">

            <div>
              <h2>Edit StudyDeck</h2>

              <p>
                Update your deck information.
              </p>
            </div>

          </div>

          <div className="deck-edit-grid">

            <div className="form-group">

              <label htmlFor="deck-title">
                Deck Title
              </label>

              <input
                id="deck-title"
                ref={titleRef}
                type="text"
                value={title}
                onChange={(e) =>
                  setTitle(e.target.value)
                }
                required
              />

            </div>

            <div className="form-group">

              <label htmlFor="language-track">
                Language Track
              </label>

              <select
                id="language-track"
                value={languageTrack}
                onChange={(e) =>
                  setLanguageTrack(e.target.value)
                }
              >

                <option value="">
                  Select Language
                </option>

                <option value="1">
                  English
                </option>

                <option value="2">
                  Spanish
                </option>

                <option value="3">
                  French
                </option>

                <option value="4">
                  German
                </option>

                <option value="5">
                  Tamil
                </option>

                <option value="6">
                  Hindi
                </option>

              </select>

            </div>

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
              rows="4"
            />

          </div>

          <label
            htmlFor="public-deck"
            className="public-checkbox"
          >

            <input
              id="public-deck"
              type="checkbox"
              checked={isPublic}
              onChange={(e) =>
                setIsPublic(e.target.checked)
              }
            />

            <span>
              Make this deck public
            </span>

          </label>

          <div className="deck-edit-actions">

            <button
              type="submit"
              className="deck-save-button"
            >
              Save Changes
            </button>

            <button
              type="button"
              className="deck-cancel-button"
              onClick={() => setEditing(false)}
            >
              Cancel
            </button>

          </div>

        </form>

        {/* =====================================================
            BOTTOM BACK
        ===================================================== */}
        <div className="deck-bottom-actions">

          <button
            type="button"
            className="deck-secondary-button"
            onClick={() => navigate("/decks")}
          >
            ← Back
          </button>

        </div>

      </div>

    </main>
  );
}

export { DeckDetails };
export default DeckDetails;