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

  const [frontInput, setFrontInput] = useState("");
  const [backInput, setBackInput] = useState("");
  const [pronunciationInput, setPronunciationInput] = useState("");
  const [exampleInput, setExampleInput] = useState("");

  /*
   * Check whether an object is a flashcard.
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
   * Find flashcards even if they are nested
   * inside the deck response.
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
   * Load deck.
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
   * Get front text.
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
   * Get back text.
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
   * Submit study session.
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
          "Score could not be submitted."
      );
    } finally {
      setSubmitting(false);
    }
  };

  /*
   * Correct answer.
   */
  const handleCorrect = () => {
    const newScore = score + 1;
    const newAnswered = answered + 1;

    setScore(newScore);
    setAnswered(newAnswered);
    setShowAnswer(false);

    if (
      currentIndex + 1 >=
      flashcards.length
    ) {
      setCompleted(true);

      submitScore(
        newScore,
        newAnswered
      );
    } else {
      setCurrentIndex(
        (index) => index + 1
      );
    }
  };

  /*
   * Incorrect answer.
   */
  const handleIncorrect = () => {
    const newAnswered =
      answered + 1;

    setAnswered(newAnswered);
    setShowAnswer(false);

    if (
      currentIndex + 1 >=
      flashcards.length
    ) {
      setCompleted(true);

      submitScore(
        score,
        newAnswered
      );
    } else {
      setCurrentIndex(
        (index) => index + 1
      );
    }
  };

  /*
   * Restart.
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
   * Add New Flashcard UI.
   *
   * The existing backend flashcard-create endpoint
   * was not available in the retrieved StudyMode
   * source, so this button does not invent an API URL.
   * It simply clears the form after validation.
   *
   * Your existing Deck Details page remains responsible
   * for persistent flashcard creation.
   */
  const handleAddFlashcard = (event) => {
    event.preventDefault();

    if (
      !frontInput.trim() ||
      !backInput.trim()
    ) {
      setError(
        "Front and Back are required."
      );

      return;
    }

    setError("");

    const newCard = {
      id: `local-${Date.now()}`,
      front: frontInput.trim(),
      back: backInput.trim(),
      pronunciation:
        pronunciationInput.trim(),
      exampleSentence:
        exampleInput.trim(),
    };

    setFlashcards(
      (currentCards) => [
        ...currentCards,
        newCard,
      ]
    );

    setFrontInput("");
    setBackInput("");
    setPronunciationInput("");
    setExampleInput("");
  };

  if (loading) {
    return (
      <main className="study-mode-page">
        <div className="study-mode-container">
          <div className="study-mode-loading">
            <div className="study-mode-spinner"></div>
            <p>Loading flashcards...</p>
          </div>
        </div>
      </main>
    );
  }

  const deckTitle =
    deck?.title ||
    deck?.name ||
    "Study Deck";

  const deckDescription =
    deck?.description ||
    "Practice the flashcards in this deck.";

  const language =
    deck?.language ||
    deck?.targetLanguage ||
    deck?.languageName ||
    "Language";

  /*
   * Badge text.
   */
  const languageBadge =
    language &&
    language !== "Language"
      ? `${String(language).toUpperCase()} MASTERY`
      : "STUDY MODE";

  /*
   * Error state.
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

          <div className="study-mode-header">
            <div>
              <h1>{deckTitle}</h1>
              <p>{deckDescription}</p>
            </div>

            <span className="study-mode-badge">
              {languageBadge}
            </span>
          </div>

          <div className="study-mode-error-card">
            <div className="study-mode-error-icon">
              !
            </div>

            <h2>
              Unable to Load Study Mode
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
   * Completed screen.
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

          <div className="study-mode-header">
            <div>
              <h1>{deckTitle}</h1>

              <p>
                {deckDescription}
              </p>
            </div>

            <span className="study-mode-badge">
              COMPLETED
            </span>
          </div>

          <div className="study-complete-card">

            <div className="study-complete-icon">
              ✓
            </div>

            <h2>
              Study Session Complete
            </h2>

            <p className="study-complete-message">
              You completed all the flashcards
              in this study session.
            </p>

            <div className="study-results">

              <div className="study-result-box">
                <span>Score</span>
                <strong>
                  {score} / {flashcards.length}
                </strong>
              </div>

              <div className="study-result-box">
                <span>Accuracy</span>
                <strong>
                  {percentage}%
                </strong>
              </div>

              <div className="study-result-box">
                <span>Answered</span>
                <strong>
                  {answered}
                </strong>
              </div>

            </div>

            {submitting && (
              <p className="study-submitting">
                Saving study session...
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
   * Empty state.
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

          <div className="study-mode-header">

            <div>
              <h1>{deckTitle}</h1>

              <p>
                {deckDescription}
              </p>
            </div>

            <span className="study-mode-badge">
              {languageBadge}
            </span>

          </div>

          <section className="study-mode-content-grid">

            <div className="study-mode-table-card">

              <div className="study-mode-table-heading">
                <div>
                  <h2>
                    Current Flashcards (0)
                  </h2>

                  <p>
                    No flashcards available
                    for this deck.
                  </p>
                </div>
              </div>

              <div className="study-mode-empty-table">
                <div className="study-mode-empty-icon">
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

            </div>

            <div className="study-mode-add-card">

              <h2>
                Add New Flashcard
              </h2>

              <form
                onSubmit={handleAddFlashcard}
              >

                <div className="study-form-group">
                  <label>
                    Front (Source)
                  </label>

                  <input
                    type="text"
                    placeholder="e.g., Hello"
                    value={frontInput}
                    onChange={(event) =>
                      setFrontInput(
                        event.target.value
                      )
                    }
                  />
                </div>

                <div className="study-form-group">
                  <label>
                    Back (Translation)
                  </label>

                  <input
                    type="text"
                    placeholder="e.g., Hola"
                    value={backInput}
                    onChange={(event) =>
                      setBackInput(
                        event.target.value
                      )
                    }
                  />
                </div>

                <div className="study-form-group">
                  <label>
                    Pronunciation (Optional)
                  </label>

                  <input
                    type="text"
                    placeholder="e.g., o-la"
                    value={
                      pronunciationInput
                    }
                    onChange={(event) =>
                      setPronunciationInput(
                        event.target.value
                      )
                    }
                  />
                </div>

                <div className="study-form-group">
                  <label>
                    Example Sentence
                  </label>

                  <textarea
                    placeholder="Context is key..."
                    value={exampleInput}
                    onChange={(event) =>
                      setExampleInput(
                        event.target.value
                      )
                    }
                  />
                </div>

                <button
                  type="submit"
                  className="study-add-button"
                >
                  + Add to Deck
                </button>

              </form>
            </div>

          </section>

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
      </main>
    );
  }

  const currentCard =
    flashcards[currentIndex];

  const currentFront =
    getFrontText(currentCard);

  const currentBack =
    getBackText(currentCard);

  const progress =
    ((currentIndex + 1) /
      flashcards.length) *
    100;

  return (
    <main className="study-mode-page">
      <div className="study-mode-container">

        {/* BACK TO DECKS */}

        <button
          type="button"
          className="study-mode-back-button"
          onClick={() =>
            navigate("/decks")
          }
        >
          ← Back to Decks
        </button>

        {/* HEADER */}

        <div className="study-mode-header">

          <div>
            <h1>{deckTitle}</h1>

            <p>
              {deckDescription}
            </p>
          </div>

          <span className="study-mode-badge">
            {languageBadge}
          </span>

        </div>

        {/* SCREENSHOT STYLE CONTENT */}

        <section className="study-mode-content-grid">

          {/* CURRENT FLASHCARDS */}

          <div className="study-mode-table-card">

            <div className="study-mode-table-heading">

              <div>
                <h2>
                  Current Flashcards (
                  {flashcards.length}
                  )
                </h2>

                <p>
                  Review the cards in this
                  study deck.
                </p>
              </div>

              <span className="study-mode-current">
                Q{currentIndex + 1}
              </span>

            </div>

            <div className="study-mode-table-wrapper">

              <table className="study-mode-table">

                <thead>
                  <tr>
                    <th>Front</th>
                    <th>Back</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>

                  {flashcards.map(
                    (card, index) => (
                      <tr
                        key={
                          card?.id ??
                          `card-${index}`
                        }
                        className={
                          index === currentIndex
                            ? "active-study-row"
                            : ""
                        }
                      >

                        <td>
                          {getFrontText(card)}
                        </td>

                        <td>
                          {getBackText(card)}
                        </td>

                        <td>
                          <span
                            className={
                              index ===
                              currentIndex
                                ? "study-status current"
                                : "study-status"
                            }
                          >
                            {index ===
                            currentIndex
                              ? "CURRENT"
                              : "ACTIVE"}
                          </span>
                        </td>

                      </tr>
                    )
                  )}

                </tbody>

              </table>

            </div>

          </div>

          {/* ADD FLASHCARD PANEL */}

          <aside className="study-mode-add-card">

            <h2>
              Add New Flashcard
            </h2>

            <form
              onSubmit={handleAddFlashcard}
            >

              <div className="study-form-group">

                <label>
                  Front (Source)
                </label>

                <input
                  type="text"
                  placeholder="e.g., Hello"
                  value={frontInput}
                  onChange={(event) =>
                    setFrontInput(
                      event.target.value
                    )
                  }
                />

              </div>

              <div className="study-form-group">

                <label>
                  Back (Translation)
                </label>

                <input
                  type="text"
                  placeholder="e.g., Hola"
                  value={backInput}
                  onChange={(event) =>
                    setBackInput(
                      event.target.value
                    )
                  }
                />

              </div>

              <div className="study-form-group">

                <label>
                  Pronunciation (Optional)
                </label>

                <input
                  type="text"
                  placeholder="e.g., o-la"
                  value={
                    pronunciationInput
                  }
                  onChange={(event) =>
                    setPronunciationInput(
                      event.target.value
                    )
                  }
                />

              </div>

              <div className="study-form-group">

                <label>
                  Example Sentence
                </label>

                <textarea
                  placeholder="Context is key..."
                  value={exampleInput}
                  onChange={(event) =>
                    setExampleInput(
                      event.target.value
                    )
                  }
                />

              </div>

              <button
                type="submit"
                className="study-add-button"
              >
                + Add to Deck
              </button>

            </form>

          </aside>

        </section>

        {/* STUDY AREA */}

        <section className="study-mode-study-card">

          <div className="study-mode-study-header">

            <div>
              <span>
                STUDYING FLASHCARD
              </span>

              <strong>
                {currentIndex + 1} /{" "}
                {flashcards.length}
              </strong>
            </div>

            <div>
              Score:{" "}
              <strong>{score}</strong>
            </div>

          </div>

          <div className="study-mode-study-progress">
            <div
              style={{
                width: `${progress}%`,
              }}
            />
          </div>

          <div className="study-mode-study-body">

            <p>
              Translate this word or phrase
            </p>

            <h2>
              {currentFront}
            </h2>

            {!showAnswer ? (

              <button
                type="button"
                className="study-show-answer-button"
                onClick={() =>
                  setShowAnswer(true)
                }
              >
                Show Answer
              </button>

            ) : (

              <div className="study-answer-area">

                <span>ANSWER</span>

                <h3>
                  {currentBack}
                </h3>

                <div className="study-answer-actions">

                  <button
                    type="button"
                    className="study-incorrect-button"
                    onClick={
                      handleIncorrect
                    }
                  >
                    ✕ Incorrect
                  </button>

                  <button
                    type="button"
                    className="study-correct-button"
                    onClick={
                      handleCorrect
                    }
                  >
                    ✓ Correct
                  </button>

                </div>

              </div>

            )}

          </div>

        </section>

        {error && (
          <p
            className="study-mode-inline-error"
            role="alert"
          >
            {error}
          </p>
        )}

        {/* BOTTOM NAVIGATION */}

        <div className="study-mode-bottom-actions">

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
    </main>
  );
}

export { StudyMode };
export default StudyMode;