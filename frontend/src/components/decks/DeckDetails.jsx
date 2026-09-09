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
//   const [pronunciation, setPronunciation] = useState("");
//   const [exampleSentence, setExampleSentence] = useState("");

//   const [flashcards, setFlashcards] = useState([]);

//   /* =========================================================
//      FETCH DECK
//   ========================================================= */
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
//         Array.isArray(data.flashcards)
//           ? data.flashcards
//           : Array.isArray(data.cards)
//           ? data.cards
//           : []
//       );
//     } catch (err) {
//       console.error("Failed to load deck:", err);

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

//   /* =========================================================
//      FOCUS TITLE WHEN EDITING
//   ========================================================= */
//   useEffect(() => {
//     if (editing && titleRef.current) {
//       titleRef.current.focus();
//     }
//   }, [editing]);

//   /* =========================================================
//      NORMALIZE CARD DATA
//   ========================================================= */
//   const normalizeCard = (card) => {
//     return {
//       ...card,

//       front:
//         card.front ||
//         card.frontText ||
//         card.source ||
//         "",

//       back:
//         card.back ||
//         card.backText ||
//         card.translation ||
//         "",

//       pronunciation:
//         card.pronunciation ||
//         card.pronunciationText ||
//         "",

//       exampleSentence:
//         card.exampleSentence ||
//         card.example ||
//         "",
//     };
//   };

//   /* =========================================================
//      ADD FLASHCARD
//   ========================================================= */
//   const handleAddFlashcard = async () => {
//     if (!front.trim() || !back.trim()) {
//       setError("Front and Back are required.");
//       return;
//     }

//     try {
//       setError("");

//       const payload = {
//         frontText: front.trim(),
//         backText: back.trim(),
//       };

//       /*
//        * Keep the backend payload compatible with
//        * your existing endpoint.
//        */
//       const response = await api.post(
//         `/decks/${id}/cards`,
//         payload
//       );

//       const newCard = normalizeCard(
//         response.data || payload
//       );

//       setFlashcards((current) => [
//         ...current,
//         newCard,
//       ]);

//       setFront("");
//       setBack("");
//       setPronunciation("");
//       setExampleSentence("");
//     } catch (err) {
//       console.error("Failed to add flashcard:", err);

//       setError(
//         err.response?.data?.message ||
//           "Failed to add flashcard."
//       );
//     }
//   };

//   /* =========================================================
//      UPDATE DECK
//   ========================================================= */
//   const handleUpdate = async (event) => {
//   event.preventDefault();

//   if (!title.trim()) {
//     setError("Deck title is required.");
//     return;
//   }

//   try {
//     setError("");

//     const payload = {
//       title: title.trim(),
//       description: description.trim(),
//     };

//     const response = await api.put(
//       `/decks/${id}`,
//       payload
//     );

//     // Update local deck immediately
//     setDeck(response.data);

//     setEditing(false);

//     await fetchDeck();

//     alert("StudyDeck updated successfully.");
//   } catch (err) {
//     console.error("Update deck error:", err);

//     if (err.response?.status === 403) {
//       setError(
//         "You do not have permission to update this deck."
//       );
//     } else if (err.response?.status === 404) {
//       setError("Deck not found.");
//     } else {
//       setError(
//         err.response?.data?.message ||
//         "Failed to update deck."
//       );
//     }
//   }
// };
//   /* =========================================================
//      DELETE / CARD ACTION
     
//      We don't call a card-delete endpoint here because
//      your current backend code only provides the card
//      creation endpoint.
//   ========================================================= */

//   /* =========================================================
//      LOADING
//   ========================================================= */
//   if (loading) {
//     return (
//       <main className="deck-details-page">
//         <div className="deck-details-loading">
//           <div className="deck-details-spinner"></div>
//           <p>Loading deck...</p>
//         </div>
//       </main>
//     );
//   }

//   /* =========================================================
//      ERROR
//   ========================================================= */
//   if (error && !deck) {
//     return (
//       <main className="deck-details-page">
//         <div className="deck-details-container">

//           <div className="deck-details-error">
//             <h2>Unable to Load Deck</h2>

//             <p role="alert">{error}</p>

//             <button
//               type="button"
//               className="deck-primary-button"
//               onClick={fetchDeck}
//             >
//               Retry
//             </button>
//           </div>

//         </div>
//       </main>
//     );
//   }

//   if (!deck) {
//     return (
//       <main className="deck-details-page">
//         <div className="deck-details-container">
//           <p>Deck not found.</p>
//         </div>
//       </main>
//     );
//   }

