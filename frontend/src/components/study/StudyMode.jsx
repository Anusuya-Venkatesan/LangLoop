// import React, { useEffect, useState } from "react";
// import { useSelector } from "react-redux";
// import { useNavigate, useParams } from "react-router-dom";
// import api from "../../services/api";

// function StudyMode() {
//   const { deckId } = useParams();
//   const navigate = useNavigate();

//   const user = useSelector((state) => state.auth?.user);

//   const [flashcards, setFlashcards] = useState([]);
//   const [currentIndex, setCurrentIndex] = useState(0);
//   const [showAnswer, setShowAnswer] = useState(false);

//   const [score, setScore] = useState(0);
//   const [answered, setAnswered] = useState(0);

//   const [loading, setLoading] = useState(true);
//   const [submitting, setSubmitting] = useState(false);
//   const [completed, setCompleted] = useState(false);
//   const [error, setError] = useState("");

//   useEffect(() => {
//     const loadStudyDeck = async () => {
//       try {
//         setLoading(true);
//         setError("");

//         const response = await api.get(`/decks/${deckId}`);
//         const data = response?.data || {};

//         let cards = [];

//         if (Array.isArray(data.flashcards)) {
//           cards = data.flashcards;
//         } else if (Array.isArray(data.cards)) {
//           cards = data.cards;
//         } else if (Array.isArray(data.questions)) {
//           cards = data.questions;
//         } else if (Array.isArray(data)) {
//           cards = data;
//         }

//         setFlashcards(cards);
//         setCurrentIndex(0);
//         setScore(0);
//         setAnswered(0);
//         setCompleted(false);
//         setShowAnswer(false);
//       } catch (err) {
//         setError(
//           err.response?.data?.message ||
//             "Failed to load study deck."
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

//   const getFrontText = (card) => {
//     return (
//       card?.front ||
//       card?.frontText ||
//       card?.question ||
//       card?.questionText ||
//       ""
//     );
//   };

//   const getBackText = (card) => {
//     return (
//       card?.back ||
//       card?.backText ||
//       card?.answer ||
//       card?.answerText ||
//       ""
//     );
//   };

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
//       setError(
//         err.response?.data?.message ||
//           "Score could not be submitted."
//       );
//     } finally {
//       setSubmitting(false);
//     }
//   };

//   const handleCorrect = () => {
//     const newScore = score + 1;
//     const newAnswered = answered + 1;

//     setScore(newScore);
//     setAnswered(newAnswered);
//     setShowAnswer(false);

//     if (currentIndex + 1 >= flashcards.length) {
//       setCompleted(true);
//       submitScore(newScore, newAnswered);
//     } else {
//       setCurrentIndex((index) => index + 1);
//     }
//   };

//   const handleIncorrect = () => {
//     const newAnswered = answered + 1;

//     setAnswered(newAnswered);
//     setShowAnswer(false);

//     if (currentIndex + 1 >= flashcards.length) {
//       setCompleted(true);
//       submitScore(score, newAnswered);
//     } else {
//       setCurrentIndex((index) => index + 1);
//     }
//   };

//   const handleRestart = () => {
//     setCurrentIndex(0);
//     setScore(0);
//     setAnswered(0);
//     setShowAnswer(false);
//     setCompleted(false);
//     setError("");
//   };

//   /* =========================
//      LOADING
//      ========================= */

//   if (loading) {
//     return (
//       <main className="study-mode-page">
//         <div className="study-mode-container">

//           <div className="study-mode-loading">
//             <div className="study-mode-spinner"></div>
//             <p>Loading flashcards...</p>
//           </div>

//         </div>
//       </main>
//     );
//   }

//   /* =========================
//      EMPTY DECK
//      IMPORTANT: KEEP Q1
//      ========================= */

//   if (flashcards.length === 0 && !error) {
//     return (
//       <main className="study-mode-page">

//         <div className="study-mode-container">

//           <button
//             type="button"
//             className="study-mode-back-button"
//             onClick={() =>
//               navigate(`/decks/${deckId}`)
//             }
//           >
//             ← Back to Deck
//           </button>

//           <div className="study-mode-header">

//             <div>
//               <h1>Study Mode</h1>

//               <p>
//                 Practice your flashcards and improve
//                 your language skills.
//               </p>
//             </div>

