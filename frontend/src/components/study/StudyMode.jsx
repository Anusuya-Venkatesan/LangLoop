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

  const extractDeck = (data) => {
    if (!data || typeof data !== "object") {
      return null;
    }

    if (Array.isArray(data)) {
      return null;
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

  useEffect(() => {
    const loadStudyDeck = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get(`/decks/${deckId}`);
        const data = response?.data;

        const extracted = extractDeck(data);
        const cards = extractFlashcards(data);

        setDeck(extracted);
        setFlashcards(cards);

        setCurrentIndex(0);
        setScore(0);
        setAnswered(0);
        setShowAnswer(false);
        setCompleted(false);
      } catch (err) {
        console.error("Failed to load study deck:", err);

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

  const submitScore = async (finalScore, totalAnswered) => {
    try {
      setSubmitting(true);

      await api.post("/study-sessions", {
        deckId: Number(deckId),
        score: finalScore,
        totalQuestions: totalAnswered,
        userId: user?.id,
      });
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

    const newScore = isCorrect ? score + 1 : score;
    const newAnswered = answered + 1;

    setScore(newScore);
    setAnswered(newAnswered);
    setShowAnswer(false);

    if (currentIndex + 1 >= flashcards.length) {
      setCompleted(true);
      submitScore(newScore, newAnswered);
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
      submitScore(score, answered);
    }
  };

  const handleRestart = () => {
    setCurrentIndex(0);
    setScore(0);
    setAnswered(0);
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

  // ERROR
  if (error && flashcards.length === 0) {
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
            <div className="study-now-error-icon">!</div>
            <h2>Unable to Load Study Session</h2>
            <p>{error}</p>

            <button
              type="button"
              className="study-now-primary-button"
              onClick={() => navigate("/decks")}
            >
              Back to Decks
            </button>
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
                No flashcards available
              </h2>

              <p className="study-now-empty-text">
                Add flashcards to this deck before starting the study session.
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

            <h1>Great Work!</h1>

            <p>
              You completed all the flashcards in this study session.
            </p>

            <div className="study-now-results">
              <div className="study-now-result-box">
                <strong>{score}</strong>
                <span>Correct</span>
              </div>

              <div className="study-now-result-box">
                <strong>{flashcards.length}</strong>
                <span>Total Cards</span>
              </div>

              <div className="study-now-result-box highlight">
                <strong>{percentage}%</strong>
                <span>Score</span>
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
          >
            ← Back to Decks
          </button>

          <button
            type="button"
            className="study-now-exit-button"
            onClick={() => navigate("/decks")}
          >
            Finish & Exit
          </button>
        </div>

        {/* HEADER */}
        <div className="study-now-header">
          <div>
            <h1>{deck?.title || "Study Session"}</h1>
            <p>
              {deck?.description ||
                "Study your flashcards and strengthen your memory."}
            </p>
          </div>

          <span className="study-now-badge">
            STUDY MODE
          </span>
        </div>

        {/* PROGRESS INDICATOR */}
        <div className="study-now-progress-card">
          <div className="study-now-progress-top">
            <div>
              <span>Current Card</span>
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
              Card {cardNumber} of {totalCards}
            </span>

            <span>
              {progress}% complete
            </span>
          </div>
        </div>

        {/* FLASHCARD WITH 3D FLIP / REVEAL ANIMATION */}
        <section className={`study-now-flashcard ${showAnswer ? "revealed" : ""}`}>
          <div className="study-now-card-header">
            <span>FLASHCARD</span>
            <span>{String(cardNumber).padStart(2, "0")}</span>
          </div>

          <div className="study-now-card-content">
            <div className="study-now-question-number">
              Q{cardNumber}
            </div>

            <div className="study-now-label">
              QUESTION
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
                Show Answer
              </button>
            )}

            {/* ANSWER REVEAL */}
            {showAnswer && (
              <div className="study-now-answer animate-reveal">
                <div className="study-now-label">
                  ANSWER
                </div>

                <p>{backText}</p>
              </div>
            )}
          </div>

          {/* RATING & NEXT CONTROLS */}
          {showAnswer ? (
            <div className="study-now-actions">
              <p className="study-now-hint">
                How well did you know this card?
              </p>

              <div className="study-now-rating-actions">
                <button
                  type="button"
                  className="study-now-again"
                  onClick={() => handleAnswer("again")}
                >
                  Again
                </button>

                <button
                  type="button"
                  className="study-now-hard"
                  onClick={() => handleAnswer("hard")}
                >
                  Hard
                </button>

                <button
                  type="button"
                  className="study-now-good"
                  onClick={() => handleAnswer("good")}
                >
                  Good
                </button>

                <button
                  type="button"
                  className="study-now-easy"
                  onClick={() => handleAnswer("easy")}
                >
                  Easy
                </button>
              </div>
            </div>
          ) : (
            <div className="study-now-actions">
              <p className="study-now-hint">
                Think of the answer before revealing it.
              </p>
            </div>
          )}

          {/* PREVIOUS / NEXT CONTROLS */}
          <div className="study-card-nav-controls">
            <button
              type="button"
              className="study-nav-button prev"
              onClick={handlePrevious}
              disabled={currentIndex === 0}
            >
              ← Previous
            </button>

            <span className="study-nav-indicator">
              {cardNumber} of {totalCards}
            </span>

            <button
              type="button"
              className="study-nav-button next"
              onClick={handleNext}
            >
              {currentIndex + 1 === totalCards ? "Finish →" : "Next →"}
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