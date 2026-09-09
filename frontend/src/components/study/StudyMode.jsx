// // // import React, { useEffect, useState } from "react";
// // // import { useSelector } from "react-redux";
// // // import { useNavigate, useParams } from "react-router-dom";
// // // import api from "../../services/api";

// // // function StudyMode() {
// // //   const { deckId } = useParams();
// // //   const navigate = useNavigate();

// // //   const user = useSelector((state) => state.auth?.user);

// // //   const [flashcards, setFlashcards] = useState([]);
// // //   const [currentIndex, setCurrentIndex] = useState(0);
// // //   const [showAnswer, setShowAnswer] = useState(false);

// // //   const [score, setScore] = useState(0);
// // //   const [answered, setAnswered] = useState(0);

// // //   const [loading, setLoading] = useState(true);
// // //   const [submitting, setSubmitting] = useState(false);
// // //   const [completed, setCompleted] = useState(false);
// // //   const [error, setError] = useState("");

// // //   useEffect(() => {
// // //     const loadStudyDeck = async () => {
// // //       try {
// // //         setLoading(true);
// // //         setError("");

// // //         const response = await api.get(`/decks/${deckId}`);
// // //         const data = response?.data || {};

// // //         let cards = [];

// // //         if (Array.isArray(data.flashcards)) {
// // //           cards = data.flashcards;
// // //         } else if (Array.isArray(data.cards)) {
// // //           cards = data.cards;
// // //         } else if (Array.isArray(data.questions)) {
// // //           cards = data.questions;
// // //         } else if (Array.isArray(data)) {
// // //           cards = data;
// // //         }

// // //         setFlashcards(cards);
// // //         setCurrentIndex(0);
// // //         setScore(0);
// // //         setAnswered(0);
// // //         setCompleted(false);
// // //         setShowAnswer(false);
// // //       } catch (err) {
// // //         setError(
// // //           err.response?.data?.message ||
// // //             "Failed to load study deck."
// // //         );
// // //       } finally {
// // //         setLoading(false);
// // //       }
// // //     };

// // //     if (deckId) {
// // //       loadStudyDeck();
// // //     } else {
// // //       setLoading(false);
// // //       setError("Study deck ID is missing.");
// // //     }
// // //   }, [deckId]);

// // //   const getFrontText = (card) => {
// // //     return (
// // //       card?.front ||
// // //       card?.frontText ||
// // //       card?.question ||
// // //       card?.questionText ||
// // //       ""
// // //     );
// // //   };

// // //   const getBackText = (card) => {
// // //     return (
// // //       card?.back ||
// // //       card?.backText ||
// // //       card?.answer ||
// // //       card?.answerText ||
// // //       ""
// // //     );
// // //   };

// // //   const submitScore = async (finalScore, totalAnswered) => {
// // //     try {
// // //       setSubmitting(true);

// // //       await api.post("/study-sessions", {
// // //         deckId: deckId,
// // //         score: finalScore,
// // //         totalQuestions: totalAnswered,
// // //         userId: user?.id,
// // //       });
// // //     } catch (err) {
// // //       setError(
// // //         err.response?.data?.message ||
// // //           "Score could not be submitted."
// // //       );
// // //     } finally {
// // //       setSubmitting(false);
// // //     }
// // //   };

// // //   const handleCorrect = () => {
// // //     const newScore = score + 1;
// // //     const newAnswered = answered + 1;

// // //     setScore(newScore);
// // //     setAnswered(newAnswered);
// // //     setShowAnswer(false);

// // //     if (currentIndex + 1 >= flashcards.length) {
// // //       setCompleted(true);
// // //       submitScore(newScore, newAnswered);
// // //     } else {
// // //       setCurrentIndex((index) => index + 1);
// // //     }
// // //   };

// // //   const handleIncorrect = () => {
// // //     const newAnswered = answered + 1;

// // //     setAnswered(newAnswered);
// // //     setShowAnswer(false);

// // //     if (currentIndex + 1 >= flashcards.length) {
// // //       setCompleted(true);
// // //       submitScore(score, newAnswered);
// // //     } else {
// // //       setCurrentIndex((index) => index + 1);
// // //     }
// // //   };

// // //   const handleRestart = () => {
// // //     setCurrentIndex(0);
// // //     setScore(0);
// // //     setAnswered(0);
// // //     setShowAnswer(false);
// // //     setCompleted(false);
// // //     setError("");
// // //   };

// // //   /* =========================
// // //      LOADING
// // //      ========================= */

// // //   if (loading) {
// // //     return (
// // //       <main className="study-mode-page">
// // //         <div className="study-mode-container">

// // //           <div className="study-mode-loading">
// // //             <div className="study-mode-spinner"></div>
// // //             <p>Loading flashcards...</p>
// // //           </div>

// // //         </div>
// // //       </main>
// // //     );
// // //   }

// // //   /* =========================
// // //      EMPTY DECK
// // //      IMPORTANT: KEEP Q1
// // //      ========================= */

// // //   if (flashcards.length === 0 && !error) {
// // //     return (
// // //       <main className="study-mode-page">

// // //         <div className="study-mode-container">

// // //           <button
// // //             type="button"
// // //             className="study-mode-back-button"
// // //             onClick={() =>
// // //               navigate(`/decks/${deckId}`)
// // //             }
// // //           >
// // //             ← Back to Deck
// // //           </button>

// // //           <div className="study-mode-header">

// // //             <div>
// // //               <h1>Study Mode</h1>

// // //               <p>
// // //                 Practice your flashcards and improve
// // //                 your language skills.
// // //               </p>
// // //             </div>

// // //             <span className="study-mode-badge">
// // //               STUDY MODE
// // //             </span>

// // //           </div>

// // //           <div className="study-mode-question-count">
// // //             Q{currentIndex + 1}
// // //           </div>

// // //           <div className="study-mode-empty-card">

// // //             <div className="study-mode-empty-icon">
// // //               📚
// // //             </div>

// // //             <h2>
// // //               No Flashcards Available
// // //             </h2>

// // //             <p>
// // //               No flashcards available for this deck.
// // //             </p>

// // //             <button
// // //               type="button"
// // //               className="study-mode-primary-button"
// // //               onClick={() =>
// // //                 navigate(`/decks/${deckId}`)
// // //               }
// // //             >
// // //               Back to Deck
// // //             </button>

// // //           </div>

// // //         </div>

// // //       </main>
// // //     );
// // //   }

// // //   /* =========================
// // //      ERROR
// // //      ========================= */

// // //   if (error && flashcards.length === 0) {
// // //     return (
// // //       <main className="study-mode-page">

// // //         <div className="study-mode-container">

// // //           <button
// // //             type="button"
// // //             className="study-mode-back-button"
// // //             onClick={() =>
// // //               navigate("/decks")
// // //             }
// // //           >
// // //             ← Back to Decks
// // //           </button>

// // //           <div className="study-mode-error-card">

// // //             <div className="study-mode-error-icon">
// // //               !
// // //             </div>

// // //             <h2>
// // //               Unable to Load Study Mode
// // //             </h2>

// // //             <p role="alert">
// // //               {error}
// // //             </p>

// // //           </div>

// // //         </div>

// // //       </main>
// // //     );
// // //   }

// // //   /* =========================
// // //      COMPLETED
// // //      ========================= */

// // //   if (completed) {
// // //     const percentage =
// // //       answered > 0
// // //         ? Math.round((score / answered) * 100)
// // //         : 0;

// // //     return (
// // //       <main className="study-mode-page">

// // //         <div className="study-mode-container">

// // //           <button
// // //             type="button"
// // //             className="study-mode-back-button"
// // //             onClick={() =>
// // //               navigate(`/decks/${deckId}`)
// // //             }
// // //           >
// // //             ← Back to Deck
// // //           </button>

// // //           <div className="study-mode-header">

// // //             <div>
// // //               <h1>Study Complete</h1>

// // //               <p>
// // //                 Great job! You have completed this
// // //                 study session.
// // //               </p>
// // //             </div>

