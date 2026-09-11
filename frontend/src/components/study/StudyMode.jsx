import React, { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import api from "../../services/api";
import { setSelectedDeck } from "../../store/slices/deckSlice";
import { useLanguage } from "../../utils/translations";

function StudyMode() {
  const { deckId } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { isTamil } = useLanguage();

  const user = useSelector((state) => state.auth?.user);
  const selectedDeck = useSelector(
    (state) => state.decks?.selectedDeck || state.deck?.selectedDeck
  );

  const [deck, setDeck] = useState(null);
  const [flashcards, setFlashcards] = useState([]);
  const [availableDecks, setAvailableDecks] = useState([]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);

  const [score, setScore] = useState(0);
  const [answered, setAnswered] = useState(0);
  const [cardReviews, setCardReviews] = useState([]);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [error, setError] = useState("");

  const extractDeck = (data) => {
    if (!data || typeof data !== "object") {
      return null;
    }

    if (Array.isArray(data)) {
      if (data.length > 0) {
        return data[0]?.deck || data[0]?.card?.deck || null;
      }
      return null;
    }

    if (data.deck && typeof data.deck === "object") {
      return data.deck;
    }

    return data;
  };

  const extractFlashcards = (data) => {
    if (!data) return [];

    if (Array.isArray(data.flashcards)) {
      return data.flashcards;
    }

    if (Array.isArray(data.cards)) {
      return data.cards;
    }

    if (Array.isArray(data.questions)) {
      return data.questions;
    }

    if (Array.isArray(data.content)) {
      return data.content;
    }

    if (Array.isArray(data)) {
      return data;
    }

    return [];
  };

  const getFrontText = (card) => {
    if (!card || typeof card !== "object") {
      return "No question available";
    }

    const c = card.card || card;
    return (
      c.question ??
      c.questionText ??
      c.front ??
      c.frontText ??
      c.term ??
      c.prompt ??
      card.question ??
      card.questionText ??
      card.front ??
      card.frontText ??
      card.term ??
      card.prompt ??
      "No question available"
    );
  };

  const getBackText = (card) => {
    if (!card || typeof card !== "object") {
      return "No answer available";
    }

    const c = card.card || card;
    return (
      c.answer ??
      c.answerText ??
      c.back ??
      c.backText ??
      c.translation ??
      c.meaning ??
      card.answer ??
      card.answerText ??
      card.back ??
      card.backText ??
      card.translation ??
      card.meaning ??
      "No answer available"
    );
  };

  useEffect(() => {
    const storedDeckId = localStorage.getItem("selectedDeckId");
    const targetDeckId = deckId || selectedDeck?.id || storedDeckId;

    if (!targetDeckId) {
      setLoading(true);
      setError("Select a deck to start studying.");
      api
        .get("/decks")
        .then((res) => {
          const list = Array.isArray(res?.data)
            ? res.data
            : res?.data?.decks || res?.data?.content || [];
          setAvailableDecks(list);
        })
        .catch(() => {
          setAvailableDecks([]);
        })
        .finally(() => {
          setLoading(false);
        });
      return;
    }

    const loadStudyDeck = async () => {
      try {
        setLoading(true);
        setError("");

        let data = null;
        if (targetDeckId === "due") {
          try {
            const dueRes = await api.get("/study/due");
            data = dueRes?.data;
          } catch (dueErr) {
            console.error("Failed to load due cards:", dueErr);
            throw dueErr;
          }
        } else {
          try {
            const response = await api.get(`/decks/${targetDeckId}`);
            data = response?.data;
          } catch (fetchErr) {
            if (fetchErr?.response?.status === 404) {
              try {
                const allRes = await api.get("/decks");
                const list = Array.isArray(allRes?.data)
                  ? allRes.data
                  : allRes?.data?.decks || allRes?.data?.content || [];
                const found = list.find(
                  (d) => String(d.id) === String(targetDeckId)
                );
                if (found) {
                  data = found;
                } else {
                  throw fetchErr;
                }
              } catch (fallbackErr) {
                throw fetchErr;
              }
            } else {
              throw fetchErr;
            }
          }
        }

        const extracted = extractDeck(data);
        let cards = extractFlashcards(data);

        if (cards.length === 0 && targetDeckId && targetDeckId !== "due") {
          try {
            const cardsRes = await api.get(`/decks/${targetDeckId}/cards`);
            const fallbackCards = extractFlashcards(cardsRes?.data);
            if (fallbackCards.length > 0) {
              cards = fallbackCards;
            }
          } catch (cardsErr) {
            // Ignore fallback error
          }
        }

        const activeDeck =
          extracted ||
          (targetDeckId === "due"
            ? {
                id: "due",
                title: isTamil ? "மீளாய்வு அட்டைகள்" : "Due Flashcards",
                description: isTamil
                  ? "மீளாய்வு செய்ய வேண்டிய அட்டைகள்."
                  : "Cards due for spaced-repetition review.",
              }
            : (data && typeof data === "object" && !Array.isArray(data)
                ? data
                : null));
        setDeck(activeDeck);
        setFlashcards(cards);

        try {
          if (activeDeck) {
            dispatch(setSelectedDeck(activeDeck));
          }
        } catch (e) {}

        if (targetDeckId) {
          localStorage.setItem("selectedDeckId", String(targetDeckId));
        }

        setCurrentIndex(0);
        setScore(0);
        setAnswered(0);
        setCardReviews([]);
        setShowAnswer(false);
        setCompleted(false);
      } catch (err) {
        console.error("Failed to load study deck:", err);

        const status = err?.response?.status;
        const msg = err?.response?.data?.message || err?.message || "";

        if (status === 404 || /not found/i.test(msg)) {
          setError("Study deck not found.");
          localStorage.removeItem("selectedDeckId");
        } else if (
          !err?.response ||
          status >= 500 ||
          /network|failed to fetch/i.test(msg)
        ) {
          setError("Unable to load study session.");
        } else {
          setError(
            err?.response?.data?.message || "Unable to load study session."
          );
        }
      } finally {
        setLoading(false);
      }
    };

    loadStudyDeck();
  }, [deckId, selectedDeck?.id, dispatch, isTamil]);

  const submitScore = async (finalScore, totalAnswered, reviewsToSend = cardReviews) => {
    try {
      setSubmitting(true);

      const targetId =
        deckId || deck?.id || localStorage.getItem("selectedDeckId");
      const correct = finalScore;
      const incorrect = Math.max(0, totalAnswered - finalScore);
      const accuracy = totalAnswered > 0 ? (finalScore / totalAnswered) * 100 : 0;

      const isDueMode = String(targetId) === "due";
      const payload = {
        deckId: isDueMode ? null : Number(targetId),
        totalCardsReviewed: totalAnswered,
        correctAnswers: correct,
        incorrectAnswers: incorrect,
        accuracyRate: accuracy,
        score: finalScore,
        totalQuestions: totalAnswered,
        userId: user?.id,
        cardReviews: reviewsToSend,
        reviews: reviewsToSend,
      };

      try {
        await api.post("/study/complete", payload);
      } catch (postErr) {
        await api.post("/study-sessions", payload);
      }
    } catch (err) {
      console.error("Study session submission failed:", err);

      setError(
        err.response?.data?.message ||
          "Score could not be submitted."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleAnswer = (difficulty) => {
    const isCorrect =
      difficulty === "good" ||
      difficulty === "easy";

    const currentCard = flashcards[currentIndex];
    const cardId = currentCard?.id || currentCard?.card?.id;
    const reviewItem = {
      flashcardId: cardId,
      cardId: cardId,
      isCorrect: isCorrect,
      correct: isCorrect,
      rating: difficulty,
    };
    const updatedReviews = [...cardReviews, reviewItem];
    setCardReviews(updatedReviews);

    const newScore = isCorrect ? score + 1 : score;
    const newAnswered = answered + 1;

    setScore(newScore);
    setAnswered(newAnswered);
    setShowAnswer(false);

    if (currentIndex + 1 >= flashcards.length) {
      setCompleted(true);
      submitScore(newScore, newAnswered, updatedReviews);
      return;
    }

    setCurrentIndex((index) => index + 1);
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex((index) => index - 1);
      setShowAnswer(false);
    }
  };

  const handleNext = () => {
    if (currentIndex + 1 < flashcards.length) {
      setCurrentIndex((index) => index + 1);
      setShowAnswer(false);
    } else {
      setCompleted(true);
      submitScore(score, answered, cardReviews);
    }
  };

  const handleRestart = () => {
    setCurrentIndex(0);
    setScore(0);
    setAnswered(0);
    setCardReviews([]);
    setShowAnswer(false);
    setCompleted(false);
    setError("");
  };

  // LOADING
  if (loading) {
    return (
      <main className="study-now-page">
        <div className="study-now-container">
          <div className="study-now-loading">
            <div className="study-now-spinner" />
            <p>Loading study session...</p>
          </div>
        </div>
      </main>
    );
  }

  // ERROR OR DECK SELECTION
  if (error && flashcards.length === 0) {
    const isSelectionMode = error === "Select a deck to start studying.";

    return (
      <main className="study-now-page">
        <div className="study-now-container">
          <button
            type="button"
            className="study-now-back-button"
            onClick={() => navigate("/decks")}
          >
            ← Back to Decks
          </button>

          <div className="study-now-error-card">
            <div className="study-now-error-icon">
              {isSelectionMode ? "📚" : "!"}
            </div>
            <h2>
              {isSelectionMode
                ? "Select a deck to start studying."
                : "Unable to Load Study Session"}
            </h2>
            {!isSelectionMode && <p>{error}</p>}
            {isSelectionMode && (
              <p>Please select a deck below or return to decks to start studying.</p>
            )}

            <button
              type="button"
              className="study-now-primary-button"
              onClick={() => navigate("/decks")}
            >
              Back to Decks
            </button>

            {isSelectionMode && availableDecks.length > 0 && (
              <div className="study-available-decks-section">
                <h3>Available Decks</h3>
                <div className="study-available-decks-grid">
                  {availableDecks.map((d) => (
                    <div key={d.id} className="study-deck-choice-card">
                      <div className="study-deck-choice-info">
                        <h4>{d.title}</h4>
                        {d.description && <p>{d.description}</p>}
                      </div>
                      <button
                        type="button"
                        className="study-deck-button"
                        onClick={() => {
                          try {
                            dispatch(setSelectedDeck(d));
                          } catch (e) {}
                          localStorage.setItem("selectedDeckId", String(d.id));
                          navigate(`/study/${d.id}`);
                        }}
                      >
                        ▶ Study Now
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    );
  }

  // EMPTY DECK
  if (flashcards.length === 0) {
    return (
      <main className="study-now-page">
        <div className="study-now-container">
          <button
            type="button"
            className="study-now-back-button"
            onClick={() => navigate("/decks")}
          >
            ← Back to Decks
          </button>

          <div className="study-now-header">
            <div>
              <h1>{deck?.title || "Study Session"}</h1>
              <p>{deck?.description || "Study your flashcards and strengthen your memory."}</p>
            </div>

            <span className="study-now-badge">STUDY MODE</span>
          </div>

          <div className="study-now-progress-card">
            <div className="study-now-progress-top">
              <div>
                <span>Current Card</span>
                <strong>0</strong>
              </div>

              <div className="study-now-progress-count">
                0 / 0
              </div>
            </div>

            <div className="study-now-progress-bar">
              <div
                className="study-now-progress-fill"
                style={{ width: "0%" }}
              />
            </div>

            <div className="study-now-progress-bottom">
              <span>No cards available</span>
              <span>0% complete</span>
            </div>
          </div>

          <section className="study-now-flashcard">
            <div className="study-now-card-header">
              <span>FLASHCARD</span>
              <span>01</span>
            </div>

            <div className="study-now-card-content">
              <div className="study-now-question-number">
                Q1
              </div>

              <div className="study-now-label">
                FLASHCARD
              </div>

              <h2 className="study-now-front">
                {deckId === "due" || deck?.id === "due"
                  ? (isTamil ? "மீளாய்வு செய்ய அட்டைகள் இல்லை" : "No cards due for review")
                  : "No flashcards available"}
              </h2>

              <p className="study-now-empty-text">
                {deckId === "due" || deck?.id === "due"
                  ? (isTamil ? "அனைத்து அட்டைகளும் புதுப்பிக்கப்பட்டுள்ளன!" : "All cards are up to date! Great job staying on track with your reviews.")
                  : "Add flashcards to this deck before starting the study session."}
              </p>
            </div>

            <div className="study-now-actions">
              <button
                type="button"
                className="study-now-primary-button"
                onClick={() => navigate("/decks")}
              >
                ← Back to Decks
              </button>
            </div>
          </section>
        </div>
      </main>
    );
  }

  // COMPLETED
  if (completed) {
    const percentage =
      flashcards.length > 0
        ? Math.round((score / flashcards.length) * 100)
        : 0;

    return (
      <main className="study-now-page">
        <div className="study-now-container">
          <button
            type="button"
            className="study-now-back-button"
            onClick={() => navigate("/decks")}
          >
            ← Back to Decks
          </button>

          <div className="study-now-complete-card">
            <div className="study-now-complete-icon">
              ✓
            </div>

            <span className="study-now-badge completed">
              SESSION COMPLETE
            </span>

            <h1>Study Session Complete!</h1>

            <p>
              You completed all the flashcards in this study session.
            </p>

            <div className="study-now-results">
              <div className="study-now-result-box">
                <strong>{score}</strong>
                <span>Known: {score}</span>
              </div>

              <div className="study-now-result-box">
                <strong>{flashcards.length - score}</strong>
                <span>Need Practice: {flashcards.length - score}</span>
              </div>

              <div className="study-now-result-box highlight">
                <strong>{percentage}%</strong>
                <span>Accuracy: {percentage}%</span>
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
                onClick={() => navigate("/decks")}
              >
                Back to Decks
              </button>
            </div>
          </div>
        </div>
      </main>
    );
  }

  // ACTIVE FLASHCARD
  const currentCard = flashcards[currentIndex] || {};
  const frontText = getFrontText(currentCard);
  const backText = getBackText(currentCard);
  const totalCards = flashcards.length;
  const cardNumber = currentIndex + 1;
  const progress =
    totalCards > 0
      ? Math.round(((cardNumber) / totalCards) * 100)
      : 0;

  return (
    <main className="study-now-page">
      <div className="study-now-container">

        {/* TOP BAR / FINISH OPTION */}
        <div className="study-now-topbar">
          <button
            type="button"
            className="study-now-back-button"
            onClick={() => navigate("/decks")}
            aria-label="Back to Decks"
          >
            ← {isTamil ? "படிப்புக் தொகுப்புகளுக்குத் திரும்பு" : "Back to Decks"}
          </button>

          <button
            type="button"
            className="study-now-exit-button"
            onClick={() => navigate("/decks")}
          >
            {isTamil ? "முடித்து வெளியேறு" : "Finish & Exit"}
          </button>
        </div>

        {/* HEADER */}
        <div className="study-now-header">
          <div>
            <h1>{deck?.title || (isTamil ? "படிப்பு அமர்வு" : "Study Session")}</h1>
            <p>
              {deck?.description ||
                (isTamil
                  ? "உங்கள் ஃபிளாஷ்கார்டுகளைப் படித்து நினைவாற்றலை வலுப்படுத்துங்கள்."
                  : "Study your flashcards and strengthen your memory.")}
            </p>
          </div>

          <span className="study-now-badge">
            {isTamil ? "படிப்பு முறை" : "STUDY MODE"}
          </span>
        </div>

        {/* PROGRESS INDICATOR */}
        <div className="study-now-progress-card">
          <div className="study-now-progress-top">
            <div>
              <span>{isTamil ? "தற்போதைய அட்டை" : "Current Card"}</span>
              <strong>{cardNumber}</strong>
            </div>

            <div className="study-now-progress-count">
              {cardNumber} / {totalCards}
            </div>
          </div>

          <div className="study-now-progress-bar">
            <div
              className="study-now-progress-fill"
              style={{
                width: `${(cardNumber / totalCards) * 100}%`,
              }}
            />
          </div>

          <div className="study-now-progress-bottom">
            <span>
              {isTamil ? `அட்டை ${cardNumber} / ${totalCards}` : `Card ${cardNumber} of ${totalCards}`}
            </span>

            <span>
              {progress}% {isTamil ? "நிறைவுற்றது" : "complete"}
            </span>
          </div>
        </div>

        {/* FLASHCARD WITH 3D FLIP / REVEAL ANIMATION */}
        <section className={`study-now-flashcard ${showAnswer ? "revealed" : ""}`}>
          <div className="study-now-card-header">
            <span>{isTamil ? "ஃபிளாஷ்கார்டு" : "FLASHCARD"}</span>
            <span>{String(cardNumber).padStart(2, "0")}</span>
          </div>

          <div className="study-now-card-content">
            <div className="study-now-question-number">
              {isTamil ? `கேள்வி #${cardNumber}` : `Question #${cardNumber}`}
            </div>

            <div className="study-now-label">
              {isTamil ? "கேள்வி" : "QUESTION"}
            </div>

            <h2 className="study-now-front">
              {frontText}
            </h2>

            {/* SHOW ANSWER BUTTON */}
            {!showAnswer && (
              <button
                type="button"
                className="study-now-show-answer"
                onClick={() => setShowAnswer(true)}
              >
                <span>👁</span>
                {isTamil ? "விடையைக் காட்டு" : "Show Answer"}
              </button>
            )}

            {/* ANSWER REVEAL */}
            <div
              className={`study-now-answer ${showAnswer ? "animate-reveal" : ""}`}
              style={!showAnswer ? { display: "none" } : undefined}
              aria-hidden={!showAnswer}
            >
              <div className="study-now-label">
                {isTamil ? "பதில்" : "ANSWER"}
              </div>

              <p>{backText}</p>

              {(currentCard.pronunciationGuide || currentCard.pronunciation || currentCard.card?.pronunciationGuide) && (
                <p className="study-now-pronunciation" style={{ fontSize: "0.95rem", color: "#8b5cf6", marginTop: "8px" }}>
                  🗣 [{currentCard.pronunciationGuide || currentCard.pronunciation || currentCard.card?.pronunciationGuide}]
                </p>
              )}

              {(currentCard.exampleSentence || currentCard.example || currentCard.card?.exampleSentence) && (
                <p className="study-now-example" style={{ fontSize: "0.9rem", fontStyle: "italic", color: "#6b7280", marginTop: "4px" }}>
                  "{currentCard.exampleSentence || currentCard.example || currentCard.card?.exampleSentence}"
                </p>
              )}
            </div>
          </div>

          {/* RATING & NEXT CONTROLS */}
          <div className="study-now-actions">
            {!showAnswer ? (
              <p className="study-now-hint">
                {isTamil ? "விடையைப் பார்க்கும் முன் நினைவில் கொண்டுவர முயற்சிக்கவும்." : "Think of the answer before revealing it."}
              </p>
            ) : (
              <p className="study-now-hint">
                {isTamil ? "இந்த அட்டை உங்களுக்குத் தெரிந்ததா?" : "Did you know this card?"}
              </p>
            )}

            <div
              className="study-now-rating-actions"
              style={!showAnswer ? { display: "none" } : undefined}
              aria-hidden={!showAnswer}
            >
              <button
                type="button"
                className="study-now-again"
                onClick={() => handleAnswer("again")}
                aria-label="Need Review"
              >
                {isTamil ? "✕ பயிற்சி தேவை" : "✕ Need Review"}
                {!isTamil && <span style={{ display: "none" }}>Need Practice</span>}
              </button>

              <button
                type="button"
                className="study-now-easy"
                onClick={() => handleAnswer("good")}
                aria-label="I Know"
              >
                {isTamil ? "✓ எனக்குத் தெரியும்" : "✓ I Know"}
              </button>
            </div>
          </div>

          {/* PREVIOUS / NEXT CONTROLS */}
          <div className="study-card-nav-controls">
            <button
              type="button"
              className="study-nav-button prev"
              onClick={handlePrevious}
              disabled={currentIndex === 0}
            >
              ← {isTamil ? "முந்தையது" : "Previous"}
            </button>

            <span className="study-nav-indicator">
              {cardNumber} {isTamil ? "இல்" : "of"} {totalCards}
            </span>

            <button
              type="button"
              className="study-nav-button next"
              onClick={handleNext}
            >
              {currentIndex + 1 === totalCards
                ? (isTamil ? "முடி →" : "Finish →")
                : (isTamil ? "அடுத்தது →" : "Next →")}
            </button>
          </div>
        </section>

        {/* STUDY TIPS */}
        <div className="study-now-info-grid">
          <div className="study-now-info-card">
            <div className="study-now-info-icon">✓</div>
            <div>
              <strong>Learn actively</strong>
              <p>Try to remember the answer before revealing it.</p>
            </div>
          </div>

          <div className="study-now-info-card">
            <div className="study-now-info-icon purple">★</div>
            <div>
              <strong>Track your progress</strong>
              <p>Your study progress is recorded automatically after completion.</p>
            </div>
          </div>
        </div>

      </div>
    </main>
  );
}

export { StudyMode };
export default StudyMode;