//   /* =========================================================
//      CURRENT DECK
//   ========================================================= */
//   return (
//     <main className="deck-details-page">

//       <div className="deck-details-container">

//         {/* =====================================================
//             TOP NAVIGATION
//         ===================================================== */}
//         <div className="deck-details-topbar">

//           <button
//             type="button"
//             className="deck-back-button"
//             onClick={() => navigate("/decks")}
//           >
//             ← Back to Decks
//           </button>

//         </div>

//         {/* =====================================================
//             DECK HEADER
//         ===================================================== */}
//         <section className="deck-details-header">

//           <div className="deck-details-heading">

//             <div>
//               <h1>{deck.title}</h1>

//               <p>
//                 {deck.description ||
//                   "Manage the flashcards in this deck."}
//               </p>
//             </div>

//             <span className="deck-study-badge">
//               STUDY MODE
//             </span>

//           </div>

//           <div className="deck-details-meta">

//             <span>
//               {flashcards.length}{" "}
//               {flashcards.length === 1
//                 ? "flashcard"
//                 : "flashcards"}
//             </span>

//             <span>
//               Public:{" "}
//               {deck.isPublic ? "Yes" : "No"}
//             </span>

//           </div>

//         </section>

//         {/* =====================================================
//             ERROR MESSAGE
//         ===================================================== */}
//         {error && (
//           <div
//             className="deck-inline-error"
//             role="alert"
//           >
//             {error}
//           </div>
//         )}

//         {/* =====================================================
//             STUDY NOW / EDIT BUTTONS
//         ===================================================== */}
//         <div className="deck-action-row">

//           <button
//             type="button"
//             className="deck-study-button"
//             onClick={() =>
//               navigate(`/decks/${id}/study`)
//             }
//           >
//             ▶ Study Now
//           </button>

//           {!editing && (
//             <button
//               type="button"
//               className="deck-edit-button"
//               onClick={() => setEditing(true)}
//             >
//               ✎ Edit Deck
//             </button>
//           )}

//         </div>

//         {/* =====================================================
//             MANAGE CARDS LAYOUT
//         ===================================================== */}
//         <section className="flashcard-layout">

//           {/* ===================================================
//               LEFT - CURRENT FLASHCARDS
//           =================================================== */}
//           <div className="flashcard-list-card">

//             <div className="flashcard-list-header">

//               <div>
//                 <h2>
//                   Current Flashcards ({flashcards.length})
//                 </h2>

//                 <p>
//                   Manage the flashcards in this deck.
//                 </p>
//               </div>

//             </div>

//             {flashcards.length === 0 ? (

//               <div className="flashcard-empty-state">

//                 <div className="flashcard-empty-icon">
//                   +
//                 </div>

//                 <h3>
//                   No Flashcards Available
//                 </h3>

//                 <p>
//                   Add a flashcard using the panel on the right.
//                 </p>

//               </div>

//             ) : (

//               <div className="flashcard-list">

//                 {flashcards.map((card, index) => {

//                   const normalizedCard =
//                     normalizeCard(card);

//                   return (
//                     <div
//                       className="flashcard-item"
//                       key={card.id || index}
//                     >

//                       <div className="flashcard-number">
//                         {String(index + 1).padStart(2, "0")}
//                       </div>

//                       <div className="flashcard-content">

//                         <div className="flashcard-side">

//                           <span className="flashcard-label">
//                             FRONT
//                           </span>

//                           <strong>
//                             {normalizedCard.front}
//                           </strong>

//                         </div>

//                         <div className="flashcard-divider">
//                           →
//                         </div>

//                         <div className="flashcard-side">

//                           <span className="flashcard-label">
//                             BACK
//                           </span>

//                           <strong>
//                             {normalizedCard.back}
//                           </strong>

//                         </div>

//                       </div>

//                     </div>
//                   );
//                 })}

//               </div>
//             )}

//           </div>

//           {/* ===================================================
//               RIGHT - ADD FLASHCARD
//           =================================================== */}
//           <div className="add-flashcard-card">

//             <div className="add-flashcard-header">

//               <div className="add-flashcard-icon">
//                 +
//               </div>

//               <div>
//                 <h2>Add New Flashcard</h2>

//                 <p>
//                   Add a new card to this deck.
//                 </p>
//               </div>

//             </div>

//             <div className="flashcard-form">

//               <div className="form-group">