// // //             <span className="study-mode-badge completed">
// // //               COMPLETED
// // //             </span>

// // //           </div>

// // //           <div className="study-complete-card">

// // //             <div className="study-complete-icon">
// // //               ✓
// // //             </div>

// // //             <h2>
// // //               Session Completed
// // //             </h2>

// // //             <p className="study-complete-message">
// // //               You finished all the flashcards in
// // //               this session.
// // //             </p>

// // //             <div className="study-results">

// // //               <div className="study-result-box">
// // //                 <span>Score</span>

// // //                 <strong>
// // //                   {score} / {answered}
// // //                 </strong>
// // //               </div>

// // //               <div className="study-result-box">
// // //                 <span>Accuracy</span>

// // //                 <strong>
// // //                   {percentage}%
// // //                 </strong>
// // //               </div>

// // //             </div>

// // //             {submitting && (
// // //               <p className="study-submitting">
// // //                 Submitting score...
// // //               </p>
// // //             )}

// // //             {error && (
// // //               <p
// // //                 className="study-submit-error"
// // //                 role="alert"
// // //               >
// // //                 {error}
// // //               </p>
// // //             )}

// // //             <div className="study-complete-actions">

// // //               <button
// // //                 type="button"
// // //                 className="study-mode-primary-button"
// // //                 onClick={handleRestart}
// // //               >
// // //                 Study Again
// // //               </button>

// // //               <button
// // //                 type="button"
// // //                 className="study-mode-secondary-button"
// // //                 onClick={() =>
// // //                   navigate(`/decks/${deckId}`)
// // //                 }
// // //               >
// // //                 Back to Deck
// // //               </button>

// // //             </div>

// // //           </div>

// // //         </div>

// // //       </main>
// // //     );
// // //   }

// // //   const currentCard = flashcards[currentIndex];

// // //   const progress =
// // //     ((currentIndex + 1) /
// // //       flashcards.length) *
// // //     100;

// // //   const currentFront = getFrontText(currentCard);
// // //   const currentBack = getBackText(currentCard);

// // //   return (
// // //     <main className="study-mode-page">

// // //       <div className="study-mode-container">

// // //         {/* =========================
// // //             BACK BUTTON
// // //         ========================= */}

// // //         <button
// // //           type="button"
// // //           className="study-mode-back-button"
// // //           onClick={() =>
// // //             navigate(`/decks/${deckId}`)
// // //           }
// // //         >
// // //           ← Back to Deck
// // //         </button>

// // //         {/* =========================
// // //             HEADER
// // //         ========================= */}

// // //         <div className="study-mode-header">

// // //           <div>

// // //             <h1>
// // //               Study Mode
// // //             </h1>

// // //             <p>
// // //               Test your knowledge and strengthen
// // //               your vocabulary.
// // //             </p>

// // //           </div>

// // //           <span className="study-mode-badge">
// // //             STUDY MODE
// // //           </span>

// // //         </div>

// // //         {/* =========================
// // //             PROGRESS
// // //         ========================= */}

// // //         <div className="study-mode-progress-card">

// // //           <div className="study-mode-progress-header">

// // //             <div>
// // //               <span>
// // //                 Current Question
// // //               </span>

// // //               <strong>
// // //                 Q{currentIndex + 1}
// // //               </strong>
// // //             </div>

// // //             <div className="study-mode-score">
// // //               Score: <strong>{score}</strong>
// // //             </div>

// // //           </div>

// // //           <div className="study-mode-progress-bar">

// // //             <div
// // //               className="study-mode-progress-fill"
// // //               style={{
// // //                 width: `${progress}%`,
// // //               }}
// // //             />

// // //           </div>

// // //           <div className="study-mode-progress-footer">
// // //             <span>
// // //               Card {currentIndex + 1} of{" "}
// // //               {flashcards.length}
// // //             </span>

// // //             <span>
// // //               {Math.round(progress)}% complete
// // //             </span>
// // //           </div>

// // //         </div>

// // //         {/* =========================
// // //             FLASHCARD
// // //         ========================= */}

// // //         <section className="study-mode-card">

// // //           <div className="study-mode-card-top">

// // //             <span>
// // //               FLASHCARD
// // //             </span>

// // //             <span>
// // //               {String(currentIndex + 1).padStart(
// // //                 2,
// // //                 "0"
// // //               )}
// // //             </span>

// // //           </div>

// // //           <div className="study-mode-card-body">

// // //             <p className="study-mode-question-label">
// // //               Translate this word or phrase
// // //             </p>

// // //             <h2>
// // //               {currentFront}
// // //             </h2>

// // //             {!showAnswer ? (

// // //               <button
// // //                 type="button"
// // //                 className="study-mode-show-button"
// // //                 onClick={() =>
// // //                   setShowAnswer(true)
// // //                 }
// // //               >
// // //                 Show Answer
// // //               </button>

// // //             ) : (

// // //               <div className="study-mode-answer">

// // //                 <span>
// // //                   ANSWER
// // //                 </span>

// // //                 <h3>
// // //                   {currentBack}
// // //                 </h3>

// // //               </div>

// // //             )}

// // //           </div>

// // //           {/* =========================
// // //               ACTIONS
// // //           ========================= */}

// // //           <div className="study-mode-actions">

// // //             {!showAnswer ? (

// // //               <div className="study-mode-hint">
// // //                 Reveal the answer to continue
// // //               </div>

// // //             ) : (

// // //               <div className="study-mode-answer-actions">

// // //                 <button
// // //                   type="button"
// // //                   className="study-mode-incorrect"
// // //                   onClick={handleIncorrect}
// // //                 >
// // //                   ✕ Incorrect
// // //                 </button>

// // //                 <button
// // //                   type="button"
// // //                   className="study-mode-correct"
// // //                   onClick={handleCorrect}
// // //                 >
// // //                   ✓ Correct
// // //                 </button>

// // //               </div>

// // //             )}

// // //           </div>

// // //         </section>

// // //         {/* =========================
// // //             FOOTER INFO
// // //         ========================= */}

// // //         <div className="study-mode-info-grid">

// // //           <div className="study-mode-info-card">

// // //             <div className="study-info-icon">
// // //               ✓
// // //             </div>

// // //             <div>
// // //               <strong>
// // //                 Learn actively
// // //               </strong>

// // //               <p>
// // //                 Try to remember the answer before
// // //                 revealing it.
// // //               </p>
// // //             </div>

// // //           </div>

// // //           <div className="study-mode-info-card">

// // //             <div className="study-info-icon purple">
// // //               ★
// // //             </div>

// // //             <div>
// // //               <strong>
// // //                 Track your progress
// // //               </strong>

// // //               <p>
// // //                 Your score is recorded when the
// // //                 session is completed.
// // //               </p>
// // //             </div>

// // //           </div>

// // //         </div>

// // //       </div>

// // //     </main>
// // //   );
// // // }

// // // export { StudyMode };
// // // export default StudyMode;



// import React, { useEffect, useState } from "react";
// import { useSelector } from "react-redux";
// import { useNavigate, useParams } from "react-router-dom";
// import api from "../../services/api";

// function StudyMode() {
//   const { deckId } = useParams();
//   const navigate = useNavigate();

//   const user = useSelector((state) => state.auth?.user);

//   const [deck, setDeck] = useState(null);
//   const [flashcards, setFlashcards] = useState([]);

//   const [currentIndex, setCurrentIndex] = useState(0);
//   const [showAnswer, setShowAnswer] = useState(false);

//   const [score, setScore] = useState(0);
//   const [answered, setAnswered] = useState(0);

//   const [loading, setLoading] = useState(true);
//   const [submitting, setSubmitting] = useState(false);
//   const [completed, setCompleted] = useState(false);
//   const [error, setError] = useState("");

//   /* =========================================================
//      LOAD DECK + FLASHCARDS
//      ========================================================= */
//   useEffect(() => {
//     const loadStudyDeck = async () => {
//       try {
//         setLoading(true);
//         setError("");

//         const response = await api.get(`/decks/${deckId}`);
//         const data = response?.data || {};

