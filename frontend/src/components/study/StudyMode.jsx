import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import api from "../../services/api";

function StudyMode() {
  const { deckId } = useParams();
  const navigate = useNavigate();

  const user = useSelector((state) => state.auth?.user);

  const [flashcards, setFlashcards] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);

  const [score, setScore] = useState(0);
  const [answered, setAnswered] = useState(0);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadStudyDeck = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get(`/decks/${deckId}`);
        const data = response?.data || {};

        let cards = [];

        if (Array.isArray(data.flashcards)) {
          cards = data.flashcards;
        } else if (Array.isArray(data.cards)) {
          cards = data.cards;
        } else if (Array.isArray(data.questions)) {
          cards = data.questions;
        } else if (Array.isArray(data)) {
          cards = data;
        }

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

  const getFrontText = (card) => {
    return (
      card?.front ||
      card?.frontText ||
      card?.question ||
      card?.questionText ||
      ""
    );
  };

  const getBackText = (card) => {
    return (
      card?.back ||
      card?.backText ||
      card?.answer ||
      card?.answerText ||
      ""
    );
  };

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

  const handleRestart = () => {
    setCurrentIndex(0);
    setScore(0);
    setAnswered(0);
    setShowAnswer(false);
    setCompleted(false);
    setError("");
  };

  /* =========================
     LOADING
     ========================= */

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

  /* =========================
     EMPTY DECK
     IMPORTANT: KEEP Q1
     ========================= */

  if (flashcards.length === 0 && !error) {
    return (
      <main className="study-mode-page">

        <div className="study-mode-container">

          <button
            type="button"
            className="study-mode-back-button"
            onClick={() =>
              navigate(`/decks/${deckId}`)
            }
          >
            ← Back to Deck
          </button>

          <div className="study-mode-header">

            <div>
              <h1>Study Mode</h1>

              <p>
                Practice your flashcards and improve
                your language skills.
              </p>
            </div>

            <span className="study-mode-badge">
              STUDY MODE
            </span>

          </div>

          <div className="study-mode-question-count">
            Q{currentIndex + 1}
          </div>

          <div className="study-mode-empty-card">

            <div className="study-mode-empty-icon">
              📚
            </div>

            <h2>
              No Flashcards Available
            </h2>

            <p>
              No flashcards available for this deck.
            </p>

            <button
              type="button"
              className="study-mode-primary-button"
              onClick={() =>
                navigate(`/decks/${deckId}`)
              }
            >
              Back to Deck
            </button>

          </div>

        </div>

      </main>
    );
  }

  /* =========================
     ERROR
     ========================= */

  if (error && flashcards.length === 0) {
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

  /* =========================
     COMPLETED
     ========================= */

  if (completed) {
    const percentage =
      answered > 0
        ? Math.round((score / answered) * 100)
        : 0;

    return (
      <main className="study-mode-page">

        <div className="study-mode-container">

          <button
            type="button"
            className="study-mode-back-button"
            onClick={() =>
              navigate(`/decks/${deckId}`)
            }
          >
            ← Back to Deck
          </button>

          <div className="study-mode-header">

            <div>
              <h1>Study Complete</h1>

              <p>
                Great job! You have completed this
                study session.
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
              Session Completed
            </h2>

            <p className="study-complete-message">
              You finished all the flashcards in
              this session.
            </p>

            <div className="study-results">

              <div className="study-result-box">
                <span>Score</span>

                <strong>
                  {score} / {answered}
                </strong>
              </div>

              <div className="study-result-box">
                <span>Accuracy</span>

                <strong>
                  {percentage}%
                </strong>
              </div>

            </div>

            {submitting && (
              <p className="study-submitting">
                Submitting score...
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
                  navigate(`/decks/${deckId}`)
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

  const currentCard = flashcards[currentIndex];

  const progress =
    ((currentIndex + 1) /
      flashcards.length) *
    100;

  const currentFront = getFrontText(currentCard);
  const currentBack = getBackText(currentCard);

  return (
    <main className="study-mode-page">

      <div className="study-mode-container">

        {/* =========================
            BACK BUTTON
        ========================= */}

        <button
          type="button"
          className="study-mode-back-button"
          onClick={() =>
            navigate(`/decks/${deckId}`)
          }
        >
          ← Back to Deck
        </button>

        {/* =========================
            HEADER
        ========================= */}

        <div className="study-mode-header">

          <div>

            <h1>
              Study Mode
            </h1>

            <p>
              Test your knowledge and strengthen
              your vocabulary.
            </p>

          </div>

          <span className="study-mode-badge">
            STUDY MODE
          </span>

        </div>

        {/* =========================
            PROGRESS
        ========================= */}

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
              Score: <strong>{score}</strong>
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
              {Math.round(progress)}% complete
            </span>
          </div>

        </div>

        {/* =========================
            FLASHCARD
        ========================= */}

        <section className="study-mode-card">

          <div className="study-mode-card-top">

            <span>
              FLASHCARD
            </span>

            <span>
              {String(currentIndex + 1).padStart(
                2,
                "0"
              )}
            </span>

          </div>

          <div className="study-mode-card-body">

            <p className="study-mode-question-label">
              Translate this word or phrase
            </p>

            <h2>
              {currentFront}
            </h2>

            {!showAnswer ? (

              <button
                type="button"
                className="study-mode-show-button"
                onClick={() =>
                  setShowAnswer(true)
                }
              >
                Show Answer
              </button>

            ) : (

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

          {/* =========================
              ACTIONS
          ========================= */}

          <div className="study-mode-actions">

            {!showAnswer ? (

              <div className="study-mode-hint">
                Reveal the answer to continue
              </div>

            ) : (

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

            )}

          </div>

        </section>

        {/* =========================
            FOOTER INFO
        ========================= */}

        <div className="study-mode-info-grid">

          <div className="study-mode-info-card">

            <div className="study-info-icon">
              ✓
            </div>

            <div>
              <strong>
                Learn actively
              </strong>

              <p>
                Try to remember the answer before
                revealing it.
              </p>
            </div>

          </div>

          <div className="study-mode-info-card">

            <div className="study-info-icon purple">
              ★
            </div>

            <div>
              <strong>
                Track your progress
              </strong>

              <p>
                Your score is recorded when the
                session is completed.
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