//                 <label htmlFor="front">
//                   Front (Source)
//                 </label>

//                 <input
//                   id="front"
//                   type="text"
//                   placeholder="e.g., Hello"
//                   value={front}
//                   onChange={(e) =>
//                     setFront(e.target.value)
//                   }
//                 />

//               </div>

//               <div className="form-group">

//                 <label htmlFor="back">
//                   Back (Translation)
//                 </label>

//                 <input
//                   id="back"
//                   type="text"
//                   placeholder="e.g., Hola"
//                   value={back}
//                   onChange={(e) =>
//                     setBack(e.target.value)
//                   }
//                 />

//               </div>

//               <div className="form-group">

//                 <label htmlFor="pronunciation">
//                   Pronunciation (Optional)
//                 </label>

//                 <input
//                   id="pronunciation"
//                   type="text"
//                   placeholder="e.g., o-la"
//                   value={pronunciation}
//                   onChange={(e) =>
//                     setPronunciation(e.target.value)
//                   }
//                 />

//               </div>

//               <div className="form-group">

//                 <label htmlFor="example-sentence">
//                   Example Sentence
//                 </label>

//                 <textarea
//                   id="example-sentence"
//                   placeholder="Context is key..."
//                   value={exampleSentence}
//                   onChange={(e) =>
//                     setExampleSentence(e.target.value)
//                   }
//                   rows="4"
//                 />

//               </div>

//               <button
//                 type="button"
//                 className="add-card-button"
//                 onClick={handleAddFlashcard}
//               >
//                 + Add to Deck
//               </button>

//             </div>

//           </div>

//         </section>

//         {/* =====================================================
//             EDIT DECK FORM
//             Kept mounted for your existing tests.
//         ===================================================== */}
//         <form
//           className={
//             editing
//               ? "deck-edit-form visible"
//               : "deck-edit-form"
//           }
//           onSubmit={handleUpdate}
//         >

//           <div className="deck-edit-form-header">

//             <div>
//               <h2>Edit StudyDeck</h2>

//               <p>
//                 Update your deck information.
//               </p>
//             </div>

//           </div>

//           <div className="deck-edit-grid">

//             <div className="form-group">

//               <label htmlFor="deck-title">
//                 Deck Title
//               </label>

//               <input
//                 id="deck-title"
//                 ref={titleRef}
//                 type="text"
//                 value={title}
//                 onChange={(e) =>
//                   setTitle(e.target.value)
//                 }
//                 required
//               />

//             </div>

//             <div className="form-group">

//               <label htmlFor="language-track">
//                 Language Track
//               </label>

//               <select
//                 id="language-track"
//                 value={languageTrack}
//                 onChange={(e) =>
//                   setLanguageTrack(e.target.value)
//                 }
//               >

//                 <option value="">
//                   Select Language
//                 </option>

//                 <option value="1">
//                   English
//                 </option>

//                 <option value="2">
//                   Spanish
//                 </option>

//                 <option value="3">
//                   French
//                 </option>

//                 <option value="4">
//                   German
//                 </option>

//                 <option value="5">
//                   Tamil
//                 </option>

//                 <option value="6">
//                   Hindi
//                 </option>

//               </select>

//             </div>

//           </div>

//           <div className="form-group">

//             <label htmlFor="deck-description">
//               Description
//             </label>

//             <textarea
//               id="deck-description"
//               value={description}
//               onChange={(e) =>
//                 setDescription(e.target.value)
//               }
//               rows="4"
//             />

//           </div>

//           <label
//             htmlFor="public-deck"
//             className="public-checkbox"
//           >

//             <input
//               id="public-deck"
//               type="checkbox"
//               checked={isPublic}
//               onChange={(e) =>
//                 setIsPublic(e.target.checked)
//               }
//             />

//             <span>
//               Make this deck public
//             </span>

//           </label>

//           <div className="deck-edit-actions">

//             <button
//               type="submit"
//               className="deck-save-button"
//             >
//               Save Changes
//             </button>

//             <button
//               type="button"
//               className="deck-cancel-button"
//               onClick={() => setEditing(false)}
//             >
//               Cancel
//             </button>

//           </div>

//         </form>

//         {/* =====================================================
//             BOTTOM BACK
//         ===================================================== */}
//         <div className="deck-bottom-actions">

//           <button
//             type="button"
//             className="deck-secondary-button"
//             onClick={() => navigate("/decks")}
//           >
//             ← Back
//           </button>

//         </div>

//       </div>

//     </main>
//   );
// }

