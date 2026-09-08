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
import {
  useNavigate,
  useParams,
} from "react-router-dom";
import api from "../../services/api";

function StudyMode() {
  const { deckId } = useParams();
  const navigate = useNavigate();

  const user = useSelector(
    (state) => state.auth?.user
  );

  const [deck, setDeck] = useState(null);
  const [flashcards, setFlashcards] = useState([]);

  const [currentIndex, setCurrentIndex] =
    useState(0);

  const [showAnswer, setShowAnswer] =
    useState(false);

  const [score, setScore] = useState(0);
  const [answered, setAnswered] = useState(0);

  const [loading, setLoading] =
    useState(true);

  const [submitting, setSubmitting] =
    useState(false);

  const [completed, setCompleted] =
    useState(false);

  const [error, setError] = useState("");

  /* =====================================================
     FIND DECK INFORMATION
  ===================================================== */

  const findDeckObject = (data) => {
    if (!data || typeof data !== "object") {
      return null;
    }

    if (
      data.title ||
      data.name ||
      data.description
    ) {
      return data;
    }

    const possibleKeys = [
      "deck",
      "studyDeck",
      "data",
      "result",
    ];

    for (const key of possibleKeys) {
      if (
        data[key] &&
        typeof data[key] === "object"
      ) {
        const found = findDeckObject(
          data[key]
        );

        if (found) {
          return found;
        }
      }
    }

    return data;
  };

  /* =====================================================
     CHECK WHETHER OBJECT LOOKS LIKE A FLASHCARD
  ===================================================== */

  const isFlashcard = (item) => {
    if (
      !item ||
      typeof item !== "object" ||
      Array.isArray(item)
    ) {
      return false;
    }

    const hasFront =
      item.front !== undefined ||
      item.frontText !== undefined ||
      item.question !== undefined ||
      item.questionText !== undefined ||
      item.source !== undefined;

    const hasBack =
      item.back !== undefined ||
      item.backText !== undefined ||
      item.answer !== undefined ||
      item.answerText !== undefined ||
      item.translation !== undefined;

    return hasFront && hasBack;
  };

  /* =====================================================
     FIND FLASHCARDS ANYWHERE IN RESPONSE
  ===================================================== */

  const findFlashcards = (
    data,
    visited = new WeakSet()
  ) => {
    if (!data) {
      return [];
    }

    if (
      typeof data === "object" &&
      data !== null
    ) {
      if (visited.has(data)) {
        return [];
      }

      visited.add(data);
    }

    /* Direct array */

    if (Array.isArray(data)) {
      const validCards = data.filter(
        isFlashcard
      );

      if (validCards.length > 0) {
        return validCards;
      }

      for (const item of data) {
        const nestedCards =
          findFlashcards(
            item,
            visited
          );

        if (nestedCards.length > 0) {
          return nestedCards;
        }
      }

      return [];
    }

    /* Object */

    if (
      typeof data === "object"
    ) {
      const preferredKeys = [
        "flashcards",
        "flashCards",
        "cards",
        "questions",
        "items",
        "content",
        "data",
        "deck",
        "studyDeck",
      ];

      for (const key of preferredKeys) {
        if (
          data[key] !== undefined
        ) {
          const result =
            findFlashcards(
              data[key],
              visited
            );

          if (result.length > 0) {
            return result;
          }
        }
      }

      /* Search every remaining property */

      for (const key of Object.keys(data)) {
        if (
          preferredKeys.includes(key)
        ) {
          continue;
        }

        const value = data[key];

        if (
          value &&
          typeof value === "object"
        ) {
          const result =
            findFlashcards(
              value,
              visited
            );

          if (result.length > 0) {
            return result;
          }
        }
      }
    }

    return [];
  };

  /* =====================================================
     LOAD STUDY DECK
  ===================================================== */

  useEffect(() => {
    const loadStudyDeck = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get(
          `/decks/${deckId}`
        );

        const data =
          response?.data || {};

        console.log(
          "STUDY MODE RESPONSE:",
          data
        );

        /* Save deck information */

        const deckData =
          findDeckObject(data);

        setDeck(deckData);

        /* Find cards */

        const cards =
          findFlashcards(data);

        console.log(
          "STUDY MODE FLASHCARDS:",
          cards
        );

        setFlashcards(cards);

        setCurrentIndex(0);
        setScore(0);
        setAnswered(0);
        setShowAnswer(false);
        setCompleted(false);

      } catch (err) {
        console.error(
          "STUDY MODE ERROR:",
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
      setError(
        "Study deck ID is missing."
      );
    }
  }, [deckId]);

  /* =====================================================
     FRONT TEXT
  ===================================================== */

  const getFrontText = (card) => {
    return (
      card?.front ??
      card?.frontText ??
      card?.question ??
      card?.questionText ??
      card?.source ??
      ""
    );
  };

  /* =====================================================
     BACK TEXT
  ===================================================== */

  const getBackText = (card) => {
    return (
      card?.back ??
      card?.backText ??
      card?.answer ??
      card?.answerText ??
      card?.translation ??
      ""
    );
  };

  /* =====================================================
     DECK TITLE
  ===================================================== */

  const getDeckTitle = () => {
    return (
      deck?.title ||
      deck?.name ||
      "Study Mode"
    );
  };

  /* =====================================================
     DECK DESCRIPTION
  ===================================================== */

  const getDeckDescription = () => {
    return (
      deck?.description ||
      "Practice your flashcards and improve your language skills."
    );
  };

  /* =====================================================
     LANGUAGE / MASTERY
  ===================================================== */

  const getMasteryText = () => {
    const language =
      deck?.language?.name ||
      deck?.language?.languageName ||
      deck?.targetLanguage ||
      deck?.languageName ||
      "";

    if (language) {
      return `${String(
        language
      ).toUpperCase()} MASTERY`;
    }

    return "LANGUAGE MASTERY";
  };

  /* =====================================================
     SUBMIT SCORE
  ===================================================== */

  const submitScore = async (
    finalScore,
    totalAnswered
  ) => {
    try {
      setSubmitting(true);

      await api.post(
        "/study-sessions",
        {
          deckId: deckId,
          score: finalScore,
          totalQuestions:
            totalAnswered,
          userId: user?.id,
        }
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Score could not be submitted."
      );
    } finally {
      setSubmitting(false);
    }
  };

  /* =====================================================
     CORRECT ANSWER
  ===================================================== */

  const handleCorrect = () => {
    const newScore = score + 1;
    const newAnswered =
      answered + 1;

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

  /* =====================================================
     INCORRECT ANSWER
  ===================================================== */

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

  /* =====================================================
     RESTART
  ===================================================== */

  const handleRestart = () => {
    setCurrentIndex(0);
    setScore(0);
    setAnswered(0);
    setShowAnswer(false);
    setCompleted(false);
    setError("");
  };

  /* =====================================================
     LOADING
  ===================================================== */

  if (loading) {
    return (
      <main className="study-mode-page">
        <div className="study-mode-container">

          <div className="study-mode-loading">
            <div className="study-mode-spinner"></div>

            <p>
              Loading flashcards...
            </p>
          </div>

        </div>
      </main>
    );
  }

  /* =====================================================
     ERROR
  ===================================================== */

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
              navigate(
                `/decks/${deckId}`
              )
            }
          >
            ← Back to Deck
          </button>

          <div className="study-mode-header">

            <div>
              <h1>
                {getDeckTitle()}
              </h1>

              <p>
                {getDeckDescription()}
              </p>
            </div>

            <span className="study-mode-badge">
              {getMasteryText()}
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

          </div>

        </div>

      </main>
    );
  }

  /* =====================================================
     EMPTY FLASHCARDS
  ===================================================== */

  if (flashcards.length === 0) {
    return (
      <main className="study-mode-page">

        <div className="study-mode-container">

          <button
            type="button"
            className="study-mode-back-button"
            onClick={() =>
              navigate(
                `/decks/${deckId}`
              )
            }
          >
            ← Back to Deck
          </button>

          <div className="study-mode-header">

            <div>
              <h1>
                {getDeckTitle()}
              </h1>

              <p>
                {getDeckDescription()}
              </p>
            </div>

            <span className="study-mode-badge">
              {getMasteryText()}
            </span>

          </div>

          <div className="study-mode-question-count">
            Q1
          </div>

          <div className="study-mode-empty-card">

            <div className="study-mode-empty-icon">
              📚
            </div>

            <h2>
              No Flashcards Available
            </h2>

            <p>
              Add flashcards to this deck
              before starting a study session.
            </p>

            <button
              type="button"
              className="study-mode-primary-button"
              onClick={() =>
                navigate(
                  `/decks/${deckId}`
                )
              }
            >
              Back to Deck
            </button>

          </div>

        </div>

      </main>
    );
  }

  /* =====================================================
     STUDY COMPLETE
  ===================================================== */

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
              navigate(
                `/decks/${deckId}`
              )
            }
          >
            ← Back to Deck
          </button>

          <div className="study-mode-header">

            <div>
              <h1>
                {getDeckTitle()}
              </h1>

              <p>
                {getDeckDescription()}
              </p>
            </div>

            <span className="study-mode-badge completed">
              COMPLETED
            </span>

          </div>

          <div className="study-complete-card">

            <div className="study-complete-icon">
              ✓
            </div>

            <h2>
              Study Complete
            </h2>

            <p className="study-complete-message">
              Great job! You completed all
              the flashcards.
            </p>

            <div className="study-results">

              <div className="study-result-box">
                <span>
                  Score
                </span>

                <strong>
                  {score} / {answered}
                </strong>
              </div>

              <div className="study-result-box">
                <span>
                  Accuracy
                </span>

                <strong>
                  {percentage}%
                </strong>
              </div>

            </div>

            {submitting && (
              <p className="study-submitting">
                Saving your study session...
              </p>
            )}

            {error && (
              <p
                className="study-submit-error"
                role="alert"
              >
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
                onClick={() =>
                  navigate(
                    `/decks/${deckId}`
                  )
                }
              >
                Back to Deck
              </button>

            </div>

          </div>

        </div>

      </main>
    );
  }

  /* =====================================================
     CURRENT FLASHCARD
  ===================================================== */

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

        {/* BACK */}

        <button
          type="button"
          className="study-mode-back-button"
          onClick={() =>
            navigate(
              `/decks/${deckId}`
            )
          }
        >
          ← Back to Deck
        </button>

        {/* HEADER */}

        <div className="study-mode-header">

          <div>

            <h1>
              {getDeckTitle()}
            </h1>

            <p>
              {getDeckDescription()}
            </p>

          </div>

          <span className="study-mode-badge">
            {getMasteryText()}
          </span>

        </div>

        {/* QUESTION */}

        <div className="study-mode-question-count">
          Q{currentIndex + 1}
        </div>

        {/* PROGRESS */}

        <div className="study-mode-progress-card">

          <div className="study-mode-progress-header">

            <div>

              <span>
                Current Question
              </span>

              <strong>
                Q{currentIndex + 1}
              </strong>

            </div>

            <div className="study-mode-score">

              Score:{" "}
              <strong>
                {score}
              </strong>

            </div>

          </div>

          <div className="study-mode-progress-bar">

            <div
              className="study-mode-progress-fill"
              style={{
                width: `${progress}%`,
              }}
            />

          </div>

          <div className="study-mode-progress-footer">

            <span>
              Card {currentIndex + 1} of{" "}
              {flashcards.length}
            </span>

            <span>
              {Math.round(progress)}%
              {" "}complete
            </span>

          </div>

        </div>

        {/* FLASHCARD */}

        <section className="study-mode-card">

          <div className="study-mode-card-top">

            <span>
              FLASHCARD
            </span>

            <span>
              {String(
                currentIndex + 1
              ).padStart(2, "0")}
            </span>

          </div>

          <div className="study-mode-card-body">

            <p className="study-mode-question-label">
              Translate this word or phrase
            </p>

            <h2>
              {currentFront}
            </h2>

            {!showAnswer && (
              <button
                type="button"
                className="study-mode-show-button"
                onClick={() =>
                  setShowAnswer(true)
                }
              >
                Show Answer
              </button>
            )}

            {showAnswer && (
              <div className="study-mode-answer">

                <span>
                  ANSWER
                </span>

                <h3>
                  {currentBack}
                </h3>

              </div>
            )}

          </div>

          <div className="study-mode-actions">

            {!showAnswer ? (

              <div className="study-mode-hint">
                Try to remember the answer
                before revealing it.
              </div>

            ) : (

              <div className="study-mode-answer-actions">

                <button
                  type="button"
                  className="study-mode-incorrect"
                  onClick={
                    handleIncorrect
                  }
                >
                  ✕ Incorrect
                </button>

                <button
                  type="button"
                  className="study-mode-correct"
                  onClick={
                    handleCorrect
                  }
                >
                  ✓ Correct
                </button>

              </div>

            )}

          </div>

        </section>

      </div>

    </main>
  );
}

export { StudyMode };
export default StudyMode;