//             <span className="study-mode-badge">
//               STUDY MODE
//             </span>

//           </div>

//           <div className="study-mode-question-count">
//             Q{currentIndex + 1}
//           </div>

//           <div className="study-mode-empty-card">

//             <div className="study-mode-empty-icon">
//               📚
//             </div>

//             <h2>
//               No Flashcards Available
//             </h2>

//             <p>
//               No flashcards available for this deck.
//             </p>

//             <button
//               type="button"
//               className="study-mode-primary-button"
//               onClick={() =>
//                 navigate(`/decks/${deckId}`)
//               }
//             >
//               Back to Deck
//             </button>

//           </div>

//         </div>

//       </main>
//     );
//   }

//   /* =========================
//      ERROR
//      ========================= */

//   if (error && flashcards.length === 0) {
//     return (
//       <main className="study-mode-page">

//         <div className="study-mode-container">

//           <button
//             type="button"
//             className="study-mode-back-button"
//             onClick={() =>
//               navigate("/decks")
//             }
//           >
//             ← Back to Decks
//           </button>

//           <div className="study-mode-error-card">

//             <div className="study-mode-error-icon">
//               !
//             </div>

//             <h2>
//               Unable to Load Study Mode
//             </h2>

//             <p role="alert">
//               {error}
//             </p>

//           </div>

//         </div>

//       </main>
//     );
//   }

//   /* =========================
//      COMPLETED
//      ========================= */

//   if (completed) {
//     const percentage =
//       answered > 0
//         ? Math.round((score / answered) * 100)
//         : 0;

//     return (
//       <main className="study-mode-page">

//         <div className="study-mode-container">

//           <button
//             type="button"
//             className="study-mode-back-button"
//             onClick={() =>
//               navigate(`/decks/${deckId}`)
//             }
//           >
//             ← Back to Deck
//           </button>

//           <div className="study-mode-header">

//             <div>
//               <h1>Study Complete</h1>

//               <p>
//                 Great job! You have completed this
//                 study session.
//               </p>
//             </div>

//             <span className="study-mode-badge completed">
//               COMPLETED
//             </span>

//           </div>

//           <div className="study-complete-card">

//             <div className="study-complete-icon">
//               ✓
//             </div>

//             <h2>
//               Session Completed
//             </h2>

//             <p className="study-complete-message">
//               You finished all the flashcards in
//               this session.
//             </p>

//             <div className="study-results">

//               <div className="study-result-box">
//                 <span>Score</span>

//                 <strong>
//                   {score} / {answered}
//                 </strong>
//               </div>

//               <div className="study-result-box">
//                 <span>Accuracy</span>

//                 <strong>
//                   {percentage}%
//                 </strong>
//               </div>

//             </div>

//             {submitting && (
//               <p className="study-submitting">
//                 Submitting score...
//               </p>
//             )}

//             {error && (
//               <p
//                 className="study-submit-error"
//                 role="alert"
//               >
//                 {error}
//               </p>
//             )}

//             <div className="study-complete-actions">

//               <button
//                 type="button"
//                 className="study-mode-primary-button"
//                 onClick={handleRestart}
//               >
//                 Study Again
//               </button>

//               <button
//                 type="button"
//                 className="study-mode-secondary-button"
//                 onClick={() =>
//                   navigate(`/decks/${deckId}`)
//                 }
//               >
//                 Back to Deck
//               </button>

//             </div>

//           </div>

//         </div>

//       </main>
//     );
//   }

//   const currentCard = flashcards[currentIndex];

//   const progress =
//     ((currentIndex + 1) /
//       flashcards.length) *
//     100;

//   const currentFront = getFrontText(currentCard);
//   const currentBack = getBackText(currentCard);

//   return (
//     <main className="study-mode-page">

//       <div className="study-mode-container">

//         {/* =========================
//             BACK BUTTON
//         ========================= */}

//         <button
//           type="button"
//           className="study-mode-back-button"
//           onClick={() =>
//             navigate(`/decks/${deckId}`)
//           }
//         >
//           ← Back to Deck
//         </button>

//         {/* =========================
//             HEADER
//         ========================= */}

//         <div className="study-mode-header">

//           <div>

//             <h1>
//               Study Mode
//             </h1>