// export { DeckDetails };
// export default DeckDetails;


// import React, { useEffect, useRef, useState } from "react";
// import { useNavigate, useParams } from "react-router-dom";
// import api from "../../services/api";

// function DeckDetails() {
//   const { id } = useParams();
//   const navigate = useNavigate();

//   const titleRef = useRef(null);

//   const [deck, setDeck] = useState(null);
//   const [flashcards, setFlashcards] = useState([]);

//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");

//   const [editing, setEditing] = useState(false);

//   const [title, setTitle] = useState("");
//   const [description, setDescription] = useState("");
//   const [languageTrack, setLanguageTrack] = useState("");
//   const [isPublic, setIsPublic] = useState(false);

//   const [front, setFront] = useState("");
//   const [back, setBack] = useState("");

//   /* =========================================================
//      FETCH DECK
//   ========================================================= */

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

//       const cards = Array.isArray(data.flashcards)
//         ? data.flashcards
//         : Array.isArray(data.cards)
//         ? data.cards
//         : [];

//       setFlashcards(cards);
//     } catch (err) {
//       console.error("Fetch deck error:", err);

//       setError(
//         err.response?.data?.message ||
//           err.response?.data ||
//           "Failed to load deck details."
//       );
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     fetchDeck();
//   }, [id]);

//   /* =========================================================
//      FOCUS TITLE WHEN EDITING
//   ========================================================= */

//   useEffect(() => {
//     if (editing && titleRef.current) {
//       titleRef.current.focus();
//     }
//   }, [editing]);

//   /* =========================================================
//      NORMALIZE FLASHCARD
//   ========================================================= */

//   const normalizeCard = (card) => ({
//     ...card,

//     front:
//       card.front ||
//       card.frontText ||
//       card.question ||
//       card.source ||
//       "",

//     back:
//       card.back ||
//       card.backText ||
//       card.answer ||
//       card.translation ||
//       "",
//   });

//   /* =========================================================
//      ADD FLASHCARD
//   ========================================================= */

//   const handleAddFlashcard = async () => {
//     if (!front.trim() || !back.trim()) {
//       setError("Question and Answer are required.");
//       return;
//     }

//     try {
//       setError("");

//       const payload = {
//         frontText: front.trim(),
//         backText: back.trim(),
//         question: front.trim(),
//         answer: back.trim(),
//       };

//       const response = await api.post(
//         `/decks/${id}/cards`,
//         payload
//       );

//       const newCard = normalizeCard(
//         response.data || payload
//       );

//       setFlashcards((current) => [
//         ...current,
//         newCard,
//       ]);

//       setFront("");
//       setBack("");
//     } catch (err) {
//       console.error("Add flashcard error:", err);

//       setError(
//         err.response?.data?.message ||
//           err.response?.data ||
//           "Failed to add flashcard."
//       );
//     }
//   };

//   /* =========================================================
//      UPDATE DECK
//   ========================================================= */

//   const handleUpdate = async (event) => {
//     event.preventDefault();

//     if (!title.trim()) {
//       setError("Deck title is required.");
//       return;
//     }

//     try {
//       setError("");

//       const payload = {
//         title: title.trim(),
//         description: description.trim(),
//       };

//       const response = await api.put(
//         `/decks/${id}`,
//         payload
//       );

//       const updatedDeck = response.data || {};

//       setDeck((current) => ({
//         ...current,
//         ...updatedDeck,
//         title:
//           updatedDeck.title ||
//           title.trim(),
//         description:
//           updatedDeck.description ||
//           description.trim(),
//       }));

//       setTitle(
//         updatedDeck.title ||
//           title.trim()
//       );

//       setDescription(
//         updatedDeck.description ||
//           description.trim()
//       );

//       setEditing(false);

//       alert("StudyDeck updated successfully.");
//     } catch (err) {
//       console.error("Update deck error:", err);

//       setError(
//         err.response?.data?.message ||
//           err.response?.data ||
//           "Failed to update deck."
//       );
//     }
//   };

//   /* =========================================================
//      DELETE DECK
//   ========================================================= */

//   const handleDelete = async () => {
//     const confirmed = window.confirm(
//       `Are you sure you want to delete "${deck?.title}"?`
//     );

//     if (!confirmed) {
//       return;
//     }

//     try {
//       setError("");

//       await api.delete(`/decks/${id}`);

//       alert("Deck deleted successfully.");

//       navigate("/decks");
//     } catch (err) {
//       console.error("Delete deck error:", err);

