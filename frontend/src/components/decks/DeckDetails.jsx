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
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../../services/api";

function DeckDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [deck, setDeck] = useState(null);
  const [flashcards, setFlashcards] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    front: "",
    back: "",
    pronunciation: "",
    exampleSentence: "",
  });

  const [adding, setAdding] = useState(false);

  // =========================
  // FETCH DECK
  // =========================
  useEffect(() => {
    const fetchDeck = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get(`/decks/${id}`);

        const data = response.data;

        setDeck(data);

        // Support different backend property names
        setFlashcards(
          data.flashcards ||
          data.cards ||
          []
        );
      } catch (err) {
        console.error("DECK DETAILS ERROR:", err);

        setError(
          err.response?.data?.message ||
          "Failed to load deck."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDeck();
  }, [id]);

  // =========================
  // FORM CHANGE
  // =========================
  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // =========================
  // ADD FLASHCARD
  // =========================
  const handleAddFlashcard = async (event) => {
    event.preventDefault();

    if (!formData.front.trim() || !formData.back.trim()) {
      setError("Front and Back are required.");
      return;
    }

    try {
      setAdding(true);
      setError("");

      const payload = {
        front: formData.front,
        back: formData.back,
        pronunciation: formData.pronunciation,
        exampleSentence: formData.exampleSentence,
      };

      const response = await api.post(
        `/decks/${id}/flashcards`,
        payload
      );

      const newFlashcard = response.data;

      setFlashcards((previous) => [
        ...previous,
        newFlashcard,
      ]);

      setFormData({
        front: "",
        back: "",
        pronunciation: "",
        exampleSentence: "",
      });

    } catch (err) {
      console.error("ADD FLASHCARD ERROR:", err);

      setError(
        err.response?.data?.message ||
        "Failed to add flashcard."
      );
    } finally {
      setAdding(false);
    }
  };

  // =========================
  // LOADING
  // =========================
  if (loading) {
    return (
      <main className="deck-details-page">
        <div className="deck-details-container">
          <p className="decks-loading">
            Loading deck...
          </p>
        </div>
      </main>
    );
  }

  // =========================
  // ERROR
  // =========================
  if (!deck) {
    return (
      <main className="deck-details-page">
        <div className="deck-details-container">

          <button
            type="button"
            className="back-decks-button"
            onClick={() => navigate("/decks")}
          >
            ← Back to Decks
          </button>

          <div className="decks-error">
            <p role="alert">
              {error || "Deck not found."}
            </p>
          </div>

        </div>
      </main>
    );
  }

  return (
    <main className="deck-details-page">

      <div className="deck-details-container">

        {/* =========================
            BACK BUTTON
        ========================= */}
        <button
          type="button"
          className="back-decks-button"
          onClick={() => navigate("/decks")}
        >
          ← Back to Decks
        </button>

        {/* =========================
            DECK HEADER
        ========================= */}
        <section className="deck-details-header">

          <div className="deck-title-area">

            <h1>
              {deck.title}
            </h1>

            <p>
              {deck.description ||
                "Build your vocabulary and improve your language skills."}
            </p>

          </div>

          <div className="mastery-badge">
            SPANISH MASTERY
          </div>

        </section>

        {/* =========================
            ERROR
        ========================= */}
        {error && (
          <div className="decks-error">
            <p role="alert">
              {error}
            </p>
          </div>
        )}

        {/* =========================
            FLASHCARD LAYOUT
        ========================= */}
        <div className="flashcard-layout">

          {/* =========================
              CURRENT FLASHCARDS
          ========================= */}
          <section className="flashcard-table-container">

            <div className="section-heading">

              <div>
                <h2>
                  Current Flashcards
                </h2>

                <span className="flashcard-count">
                  {flashcards.length} cards
                </span>
              </div>

            </div>

            {flashcards.length === 0 ? (

              <div className="empty-flashcards">
                <div className="empty-icon">
                  +
                </div>

                <h3>
                  No flashcards yet
                </h3>

                <p>
                  Add your first flashcard using the form.
                </p>
              </div>

            ) : (

              <div className="table-wrapper">

                <table className="flashcard-table">

                  <thead>
                    <tr>
                      <th>
                        Front
                      </th>

                      <th>
                        Back
                      </th>

                      <th>
                        Status
                      </th>
                    </tr>
                  </thead>

                  <tbody>

                    {flashcards.map(
                      (flashcard, index) => (

                        <tr
                          key={
                            flashcard.id ||
                            index
                          }
                        >

                          <td>
                            <strong>
                              {flashcard.front}
                            </strong>
                          </td>

                          <td>
                            {flashcard.back}
                          </td>

                          <td>
                            <span className="status-active">
                              ACTIVE
                            </span>
                          </td>

                        </tr>

                      )
                    )}

                  </tbody>

                </table>

              </div>

            )}

          </section>

          {/* =========================
              ADD FLASHCARD
          ========================= */}
          <section className="add-flashcard-card">

            <div className="add-card-header">

              <div className="add-card-icon">
                +
              </div>

              <div>
                <h2>
                  Add New Flashcard
                </h2>

                <p>
                  Add a new word to this deck.
                </p>
              </div>

            </div>

            <form
              onSubmit={handleAddFlashcard}
              className="flashcard-form"
            >

              {/* FRONT */}
              <div className="form-group">

                <label htmlFor="front">
                  Front (Source)
                </label>

                <input
                  id="front"
                  name="front"
                  type="text"
                  placeholder="e.g. Hello"
                  value={formData.front}
                  onChange={handleChange}
                  required
                />

              </div>

              {/* BACK */}
              <div className="form-group">

                <label htmlFor="back">
                  Back (Translation)
                </label>

                <input
                  id="back"
                  name="back"
                  type="text"
                  placeholder="e.g. Hola"
                  value={formData.back}
                  onChange={handleChange}
                  required
                />

              </div>

              {/* PRONUNCIATION */}
              <div className="form-group">

                <label htmlFor="pronunciation">
                  Pronunciation
                  <span className="optional-label">
                    Optional
                  </span>
                </label>

                <input
                  id="pronunciation"
                  name="pronunciation"
                  type="text"
                  placeholder="e.g. OH-la"
                  value={
                    formData.pronunciation
                  }
                  onChange={handleChange}
                />

              </div>

              {/* EXAMPLE */}
              <div className="form-group">

                <label htmlFor="exampleSentence">
                  Example Sentence
                </label>

                <textarea
                  id="exampleSentence"
                  name="exampleSentence"
                  placeholder="Context is key..."
                  value={
                    formData.exampleSentence
                  }
                  onChange={handleChange}
                  rows="4"
                />

              </div>

              <button
                type="submit"
                className="add-flashcard-button"
                disabled={adding}
              >
                {adding
                  ? "Adding..."
                  : "+ Add to Deck"}
              </button>

            </form>

          </section>

        </div>

      </div>

    </main>
  );
}

export default DeckDetails;