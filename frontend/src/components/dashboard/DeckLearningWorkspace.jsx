import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import api, {
  getFlashcards,
  reviewFlashcard,
  completeStudy,
} from "../../services/api";
import {
  useSpeechPronunciation,
  resolveLearningLanguage,
  resolveContentLanguage,
} from "../../utils/speechPronunciation";
import "./DeckLearningWorkspace.css";

function DeckLearningWorkspace({ deck, user, isTamil, onBack }) {
  // Pre-seed cards if already available on the deck entity
  const initialCards = useMemo(() => {
    if (Array.isArray(deck?.flashcards) && deck.flashcards.length > 0) {
      return deck.flashcards;
    }
    if (Array.isArray(deck?.cards) && deck.cards.length > 0) {
      return deck.cards;
    }
    return [];
  }, [deck]);

  const [cards, setCards] = useState(initialCards);
  const [loadingCards, setLoadingCards] = useState(initialCards.length === 0);
  const [loadError, setLoadError] = useState("");
  const isFetchingCardsRef = useRef(false);

  // Stepper phases: 'learn' | 'practice' | 'test' | 'result'
  const [currentStep, setCurrentStep] = useState("learn");
  const [learnCategory, setLearnCategory] = useState("vocabulary");

  // 1. Learn Phase State
  const [learnIndex, setLearnIndex] = useState(0);

  // Learning-language speech synthesis hook
  const {
    isSpeaking,
    speakingText,
    voiceError,
    speak: speakPronunciation,
    stop: stopPronunciation,
    clearError: clearVoiceError,
  } = useSpeechPronunciation();

  const deckLangDetails = useMemo(() => {
    return resolveLearningLanguage({
      deck,
      currentLearningLanguage: user?.learningLanguage,
    });
  }, [deck, user?.learningLanguage]);

  // 2. Practice Phase State (MCQ)
  const [practiceIndex, setPracticeIndex] = useState(0);
  const [practiceSelectedOption, setPracticeSelectedOption] = useState(null);
  const [practiceSubmitted, setPracticeSubmitted] = useState(false);
  const [practiceScore, setPracticeScore] = useState({ correct: 0, incorrect: 0 });

  // 3. Test Phase State (Final Quiz)
  const [testIndex, setTestIndex] = useState(0);
  const [testSelectedOption, setTestSelectedOption] = useState(null);
  const [testSubmitted, setTestSubmitted] = useState(false);
  const [testAnswers, setTestAnswers] = useState([]);
  const [sessionSaving, setSessionSaving] = useState(false);

  // 4. Result Phase State
  const [showMistakes, setShowMistakes] = useState(false);

  // Fetch cards if not already provided
  useEffect(() => {
    if (cards.length > 0 || !deck?.id || isFetchingCardsRef.current) return;
    isFetchingCardsRef.current = true;
    setLoadingCards(true);
    setLoadError("");

    getFlashcards(deck.id)
      .then((res) => {
        const list = Array.isArray(res?.data)
          ? res.data
          : res?.data?.cards || res?.data?.flashcards || [];
        setCards(list);
      })
      .catch((err) => {
        console.warn("Could not load cards for deck:", err);
        setLoadError("Unable to load cards for this deck.");
      })
      .finally(() => {
        setLoadingCards(false);
        isFetchingCardsRef.current = false;
      });
  }, [deck?.id, cards.length]);

  // Card Content Extractors
  const getWord = (card) => {
    if (!card) return "";
    return (
      card.question ||
      card.frontContent ||
      card.frontText ||
      card.term ||
      card.prompt ||
      ""
    );
  };

  const getMeaning = (card) => {
    if (!card) return "";
    return (
      card.answer ||
      card.backContent ||
      card.backText ||
      card.translation ||
      card.meaning ||
      ""
    );
  };

  const getPronunciation = (card) => {
    if (!card) return null;
    return card.pronunciationGuide || card.pronunciation || null;
  };

  const getExample = (card) => {
    if (!card) return null;
    return card.exampleSentence || card.example || null;
  };

  // Learning-language Speech Synthesis Pronunciation
  const handleSpeak = useCallback(
    (text, role = "front") => {
      if (!text) return;
      const langDetails = resolveContentLanguage({
        text,
        role,
        deck,
        currentLearningLanguage: user?.learningLanguage,
      });
      speakPronunciation(text, langDetails);
    },
    [deck, user?.learningLanguage, speakPronunciation]
  );

  // Stop previous speech on card transition or phase change
  useEffect(() => {
    stopPronunciation();
    clearVoiceError();
  }, [learnIndex, practiceIndex, testIndex, currentStep, stopPronunciation, clearVoiceError]);

  // Generate Questions for Practice & Test using real deck cards
  const generateQuestions = useCallback((cardList) => {
    if (!cardList || cardList.length === 0) return [];

    return cardList.map((card, idx) => {
      const correctMeaning = getMeaning(card);
      const otherMeanings = cardList
        .filter((_, i) => i !== idx)
        .map((c) => getMeaning(c))
        .filter((m) => m && m !== correctMeaning);

      // Shuffle other meanings to pick distractors
      const shuffledDistractors = [...otherMeanings].sort(() => 0.5 - Math.random());
      const chosenDistractors = shuffledDistractors.slice(0, 3);

      const allOptions = [correctMeaning, ...chosenDistractors].sort(
        () => 0.5 - Math.random()
      );

      return {
        cardId: card.id,
        word: getWord(card),
        correctAnswer: correctMeaning,
        options: allOptions,
        pronunciation: getPronunciation(card),
        example: getExample(card),
      };
    });
  }, []);

  const practiceQuestions = useMemo(() => {
    return generateQuestions(cards);
  }, [cards, generateQuestions]);

  const testQuestions = useMemo(() => {
    return generateQuestions(cards);
  }, [cards, generateQuestions]);

  // Current Card in Learn Phase
  const currentLearnCard = cards[learnIndex] || null;
  const currentLearnWord = getWord(currentLearnCard);
  const currentLearnMeaning = getMeaning(currentLearnCard);
  const currentLearnPronun = getPronunciation(currentLearnCard);
  const currentLearnExample = getExample(currentLearnCard);

  // Current Question in Practice Phase
  const currentPracticeQ = practiceQuestions[practiceIndex] || null;

  // Current Question in Test Phase
  const currentTestQ = testQuestions[testIndex] || null;

  // Navigation: Learn -> Practice
  const handleStartPractice = () => {
    setPracticeIndex(0);
    setPracticeSelectedOption(null);
    setPracticeSubmitted(false);
    setPracticeScore({ correct: 0, incorrect: 0 });
    setCurrentStep("practice");
  };

  // Navigation: Practice -> Test
  const handleStartTest = () => {
    setTestIndex(0);
    setTestSelectedOption(null);
    setTestSubmitted(false);
    setTestAnswers([]);
    setCurrentStep("test");
  };

  // Reset to restart learning cycle
  const handleRestartLearning = () => {
    setLearnIndex(0);
    setPracticeIndex(0);
    setPracticeSelectedOption(null);
    setPracticeSubmitted(false);
    setPracticeScore({ correct: 0, incorrect: 0 });
    setTestIndex(0);
    setTestSelectedOption(null);
    setTestSubmitted(false);
    setTestAnswers([]);
    setShowMistakes(false);
    setCurrentStep("learn");
  };

  // Handle Practice Option Selection
  const handleSelectPracticeOption = async (option) => {
    if (practiceSubmitted || !currentPracticeQ) return;

    setPracticeSelectedOption(option);
    setPracticeSubmitted(true);

    const isCorrect = option === currentPracticeQ.correctAnswer;
    setPracticeScore((prev) => ({
      correct: isCorrect ? prev.correct + 1 : prev.correct,
      incorrect: !isCorrect ? prev.incorrect + 1 : prev.incorrect,
    }));

    // Record review to backend SRS
    if (currentPracticeQ.cardId) {
      try {
        await reviewFlashcard(
          currentPracticeQ.cardId,
          isCorrect,
          isCorrect ? "good" : "again"
        );
      } catch (e) {
        // Graceful handling; network issue doesn't block learning UI
      }
    }
  };

  // Move to next Practice Question
  const handleNextPracticeQuestion = () => {
    if (practiceIndex + 1 < practiceQuestions.length) {
      setPracticeIndex((prev) => prev + 1);
      setPracticeSelectedOption(null);
      setPracticeSubmitted(false);
    } else {
      handleStartTest();
    }
  };

  // Handle Test Submit Answer
  const handleSubmitTestAnswer = () => {
    if (!testSelectedOption || testSubmitted || !currentTestQ) return;

    setTestSubmitted(true);
    const isCorrect = testSelectedOption === currentTestQ.correctAnswer;

    const answerRecord = {
      cardId: currentTestQ.cardId,
      word: currentTestQ.word,
      userAnswer: testSelectedOption,
      correctAnswer: currentTestQ.correctAnswer,
      isCorrect,
      example: currentTestQ.example,
    };

    setTestAnswers((prev) => [...prev, answerRecord]);
  };

  // Move to next Test Question or Complete Session
  const handleNextTestQuestion = async () => {
    if (testIndex + 1 < testQuestions.length) {
      setTestIndex((prev) => prev + 1);
      setTestSelectedOption(null);
      setTestSubmitted(false);
    } else {
      // Final question submitted -> save official session
      await finalizeTestSession();
    }
  };

  // Complete and save test session to backend
  const finalizeTestSession = async () => {
    setSessionSaving(true);
    const allAnswers = testAnswers;
    const finalCorrect = allAnswers.filter((a) => a.isCorrect).length;
    const finalTotal = allAnswers.length;
    const finalIncorrect = Math.max(0, finalTotal - finalCorrect);
    const accuracy = finalTotal > 0 ? Math.round((finalCorrect / finalTotal) * 100) : 0;

    const payload = {
      deckId: deck?.id || null,
      totalCardsReviewed: finalTotal,
      cardsReviewed: finalTotal,
      totalQuestions: finalTotal,
      correctAnswers: finalCorrect,
      score: finalCorrect,
      incorrectAnswers: finalIncorrect,
      accuracyRate: accuracy,
      userId: user?.id || null,
      cardReviews: allAnswers.map((a) => ({
        flashcardId: a.cardId,
        cardId: a.cardId,
        rating: a.isCorrect ? "good" : "again",
        isCorrect: a.isCorrect,
        correct: a.isCorrect,
        quality: a.isCorrect ? 4 : 1,
        userId: user?.id || null,
      })),
    };

    try {
      await completeStudy(payload);
    } catch (err) {
      try {
        await api.post("/study-sessions", payload);
      } catch (fallbackErr) {
        console.warn("Could not save study session result:", fallbackErr);
      }
    } finally {
      setSessionSaving(false);
      setCurrentStep("result");
    }
  };

  // Result metrics
  const totalTestCount = testAnswers.length || cards.length;
  const totalCorrect = testAnswers.filter((a) => a.isCorrect).length;
  const totalIncorrect = Math.max(0, totalTestCount - totalCorrect);
  const finalAccuracy =
    totalTestCount > 0 ? Math.round((totalCorrect / totalTestCount) * 100) : 0;
  const missedQuestions = testAnswers.filter((a) => !a.isCorrect);

  const langName = deck?.language?.name || deck?.languageName || "English";
  const level = deck?.difficultyLevel || deck?.level || "Beginner";

  // =========================================================
  // RENDER: LOADING STATE
  // =========================================================
  if (loadingCards) {
    return (
      <div className="deck-learning-workspace-wrapper">
        <div className="workspace-top-bar">
          <button type="button" className="workspace-back-btn" onClick={onBack}>
            ← Back to My Decks
          </button>
        </div>
        <div className="workspace-stage-card" style={{ alignItems: "center", justifyContent: "center" }}>
          <div className="skeleton-pulse" style={{ width: "240px", height: "30px", marginBottom: "16px" }} />
          <div className="skeleton-pulse" style={{ width: "360px", height: "18px", marginBottom: "32px" }} />
          <div className="skeleton-pulse" style={{ width: "100%", height: "200px", borderRadius: "16px" }} />
        </div>
      </div>
    );
  }

  // =========================================================
  // RENDER: ERROR / EMPTY DECK STATE
  // =========================================================
  if (loadError || cards.length === 0) {
    return (
      <div className="deck-learning-workspace-wrapper">
        <div className="workspace-top-bar">
          <button type="button" className="workspace-back-btn" onClick={onBack}>
            ← Back to My Decks
          </button>
        </div>

        <div className="workspace-header-panel">
          <h1 className="workspace-deck-title">⚡ {deck?.title || "Deck"}</h1>
          <p className="workspace-deck-subtitle">
            {deck?.description || "Learning workspace"}
          </p>
        </div>

        <div className="workspace-stage-card" style={{ textAlign: "center", padding: "48px 24px" }}>
          <span style={{ fontSize: "40px", marginBottom: "16px", display: "block" }}>📚</span>
          <h2 style={{ fontSize: "22px", fontWeight: "700", marginBottom: "8px" }}>
            {loadError || "No cards available in this deck yet"}
          </h2>
          <p style={{ color: "rgba(255, 255, 255, 0.65)", marginBottom: "24px" }}>
            Add flashcards to this deck to start learning vocabulary, phrases, and grammar.
          </p>
          <button
            type="button"
            className="workspace-btn-primary"
            style={{ margin: "0 auto" }}
            onClick={onBack}
          >
            ← Back to My Decks
          </button>
        </div>
      </div>
    );
  }

  // =========================================================
  // RENDER: ACTIVE LEARNING WORKSPACE
  // =========================================================
  return (
    <div className="deck-learning-workspace-wrapper">
      {/* 1. TOP NAV BAR */}
      <nav className="workspace-top-bar">
        <button
          type="button"
          className="workspace-back-btn"
          onClick={onBack}
          aria-label={isTamil ? "எனது தொகுப்புகளுக்குத் திரும்பு" : "Back to My Decks"}
        >
          <span>←</span>
          <span>{isTamil ? "எனது தொகுப்புகளுக்குத் திரும்பு" : "Back to My Decks"}</span>
        </button>

        <span className="workspace-deck-badge">
          <span>⚡</span>
          <span>{langName}</span>
        </span>
      </nav>

      {/* 2. DECK HEADER & STEPPER */}
      <header className="workspace-header-panel">
        <div className="workspace-header-title-row">
          <h1 className="workspace-deck-title">
            <span>⚡</span>
            <span>{deck.title}</span>
          </h1>

          <div className="workspace-header-meta">
            <span className="workspace-meta-pill">🌐 {langName}</span>
            <span className="workspace-meta-pill">📊 {level}</span>
            <span className="workspace-meta-pill">📚 {cards.length} {isTamil ? "அட்டைகள்" : "cards"}</span>
          </div>
        </div>

        <p className="workspace-deck-subtitle">
          {deck.description || (isTamil ? "செயலில் நினைவு கூர்தல் மற்றும் பயிற்சி மூலம் படிப்படியாகக் கற்றுக்கொள்ளுங்கள்." : "Learn step by step with active recall and practice.")}
        </p>

        {/* Visual Learning Path Stepper (Section 10) */}
        <div className="workspace-stepper-container" role="tablist" aria-label="Learning Progress Stepper">
          {/* Step 1: Learn */}
          <button
            type="button"
            role="tab"
            aria-selected={currentStep === "learn"}
            className={`stepper-step-item ${currentStep === "learn" ? "active" : "completed"}`}
            onClick={() => setCurrentStep("learn")}
          >
            <span className="stepper-num-circle">
              {currentStep !== "learn" ? "✓" : "1"}
            </span>
            <span className="stepper-label-text">{isTamil ? "கற்க" : "Learn"}</span>
          </button>

          <div className={`stepper-connector-line ${currentStep !== "learn" ? "active" : ""}`} />

          {/* Step 2: Practice */}
          <button
            type="button"
            role="tab"
            aria-selected={currentStep === "practice"}
            className={`stepper-step-item ${
              currentStep === "practice"
                ? "active"
                : currentStep === "test" || currentStep === "result"
                ? "completed"
                : ""
            }`}
            onClick={handleStartPractice}
          >
            <span className="stepper-num-circle">
              {currentStep === "test" || currentStep === "result" ? "✓" : "2"}
            </span>
            <span className="stepper-label-text">{isTamil ? "பயிற்சி" : "Practice"}</span>
          </button>

          <div
            className={`stepper-connector-line ${
              currentStep === "test" || currentStep === "result" ? "active" : ""
            }`}
          />

          {/* Step 3: Test */}
          <button
            type="button"
            role="tab"
            aria-selected={currentStep === "test"}
            className={`stepper-step-item ${
              currentStep === "test" ? "active" : currentStep === "result" ? "completed" : ""
            }`}
            onClick={handleStartTest}
          >
            <span className="stepper-num-circle">
              {currentStep === "result" ? "✓" : "3"}
            </span>
            <span className="stepper-label-text">{isTamil ? "தேர்வு" : "Test"}</span>
          </button>

          <div className={`stepper-connector-line ${currentStep === "result" ? "active" : ""}`} />

          {/* Step 4: Result */}
          <div
            className={`stepper-step-item ${currentStep === "result" ? "active" : ""}`}
            style={{ cursor: "default" }}
          >
            <span className="stepper-num-circle">4</span>
            <span className="stepper-label-text">{isTamil ? "முடிவு" : "Result"}</span>
          </div>
        </div>
      </header>

      {/* 3. STEP CONTENT ARCHITECTURE */}

      {/* =========================================================
          PHASE 1: LEARN (SECTIONS 1, 9, 11, 12)
      ========================================================= */}
      {currentStep === "learn" && currentLearnCard && (
        <>
          {/* Category Tabs: Vocabulary / Common Phrases / Grammar / Conversation (Section 9) */}
          <div className="workspace-categories-bar" role="tablist" aria-label="Learning Categories">
            <button
              type="button"
              className={`category-tab-btn ${learnCategory === "vocabulary" ? "active" : ""}`}
              onClick={() => setLearnCategory("vocabulary")}
            >
              <span>📚</span>
              <span>{isTamil ? "சொற்களஞ்சியம்" : "Vocabulary"}</span>
            </button>

            <button
              type="button"
              className={`category-tab-btn ${learnCategory === "phrases" ? "active" : ""}`}
              onClick={() => setLearnCategory("phrases")}
            >
              <span>💬</span>
              <span>{isTamil ? "பொதுவான சொற்றொடர்கள்" : "Common Phrases"}</span>
            </button>

            <button
              type="button"
              className={`category-tab-btn ${learnCategory === "grammar" ? "active" : ""}`}
              onClick={() => setLearnCategory("grammar")}
            >
              <span>📝</span>
              <span>{isTamil ? "இலக்கணம்" : "Grammar"}</span>
            </button>

            <button
              type="button"
              className={`category-tab-btn ${learnCategory === "conversation" ? "active" : ""}`}
              onClick={() => setLearnCategory("conversation")}
            >
              <span>🗣</span>
              <span>{isTamil ? "உரையாடல்" : "Conversation"}</span>
            </button>
          </div>

          <main className="workspace-stage-card" aria-label="Learn Content Card">
            <div>
              {/* Counter & Progress bar */}
              <div className="stage-progress-header">
                <span className="stage-mode-title">
                  {isTamil
                    ? (learnCategory === "vocabulary"
                        ? "சொற்களஞ்சியம் கற்றல்"
                        : learnCategory === "phrases"
                        ? "பொதுவான சொற்றொடர்கள் கற்றல்"
                        : learnCategory === "grammar"
                        ? "இலக்கணம் கற்றல்"
                        : "உரையாடல் கற்றல்")
                    : `${learnCategory.toUpperCase()} LEARNING`}
                </span>
                <span className="stage-counter-pill">
                  {isTamil
                    ? `சொல் ${learnIndex + 1} / ${cards.length}`
                    : `Word ${learnIndex + 1} of ${cards.length}`}
                </span>
              </div>

              <div
                className="stage-progress-bar-track"
                role="progressbar"
                aria-valuenow={learnIndex + 1}
                aria-valuemin="1"
                aria-valuemax={cards.length}
              >
                <div
                  className="stage-progress-bar-fill"
                  style={{ width: `${((learnIndex + 1) / cards.length) * 100}%` }}
                />
              </div>

              {/* Main Word Showcase */}
              <div className="learn-word-stage">
                <span className="learn-kicker">{(deckLangDetails.languageName || "Learning").toUpperCase()} {isTamil ? "சொல் / சொற்றொடர்" : "WORD / PHRASE"}</span>
                <h2 className="learn-main-word">{currentLearnWord || "No Content"}</h2>

                <div className="learn-pronunciation-row" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "8px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap", justifyContent: "center" }}>
                    {currentLearnPronun && (
                      <span className="learn-phonetic-text">[{currentLearnPronun}]</span>
                    )}

                    <button
                      type="button"
                      className={`learn-audio-btn ${isSpeaking && speakingText === currentLearnWord ? "speaking" : ""}`}
                      onClick={() => handleSpeak(currentLearnWord)}
                      title={isSpeaking && speakingText === currentLearnWord ? (isTamil ? "உச்சரிப்பை நிறுத்து" : "Stop pronunciation") : (isTamil ? "உச்சரிப்பைக் கேட்க" : "Listen to pronunciation")}
                      aria-label={isSpeaking && speakingText === currentLearnWord ? (isTamil ? "உச்சரிப்பை நிறுத்து" : "Stop pronunciation") : (isTamil ? "உச்சரிப்பைக் கேட்க" : "Listen to pronunciation")}
                    >
                      <span aria-hidden="true">{isSpeaking && speakingText === currentLearnWord ? "⏹" : "🔊"}</span>
                      <span>{isSpeaking && speakingText === currentLearnWord ? (isTamil ? "ஒலிக்கிறது..." : "Playing...") : (isTamil ? "கேட்க" : "Listen")}</span>
                    </button>
                  </div>

                  {voiceError && (
                    <div className="pronunciation-device-warning" role="alert" style={{ marginTop: "6px" }}>
                      <span aria-hidden="true">⚠️</span>
                      <span>{voiceError}</span>
                    </div>
                  )}
                </div>

                {/* Meaning Box */}
                <div className="learn-meaning-card">
                  <div className="learn-meaning-label">{isTamil ? "பொருள்" : "MEANING"}</div>
                  <div className="learn-meaning-tamil">{currentLearnMeaning || "—"}</div>
                </div>

                {/* Example Sentence Box */}
                {currentLearnExample && (
                  <div className="learn-example-card">
                    <div className="learn-example-title">
                      <span>{isTamil ? "உதாரணம்" : "EXAMPLE"}</span>
                      <button
                        type="button"
                        style={{
                          background: "none",
                          border: "none",
                          color: isSpeaking && speakingText === currentLearnExample ? "#F87171" : "#38BDF8",
                          cursor: "pointer",
                          fontSize: "12px",
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "4px",
                        }}
                        onClick={() => handleSpeak(currentLearnExample)}
                        title={isSpeaking && speakingText === currentLearnExample ? (isTamil ? "நிறுத்து" : "Stop") : (isTamil ? "உதாரண வாக்கியத்தைக் கேட்க" : "Listen to example sentence")}
                        aria-label={isSpeaking && speakingText === currentLearnExample ? (isTamil ? "நிறுத்து" : "Stop example pronunciation") : (isTamil ? "உதாரண வாக்கியத்தைக் கேட்க" : "Listen to example sentence")}
                      >
                        <span aria-hidden="true">{isSpeaking && speakingText === currentLearnExample ? "⏹" : "🔊"}</span>
                        <span>{isSpeaking && speakingText === currentLearnExample ? (isTamil ? "ஒலிக்கிறது..." : "Playing...") : (isTamil ? "கேட்க" : "Listen")}</span>
                      </button>
                    </div>
                    <blockquote className="learn-example-quote">
                      "{currentLearnExample}"
                    </blockquote>
                  </div>
                )}
              </div>
            </div>

            {/* Navigation Actions */}
            <div className="workspace-stage-actions">
              <button
                type="button"
                className="workspace-btn-secondary"
                disabled={learnIndex === 0}
                onClick={() => setLearnIndex((prev) => Math.max(0, prev - 1))}
              >
                {isTamil ? "← முந்தைய சொல்" : "← Previous Word"}
              </button>

              {learnIndex < cards.length - 1 ? (
                <button
                  type="button"
                  className="workspace-btn-primary"
                  onClick={() => setLearnIndex((prev) => Math.min(cards.length - 1, prev + 1))}
                >
                  <span>{isTamil ? "அடுத்த சொல்" : "Next Word"}</span>
                  <span>→</span>
                </button>
              ) : (
                <button
                  type="button"
                  className="workspace-btn-primary"
                  onClick={handleStartPractice}
                >
                  <span>{isTamil ? "பயிற்சியைத் தொடங்குங்கள்" : "Start Practice"}</span>
                  <span>→</span>
                </button>
              )}
            </div>
          </main>
        </>
      )}

      {/* =========================================================
          PHASE 2: PRACTICE (SECTIONS 2 & 3)
      ========================================================= */}
      {currentStep === "practice" && currentPracticeQ && (
        <main className="workspace-stage-card" aria-label="Practice Question Card">
          <div>
            <div className="stage-progress-header">
              <span className="stage-mode-title">{isTamil ? "பயிற்சி • பலவுள் தெரிவு" : "PRACTICE • MULTIPLE CHOICE"}</span>
              <span className="stage-counter-pill">
                {isTamil
                  ? `கேள்வி ${practiceIndex + 1} / ${practiceQuestions.length}`
                  : `Question ${practiceIndex + 1} of ${practiceQuestions.length}`}
              </span>
            </div>

            <div
              className="stage-progress-bar-track"
              role="progressbar"
              aria-valuenow={practiceIndex + 1}
              aria-valuemin="1"
              aria-valuemax={practiceQuestions.length}
            >
              <div
                className="stage-progress-bar-fill"
                style={{
                  width: `${((practiceIndex + 1) / practiceQuestions.length) * 100}%`,
                }}
              />
            </div>

            <div className="practice-stage-content">
              <div className="practice-question-card">
                <div className="practice-prompt-label">{isTamil ? "இந்தச் சொல்லின் பொருள் என்ன?" : "WHAT DOES THIS WORD MEAN?"}</div>
                <h2 className="practice-target-word">{currentPracticeQ.word}</h2>

                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "8px", marginTop: "6px" }}>
                  <button
                    type="button"
                    className={`learn-audio-btn ${isSpeaking && speakingText === currentPracticeQ.word ? "speaking" : ""}`}
                    onClick={() => handleSpeak(currentPracticeQ.word)}
                    title={isSpeaking && speakingText === currentPracticeQ.word ? (isTamil ? "நிறுத்து" : "Stop") : (isTamil ? "கேட்க" : "Listen")}
                    aria-label={isSpeaking && speakingText === currentPracticeQ.word ? (isTamil ? "நிறுத்து" : "Stop pronunciation") : (isTamil ? "சொல்லைக் கேட்க" : "Listen to word")}
                  >
                    <span aria-hidden="true">{isSpeaking && speakingText === currentPracticeQ.word ? "⏹" : "🔊"}</span>
                    <span>{isSpeaking && speakingText === currentPracticeQ.word ? (isTamil ? "ஒலிக்கிறது..." : "Playing...") : (isTamil ? "கேட்க" : "Listen")}</span>
                  </button>

                  {voiceError && (
                    <div className="pronunciation-device-warning" role="alert">
                      <span aria-hidden="true">⚠️</span>
                      <span>{voiceError}</span>
                    </div>
                  )}
                </div>

                <p className="practice-sub-hint" style={{ marginTop: "12px" }}>
                  {isTamil ? "சரியான தமிழ்ப் பொருளைத் தேர்ந்தெடுக்கவும்:" : "Select the correct meaning below:"}
                </p>
              </div>

              {/* MCQ Options Grid */}
              <div className="mcq-options-grid" role="radiogroup" aria-label="Multiple choice options">
                {currentPracticeQ.options.map((option, optIdx) => {
                  const letter = String.fromCharCode(65 + optIdx);
                  const isSelected = practiceSelectedOption === option;
                  const isCorrect = option === currentPracticeQ.correctAnswer;

                  let optClass = "mcq-option-button";
                  if (practiceSubmitted) {
                    if (isCorrect) optClass += " correct";
                    else if (isSelected && !isCorrect) optClass += " incorrect";
                  }

                  return (
                    <button
                      key={optIdx}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      className={optClass}
                      disabled={practiceSubmitted}
                      onClick={() => handleSelectPracticeOption(option)}
                    >
                      <span className="mcq-option-letter">{letter}</span>
                      <span className="mcq-option-text">{option}</span>
                    </button>
                  );
                })}
              </div>

              {/* Immediate Feedback Banner */}
              {practiceSubmitted && (
                <div
                  className={`practice-feedback-box ${
                    practiceSelectedOption === currentPracticeQ.correctAnswer
                      ? "correct"
                      : "incorrect"
                  }`}
                  role="alert"
                >
                  <div>
                    {practiceSelectedOption === currentPracticeQ.correctAnswer ? (
                      <span>✓ {isTamil ? `சரி! "${currentPracticeQ.word}" என்பது "${currentPracticeQ.correctAnswer}" என்பதைக் குறிக்கும்` : `Correct! "${currentPracticeQ.word}" means "${currentPracticeQ.correctAnswer}"`}</span>
                    ) : (
                      <span>
                        ✗ {isTamil ? `தவறு. "${currentPracticeQ.word}" என்பது "${currentPracticeQ.correctAnswer}" என்பதைக் குறிக்கும்` : `Incorrect. "${currentPracticeQ.word}" means "${currentPracticeQ.correctAnswer}"`}
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="workspace-stage-actions">
            <div style={{ fontSize: "13px", color: "rgba(255, 255, 255, 0.6)" }}>
              {isTamil ? "மதிப்பெண்:" : "Score:"} <strong style={{ color: "#10B981" }}>{practiceScore.correct}</strong> {isTamil ? "சரி" : "Correct"} •{" "}
              <strong style={{ color: "#EF4444" }}>{practiceScore.incorrect}</strong> {isTamil ? "தவறு" : "Incorrect"}
            </div>

            {practiceSubmitted ? (
              <button
                type="button"
                className="workspace-btn-primary"
                onClick={handleNextPracticeQuestion}
              >
                <span>
                  {practiceIndex + 1 < practiceQuestions.length
                    ? (isTamil ? "அடுத்த கேள்வி" : "Next Question")
                    : (isTamil ? "இறுதி வினாடிவினாவுக்குச் செல்லவும்" : "Proceed to Final Quiz")}
                </span>
                <span>→</span>
              </button>
            ) : (
              <button
                type="button"
                className="workspace-btn-secondary"
                disabled
              >
                {isTamil ? "ஒரு விருப்பத்தைத் தேர்ந்தெடுக்கவும்" : "Choose an option"}
              </button>
            )}
          </div>
        </main>
      )}

      {/* =========================================================
          PHASE 3: TEST (SECTION 4 - FINAL QUIZ)
      ========================================================= */}
      {currentStep === "test" && currentTestQ && (
        <main className="workspace-stage-card" aria-label="Final Quiz Test Card">
          <div>
            <div className="stage-progress-header">
              <span className="stage-mode-title">{isTamil ? "இறுதி வினாடிவினா • தேர்வு முறை" : "FINAL QUIZ • TEST MODE"}</span>
              <span className="stage-counter-pill">
                {isTamil
                  ? `கேள்வி ${testIndex + 1} / ${testQuestions.length}`
                  : `Question ${testIndex + 1} of ${testQuestions.length}`}
              </span>
            </div>

            <div
              className="stage-progress-bar-track"
              role="progressbar"
              aria-valuenow={testIndex + 1}
              aria-valuemin="1"
              aria-valuemax={testQuestions.length}
            >
              <div
                className="stage-progress-bar-fill"
                style={{
                  width: `${((testIndex + 1) / testQuestions.length) * 100}%`,
                }}
              />
            </div>

            <div className="practice-stage-content">
              <div className="practice-question-card">
                <div className="practice-prompt-label">
                  {isTamil
                    ? `கேள்வி ${testIndex + 1} / ${testQuestions.length}`
                    : `QUESTION ${testIndex + 1} OF ${testQuestions.length}`}
                </div>
                <h2 className="practice-target-word">
                  {isTamil ? `"${currentTestQ.word}" என்பதன் பொருள் என்ன?` : `What does "${currentTestQ.word}" mean?`}
                </h2>

                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "8px", marginTop: "6px" }}>
                  <button
                    type="button"
                    className={`learn-audio-btn ${isSpeaking && speakingText === currentTestQ.word ? "speaking" : ""}`}
                    onClick={() => handleSpeak(currentTestQ.word)}
                    title={isSpeaking && speakingText === currentTestQ.word ? (isTamil ? "நிறுத்து" : "Stop") : (isTamil ? "கேட்க" : "Listen")}
                    aria-label={isSpeaking && speakingText === currentTestQ.word ? (isTamil ? "நிறுத்து" : "Stop pronunciation") : (isTamil ? "கேள்விச் சொல்லைக் கேட்க" : "Listen to question word")}
                  >
                    <span aria-hidden="true">{isSpeaking && speakingText === currentTestQ.word ? "⏹" : "🔊"}</span>
                    <span>{isSpeaking && speakingText === currentTestQ.word ? (isTamil ? "ஒலிக்கிறது..." : "Playing...") : (isTamil ? "கேட்க" : "Listen")}</span>
                  </button>

                  {voiceError && (
                    <div className="pronunciation-device-warning" role="alert">
                      <span aria-hidden="true">⚠️</span>
                      <span>{voiceError}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Quiz Radio Options */}
              <div className="mcq-options-grid" role="radiogroup" aria-label="Quiz options">
                {currentTestQ.options.map((option, optIdx) => {
                  const letter = String.fromCharCode(65 + optIdx);
                  const isSelected = testSelectedOption === option;
                  const isCorrect = option === currentTestQ.correctAnswer;

                  let optClass = "mcq-option-button";
                  if (testSubmitted) {
                    if (isCorrect) optClass += " correct";
                    else if (isSelected && !isCorrect) optClass += " incorrect";
                  } else if (isSelected) {
                    optClass += " active";
                  }

                  return (
                    <button
                      key={optIdx}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      className={optClass}
                      disabled={testSubmitted}
                      onClick={() => setTestSelectedOption(option)}
                    >
                      <span className="mcq-option-letter">{letter}</span>
                      <span className="mcq-option-text">{option}</span>
                    </button>
                  );
                })}
              </div>

              {testSubmitted && (
                <div
                  className={`practice-feedback-box ${
                    testSelectedOption === currentTestQ.correctAnswer
                      ? "correct"
                      : "incorrect"
                  }`}
                  role="alert"
                >
                  <div>
                    {testSelectedOption === currentTestQ.correctAnswer ? (
                      <span>✓ {isTamil ? `சரி! "${currentTestQ.word}" என்பது "${currentTestQ.correctAnswer}"` : `Correct! "${currentTestQ.word}" means "${currentTestQ.correctAnswer}"`}</span>
                    ) : (
                      <span>
                        ✗ {isTamil ? `தவறு. சரியான பதில்: "${currentTestQ.correctAnswer}"` : `Incorrect. Correct answer: "${currentTestQ.correctAnswer}"`}
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="workspace-stage-actions">
            <span style={{ fontSize: "13px", color: "rgba(255, 255, 255, 0.55)" }}>
              {testSubmitted
                ? (isTamil ? "பதில் சேமிக்கப்பட்டது. அடுத்த கேள்விக்குச் செல்லவும்." : "Answer saved. Move to the next question.")
                : (isTamil ? "ஒரு விருப்பத்தைத் தேர்ந்தெடுத்து விடையைச் சமர்ப்பிக்கவும்." : "Select an option and click Submit Answer.")}
            </span>

            {!testSubmitted ? (
              <button
                type="button"
                className="workspace-btn-primary"
                disabled={!testSelectedOption}
                onClick={handleSubmitTestAnswer}
              >
                <span>{isTamil ? "விடையைச் சமர்ப்பிக்கவும்" : "Submit Answer"}</span>
              </button>
            ) : (
              <button
                type="button"
                className="workspace-btn-primary"
                disabled={sessionSaving}
                onClick={handleNextTestQuestion}
              >
                <span>
                  {sessionSaving
                    ? (isTamil ? "சேமிக்கிறது..." : "Saving Result...")
                    : testIndex + 1 < testQuestions.length
                    ? (isTamil ? "அடுத்த கேள்வி →" : "Next Question →")
                    : (isTamil ? "முடிவுகளைக் காண்க →" : "View Results →")}
                </span>
              </button>
            )}
          </div>
        </main>
      )}

      {/* =========================================================
          PHASE 4: RESULT (SECTION 5)
      ========================================================= */}
      {currentStep === "result" && (
        <main className="workspace-stage-card" aria-label="Final Quiz Results">
          <div className="result-stage-content">
            <div className="result-trophy-orb" aria-hidden="true">
              🏆
            </div>

            <span className="result-congrats-kicker">
              {finalAccuracy >= 80 ? (isTamil ? "சிறந்த வேலை!" : "Great Work!") : finalAccuracy >= 50 ? (isTamil ? "நல்ல முயற்சி!" : "Good Effort!") : (isTamil ? "தொடர்ந்து பயிற்சி செய்யுங்கள்!" : "Keep Practicing!")}
            </span>

            <h2 className="result-main-title">{isTamil ? "வினாடிவினா முடிந்தது" : "Quiz Complete"}</h2>

            <div className="result-score-highlight">
              {totalCorrect} / {totalTestCount}
            </div>

            <span className="result-accuracy-badge">
              {finalAccuracy}% {isTamil ? "துல்லியம்" : "Accuracy"}
            </span>

            <div className="result-stats-row">
              <div className="result-stat-card correct">
                <span className="result-stat-val">{totalCorrect}</span>
                <span className="result-stat-lbl">{isTamil ? "சரி" : "Correct"}</span>
              </div>

              <div className="result-stat-card incorrect">
                <span className="result-stat-val">{totalIncorrect}</span>
                <span className="result-stat-lbl">{isTamil ? "தவறு" : "Incorrect"}</span>
              </div>

              <div className="result-stat-card">
                <span className="result-stat-val">{totalTestCount}</span>
                <span className="result-stat-lbl">{isTamil ? "மொத்த கேள்விகள்" : "Total Questions"}</span>
              </div>
            </div>

            {/* Mistakes Review Panel (Section 5) */}
            {missedQuestions.length > 0 && (
              <div style={{ width: "100%", display: "flex", flexDirection: "column", alignItems: "center" }}>
                <button
                  type="button"
                  className="workspace-btn-secondary"
                  style={{ marginBottom: "12px" }}
                  onClick={() => setShowMistakes((prev) => !prev)}
                >
                  <span>{showMistakes ? (isTamil ? "பிழைகளை மறை" : "Hide Mistakes") : (isTamil ? "🔍 பிழைகளை மதிப்பாய்வு செய்க" : "🔍 Review Mistakes")}</span>
                  <span>({missedQuestions.length})</span>
                </button>

                {showMistakes && (
                  <div className="mistakes-review-panel" role="region" aria-label="Mistakes Review">
                    <h3 className="mistakes-panel-title">
                      <span>⚠️</span>
                      <span>{isTamil ? "உங்கள் பிழைகளை மதிப்பாய்வு செய்க" : "Review Your Mistakes"}</span>
                    </h3>

                    {missedQuestions.map((item, idx) => (
                      <div key={idx} className="mistake-card-item">
                        <div className="mistake-word-row">
                          <span className="mistake-word-term">{item.word}</span>
                          <button
                            type="button"
                            style={{
                              background: "none",
                              border: "none",
                              color: "#38BDF8",
                              cursor: "pointer",
                              fontSize: "12px",
                            }}
                            onClick={() => handleSpeak(item.word)}
                          >
                            🔊 {isTamil ? "கேட்க" : "Listen"}
                          </button>
                        </div>
                        <div className="mistake-answers-row">
                          <span className="mistake-user-choice">{isTamil ? "உங்கள் பதில்:" : "Your answer:"} {item.userAnswer}</span>
                          <span className="mistake-correct-choice">{isTamil ? "சரியான பதில்:" : "Correct:"} {item.correctAnswer}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Navigation CTAs */}
            <div className="result-actions-group">
              <button
                type="button"
                className="workspace-btn-secondary"
                onClick={handleRestartLearning}
              >
                <span>🔄</span>
                <span>{isTamil ? "கற்றலைத் தொடரவும்" : "Continue Learning"}</span>
              </button>

              <button
                type="button"
                className="workspace-btn-primary"
                onClick={onBack}
              >
                <span>{isTamil ? "எனது தொகுப்புகளுக்குத் திரும்பு" : "Back to My Decks"}</span>
                <span>→</span>
              </button>
            </div>
          </div>
        </main>
      )}
    </div>
  );
}

export default DeckLearningWorkspace;