//       setError(
//         err.response?.data?.message ||
//           err.response?.data ||
//           "Failed to delete deck."
//       );
//     }
//   };

//   /* =========================================================
//      STUDY NOW
//   ========================================================= */

//   const handleStudyNow = () => {
//     if (flashcards.length === 0) {
//       setError(
//         "This deck has no flashcards. Add flashcards before studying."
//       );
//       return;
//     }

//     navigate(`/study/${id}`);
//   };

//   /* =========================================================
//      LOADING
//   ========================================================= */

//   if (loading) {
//     return (
//       <main className="deck-details-page">
//         <div className="deck-details-container">
//           <div className="deck-details-loading">
//             <div className="deck-details-spinner"></div>
//             <p>Loading deck...</p>
//           </div>
//         </div>
//       </main>
//     );
//   }

//   /* =========================================================
//      ERROR WHEN DECK DOES NOT EXIST
//   ========================================================= */

//   if (!deck) {
//     return (
//       <main className="deck-details-page">
//         <div className="deck-details-container">
//           <div className="deck-details-error">
//             <h2>Unable to Load Deck</h2>

//             <p role="alert">
//               {error || "Deck not found."}
//             </p>

//             <button
//               type="button"
//               className="deck-primary-button"
//               onClick={fetchDeck}
//             >
//               Retry
//             </button>

//             <button
//               type="button"
//               className="deck-secondary-button"
//               onClick={() => navigate("/decks")}
//             >
//               ← Back to Decks
//             </button>
//           </div>
//         </div>
//       </main>
//     );
//   }

//   /* =========================================================
//      MAIN PAGE
//   ========================================================= */

//   return (
//     <main className="deck-details-page">
//       <div className="deck-details-container">

//         {/* =====================================================
//             TOP BAR
//         ===================================================== */}

//         <div className="deck-details-topbar">
//           <button
//             type="button"
//             className="deck-back-button"
//             onClick={() => navigate("/decks")}
//           >
//             ← Back to Decks
//           </button>
//         </div>

//         {/* =====================================================
//             HEADER
//         ===================================================== */}

//         <section className="deck-details-header">
//           <div className="deck-details-heading">
//             <div>
//               <h1>{deck.title}</h1>

//               <p>
//                 {deck.description ||
//                   "Study and manage your flashcards."}
//               </p>
//             </div>

//             <span className="deck-study-badge">
//               STUDY MODE
//             </span>
//           </div>

//           <div className="deck-details-meta">
//             <span>
//               {flashcards.length}{" "}
//               {flashcards.length === 1
//                 ? "flashcard"
//                 : "flashcards"}
//             </span>

//             <span>
//               Public:{" "}
//               {deck.isPublic
//                 ? "Yes"
//                 : "No"}
//             </span>
//           </div>
//         </section>

//         {/* =====================================================
//             ERROR
//         ===================================================== */}

//         {error && (
//           <div
//             className="deck-inline-error"
//             role="alert"
//           >
//             {error}
//           </div>
//         )}

//         {/* =====================================================
//             ACTION BUTTONS
//         ===================================================== */}

//         <div className="deck-action-row">
//           <button
//             type="button"
//             className="deck-study-button"
//             onClick={handleStudyNow}
//           >
//             ▶ Study Now
//           </button>

//           {!editing && (
//             <button
//               type="button"
//               className="deck-edit-button"
//               onClick={() => {
//                 setError("");
//                 setEditing(true);
//               }}
//             >
//               ✎ Edit Deck
//             </button>
//           )}

//           <button
//             type="button"
//             className="deck-delete-button"
//             onClick={handleDelete}
//           >
//             🗑 Delete Deck
//           </button>
//         </div>

//         {/* =====================================================
//             MANAGE CARDS
//         ===================================================== */}

//         <section className="flashcard-layout">

//           {/* ===================================================
//               LEFT SIDE - CURRENT CARDS
//           =================================================== */}

//           <div className="flashcard-list-card">

//             <div className="flashcard-list-header">
//               <div>
//                 <h2>
//                   Current Flashcards ({flashcards.length})
//                 </h2>

//                 <p>
//                   Manage the flashcards in this deck.
//                 </p>
//               </div>
//             </div>

//             {flashcards.length === 0 ? (
//               <div className="flashcard-empty-state">
//                 <div className="flashcard-empty-icon">
//                   +
//                 </div>

//                 <h3>
//                   No Flashcards Available
//                 </h3>

