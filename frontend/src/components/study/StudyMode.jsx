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
    if (
      !value ||
      typeof value !== "object" ||
      Array.isArray(value)
    ) {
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
   * Find flashcards from the deck response.
   * This supports:
   * flashcards
   * flashCards
   * cards
   * questions
   * nested deck/data objects
   */
  const findFlashcards = (
    value,
    visited = new WeakSet()
  ) => {
    if (!value || typeof value !== "object") {
      return [];
    }

    if (visited.has(value)) {
      return [];
    }

    visited.add(value);

    if (Array.isArray(value)) {
      if (
        value.length > 0 &&
        value.every(isFlashcard)
      ) {
        return value;
      }

      for (const item of value) {
        const result = findFlashcards(
          item,
          visited
        );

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
        const result = findFlashcards(
          value[key],
          visited
        );

        if (result.length > 0) {
          return result;
        }
      }
    }

    for (const key of Object.keys(value)) {
      if (priorityKeys.includes(key)) {
        continue;
      }

      const result = findFlashcards(
        value[key],
        visited
      );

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

        const response = await api.get(
          `/decks/${deckId}`
        );

        const data = response?.data || {};

        let deckData = data;

        if (
          data?.deck &&
          typeof data.deck === "object" &&
          !Array.isArray(data.deck)
        ) {
          deckData = data.deck;
        }

        setDeck(deckData);

        const cards = findFlashcards(data);

        setFlashcards(cards);

        setCurrentIndex(0);
        setShowAnswer(false);
        setScore(0);
        setAnswered(0);
        setCompleted(false);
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
   * Get front/question text.
   */
  const getFrontText = (card) => {
    return (
      card?.front ??
      card?.frontText ??
      card?.question ??
      card?.questionText ??
      ""
    );
  };

  /*
   * Get back/answer text.
   */
  const getBackText = (card) => {
    return (
      card?.back ??
      card?.backText ??
      card?.answer ??
      card?.answerText ??
      ""
    );
  };

  /*
   * Submit final study session.
   */
  const submitScore = async (
    finalScore,
    totalAnswered
  ) => {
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
          "Study session could not be saved."
      );
    } finally {
      setSubmitting(false);
    }
  };

  /*
   * Handle Again / Hard / Good / Easy.
   *
   * Good and Easy = correct.
   * Again and Hard = incorrect.
   *
   * Every selection automatically moves
   * to the next flashcard.
   */
  const handleRating = (rating) => {
    const newAnswered = answered + 1;

    const isCorrect =
      rating === "good" ||
      rating === "easy";

    const newScore = isCorrect
      ? score + 1
      : score;

    setAnswered(newAnswered);
    setScore(newScore);

    /*
     * Last card.
     */
    if (
      currentIndex + 1 >=
      flashcards.length
    ) {
      setShowAnswer(false);
      setCompleted(true);

      submitScore(
        newScore,
        newAnswered
      );

      return;
    }

    /*
     * Move automatically to next card.
     */
    setCurrentIndex(
      (index) => index + 1
    );

    setShowAnswer(false);
  };

  /*
   * Restart the study session.
   */
  const handleRestart = () => {
    setCurrentIndex(0);
    setShowAnswer(false);
    setScore(0);
    setAnswered(0);
    setCompleted(false);
    setError("");
  };

  /*
   * Loading.
   */
  if (loading) {
    return (
      <main className="study-mode-page">
        <div className="study-mode-container">
          <div className="study-mode-loading">
            <div className="study-mode-spinner"></div>
            <p>Loading study session...</p>
          </div>
        </div>
      </main>
    );
  }

  /*
   * Deck information.
   */
  const deckTitle =
    deck?.title ||
    deck?.name ||
    "Study Deck";

  const deckDescription =
    deck?.description ||
    "Practice your flashcards and improve your language skills.";

  /*
   * Error when cards could not be loaded.
   */
  if (
    error &&
    flashcards.length === 0
  ) {
    return (
      <main className="study-mode-page">
        <div className="study-mode-container">

          <button
            type="button"
            className="study-mode-back-button"
            onClick={() =>
              navigate("/decks")
            }
          >
            ← Back to Decks
          </button>

          <div className="study-mode-error-card">

            <div className="study-mode-error-icon">
              !
            </div>

            <h2>
              Unable to Load Study Session
            </h2>

            <p role="alert">
              {error}
            </p>

            <button
              type="button"
              className="study-mode-primary-button"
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
   * No flashcards.
   *
   * Q1 is intentionally displayed because it
   * keeps the study screen structure visible.
   */
  if (flashcards.length === 0) {
    return (
      <main className="study-mode-page">
        <div className="study-mode-container">

          <button
            type="button"
            className="study-mode-back-button"
            onClick={() =>
              navigate("/decks")
            }
          >
            ← Back to Decks
          </button>

          <div className="study-session-top">

            <div>
              <h1>{deckTitle}</h1>

              <p>
                {deckDescription}
              </p>
            </div>

            <div className="study-card-counter">
              Card 1 of 0
            </div>

          </div>

          <div className="study-progress-track">
            <div
              className="study-progress-fill"
              style={{ width: "0%" }}
            />
          </div>

          <div className="study-flashcard">

            <div className="study-flashcard-label">
              QUESTION
            </div>

            <div className="study-question">
              No Flashcards Available
            </div>

            <p className="study-empty-message">
              This deck does not contain any
              flashcards yet.
            </p>

            <button
              type="button"
              className="study-mode-primary-button"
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
   * Completed.
   */
  if (completed) {
    const percentage =
      answered > 0
        ? Math.round(
            (score / answered) * 100
          )
        : 0;

    return (
      <main className="study-mode-page">
        <div className="study-mode-container">

          <button
            type="button"
            className="study-mode-back-button"
            onClick={() =>
              navigate("/decks")
            }
          >
            ← Back to Decks
          </button>

          <div className="study-session-top">

            <div>
              <h1>{deckTitle}</h1>

              <p>
                {deckDescription}
              </p>
            </div>

            <div className="study-card-counter">
              Complete
            </div>

          </div>

          <div className="study-progress-track">
            <div
              className="study-progress-fill"
              style={{ width: "100%" }}
            />
          </div>

          <div className="study-complete-card">

            <div className="study-complete-icon">
              ✓
            </div>

            <h2>
              Study Session Complete
            </h2>

            <p>
              Great work! You finished all{" "}
              {flashcards.length} flashcards.
            </p>

            <div className="study-complete-stats">

              <div>
                <span>Score</span>
                <strong>
                  {score}/{flashcards.length}
                </strong>
              </div>

              <div>
                <span>Accuracy</span>
                <strong>
                  {percentage}%
                </strong>
              </div>

              <div>
                <span>Cards</span>
                <strong>
                  {answered}
                </strong>
              </div>

            </div>

            {submitting && (
              <p className="study-saving">
                Saving your study session...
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
    flashcards[currentIndex];

  const question =
    getFrontText(currentCard);

  const answer =
    getBackText(currentCard);

  const cardNumber =
    currentIndex + 1;

  const progress =
    (cardNumber /
      flashcards.length) *
    100;

  return (
    <main className="study-mode-page">

      <div className="study-mode-container">

        {/* =========================================
            BACK TO DECKS
            ========================================= */}

        <button
          type="button"
          className="study-mode-back-button"
          onClick={() =>
            navigate("/decks")
          }
        >
          ← Back to Decks
        </button>

        {/* =========================================
            TOP HEADER
            ========================================= */}

        <div className="study-session-top">

          <div>
            <h1>{deckTitle}</h1>

            <p>
              {deckDescription}
            </p>
          </div>

          <div className="study-card-counter">
            Card {cardNumber} of{" "}
            {flashcards.length}
          </div>

        </div>

        {/* =========================================
            PROGRESS BAR
            ========================================= */}

        <div className="study-progress-info">

          <span>
            Study Progress
          </span>

          <strong>
            {Math.round(progress)}%
          </strong>

        </div>

        <div className="study-progress-track">

          <div
            className="study-progress-fill"
            style={{
              width: `${progress}%`,
            }}
          />

        </div>

        {/* =========================================
            FLASHCARD
            ========================================= */}

        <section className="study-flashcard">

          <div className="study-flashcard-top">

            <span className="study-flashcard-label">
              CARD {cardNumber}
            </span>

            <span className="study-flashcard-status">
              IN PROGRESS
            </span>

          </div>

          <div className="study-flashcard-content">

            <div className="study-question-label">
              QUESTION
            </div>

            <h2 className="study-question">
              {question}
            </h2>

            {!showAnswer && (

              <button
                type="button"
                className="study-show-answer"
                onClick={() =>
                  setShowAnswer(true)
                }
              >
                <span className="study-eye">
                  👁
                </span>

                Show Answer
              </button>

            )}

            {showAnswer && (

              <div className="study-answer-section">

                <div className="study-answer-divider" />

                <div className="study-answer-label">
                  ANSWER
                </div>

                <p className="study-answer">
                  {answer}
                </p>

                {/* =================================
                    RATING BUTTONS
                    ================================= */}

                <div className="study-rating-title">
                  How well did you know this?
                </div>

                <div className="study-rating-buttons">

                  <button
                    type="button"
                    className="study-rating-button study-again"
                    onClick={() =>
                      handleRating("again")
                    }
                  >
                    <strong>
                      Again
                    </strong>

                    <span>
                      Retry soon
                    </span>
                  </button>

                  <button
                    type="button"
                    className="study-rating-button study-hard"
                    onClick={() =>
                      handleRating("hard")
                    }
                  >
                    <strong>
                      Hard
                    </strong>

                    <span>
                      Needs practice
                    </span>
                  </button>

                  <button
                    type="button"
                    className="study-rating-button study-good"
                    onClick={() =>
                      handleRating("good")
                    }
                  >
                    <strong>
                      Good
                    </strong>

                    <span>
                      Remembered
                    </span>
                  </button>

                  <button
                    type="button"
                    className="study-rating-button study-easy"
                    onClick={() =>
                      handleRating("easy")
                    }
                  >
                    <strong>
                      Easy
                    </strong>

                    <span>
                      Very easy
                    </span>
                  </button>

                </div>

              </div>

            )}

          </div>

        </section>

        {/* =========================================
            SESSION INFO
            ========================================= */}

        <div className="study-session-footer">

          <div className="study-footer-item">
            <span>Current Score</span>
            <strong>{score}</strong>
          </div>

          <div className="study-footer-item">
            <span>Answered</span>
            <strong>
              {answered}
            </strong>
          </div>

          <div className="study-footer-item">
            <span>Remaining</span>
            <strong>
              {flashcards.length -
                answered}
            </strong>
          </div>

        </div>

        {error && (
          <div
            className="study-mode-inline-error"
            role="alert"
          >
            {error}
          </div>
        )}

      </div>

    </main>
  );
}

export { StudyMode };
export default StudyMode;