//         setDeck(data);

//         let cards = [];

//         if (Array.isArray(data.flashcards)) {
//           cards = data.flashcards;
//         } else if (Array.isArray(data.cards)) {
//           cards = data.cards;
//         } else if (Array.isArray(data.questions)) {
//           cards = data.questions;
//         } else if (Array.isArray(data.content)) {
//           cards = data.content;
//         } else if (Array.isArray(data)) {
//           cards = data;
//         }

//         setFlashcards(cards);
//         setCurrentIndex(0);
//         setScore(0);
//         setAnswered(0);
//         setShowAnswer(false);
//         setCompleted(false);
//       } catch (err) {
//         console.error("Study Mode error:", err);

//         setError(
//           err?.response?.data?.message ||
//             err?.response?.data?.error ||
//             "Failed to load flashcards."
//         );
//       } finally {
//         setLoading(false);
//       }
//     };

//     if (deckId) {
//       loadStudyDeck();
//     } else {
//       setLoading(false);
//       setError("Study deck ID is missing.");
//     }
//   }, [deckId]);

//   /* =========================================================
//      GET DECK TITLE
//      ========================================================= */
//   const getDeckTitle = () => {
//     return (
//       deck?.title ||
//       deck?.name ||
//       deck?.deckName ||
//       "Study Session"
//     );
//   };

//   /* =========================================================
//      GET FRONT
//      ========================================================= */
//   const getFrontText = (card) => {
//     return (
//       card?.front ||
//       card?.frontText ||
//       card?.source ||
//       card?.question ||
//       card?.questionText ||
//       ""
//     );
//   };

//   /* =========================================================
//      GET BACK
//      ========================================================= */
//   const getBackText = (card) => {
//     return (
//       card?.back ||
//       card?.backText ||
//       card?.translation ||
//       card?.answer ||
//       card?.answerText ||
//       ""
//     );
//   };

//   /* =========================================================
//      GET PRONUNCIATION
//      ========================================================= */
//   const getPronunciation = (card) => {
//     return (
//       card?.pronunciation ||
//       card?.pronunciationText ||
//       ""
//     );
//   };

//   /* =========================================================
//      GET EXAMPLE
//      ========================================================= */
//   const getExample = (card) => {
//     return (
//       card?.exampleSentence ||
//       card?.example ||
//       card?.sentence ||
//       ""
//     );
//   };

//   /* =========================================================
//      SUBMIT STUDY SCORE
//      ========================================================= */
//   const submitScore = async (finalScore, totalAnswered) => {
//     try {
//       setSubmitting(true);

//       await api.post("/study-sessions", {
//         deckId: deckId,
//         score: finalScore,
//         totalQuestions: totalAnswered,
//         userId: user?.id,
//       });
//     } catch (err) {
//       console.error("Score submission error:", err);

//       setError(
//         err?.response?.data?.message ||
//           "Score could not be submitted."
//       );
//     } finally {
//       setSubmitting(false);
//     }
//   };

//   /* =========================================================
//      MOVE TO NEXT CARD
//      ========================================================= */
//   const moveToNextCard = (newScore) => {
//     const newAnswered = answered + 1;

//     setAnswered(newAnswered);
//     setShowAnswer(false);

//     if (currentIndex + 1 >= flashcards.length) {
//       setScore(newScore);
//       setCompleted(true);

//       submitScore(newScore, newAnswered);
//     } else {
//       setScore(newScore);
//       setCurrentIndex((index) => index + 1);
//     }
//   };

//   /* =========================================================
//      AGAIN
//      Incorrect / needs more practice
//      ========================================================= */
//   const handleAgain = () => {
//     moveToNextCard(score);
//   };

//   /* =========================================================
//      HARD
//      Correct but difficult
//      ========================================================= */
//   const handleHard = () => {
//     moveToNextCard(score + 1);
//   };

//   /* =========================================================
//      GOOD
//      Correct
//      ========================================================= */
//   const handleGood = () => {
//     moveToNextCard(score + 1);
//   };

//   /* =========================================================
//      EASY
//      Correct / easy
//      ========================================================= */
//   const handleEasy = () => {
//     moveToNextCard(score + 1);
//   };

//   /* =========================================================
//      RESTART
//      ========================================================= */
//   const handleRestart = () => {
//     setCurrentIndex(0);
//     setScore(0);
//     setAnswered(0);
//     setShowAnswer(false);
//     setCompleted(false);
//     setError("");
//   };

//   /* =========================================================
//      BACK TO DECKS
//      ========================================================= */
//   const handleBackToDecks = () => {
//     navigate("/decks");
//   };

//   /* =========================================================
//      LOADING
//      ========================================================= */
//   if (loading) {
//     return (
//       <main className="study-now-page">
//         <div className="study-now-container">
//           <div className="study-now-loading">
//             <div className="study-now-spinner"></div>
//             <p>Loading flashcards...</p>
//           </div>
//         </div>
//       </main>
//     );
//   }

//   /* =========================================================
//      ERROR
//      ========================================================= */
//   if (error && flashcards.length === 0) {
//     return (
//       <main className="study-now-page">
//         <div className="study-now-container">

//           <button
//             type="button"
//             className="study-now-back-button"
//             onClick={handleBackToDecks}
//           >
//             ← Back to Decks
//           </button>

//           <div className="study-now-error">
//             <div className="study-now-error-icon">!</div>

//             <h2>Unable to Load Study Mode</h2>

//             <p>{error}</p>

//             <button
//               type="button"
//               className="study-now-primary-button"
//               onClick={handleBackToDecks}
//             >
//               Back to Decks
//             </button>
//           </div>

//         </div>
//       </main>
//     );
//   }

//   /* =========================================================
//      EMPTY DECK
//      ========================================================= */
//   if (flashcards.length === 0) {
//     return (
//       <main className="study-now-page">
//         <div className="study-now-container">

//           <button
//             type="button"
//             className="study-now-back-button"
//             onClick={handleBackToDecks}
//           >
//             ← Back to Decks
//           </button>

//           <div className="study-now-header">
//             <div>
//               <h1>{getDeckTitle()}</h1>
//               <p>Study your flashcards and strengthen your memory.</p>
//             </div>

//             <span className="study-now-badge">
//               STUDY NOW
//             </span>
//           </div>

//           <div className="study-now-empty">

//             <div className="study-now-empty-icon">
//               📚
//             </div>

//             <h2>No Flashcards Available</h2>

//             <p>
//               This deck does not have any flashcards yet.
//               Add flashcards from Manage Cards first.
//             </p>

//             <button
//               type="button"
//               className="study-now-primary-button"
//               onClick={() => navigate(`/decks/${deckId}`)}
//             >
//               Manage Cards
//             </button>

//           </div>

//         </div>
//       </main>
//     );
//   }

//   /* =========================================================
//      STUDY COMPLETE
//      ========================================================= */
//   if (completed) {
//     const percentage =
//       answered > 0
//         ? Math.round((score / answered) * 100)
//         : 0;

//     return (
//       <main className="study-now-page">
//         <div className="study-now-container">

//           <button
//             type="button"
//             className="study-now-back-button"
//             onClick={handleBackToDecks}
//           >
//             ← Back to Decks
//           </button>

//           <div className="study-now-header">
//             <div>
//               <h1>Study Complete</h1>

//               <p>
//                 Great job! You completed this study session.
//               </p>
//             </div>

//             <span className="study-now-badge completed">
//               COMPLETED
//             </span>
//           </div>

//           <div className="study-complete-card">

//             <div className="study-complete-check">
//               ✓
//             </div>

//             <h2>Session Completed</h2>

//             <p>
//               You finished all {flashcards.length} flashcards.
//             </p>

//             <div className="study-result-grid">

//               <div className="study-result-item">
//                 <span>Score</span>
//                 <strong>
//                   {score} / {answered}
//                 </strong>
//               </div>

//               <div className="study-result-item">
//                 <span>Accuracy</span>
//                 <strong>
//                   {percentage}%
//                 </strong>
//               </div>