//                 <p>
//                   Add a flashcard using the panel
//                   on the right.
//                 </p>
//               </div>
//             ) : (
//               <div className="flashcard-list">
//                 {flashcards.map((card, index) => {
//                   const normalizedCard =
//                     normalizeCard(card);

//                   return (
//                     <div
//                       className="flashcard-item"
//                       key={card.id || index}
//                     >
//                       <div className="flashcard-number">
//                         {String(index + 1).padStart(
//                           2,
//                           "0"
//                         )}
//                       </div>

//                       <div className="flashcard-content">

//                         <div className="flashcard-side">
//                           <span className="flashcard-label">
//                             FRONT
//                           </span>

//                           <strong>
//                             {normalizedCard.front}
//                           </strong>
//                         </div>

//                         <div className="flashcard-divider">
//                           →
//                         </div>

//                         <div className="flashcard-side">
//                           <span className="flashcard-label">
//                             BACK
//                           </span>

//                           <strong>
//                             {normalizedCard.back}
//                           </strong>
//                         </div>

//                       </div>
//                     </div>
//                   );
//                 })}
//               </div>
//             )}
//           </div>

//           {/* ===================================================
//               RIGHT SIDE - ADD CARD
//           =================================================== */}

//           <div className="add-flashcard-card">

//             <div className="add-flashcard-header">

//               <div className="add-flashcard-icon">
//                 +
//               </div>

//               <div>
//                 <h2>
//                   Add New Flashcard
//                 </h2>

//                 <p>
//                   Add a new card to this deck.
//                 </p>
//               </div>

//             </div>

//             <div className="flashcard-form">

//               {/* QUESTION */}

//               <div className="form-group">
//                 <label htmlFor="front">
//                   Question
//                 </label>

//                 <input
//                   id="front"
//                   type="text"
//                   placeholder="e.g., Hello"
//                   value={front}
//                   onChange={(e) =>
//                     setFront(e.target.value)
//                   }
//                 />
//               </div>

//               {/* ANSWER */}

//               <div className="form-group">
//                 <label htmlFor="back">
//                   Answer
//                 </label>

//                 <input
//                   id="back"
//                   type="text"
//                   placeholder={
//                     front
//                       ? `e.g., ${front}`
//                       : "e.g., A programming language"
//                   }
//                   value={back}
//                   onChange={(e) =>
//                     setBack(e.target.value)
//                   }
//                 />
//               </div>

//               {/* ADD */}

//               <button
//                 type="button"
//                 className="add-card-button"
//                 onClick={handleAddFlashcard}
//               >
//                 + Add to Deck
//               </button>

//             </div>
//           </div>

//         </section>

//         {/* =====================================================
//             EDIT DECK
//         ===================================================== */}

//         {editing && (
//           <form
//             className="deck-edit-form visible"
//             onSubmit={handleUpdate}
//           >

//             <div className="deck-edit-form-header">
//               <div>
//                 <h2>
//                   Edit StudyDeck
//                 </h2>

//                 <p>
//                   Update your deck information.
//                 </p>
//               </div>
//             </div>

//             {/* TITLE + LANGUAGE */}

//             <div className="deck-edit-grid">

//               <div className="form-group">
//                 <label htmlFor="deck-title">
//                   Deck Title
//                 </label>

//                 <input
//                   id="deck-title"
//                   ref={titleRef}
//                   type="text"
//                   value={title}
//                   onChange={(e) =>
//                     setTitle(e.target.value)
//                   }
//                   required
//                 />
//               </div>

//               <div className="form-group">
//                 <label htmlFor="language-track">
//                   Language Track
//                 </label>

//                 <select
//                   id="language-track"
//                   value={languageTrack}
//                   onChange={(e) =>
//                     setLanguageTrack(
//                       e.target.value
//                     )
//                   }
//                 >
//                   <option value="">
//                     Select Language
//                   </option>

//                   <option value="1">
//                     English
//                   </option>

//                   <option value="2">
//                     Spanish
//                   </option>

//                   <option value="3">
//                     French
//                   </option>

//                   <option value="4">
//                     German
//                   </option>

//                   <option value="5">
//                     Tamil
//                   </option>

//                   <option value="6">
//                     Hindi
//                   </option>
//                 </select>
//               </div>

//             </div>

//             {/* DESCRIPTION */}

//             <div className="form-group">
//               <label htmlFor="deck-description">
//                 Description
//               </label>