//             <p>
//               Test your knowledge and strengthen
//               your vocabulary.
//             </p>

//           </div>

//           <span className="study-mode-badge">
//             STUDY MODE
//           </span>

//         </div>

//         {/* =========================
//             PROGRESS
//         ========================= */}

//         <div className="study-mode-progress-card">

//           <div className="study-mode-progress-header">

//             <div>
//               <span>
//                 Current Question
//               </span>

//               <strong>
//                 Q{currentIndex + 1}
//               </strong>
//             </div>

//             <div className="study-mode-score">
//               Score: <strong>{score}</strong>
//             </div>

//           </div>

//           <div className="study-mode-progress-bar">

//             <div
//               className="study-mode-progress-fill"
//               style={{
//                 width: `${progress}%`,
//               }}
//             />

//           </div>

//           <div className="study-mode-progress-footer">
//             <span>
//               Card {currentIndex + 1} of{" "}
//               {flashcards.length}
//             </span>

//             <span>
//               {Math.round(progress)}% complete
//             </span>
//           </div>

//         </div>

//         {/* =========================
//             FLASHCARD
//         ========================= */}

//         <section className="study-mode-card">

//           <div className="study-mode-card-top">

//             <span>
//               FLASHCARD
//             </span>

//             <span>
//               {String(currentIndex + 1).padStart(
//                 2,
//                 "0"
//               )}
//             </span>

//           </div>

//           <div className="study-mode-card-body">

//             <p className="study-mode-question-label">
//               Translate this word or phrase
//             </p>

//             <h2>
//               {currentFront}
//             </h2>

//             {!showAnswer ? (

//               <button
//                 type="button"
//                 className="study-mode-show-button"
//                 onClick={() =>
//                   setShowAnswer(true)
//                 }
//               >
//                 Show Answer
//               </button>

//             ) : (

//               <div className="study-mode-answer">

//                 <span>
//                   ANSWER
//                 </span>

//                 <h3>
//                   {currentBack}
//                 </h3>

//               </div>

//             )}

//           </div>

//           {/* =========================
//               ACTIONS
//           ========================= */}

//           <div className="study-mode-actions">

//             {!showAnswer ? (

//               <div className="study-mode-hint">
//                 Reveal the answer to continue
//               </div>

//             ) : (

//               <div className="study-mode-answer-actions">

//                 <button
//                   type="button"
//                   className="study-mode-incorrect"
//                   onClick={handleIncorrect}
//                 >
//                   ✕ Incorrect
//                 </button>

//                 <button
//                   type="button"
//                   className="study-mode-correct"
//                   onClick={handleCorrect}
//                 >
//                   ✓ Correct
//                 </button>

//               </div>

//             )}

//           </div>

//         </section>

//         {/* =========================
//             FOOTER INFO
//         ========================= */}

//         <div className="study-mode-info-grid">

//           <div className="study-mode-info-card">

//             <div className="study-info-icon">
//               ✓
//             </div>

//             <div>
//               <strong>
//                 Learn actively
//               </strong>

//               <p>
//                 Try to remember the answer before
//                 revealing it.
//               </p>
//             </div>

//           </div>

//           <div className="study-mode-info-card">

//             <div className="study-info-icon purple">
//               ★
//             </div>

//             <div>
//               <strong>
//                 Track your progress
//               </strong>