//               <div className="study-result-item">
//                 <span>Cards Studied</span>
//                 <strong>
//                   {answered}
//                 </strong>
//               </div>

//             </div>

//             {submitting && (
//               <p className="study-submitting">
//                 Saving your progress...
//               </p>
//             )}

//             {error && (
//               <p className="study-submit-error">
//                 {error}
//               </p>
//             )}

//             <div className="study-complete-buttons">

//               <button
//                 type="button"
//                 className="study-now-primary-button"
//                 onClick={handleRestart}
//               >
//                 Study Again
//               </button>

//               <button
//                 type="button"
//                 className="study-now-secondary-button"
//                 onClick={handleBackToDecks}
//               >
//                 Back to Decks
//               </button>

//             </div>

//           </div>

//         </div>
//       </main>
//     );
//   }

//   /* =========================================================
//      CURRENT CARD
//      ========================================================= */
//   const currentCard = flashcards[currentIndex];

//   const currentFront = getFrontText(currentCard);
//   const currentBack = getBackText(currentCard);
//   const pronunciation = getPronunciation(currentCard);
//   const example = getExample(currentCard);

//   const progress =
//     ((currentIndex + 1) / flashcards.length) * 100;

//   return (
//     <main className="study-now-page">

//       <div className="study-now-container">

//         {/* =========================
//             BACK
//         ========================= */}
//         <button
//           type="button"
//           className="study-now-back-button"
//           onClick={handleBackToDecks}
//         >
//           ← Back to Decks
//         </button>

//         {/* =========================
//             HEADER
//         ========================= */}
//         <div className="study-now-header">

//           <div>
//             <h1>{getDeckTitle()}</h1>

//             <p>
//               Study your flashcards and strengthen your memory.
//             </p>
//           </div>

//           <span className="study-now-badge">
//             STUDY NOW
//           </span>

//         </div>

//         {/* =========================
//             PROGRESS
//         ========================= */}
//         <div className="study-now-progress-card">

//           <div className="study-now-progress-top">

//             <div>
//               <span>Current Card</span>

//               <strong>
//                 {currentIndex + 1}
//               </strong>
//             </div>

//             <div className="study-now-progress-count">
//               {currentIndex + 1} / {flashcards.length}
//             </div>

//           </div>

//           <div className="study-now-progress-bar">
//             <div
//               className="study-now-progress-fill"
//               style={{
//                 width: `${progress}%`,
//               }}
//             />
//           </div>

//           <div className="study-now-progress-bottom">

//             <span>
//               Card {currentIndex + 1} of {flashcards.length}
//             </span>

//             <span>
//               {Math.round(progress)}% complete
//             </span>

//           </div>

//         </div>

//         {/* =========================
//             FLASHCARD
//         ========================= */}
//         <section className="study-now-flashcard">

//           <div className="study-now-card-header">

//             <span>FLASHCARD</span>

//             <span>
//               {String(currentIndex + 1).padStart(2, "0")}
//             </span>

//           </div>

//           <div className="study-now-card-content">

//             <div className="study-now-label">
//               TRANSLATE THIS
//             </div>

//             <h2 className="study-now-front">
//               {currentFront || "No question available"}
//             </h2>

//             {pronunciation && (
//               <p className="study-now-pronunciation">
//                 / {pronunciation} /
//               </p>
//             )}

//             {!showAnswer ? (

//               <button
//                 type="button"
//                 className="study-now-show-answer"
//                 onClick={() => setShowAnswer(true)}
//               >
//                 <span>👁</span>
//                 Show Answer
//               </button>

//             ) : (

//               <div className="study-now-answer">

//                 <div className="study-now-answer-label">
//                   ANSWER
//                 </div>

//                 <h3>
//                   {currentBack || "No answer available"}
//                 </h3>

//                 {example && (
//                   <div className="study-now-example">

//                     <span>Example</span>

//                     <p>
//                       {example}
//                     </p>

//                   </div>
//                 )}

//               </div>

//             )}

//           </div>

//           {/* =========================
//               ACTIONS
//           ========================= */}
//           <div className="study-now-actions">

//             {!showAnswer ? (

//               <p className="study-now-hint">
//                 Think of the answer before revealing it.
//               </p>

//             ) : (

//               <>
//                 <p className="study-now-rate-title">
//                   How well did you know this?
//                 </p>

//                 <div className="study-now-rating-buttons">

//                   <button
//                     type="button"
//                     className="study-rating-button again"
//                     onClick={handleAgain}
//                   >
//                     <strong>Again</strong>
//                     <span>Need practice</span>
//                   </button>

//                   <button
//                     type="button"
//                     className="study-rating-button hard"
//                     onClick={handleHard}
//                   >
//                     <strong>Hard</strong>
//                     <span>Difficult</span>
//                   </button>

//                   <button
//                     type="button"
//                     className="study-rating-button good"
//                     onClick={handleGood}
//                   >
//                     <strong>Good</strong>
//                     <span>Got it</span>
//                   </button>

//                   <button
//                     type="button"
//                     className="study-rating-button easy"
//                     onClick={handleEasy}
//                   >
//                     <strong>Easy</strong>
//                     <span>Very easy</span>
//                   </button>

//                 </div>
//               </>

//             )}

//           </div>

//         </section>

//         {/* =========================
//             STUDY TIPS
//         ========================= */}
//         <div className="study-now-info-grid">

//           <div className="study-now-info-card">

//             <div className="study-now-info-icon">
//               ✓
//             </div>

//             <div>
//               <strong>Learn actively</strong>

//               <p>
//                 Try to remember the answer before revealing it.
//               </p>
//             </div>

//           </div>

//           <div className="study-now-info-card">

//             <div className="study-now-info-icon purple">
//               ★
//             </div>

//             <div>
//               <strong>Track your progress</strong>

//               <p>
//                 Your study progress is recorded after the session.
//               </p>
//             </div>

//           </div>

//         </div>

//       </div>

//     </main>
//   );
// }

// export { StudyMode };
// export default StudyMode;



// // import React, { useEffect, useState } from "react";
// // import { useSelector } from "react-redux";
// // import { useNavigate, useParams } from "react-router-dom";
// // import api from "../../services/api";

// // function StudyMode() {
// //   const { deckId } = useParams();
// //   const navigate = useNavigate();

// //   const user = useSelector((state) => state.auth?.user);

// //   const [deck, setDeck] = useState(null);
// //   const [flashcards, setFlashcards] = useState([]);
// //   const [currentIndex, setCurrentIndex] = useState(0);

// //   const [showAnswer, setShowAnswer] = useState(false);

// //   const [score, setScore] = useState(0);
// //   const [answered, setAnswered] = useState(0);

// //   const [loading, setLoading] = useState(true);
// //   const [submitting, setSubmitting] = useState(false);
// //   const [completed, setCompleted] = useState(false);

// //   const [error, setError] = useState("");

// //   /*
// //    * Extract flashcards from the backend response.
// //    *
// //    * Backend normally returns:
// //    *
// //    * {
// //    *   id: 1,
// //    *   title: "...",
// //    *   flashcards: [
// //    *     {
// //    *       id: 1,
// //    *       question: "...",
// //    *       answer: "..."
// //    *     }
// //    *   ]
// //    * }
// //    */

// //   const extractFlashcards = (data) => {
// //     if (!data) {
// //       return [];
// //     }

// //     // API directly returns an array
// //     if (Array.isArray(data)) {
// //       return data;
// //     }

// //     // Direct flashcard properties
// //     const directKeys = [
// //       "flashcards",
// //       "flashCards",
// //       "cards",
// //       "questions",
// //       "items",
// //       "content",
// //     ];

// //     for (const key of directKeys) {
// //       if (Array.isArray(data[key])) {
// //         return data[key];
// //       }
// //     }

// //     // Nested deck object
// //     if (
// //       data.deck &&
// //       typeof data.deck === "object"
// //     ) {
// //       const cards = extractFlashcards(data.deck);

// //       if (cards.length > 0) {
// //         return cards;
// //       }
// //     }