//               <textarea
//                 id="deck-description"
//                 value={description}
//                 onChange={(e) =>
//                   setDescription(
//                     e.target.value
//                   )
//                 }
//                 rows="4"
//               />
//             </div>

//             {/* PUBLIC */}

//             <label
//               htmlFor="public-deck"
//               className="public-checkbox"
//             >
//               <input
//                 id="public-deck"
//                 type="checkbox"
//                 checked={isPublic}
//                 onChange={(e) =>
//                   setIsPublic(
//                     e.target.checked
//                   )
//                 }
//               />

//               <span>
//                 Make this deck public
//               </span>
//             </label>

//             {/* EDIT BUTTONS */}

//             <div className="deck-edit-actions">

//               <button
//                 type="submit"
//                 className="deck-save-button"
//               >
//                 Save Changes
//               </button>

//               <button
//                 type="button"
//                 className="deck-cancel-button"
//                 onClick={() => {
//                   setTitle(
//                     deck.title || ""
//                   );

//                   setDescription(
//                     deck.description || ""
//                   );

//                   setIsPublic(
//                     Boolean(deck.isPublic)
//                   );

//                   setEditing(false);
//                   setError("");
//                 }}
//               >
//                 Cancel
//               </button>

//             </div>

//           </form>
//         )}

//         {/* =====================================================
//             BOTTOM BACK
//         ===================================================== */}

//         <div className="deck-bottom-actions">
//           <button
//             type="button"
//             className="deck-secondary-button"
//             onClick={() => navigate("/decks")}
//           >
//             ← Back
//           </button>
//         </div>