//               <p>
//                 Your score is recorded when the
//                 session is completed.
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
   * Check whether an object looks like a flashcard.
   */
  const isFlashcard = (value) => {
    if (!value || typeof value !== "object" || Array.isArray(value)) {
      return false;
    }

    const hasFront =
      value.front != null ||
      value.frontText != null ||
      value.question != null ||
      value.questionText != null;

    const hasBack =
      value.back != null ||
      value.backText != null ||
      value.answer != null ||
      value.answerText != null;

    return hasFront && hasBack;
  };

  /*
   * Find flashcards even when the backend response
   * stores them inside nested objects.
   */
  const findFlashcards = (value, visited = new WeakSet()) => {
    if (!value || typeof value !== "object") {
      return [];
    }

    if (visited.has(value)) {
      return [];
    }

    visited.add(value);

    if (Array.isArray(value)) {
      if (value.length > 0 && value.every(isFlashcard)) {
        return value;
      }

      for (const item of value) {
        const result = findFlashcards(item, visited);

        if (result.length > 0) {
          return result;
        }
      }

      return [];
    }

    const priorityKeys = [
      "flashcards",
      "flashCards",
      "cards",
      "questions",
      "items",
      "content",
      "data",
      "deck",
    ];

    for (const key of priorityKeys) {
      if (value[key] != null) {
        const result = findFlashcards(value[key], visited);

        if (result.length > 0) {
          return result;
        }
      }
    }

    for (const key of Object.keys(value)) {
      if (priorityKeys.includes(key)) {
        continue;
      }

      const result = findFlashcards(value[key], visited);

      if (result.length > 0) {
        return result;
      }
    }

    return [];
  };

  /*
   * Load deck and flashcards.
   */
  useEffect(() => {
    const loadStudyDeck = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get(`/decks/${deckId}`);

        const data = response?.data;

        /*
         * Save deck information.
         */
        let deckData = data;

        if (
          data &&
          !Array.isArray(data) &&
          data.deck &&
          typeof data.deck === "object"
        ) {
          deckData = data.deck;
        }

        setDeck(deckData || null);

        /*
         * Find flashcards from any supported structure.
         */
        const cards = findFlashcards(data);

        setFlashcards(cards);
        setCurrentIndex(0);
        setScore(0);
        setAnswered(0);
        setCompleted(false);
        setShowAnswer(false);
      } catch (err) {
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
   * Get flashcard front text.
   */
  const getFrontText = (card) => {
    return (
      card?.front ??
      card?.frontText ??
      card?.question ??
      card?.questionText ??
      "No question available."
    );
  };

  /*
   * Get flashcard back text.
   */
  const getBackText = (card) => {
    return (
      card?.back ??
      card?.backText ??
      card?.answer ??
      card?.answerText ??
      "No answer available."
    );
  };

  /*
   * Submit study session.
   */
  const submitScore = async (finalScore, totalAnswered) => {
    try {
      setSubmitting(true);

      await api.post("/study-sessions", {
        deckId: deckId,
        score: finalScore,
        totalQuestions: totalAnswered,
        userId: user?.id,
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Score could not be submitted."
      );
    } finally {
      setSubmitting(false);
    }
  };

  /*
   * User answered correctly.
   */
  const handleCorrect = () => {
    const newScore = score + 1;
    const newAnswered = answered + 1;

    setScore(newScore);
    setAnswered(newAnswered);
    setShowAnswer(false);

    if (currentIndex + 1 >= flashcards.length) {
      setCompleted(true);
      submitScore(newScore, newAnswered);
    } else {
      setCurrentIndex((index) => index + 1);
    }
  };

  /*
   * User answered incorrectly.
   */
  const handleIncorrect = () => {
    const newAnswered = answered + 1;

    setAnswered(newAnswered);
    setShowAnswer(false);

    if (currentIndex + 1 >= flashcards.length) {
      setCompleted(true);
      submitScore(score, newAnswered);
    } else {
      setCurrentIndex((index) => index + 1);
    }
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
   * Loading state.
   */
  if (loading) {
    return (
      <main className="study-mode-page">
        <div className="study-mode-container">
          <div className="study-mode-loading">
            <div className="study-mode-spinner"></div>
            <p>Loading study deck...</p>
          </div>
        </div>
      </main>
    );
  }

  /*
   * Common deck information.
   */
  const deckTitle =
    deck?.title ||
    deck?.name ||
    "Study Deck";

  const deckDescription =
    deck?.description ||
    "Practice your flashcards and improve your language skills.";

  const deckLanguage =
    deck?.language ||
    deck?.targetLanguage ||
    deck?.languageName ||
    "Language";

  const isPublic =
    deck?.isPublic ??
    deck?.public ??
    deck?.publicDeck ??
    false;

  /*
   * Error state.
   */
  if (error && flashcards.length === 0 && !completed) {
    return (
      <main className="study-mode-page">
        <div className="study-mode-container">

          <button
            type="button"
            className="study-mode-back-button"
            onClick={() => navigate(`/decks/${deckId}`)}
          >
            ← Back to Deck
          </button>

          <div className="study-mode-header">
            <div>
              <h1>{deckTitle}</h1>

              <p>
                {deckDescription}
              </p>
            </div>

            <span className="study-mode-badge">
              STUDY MODE
            </span>
          </div>

          <div className="study-mode-error-card">
            <div className="study-mode-error-icon">
              !
            </div>

            <h2>Unable to Load Study Deck</h2>

            <p>{error}</p>

            <button
              type="button"
              className="study-mode-primary-button"
              onClick={() => navigate(`/decks/${deckId}`)}
            >
              Back to Deck
            </button>
          </div>
        </div>
      </main>
    );
  }

  /*
   * Empty deck.
   *
   * Q1 is intentionally displayed even when there are
   * no flashcards so the Study Mode layout remains visible.
   */
  if (flashcards.length === 0) {
    return (
      <main className="study-mode-page">
        <div className="study-mode-container">

          <button
            type="button"
            className="study-mode-back-button"
            onClick={() => navigate(`/decks/${deckId}`)}
          >
            ← Back to Deck
          </button>

          <div className="study-mode-header">
            <div>
              <h1>{deckTitle}</h1>

              <p>
                {deckDescription}
              </p>
            </div>

            <span className="study-mode-badge">
              STUDY MODE
            </span>
          </div>

          <div className="study-mode-deck-info">
            <div className="study-info-item">
              <span>Language</span>
              <strong>{deckLanguage}</strong>
            </div>

            <div className="study-info-item">
              <span>Visibility</span>
              <strong>
                {isPublic ? "Public" : "Private"}
              </strong>
            </div>

            <div className="study-info-item">
              <span>Flashcards</span>
              <strong>0</strong>
            </div>
          </div>

          <section className="study-mode-section">
            <div className="study-mode-section-header">
              <div>
                <h2>Flashcards</h2>

                <p>
                  Study the cards in this deck.
                </p>
              </div>

              <span className="study-mode-question-count">
                Q1
              </span>
            </div>

            <div className="study-mode-empty-card">
              <div className="study-mode-empty-icon">
                ◇
              </div>

              <h3>No Flashcards Available</h3>

              <p>
                This deck does not contain any flashcards yet.
              </p>

              <button
                type="button"
                className="study-mode-primary-button"
                onClick={() => navigate(`/decks/${deckId}`)}
              >
                Back to Deck
              </button>
            </div>
          </section>
        </div>
      </main>
    );
  }

  /*
   * Completed state.
   */
  if (completed) {
    const percentage =
      flashcards.length > 0
        ? Math.round(
            (score / flashcards.length) * 100
          )
        : 0;

    return (
      <main className="study-mode-page">
        <div className="study-mode-container">

          <button
            type="button"
            className="study-mode-back-button"
            onClick={() => navigate(`/decks/${deckId}`)}
          >
            ← Back to Deck
          </button>

          <div className="study-mode-header">
            <div>
              <h1>{deckTitle}</h1>

              <p>{deckDescription}</p>
            </div>

            <span className="study-mode-badge">
              STUDY MODE
            </span>
          </div>

          <div className="study-complete-card">
            <div className="study-complete-icon">
              ✓
            </div>

            <h2>Study Session Complete</h2>

            <p className="study-complete-message">
              Great work! You completed all the flashcards
              in this deck.
            </p>

            <div className="study-results">
              <div className="study-result-box">
                <span>Score</span>
                <strong>
                  {score}/{flashcards.length}
                </strong>
              </div>

              <div className="study-result-box">
                <span>Accuracy</span>
                <strong>{percentage}%</strong>
              </div>

              <div className="study-result-box">
                <span>Answered</span>
                <strong>{answered}</strong>
              </div>
            </div>

            {submitting && (
              <p className="study-submitting">
                Saving your study session...
              </p>
            )}

            {error && (
              <p className="study-submit-error">
                {error}
              </p>
            )}

            <div className="study-complete-actions">
              <button
                type="button"
                className="study-mode-primary-button"
                onClick={handleRestart}
              >
                Study Again
              </button>

              <button
                type="button"
                className="study-mode-secondary-button"
                onClick={() => navigate(`/decks/${deckId}`)}
              >
                Back to Deck
              </button>
            </div>
          </div>
        </div>
      </main>
    );
  }

  const currentCard = flashcards[currentIndex];

  const progress =
    flashcards.length > 0
      ? ((currentIndex + 1) / flashcards.length) * 100
      : 0;

  return (
    <main className="study-mode-page">
      <div className="study-mode-container">

        {/* Back button */}
        <button
          type="button"
          className="study-mode-back-button"
          onClick={() => navigate(`/decks/${deckId}`)}
        >
          ← Back to Deck
        </button>

        {/* Header */}
        <div className="study-mode-header">
          <div>
            <h1>{deckTitle}</h1>

            <p>
              {deckDescription}
            </p>
          </div>

          <span className="study-mode-badge">
            STUDY MODE
          </span>
        </div>

        {/* Deck information */}
        <div className="study-mode-deck-info">
          <div className="study-info-item">
            <span>Language</span>
            <strong>{deckLanguage}</strong>
          </div>

          <div className="study-info-item">
            <span>Visibility</span>
            <strong>
              {isPublic ? "Public" : "Private"}
            </strong>
          </div>

          <div className="study-info-item">
            <span>Flashcards</span>
            <strong>{flashcards.length}</strong>
          </div>
        </div>

        {/* Main study layout */}
        <div className="study-mode-layout">

          {/* Flashcard section */}
          <section className="study-mode-section">

            <div className="study-mode-section-header">
              <div>
                <h2>Flashcards</h2>

                <p>
                  Test your knowledge one card at a time.
                </p>
              </div>

              <span className="study-mode-question-count">
                Q{currentIndex + 1}
              </span>
            </div>

            {/* Flashcard */}
            <div className="study-mode-card">

              <div className="study-mode-card-top">
                <span>
                  Question {currentIndex + 1} of{" "}
                  {flashcards.length}
                </span>

                <span>
                  {score} correct
                </span>
              </div>

              <div className="study-mode-progress-bar">
                <div
                  className="study-mode-progress-fill"
                  style={{
                    width: `${progress}%`,
                  }}
                />
              </div>

              <div className="study-mode-card-body">

                <div className="study-mode-question-label">
                  FRONT
                </div>

                <div className="study-mode-question">
                  {getFrontText(currentCard)}
                </div>

                {!showAnswer ? (
                  <button
                    type="button"
                    className="study-mode-show-button"
                    onClick={() => setShowAnswer(true)}
                  >
                    Show Answer
                  </button>
                ) : (
                  <>
                    <div className="study-mode-divider" />

                    <div className="study-mode-question-label">
                      BACK
                    </div>

                    <div className="study-mode-answer">
                      {getBackText(currentCard)}
                    </div>

                    <div className="study-mode-answer-actions">

                      <button
                        type="button"
                        className="study-mode-incorrect"
                        onClick={handleIncorrect}
                      >
                        ✕ Incorrect
                      </button>

                      <button
                        type="button"
                        className="study-mode-correct"
                        onClick={handleCorrect}
                      >
                        ✓ Correct
                      </button>

                    </div>
                  </>
                )}
              </div>
            </div>
          </section>

          {/* Progress sidebar */}
          <aside className="study-mode-sidebar">

            <div className="study-mode-progress-card">

              <div className="study-mode-sidebar-heading">
                <h3>Study Progress</h3>
              </div>

              <div className="study-progress-number">
                {currentIndex + 1}
                <span>
                  / {flashcards.length}
                </span>
              </div>

              <p className="study-progress-label">
                Cards completed
              </p>

              <div className="study-sidebar-progress">
                <div
                  className="study-sidebar-progress-fill"
                  style={{
                    width: `${progress}%`,
                  }}
                />
              </div>

              <div className="study-sidebar-stats">
                <div>
                  <span>Correct</span>
                  <strong>{score}</strong>
                </div>

                <div>
                  <span>Answered</span>
                  <strong>{answered}</strong>
                </div>
              </div>
            </div>

            <div className="study-mode-tips-card">
              <h3>Study Tips</h3>

              <ul>
                <li>Read the question carefully.</li>
                <li>Try to answer before revealing the back.</li>
                <li>Mark your answer honestly.</li>
                <li>Review difficult cards again.</li>
              </ul>
            </div>

          </aside>
        </div>
      </div>
    </main>
  );
}

export { StudyMode };
export default StudyMode;