// //     // Nested data object
// //     if (
// //       data.data &&
// //       typeof data.data === "object"
// //     ) {
// //       const cards = extractFlashcards(data.data);

// //       if (cards.length > 0) {
// //         return cards;
// //       }
// //     }

// //     // Nested result object
// //     if (
// //       data.result &&
// //       typeof data.result === "object"
// //     ) {
// //       const cards = extractFlashcards(data.result);

// //       if (cards.length > 0) {
// //         return cards;
// //       }
// //     }

// //     // Nested response object
// //     if (
// //       data.response &&
// //       typeof data.response === "object"
// //     ) {
// //       const cards = extractFlashcards(data.response);

// //       if (cards.length > 0) {
// //         return cards;
// //       }
// //     }

// //     return [];
// //   };

// //   /*
// //    * Extract deck information.
// //    */
// //   const extractDeck = (data) => {
// //     if (!data || typeof data !== "object") {
// //       return null;
// //     }

// //     if (
// //       data.deck &&
// //       typeof data.deck === "object"
// //     ) {
// //       return data.deck;
// //     }

// //     if (
// //       data.data &&
// //       data.data.deck &&
// //       typeof data.data.deck === "object"
// //     ) {
// //       return data.data.deck;
// //     }

// //     return data;
// //   };

// //   /*
// //    * Get question from a flashcard.
// //    *
// //    * Backend Flashcard entity uses:
// //    * question
// //    * answer
// //    */

// //   const getFrontText = (card) => {
// //     if (!card || typeof card !== "object") {
// //       return "No question available";
// //     }

// //     return (
// //       card.question ??
// //       card.questionText ??
// //       card.front ??
// //       card.frontText ??
// //       card.term ??
// //       card.prompt ??
// //       "No question available"
// //     );
// //   };

// //   /*
// //    * Get answer from a flashcard.
// //    */

// //   const getBackText = (card) => {
// //     if (!card || typeof card !== "object") {
// //       return "No answer available";
// //     }

// //     return (
// //       card.answer ??
// //       card.answerText ??
// //       card.back ??
// //       card.backText ??
// //       card.translation ??
// //       card.meaning ??
// //       "No answer available"
// //     );
// //   };

// //   /*
// //    * Load deck and flashcards.
// //    */

// //   useEffect(() => {
// //     const loadStudyDeck = async () => {
// //       try {
// //         setLoading(true);
// //         setError("");

// //         const response = await api.get(
// //           `/decks/${deckId}`
// //         );

// //         const data = response?.data;

// //         const extractedDeck = extractDeck(data);
// //         const cards = extractFlashcards(data);

// //         setDeck(extractedDeck);
// //         setFlashcards(cards);

// //         setCurrentIndex(0);
// //         setScore(0);
// //         setAnswered(0);
// //         setShowAnswer(false);
// //         setCompleted(false);
// //       } catch (err) {
// //         console.error(
// //           "Failed to load study deck:",
// //           err
// //         );

// //         setError(
// //           err.response?.data?.message ||
// //             "Failed to load study deck."
// //         );
// //       } finally {
// //         setLoading(false);
// //       }
// //     };

// //     if (deckId) {
// //       loadStudyDeck();
// //     } else {
// //       setLoading(false);
// //       setError("Study deck ID is missing.");
// //     }
// //   }, [deckId]);

// //   /*
// //    * Submit completed study session.
// //    */

// //   const submitScore = async (
// //     finalScore,
// //     totalAnswered
// //   ) => {
// //     try {
// //       setSubmitting(true);

// //       await api.post("/study-sessions", {
// //         deckId: Number(deckId),
// //         score: finalScore,
// //         totalQuestions: totalAnswered,
// //         userId: user?.id,
// //       });
// //     } catch (err) {
// //       console.error(
// //         "Study session submission failed:",
// //         err
// //       );

// //       setError(
// //         err.response?.data?.message ||
// //           "Score could not be submitted."
// //       );
// //     } finally {
// //       setSubmitting(false);
// //     }
// //   };

// //   /*
// //    * Handle Again / Hard / Good / Easy.
// //    *
// //    * Again and Hard = not correct
// //    * Good and Easy = correct
// //    */

// //   const handleAnswer = (difficulty) => {
// //     const isCorrect =
// //       difficulty === "good" ||
// //       difficulty === "easy";

// //     const newScore = isCorrect
// //       ? score + 1
// //       : score;

// //     const newAnswered = answered + 1;

// //     setScore(newScore);
// //     setAnswered(newAnswered);
// //     setShowAnswer(false);

// //     /*
// //      * Last card
// //      */
// //     if (
// //       currentIndex + 1 >=
// //       flashcards.length
// //     ) {
// //       setCompleted(true);

// //       submitScore(
// //         newScore,
// //         newAnswered
// //       );

// //       return;
// //     }

// //     /*
// //      * Move to next card
// //      */
// //     setCurrentIndex(
// //       (index) => index + 1
// //     );
// //   };

// //   /*
// //    * Restart study session.
// //    */

// //   const handleRestart = () => {
// //     setCurrentIndex(0);
// //     setScore(0);
// //     setAnswered(0);
// //     setShowAnswer(false);
// //     setCompleted(false);
// //     setError("");
// //   };

// //   /*
// //    * Loading screen.
// //    */

// //   if (loading) {
// //     return (
// //       <main className="study-now-page">
// //         <div className="study-now-container">
// //           <div className="study-now-loading">
// //             <div className="study-now-spinner"></div>

// //             <p>
// //               Loading study session...
// //             </p>
// //           </div>
// //         </div>
// //       </main>
// //     );
// //   }

// //   /*
// //    * Error screen.
// //    */

// //   if (
// //     error &&
// //     flashcards.length === 0
// //   ) {
// //     return (
// //       <main className="study-now-page">
// //         <div className="study-now-container">

// //           <button
// //             type="button"
// //             className="study-now-back-button"
// //             onClick={() =>
// //               navigate("/decks")
// //             }
// //           >
// //             ← Back to Decks
// //           </button>

// //           <div className="study-now-error-card">

// //             <div className="study-now-error-icon">
// //               !
// //             </div>

// //             <h2>
// //               Unable to Load Study Session
// //             </h2>

// //             <p>
// //               {error}
// //             </p>

// //             <button
// //               type="button"
// //               className="study-now-primary-button"
// //               onClick={() =>
// //                 navigate("/decks")
// //               }
// //             >
// //               Back to Decks
// //             </button>

// //           </div>
// //         </div>
// //       </main>
// //     );
// //   }

// //   /*
// //    * Empty deck.
// //    */

// //   if (flashcards.length === 0) {
// //     return (
// //       <main className="study-now-page">
// //         <div className="study-now-container">

// //           <button
// //             type="button"
// //             className="study-now-back-button"
// //             onClick={() =>
// //               navigate("/decks")
// //             }
// //           >
// //             ← Back to Decks
// //           </button>

// //           <div className="study-now-header">

// //             <div>
// //               <h1>
// //                 {deck?.title ||
// //                   "Study Session"}
// //               </h1>

// //               <p>
// //                 {deck?.description ||
// //                   "Study your flashcards and strengthen your memory."}
// //               </p>
// //             </div>

// //             <span className="study-now-badge">
// //               STUDY MODE
// //             </span>

// //           </div>

// //           <div className="study-now-progress-card">

// //             <div className="study-now-progress-top">

// //               <div>
// //                 <span>
// //                   Current Card
// //                 </span>

// //                 <strong>
// //                   0
// //                 </strong>
// //               </div>

// //               <div className="study-now-progress-count">
// //                 0 / 0
// //               </div>

// //             </div>

// //             <div className="study-now-progress-bar">
// //               <div
// //                 className="study-now-progress-fill"
// //                 style={{
// //                   width: "0%",
// //                 }}
// //               />
// //             </div>

// //             <div className="study-now-progress-bottom">
// //               <span>
// //                 No cards available
// //               </span>

// //               <span>
// //                 0% complete
// //               </span>
// //             </div>