//       </div>
//     </main>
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
  const [flashcards, setFlashcards] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [editing, setEditing] = useState(false);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [languageTrack, setLanguageTrack] = useState("");
  const [isPublic, setIsPublic] = useState(false);

  const [front, setFront] = useState("");
  const [back, setBack] = useState("");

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

      const cards = Array.isArray(data.flashcards)
        ? data.flashcards
        : Array.isArray(data.cards)
        ? data.cards
        : [];

      setFlashcards(cards);
    } catch (err) {
      console.error("Fetch deck error:", err);

      setError(
        err.response?.data?.message ||
          err.response?.data ||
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
     NORMALIZE FLASHCARD
  ========================================================= */

  const normalizeCard = (card) => ({
    ...card,

    front:
      card.front ||
      card.frontText ||
      card.question ||
      card.source ||
      "",

    back:
      card.back ||
      card.backText ||
      card.answer ||
      card.translation ||
      "",
  });

  /* =========================================================
     ADD FLASHCARD
  ========================================================= */

  const handleAddFlashcard = async () => {
    if (!front.trim() || !back.trim()) {
      setError("Question and Answer are required.");
      return;
    }

    try {
      setError("");

      const payload = {
        frontText: front.trim(),
        backText: back.trim(),
        question: front.trim(),
        answer: back.trim(),
      };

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
    } catch (err) {
      console.error("Add flashcard error:", err);

      setError(
        err.response?.data?.message ||
          err.response?.data ||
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

      const updatedDeck = response.data || {};

      setDeck((current) => ({
        ...current,
        ...updatedDeck,
        title:
          updatedDeck.title ||
          title.trim(),
        description:
          updatedDeck.description ||
          description.trim(),
      }));

      setTitle(
        updatedDeck.title ||
          title.trim()
      );

      setDescription(
        updatedDeck.description ||
          description.trim()
      );

      setEditing(false);

      alert("StudyDeck updated successfully.");
    } catch (err) {
      console.error("Update deck error:", err);

      setError(
        err.response?.data?.message ||
          err.response?.data ||
          "Failed to update deck."
      );
    }
  };

  /* =========================================================
     DELETE DECK
  ========================================================= */

  const handleDelete = async () => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${deck?.title}"?`
    );

    if (!confirmed) {
      return;
    }

    try {
      setError("");

      await api.delete(`/decks/${id}`);

      alert("Deck deleted successfully.");

      navigate("/decks");
    } catch (err) {
      console.error("Delete deck error:", err);

      setError(
        err.response?.data?.message ||
          err.response?.data ||
          "Failed to delete deck."
      );
    }
  };

  /* =========================================================
     STUDY NOW
  ========================================================= */

  const handleStudyNow = () => {
    if (flashcards.length === 0) {
      setError(
        "This deck has no flashcards. Add flashcards before studying."
      );
      return;
    }

    navigate(`/study/${id}`);
  };

  /* =========================================================
     LOADING
  ========================================================= */

  if (loading) {
    return (
      <main className="deck-details-page">
        <div className="deck-details-container">
          <div className="deck-details-loading">
            <div className="deck-details-spinner"></div>
            <p>Loading deck...</p>
          </div>
        </div>
      </main>
    );
  }

  /* =========================================================
     ERROR WHEN DECK DOES NOT EXIST
  ========================================================= */

  if (!deck) {
    return (
      <main className="deck-details-page">
        <div className="deck-details-container">
          <div className="deck-details-error">
            <h2>Unable to Load Deck</h2>

            <p role="alert">
              {error || "Deck not found."}
            </p>

            <button
              type="button"
              className="deck-primary-button"
              onClick={fetchDeck}
            >
              Retry
            </button>

            <button
              type="button"
              className="deck-secondary-button"
              onClick={() => navigate("/decks")}
            >
              ← Back to Decks
            </button>
          </div>
        </div>
      </main>
    );
  }

  /* =========================================================
     MAIN PAGE
  ========================================================= */

  return (
    <main className="deck-details-page">
      <div className="deck-details-container">

        {/* =====================================================
            TOP BAR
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
            HEADER
        ===================================================== */}

        <section className="deck-details-header">
          <div className="deck-details-heading">
            <div>
              <h1>{deck.title}</h1>

              <p>
                {deck.description ||
                  "Study and manage your flashcards."}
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
              {deck.isPublic
                ? "Yes"
                : "No"}
            </span>
          </div>
        </section>

        {/* =====================================================
            ERROR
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
            ACTION BUTTONS
        ===================================================== */}

        <div className="deck-action-row">
          <button
            type="button"
            className="deck-study-button"
            onClick={handleStudyNow}
          >
            ▶ Study Now
          </button>

          {!editing && (
            <button
              type="button"
              className="deck-edit-button"
              onClick={() => {
                setError("");
                setEditing(true);
              }}
            >
              ✎ Edit Deck
            </button>
          )}

          <button
            type="button"
            className="deck-delete-button"
            onClick={handleDelete}
          >
            🗑 Delete Deck
          </button>
        </div>

        {/* =====================================================
            MANAGE CARDS
        ===================================================== */}

        <section className="flashcard-layout">

          {/* ===================================================
              LEFT SIDE - CURRENT CARDS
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
                  Add a flashcard using the panel
                  on the right.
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
                        {String(index + 1).padStart(
                          2,
                          "0"
                        )}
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
              RIGHT SIDE - ADD CARD
          =================================================== */}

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

              {/* QUESTION */}

              <div className="form-group">
                <label htmlFor="front">
                  Question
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

              {/* ANSWER */}

              <div className="form-group">
                <label htmlFor="back">
                  Answer
                </label>

                <input
                  id="back"
                  type="text"
                  placeholder={
                    front
                      ? `e.g., ${front}`
                      : "e.g., A programming language"
                  }
                  value={back}
                  onChange={(e) =>
                    setBack(e.target.value)
                  }
                />
              </div>

              {/* ADD */}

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
            EDIT DECK
        ===================================================== */}

        {editing && (
          <form
            className="deck-edit-form visible"
            onSubmit={handleUpdate}
          >

            <div className="deck-edit-form-header">
              <div>
                <h2>
                  Edit StudyDeck
                </h2>

                <p>
                  Update your deck information.
                </p>
              </div>
            </div>

            {/* TITLE + LANGUAGE */}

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
                    setLanguageTrack(
                      e.target.value
                    )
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

            {/* DESCRIPTION */}

            <div className="form-group">
              <label htmlFor="deck-description">
                Description
              </label>

              <textarea
                id="deck-description"
                value={description}
                onChange={(e) =>
                  setDescription(
                    e.target.value
                  )
                }
                rows="4"
              />
            </div>

            {/* PUBLIC */}

            <label
              htmlFor="public-deck"
              className="public-checkbox"
            >
              <input
                id="public-deck"
                type="checkbox"
                checked={isPublic}
                onChange={(e) =>
                  setIsPublic(
                    e.target.checked
                  )
                }
              />

              <span>
                Make this deck public
              </span>
            </label>

            {/* EDIT BUTTONS */}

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
                onClick={() => {
                  setTitle(
                    deck.title || ""
                  );

                  setDescription(
                    deck.description || ""
                  );

                  setIsPublic(
                    Boolean(deck.isPublic)
                  );

                  setEditing(false);
                  setError("");
                }}
              >
                Cancel
              </button>

            </div>

          </form>
        )}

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