// //           </div>

// //           <section className="study-now-flashcard">

// //             <div className="study-now-card-header">
// //               <span>
// //                 FLASHCARD
// //               </span>

// //               <span>
// //                 01
// //               </span>
// //             </div>

// //             <div className="study-now-card-content">

// //               <div className="study-now-question-number">
// //                 Q1
// //               </div>

// //               <div className="study-now-label">
// //                 FLASHCARD
// //               </div>

// //               <h2 className="study-now-front">
// //                 No flashcards available
// //               </h2>

// //               <p className="study-now-empty-text">
// //                 Add flashcards to this deck
// //                 before starting the study
// //                 session.
// //               </p>

// //             </div>

// //             <div className="study-now-actions">

// //               <button
// //                 type="button"
// //                 className="study-now-primary-button"
// //                 onClick={() =>
// //                   navigate("/decks")
// //                 }
// //               >
// //                 ← Back to Decks
// //               </button>

// //             </div>

// //           </section>
// //         </div>
// //       </main>
// //     );
// //   }

// //   /*
// //    * Completed screen.
// //    */

// //   if (completed) {
// //     const percentage =
// //       flashcards.length > 0
// //         ? Math.round(
// //             (score /
// //               flashcards.length) *
// //               100
// //           )
// //         : 0;

// //     return (
// //       <main className="study-now-page">
// //         <div className="study-now-container">

// //           <button
// //             type="button"
// //             className="study-now-back-button"
// //             onClick={() =>
// //               navigate("/decks")
// //             }
// //           >
// //             ← Back to Decks
// //           </button>

// //           <div className="study-now-complete-card">

// //             <div className="study-now-complete-icon">
// //               ✓
// //             </div>

// //             <span className="study-now-badge">
// //               SESSION COMPLETE
// //             </span>

// //             <h1>
// //               Great Work!
// //             </h1>

// //             <p>
// //               You completed all the
// //               flashcards in this study
// //               session.
// //             </p>

// //             <div className="study-now-results">

// //               <div className="study-now-result-box">
// //                 <strong>
// //                   {score}
// //                 </strong>

// //                 <span>
// //                   Correct
// //                 </span>
// //               </div>

// //               <div className="study-now-result-box">
// //                 <strong>
// //                   {flashcards.length}
// //                 </strong>

// //                 <span>
// //                   Total Cards
// //                 </span>
// //               </div>

// //               <div className="study-now-result-box">
// //                 <strong>
// //                   {percentage}%
// //                 </strong>

// //                 <span>
// //                   Score
// //                 </span>
// //               </div>

// //             </div>

// //             {submitting && (
// //               <p className="study-now-submitting">
// //                 Saving your study session...
// //               </p>
// //             )}

// //             {error && (
// //               <p className="study-now-submit-error">
// //                 {error}
// //               </p>
// //             )}

// //             <div className="study-now-complete-actions">

// //               <button
// //                 type="button"
// //                 className="study-now-secondary-button"
// //                 onClick={handleRestart}
// //               >
// //                 Study Again
// //               </button>

// //               <button
// //                 type="button"
// //                 className="study-now-primary-button"
// //                 onClick={() =>
// //                   navigate("/decks")
// //                 }
// //               >
// //                 Back to Decks
// //               </button>

// //             </div>

// //           </div>
// //         </div>
// //       </main>
// //     );
// //   }

// //   /*
// //    * Current flashcard.
// //    */

// //   const currentCard =
// //     flashcards[currentIndex] || {};

// //   const frontText =
// //     getFrontText(currentCard);

// //   const backText =
// //     getBackText(currentCard);

// //   const totalCards =
// //     flashcards.length;

// //   const cardNumber =
// //     currentIndex + 1;

// //   const progress =
// //     totalCards > 0
// //       ? Math.round(
// //           (answered / totalCards) *
// //             100
// //         )
// //       : 0;

// //   /*
// //    * Main Study Mode screen.
// //    */

// //   return (
// //     <main className="study-now-page">

// //       <div className="study-now-container">

// //         {/* Back button */}

// //         <button
// //           type="button"
// //           className="study-now-back-button"
// //           onClick={() =>
// //             navigate("/decks")
// //           }
// //         >
// //           ← Back to Decks
// //         </button>

// //         {/* Header */}

// //         <div className="study-now-header">

// //           <div>
// //             <h1>
// //               {deck?.title ||
// //                 "Study Session"}
// //             </h1>

// //             <p>
// //               {deck?.description ||
// //                 "Study your flashcards and strengthen your memory."}
// //             </p>
// //           </div>

// //           <span className="study-now-badge">
// //             STUDY MODE
// //           </span>

// //         </div>

// //         {/* Progress */}

// //         <div className="study-now-progress-card">

// //           <div className="study-now-progress-top">

// //             <div>
// //               <span>
// //                 Current Card
// //               </span>

// //               <strong>
// //                 {cardNumber}
// //               </strong>
// //             </div>

// //             <div className="study-now-progress-count">
// //               {cardNumber} / {totalCards}
// //             </div>

// //           </div>

// //           <div className="study-now-progress-bar">

// //             <div
// //               className="study-now-progress-fill"
// //               style={{
// //                 width: `${
// //                   (cardNumber /
// //                     totalCards) *
// //                   100
// //                 }%`,
// //               }}
// //             />

// //           </div>

// //           <div className="study-now-progress-bottom">

// //             <span>
// //               Card {cardNumber} of{" "}
// //               {totalCards}
// //             </span>

// //             <span>
// //               {progress}% complete
// //             </span>

// //           </div>

// //         </div>

// //         {/* Flashcard */}

// //         <section className="study-now-flashcard">

// //           <div className="study-now-card-header">

// //             <span>
// //               FLASHCARD
// //             </span>

// //             <span>
// //               {String(cardNumber).padStart(
// //                 2,
// //                 "0"
// //               )}
// //             </span>

// //           </div>

// //           <div className="study-now-card-content">

// //             {/* Question number */}

// //             <div className="study-now-question-number">
// //               Q{cardNumber}
// //             </div>

// //             <div className="study-now-label">
// //               QUESTION
// //             </div>

// //             {/* Question */}

// //             <h2 className="study-now-front">
// //               {frontText}
// //             </h2>

// //             {/* Show Answer */}

// //             {!showAnswer && (
// //               <button
// //                 type="button"
// //                 className="study-now-show-answer"
// //                 onClick={() =>
// //                   setShowAnswer(true)
// //                 }
// //               >
// //                 <span>
// //                   👁
// //                 </span>

// //                 Show Answer
// //               </button>
// //             )}

// //             {/* Answer */}

// //             {showAnswer && (
// //               <div className="study-now-answer">

// //                 <div className="study-now-label">
// //                   ANSWER
// //                 </div>

// //                 <p>
// //                   {backText}
// //                 </p>

// //               </div>
// //             )}

// //           </div>

// //           {/* Rating buttons */}

// //           {showAnswer && (
// //             <div className="study-now-actions">

// //               <p className="study-now-hint">
// //                 How well did you know
// //                 this card?
// //               </p>

// //               <div className="study-now-rating-actions">

// //                 <button
// //                   type="button"
// //                   className="study-now-again"
// //                   onClick={() =>
// //                     handleAnswer(
// //                       "again"
// //                     )
// //                   }
// //                 >
// //                   Again
// //                 </button>

// //                 <button
// //                   type="button"
// //                   className="study-now-hard"
// //                   onClick={() =>
// //                     handleAnswer(
// //                       "hard"
// //                     )
// //                   }
// //                 >
// //                   Hard
// //                 </button>

// //                 <button
// //                   type="button"
// //                   className="study-now-good"
// //                   onClick={() =>
// //                     handleAnswer(
// //                       "good"
// //                     )
// //                   }
// //                 >
// //                   Good
// //                 </button>

// //                 <button
// //                   type="button"
// //                   className="study-now-easy"
// //                   onClick={() =>
// //                     handleAnswer(
// //                       "easy"
// //                     )
// //                   }
// //                 >
// //                   Easy
// //                 </button>

// //               </div>

// //             </div>
// //           )}

// //           {/* Hint before answer */}

// //           {!showAnswer && (
// //             <div className="study-now-actions">

// //               <p className="study-now-hint">
// //                 Think of the answer before
// //                 revealing it.
// //               </p>

// //             </div>
// //           )}

// //         </section>

// //         {/* Information cards */}

// //         <div className="study-now-info-grid">

// //           <div className="study-now-info-card">

// //             <div className="study-now-info-icon">
// //               ✓
// //             </div>

// //             <div>

// //               <strong>
// //                 Learn actively
// //               </strong>

// //               <p>
// //                 Try to remember the
// //                 answer before revealing
// //                 it.
// //               </p>

// //             </div>

// //           </div>

// //           <div className="study-now-info-card">

// //             <div className="study-now-info-icon purple">
// //               ★
// //             </div>

// //             <div>

// //               <strong>
// //                 Track your progress
// //               </strong>

// //               <p>
// //                 Your study progress is
// //                 recorded after the
// //                 session.
// //               </p>

// //             </div>

// //           </div>

// //         </div>

// //       </div>

// //     </main>
// //   );
// // }

// // export { StudyMode };
// // export default StudyMode;




import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import api from "../../services/api";

function StudyMode() {
  const { deckId } = useParams();
  const navigate = useNavigate();

  const user = useSelector((state) => state.auth?.user);

  const [deck, setDeck] = useState(null);
  const [flashcards, setFlashcards] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);

  const [showAnswer, setShowAnswer] = useState(false);

  const [score, setScore] = useState(0);
  const [answered, setAnswered] = useState(0);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [completed, setCompleted] = useState(false);

  const [error, setError] = useState("");

  /*
   * Extract flashcards from the backend response.
   *
   * Backend normally returns:
   *
   * {
   *   id: 1,
   *   title: "...",
   *   flashcards: [
   *     {
   *       id: 1,
   *       question: "...",
   *       answer: "..."
   *     }
   *   ]
   * }
   */

  const extractFlashcards = (data) => {
    if (!data) {
      return [];
    }

    // API directly returns an array
    if (Array.isArray(data)) {
      return data;
    }

    // Direct flashcard properties
    const directKeys = [
      "flashcards",
      "flashCards",
      "cards",
      "questions",
      "items",
      "content",
    ];

    for (const key of directKeys) {
      if (Array.isArray(data[key])) {
        return data[key];
      }
    }

    // Nested deck object
    if (
      data.deck &&
      typeof data.deck === "object"
    ) {
      const cards = extractFlashcards(data.deck);

      if (cards.length > 0) {
        return cards;
      }
    }

    // Nested data object
    if (
      data.data &&
      typeof data.data === "object"
    ) {
      const cards = extractFlashcards(data.data);

      if (cards.length > 0) {
        return cards;
      }
    }

    // Nested result object
    if (
      data.result &&
      typeof data.result === "object"
    ) {
      const cards = extractFlashcards(data.result);

      if (cards.length > 0) {
        return cards;
      }
    }

    // Nested response object
    if (
      data.response &&
      typeof data.response === "object"
    ) {
      const cards = extractFlashcards(data.response);

      if (cards.length > 0) {
        return cards;
      }
    }

    return [];
  };

  /*
   * Extract deck information.
   */
  const extractDeck = (data) => {
    if (!data || typeof data !== "object") {
      return null;
    }

    if (
      data.deck &&
      typeof data.deck === "object"
    ) {
      return data.deck;
    }

    if (
      data.data &&
      data.data.deck &&
      typeof data.data.deck === "object"
    ) {
      return data.data.deck;
    }

    return data;
  };

  /*
   * Get question from a flashcard.
   *
   * Backend Flashcard entity uses:
   * question
   * answer
   */

  const getFrontText = (card) => {
    if (!card || typeof card !== "object") {
      return "No question available";
    }

    return (
      card.question ??
      card.questionText ??
      card.front ??
      card.frontText ??
      card.term ??
      card.prompt ??
      "No question available"
    );
  };

  /*
   * Get answer from a flashcard.
   */

  const getBackText = (card) => {
    if (!card || typeof card !== "object") {
      return "No answer available";
    }

    return (
      card.answer ??
      card.answerText ??
      card.back ??
      card.backText ??
      card.translation ??
      card.meaning ??
      "No answer available"
    );
  };

  /*
   * Load deck and flashcards.
   */

  useEffect(() => {
    const loadStudyDeck = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get(
          `/decks/${deckId}`
        );

        const data = response?.data;

        const extractedDeck = extractDeck(data);
        const cards = extractFlashcards(data);

        setDeck(extractedDeck);
        setFlashcards(cards);

        setCurrentIndex(0);
        setScore(0);
        setAnswered(0);
        setShowAnswer(false);
        setCompleted(false);
      } catch (err) {
        console.error(
          "Failed to load study deck:",
          err
        );

        setError(
          err.response?.data?.message ||
            "Failed to load study deck."
        );
      } finally {
        setLoading(false);
      }
    };

    if (deckId) {
      loadStudyDeck();
    } else {
      setLoading(false);
      setError("Study deck ID is missing.");
    }
  }, [deckId]);

  /*
   * Submit completed study session.
   */

  const submitScore = async (
    finalScore,
    totalAnswered
  ) => {
    try {
      setSubmitting(true);

      await api.post("/study-sessions", {
        deckId: Number(deckId),
        score: finalScore,
        totalQuestions: totalAnswered,
        userId: user?.id,
      });
    } catch (err) {
      console.error(
        "Study session submission failed:",
        err
      );

      setError(
        err.response?.data?.message ||
          "Score could not be submitted."
      );
    } finally {
      setSubmitting(false);
    }
  };

  /*
   * Handle Again / Hard / Good / Easy.
   *
   * Again and Hard = not correct
   * Good and Easy = correct
   */

  const handleAnswer = (difficulty) => {
    const isCorrect =
      difficulty === "good" ||
      difficulty === "easy";

    const newScore = isCorrect
      ? score + 1
      : score;

    const newAnswered = answered + 1;

    setScore(newScore);
    setAnswered(newAnswered);
    setShowAnswer(false);

    /*
     * Last card
     */
    if (
      currentIndex + 1 >=
      flashcards.length
    ) {
      setCompleted(true);

      submitScore(
        newScore,
        newAnswered
      );

      return;
    }

    /*
     * Move to next card
     */
    setCurrentIndex(
      (index) => index + 1
    );
  };

  /*
   * Restart study session.
   */

  const handleRestart = () => {
    setCurrentIndex(0);
    setScore(0);
    setAnswered(0);
    setShowAnswer(false);
    setCompleted(false);
    setError("");
  };

  /*
   * Loading screen.
   */

  if (loading) {
    return (
      <main className="study-now-page">
        <div className="study-now-container">
          <div className="study-now-loading">
            <div className="study-now-spinner"></div>

            <p>
              Loading study session...
            </p>
          </div>
        </div>
      </main>
    );
  }

  /*
   * Error screen.
   */

  if (
    error &&
    flashcards.length === 0
  ) {
    return (
      <main className="study-now-page">
        <div className="study-now-container">

          <button
            type="button"
            className="study-now-back-button"
            onClick={() =>
              navigate("/decks")
            }
          >
            ← Back to Decks
          </button>

          <div className="study-now-error-card">

            <div className="study-now-error-icon">
              !
            </div>

            <h2>
              Unable to Load Study Session
            </h2>

            <p>
              {error}
            </p>

            <button
              type="button"
              className="study-now-primary-button"
              onClick={() =>
                navigate("/decks")
              }
            >
              Back to Decks
            </button>

          </div>
        </div>
      </main>
    );
  }

  /*
   * Empty deck.
   */

  if (flashcards.length === 0) {
    return (
      <main className="study-now-page">
        <div className="study-now-container">

          <button
            type="button"
            className="study-now-back-button"
            onClick={() =>
              navigate("/decks")
            }
          >
            ← Back to Decks
          </button>

          <div className="study-now-header">

            <div>
              <h1>
                {deck?.title ||
                  "Study Session"}
              </h1>

              <p>
                {deck?.description ||
                  "Study your flashcards and strengthen your memory."}
              </p>
            </div>

            <span className="study-now-badge">
              STUDY MODE
            </span>

          </div>

          <div className="study-now-progress-card">

            <div className="study-now-progress-top">

              <div>
                <span>
                  Current Card
                </span>

                <strong>
                  0
                </strong>
              </div>

              <div className="study-now-progress-count">
                0 / 0
              </div>

            </div>

            <div className="study-now-progress-bar">
              <div
                className="study-now-progress-fill"
                style={{
                  width: "0%",
                }}
              />
            </div>

            <div className="study-now-progress-bottom">
              <span>
                No cards available
              </span>

              <span>
                0% complete
              </span>
            </div>

          </div>

          <section className="study-now-flashcard">

            <div className="study-now-card-header">
              <span>
                FLASHCARD
              </span>

              <span>
                01
              </span>
            </div>

            <div className="study-now-card-content">

              <div className="study-now-question-number">
                Q1
              </div>

              <div className="study-now-label">
                FLASHCARD
              </div>

              <h2 className="study-now-front">
                No flashcards available
              </h2>

              <p className="study-now-empty-text">
                Add flashcards to this deck
                before starting the study
                session.
              </p>

            </div>

            <div className="study-now-actions">

              <button
                type="button"
                className="study-now-primary-button"
                onClick={() =>
                  navigate("/decks")
                }
              >
                ← Back to Decks
              </button>

            </div>

          </section>
        </div>
      </main>
    );
  }

  /*
   * Completed screen.
   */

  if (completed) {
    const percentage =
      flashcards.length > 0
        ? Math.round(
            (score /
              flashcards.length) *
              100
          )
        : 0;

    return (
      <main className="study-now-page">
        <div className="study-now-container">

          <button
            type="button"
            className="study-now-back-button"
            onClick={() =>
              navigate("/decks")
            }
          >
            ← Back to Decks
          </button>

          <div className="study-now-complete-card">

            <div className="study-now-complete-icon">
              ✓
            </div>

            <span className="study-now-badge">
              SESSION COMPLETE
            </span>

            <h1>
              Great Work!
            </h1>

            <p>
              You completed all the
              flashcards in this study
              session.
            </p>

            <div className="study-now-results">

              <div className="study-now-result-box">
                <strong>
                  {score}
                </strong>

                <span>
                  Correct
                </span>
              </div>

              <div className="study-now-result-box">
                <strong>
                  {flashcards.length}
                </strong>

                <span>
                  Total Cards
                </span>
              </div>

              <div className="study-now-result-box">
                <strong>
                  {percentage}%
                </strong>

                <span>
                  Score
                </span>
              </div>

            </div>

            {submitting && (
              <p className="study-now-submitting">
                Saving your study session...
              </p>
            )}

            {error && (
              <p className="study-now-submit-error">
                {error}
              </p>
            )}

            <div className="study-now-complete-actions">

              <button
                type="button"
                className="study-now-secondary-button"
                onClick={handleRestart}
              >
                Study Again
              </button>

              <button
                type="button"
                className="study-now-primary-button"
                onClick={() =>
                  navigate("/decks")
                }
              >
                Back to Decks
              </button>

            </div>

          </div>
        </div>
      </main>
    );
  }

  /*
   * Current flashcard.
   */

  const currentCard =
    flashcards[currentIndex] || {};

  const frontText =
    getFrontText(currentCard);

  const backText =
    getBackText(currentCard);

  const totalCards =
    flashcards.length;

  const cardNumber =
    currentIndex + 1;

  const progress =
    totalCards > 0
      ? Math.round(
          (answered / totalCards) *
            100
        )
      : 0;

  /*
   * Main Study Mode screen.
   */

  return (
    <main className="study-now-page">

      <div className="study-now-container">

        {/* Back button */}

        <button
          type="button"
          className="study-now-back-button"
          onClick={() =>
            navigate("/decks")
          }
        >
          ← Back to Decks
        </button>

        {/* Header */}

        <div className="study-now-header">

          <div>
            <h1>
              {deck?.title ||
                "Study Session"}
            </h1>

            <p>
              {deck?.description ||
                "Study your flashcards and strengthen your memory."}
            </p>
          </div>

          <span className="study-now-badge">
            STUDY MODE
          </span>

        </div>

        {/* Progress */}

        <div className="study-now-progress-card">

          <div className="study-now-progress-top">

            <div>
              <span>
                Current Card
              </span>

              <strong>
                {cardNumber}
              </strong>
            </div>

            <div className="study-now-progress-count">
              {cardNumber} / {totalCards}
            </div>

          </div>

          <div className="study-now-progress-bar">

            <div
              className="study-now-progress-fill"
              style={{
                width: `${
                  (cardNumber /
                    totalCards) *
                  100
                }%`,
              }}
            />

          </div>

          <div className="study-now-progress-bottom">

            <span>
              Card {cardNumber} of{" "}
              {totalCards}
            </span>

            <span>
              {progress}% complete
            </span>

          </div>

        </div>

        {/* Flashcard */}

        <section className="study-now-flashcard">

          <div className="study-now-card-header">

            <span>
              FLASHCARD
            </span>

            <span>
              {String(cardNumber).padStart(
                2,
                "0"
              )}
            </span>

          </div>

          <div className="study-now-card-content">

            {/* Question number */}

            <div className="study-now-question-number">
              Q{cardNumber}
            </div>

            <div className="study-now-label">
              QUESTION
            </div>

            {/* Question */}

            <h2 className="study-now-front">
              {frontText}
            </h2>

            {/* Show Answer */}

            {!showAnswer && (
              <button
                type="button"
                className="study-now-show-answer"
                onClick={() =>
                  setShowAnswer(true)
                }
              >
                <span>
                  👁
                </span>

                Show Answer
              </button>
            )}

            {/* Answer */}

            {showAnswer && (
              <div className="study-now-answer">

                <div className="study-now-label">
                  ANSWER
                </div>

                <p>
                  {backText}
                </p>

              </div>
            )}

          </div>

          {/* Rating buttons */}

          {showAnswer && (
            <div className="study-now-actions">

              <p className="study-now-hint">
                How well did you know
                this card?
              </p>

              <div className="study-now-rating-actions">

                <button
                  type="button"
                  className="study-now-again"
                  onClick={() =>
                    handleAnswer(
                      "again"
                    )
                  }
                >
                  Again
                </button>

                <button
                  type="button"
                  className="study-now-hard"
                  onClick={() =>
                    handleAnswer(
                      "hard"
                    )
                  }
                >
                  Hard
                </button>

                <button
                  type="button"
                  className="study-now-good"
                  onClick={() =>
                    handleAnswer(
                      "good"
                    )
                  }
                >
                  Good
                </button>

                <button
                  type="button"
                  className="study-now-easy"
                  onClick={() =>
                    handleAnswer(
                      "easy"
                    )
                  }
                >
                  Easy
                </button>

              </div>

            </div>
          )}

          {/* Hint before answer */}

          {!showAnswer && (
            <div className="study-now-actions">

              <p className="study-now-hint">
                Think of the answer before
                revealing it.
              </p>

            </div>
          )}

        </section>

        {/* Information cards */}

        <div className="study-now-info-grid">

          <div className="study-now-info-card">

            <div className="study-now-info-icon">
              ✓
            </div>

            <div>

              <strong>
                Learn actively
              </strong>

              <p>
                Try to remember the
                answer before revealing
                it.
              </p>

            </div>

          </div>

          <div className="study-now-info-card">

            <div className="study-now-info-icon purple">
              ★
            </div>

            <div>

              <strong>
                Track your progress
              </strong>

              <p>
                Your study progress is
                recorded after the
                session.
              </p>

            </div>

          </div>

        </div>

      </div>

    </main>
  );
}

export { StudyMode };
export default StudyMode;