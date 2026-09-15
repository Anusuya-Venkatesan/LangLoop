import React, { useEffect, useState, useCallback, useRef } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import api, {
  reviewFlashcard,
  completeStudy,
} from "../../services/api";
import { setSelectedDeck } from "../../store/slices/deckSlice";
import {
  setSessions as setStudySessionsAction,
  setCurrentSession,
  setResult as setStudyResultAction,
  setLoading as setStudyLoadingAction,
  setError as setStudyErrorAction,
} from "../../store/slices/studySlice";
import { useLanguage } from "../../utils/translations";
import {
  useSpeechPronunciation,
  resolveContentLanguage,
} from "../../utils/speechPronunciation";
import "./StudyMode.css";

function StudyMode() {
  const { deckId } = useParams();
  const [searchParams] = useSearchParams();
  const isRestudyParam =
    searchParams.get("mode") === "restudy" ||
    searchParams.get("restudy") === "true" ||
    searchParams.get("review") === "again";
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { isTamil, t } = useLanguage();

  const authUser = useSelector((state) => state.auth?.user);
  const selectedDeckId = useSelector(
    (state) => state.decks?.selectedDeck?.id || state.deck?.selectedDeck?.id || null
  );

  // Keep stable refs to prevent re-render loops and multiple simultaneous submissions
  const authUserRef = useRef(authUser);
  authUserRef.current = authUser;

  const selectedDeckIdRef = useRef(selectedDeckId);
  selectedDeckIdRef.current = selectedDeckId;

  const requestIdRef = useRef(0);
  const isFetchingRef = useRef(false);
  const submittingRatingRef = useRef(false);
  const submittingCompletionRef = useRef(false);

  // User details
  let storedUser = null;
  try {
    const raw = localStorage.getItem("user");
    if (raw) storedUser = JSON.parse(raw);
  } catch (e) {
    storedUser = null;
  }

  const userId = authUser?.id || storedUser?.id;

  // View state: 'overview' | 'studying' | 'completed'
  const [viewMode, setViewMode] = useState(deckId && deckId !== "due" ? "studying" : "overview");

  // Study data loaded from backend
  const [dueCards, setDueCards] = useState([]);
  const [userMetrics, setUserMetrics] = useState([]);
  const [pastSessions, setPastSessions] = useState([]);
  const [deck, setDeck] = useState(null);
  const [trackInfo, setTrackInfo] = useState({
    language: "French",
    difficulty: "Beginner",
  });

  // Active Session state
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [score, setScore] = useState(0);
  const [answered, setAnswered] = useState(0);
  const [cardReviews, setCardReviews] = useState([]);
  const [sessionResult, setSessionResult] = useState(null);

  // Status flags
  const [loading, setLoading] = useState(true);
  const [submittingRating, setSubmittingRating] = useState(false);
  const [submittingCompletion, setSubmittingCompletion] = useState(false);
  const [pageError, setPageError] = useState("");
  const [ratingError, setRatingError] = useState("");
  const [completionError, setCompletionError] = useState("");
  const [pendingRating, setPendingRating] = useState(null);

  // Learning-language speech synthesis hook
  const {
    isSpeaking,
    speakingText,
    voiceError,
    errorText,
    speak: speakPronunciation,
    stop: stopPronunciation,
    clearError: clearVoiceError,
  } = useSpeechPronunciation();

  // Helper to extract front & back text safely
  const getFrontText = (card) => {
    if (!card || typeof card !== "object") return "";
    const c = card.card || card;
    return (
      c.frontContent ??
      c.frontText ??
      c.question ??
      c.questionText ??
      c.front ??
      c.term ??
      c.prompt ??
      ""
    );
  };

  const getBackText = (card) => {
    if (!card || typeof card !== "object") return "";
    const c = card.card || card;
    return (
      c.backContent ??
      c.backText ??
      c.answer ??
      c.answerText ??
      c.back ??
      c.translation ??
      c.meaning ??
      ""
    );
  };

  const getPronunciation = (card) => {
    if (!card || typeof card !== "object") return null;
    const c = card.card || card;
    return c.pronunciationGuide || c.pronunciation || null;
  };

  const getExample = (card) => {
    if (!card || typeof card !== "object") return null;
    const c = card.card || card;
    return c.exampleSentence || c.example || null;
  };

  // Primary load function: GET /api/study/due, /api/retention, /api/study/sessions
  const loadStudyPageData = useCallback(async () => {
    const currentRequestId = ++requestIdRef.current;
    isFetchingRef.current = true;
    setLoading(true);
    setPageError("");

    const storedDeckId = localStorage.getItem("selectedDeckId");
    const currentSelectedDeckId = selectedDeckIdRef.current;
    const activeDeckId =
      deckId ||
      (currentSelectedDeckId ? String(currentSelectedDeckId) : null) ||
      (storedDeckId && storedDeckId !== "due" ? storedDeckId : null);

    const currentAuthUser = authUserRef.current;
    let localStoredUser = null;
    try {
      const raw = localStorage.getItem("user");
      if (raw) localStoredUser = JSON.parse(raw);
    } catch (e) {
      localStoredUser = null;
    }
    const currentUserId = currentAuthUser?.id || localStoredUser?.id;

    try {
      // 1. Fetch Cards (SRS Due Cards or Deck Cards for Re-Study)
      let cardsResponse = null;
      try {
        if (activeDeckId && activeDeckId !== "due") {
          if (isRestudyParam) {
            cardsResponse = await api.get(`/study/due?deckId=${activeDeckId}&mode=restudy`);
          } else {
            cardsResponse = await api.get(`/study/due?deckId=${activeDeckId}`);
          }
        } else {
          cardsResponse = await api.get("/study/due");
        }
      } catch (dueErr) {
        console.warn("getDueCards call failed, attempting fallback:", dueErr);
        // Fallback to deck cards if specific deck requested
        if (activeDeckId && activeDeckId !== "due") {
          const fallbackRes = await api.get(`/decks/${activeDeckId}/cards`);
          cardsResponse = fallbackRes;
        } else {
          throw dueErr;
        }
      }

      if (currentRequestId !== requestIdRef.current) return;

      let rawCards = Array.isArray(cardsResponse?.data)
        ? cardsResponse.data
        : cardsResponse?.data?.cards || cardsResponse?.data?.flashcards || [];

      // If a specific deck was requested and 0 due cards were returned, fall back to all deck cards!
      // This allows the learner to re-study / review already completed or non-due decks without getting blocked.
      if (activeDeckId && activeDeckId !== "due" && rawCards.length === 0) {
        try {
          const deckCardsRes = await api.get(`/decks/${activeDeckId}/cards`);
          const deckCards = Array.isArray(deckCardsRes?.data) ? deckCardsRes.data : [];
          if (deckCards.length > 0) {
            rawCards = deckCards;
          }
        } catch (deckCardsErr) {
          try {
            const fallbackRestudyRes = await api.get(`/study/due?deckId=${activeDeckId}&mode=restudy`);
            const fallbackCards = Array.isArray(fallbackRestudyRes?.data) ? fallbackRestudyRes.data : [];
            if (fallbackCards.length > 0) {
              rawCards = fallbackCards;
            }
          } catch (err) {}
        }
      }

      setDueCards(rawCards);
      if (activeDeckId && activeDeckId !== "due" && rawCards.length > 0) {
        setViewMode((prev) => (prev !== "completed" ? "studying" : prev));
      }

      // 2. Fetch User Retention Metrics for real New vs Review breakdown & Review schedules
      let metrics = [];
      try {
        const retRes = await api.get("/retention");
        metrics = Array.isArray(retRes?.data) ? retRes.data : [];
        if (currentRequestId === requestIdRef.current) {
          setUserMetrics(metrics);
        }
      } catch (retErr) {
        metrics = [];
      }

      // 3. Fetch User Study Sessions for Real Study History
      let sessions = [];
      try {
        const sessRes = await api.get("/study/sessions");
        sessions = Array.isArray(sessRes?.data) ? sessRes.data : [];
      } catch (sessErr) {
        try {
          const fallbackSess = await api.get("/study");
          const allSess = Array.isArray(fallbackSess?.data) ? fallbackSess.data : [];
          sessions = allSess.filter((s) => {
            if (!s?.user) return true;
            if (currentUserId && s.user.id === currentUserId) return true;
            if (currentAuthUser?.username && s.user.username === currentAuthUser.username) return true;
            return false;
          });
        } catch (e) {
          sessions = [];
        }
      }
      if (currentRequestId === requestIdRef.current) {
        setPastSessions(sessions);
        try {
          dispatch(setStudySessionsAction(sessions));
        } catch (e) {}
      }

      // 4. Resolve Deck and Language Track Information
      let resolvedDeck = null;
      if (activeDeckId && activeDeckId !== "due") {
        try {
          const deckRes = await api.get(`/decks/${activeDeckId}`);
          resolvedDeck = deckRes?.data || null;
          if (currentRequestId === requestIdRef.current) {
            setDeck(resolvedDeck);
            try {
              if (resolvedDeck && String(currentSelectedDeckId) !== String(resolvedDeck.id)) {
                dispatch(setSelectedDeck(resolvedDeck));
              }
            } catch (e) {}
          }
        } catch (deckErr) {
          resolvedDeck = null;
        }
      }

      // Determine Language, ISO code & Difficulty from real data
      let resolvedLang = "";
      let resolvedIso = "";
      let resolvedDiff = "";

      if (resolvedDeck?.language) {
        resolvedLang =
          resolvedDeck.language.languageName ||
          resolvedDeck.language.name ||
          resolvedDeck.language.targetLanguage ||
          "";
        resolvedIso = resolvedDeck.language.isoCode || "";
        resolvedDiff =
          resolvedDeck.language.proficiencyLevel ||
          resolvedDeck.language.difficultyLevel ||
          resolvedDeck.difficultyLevel ||
          "";
      } else if (resolvedDeck?.languageTrack) {
        resolvedLang =
          resolvedDeck.languageTrack.languageName ||
          resolvedDeck.languageTrack.name ||
          "";
        resolvedIso = resolvedDeck.languageTrack.isoCode || "";
        resolvedDiff =
          resolvedDeck.languageTrack.proficiencyLevel ||
          resolvedDeck.languageTrack.difficultyLevel ||
          "";
      } else if (resolvedDeck?.languageName) {
        resolvedLang = resolvedDeck.languageName;
        resolvedDiff = resolvedDeck.difficultyLevel || "";
      }

      if ((!resolvedLang || !resolvedIso) && rawCards.length > 0) {
        const firstCard = rawCards[0];
        const cardDeck = firstCard.deck || firstCard.card?.deck;
        if (cardDeck?.language) {
          resolvedLang =
            resolvedLang ||
            cardDeck.language.languageName ||
            cardDeck.language.name ||
            "";
          resolvedIso = resolvedIso || cardDeck.language.isoCode || "";
          resolvedDiff =
            resolvedDiff ||
            cardDeck.language.proficiencyLevel ||
            cardDeck.language.difficultyLevel ||
            "";
        }
        if (!resolvedLang && firstCard.languageName) {
          resolvedLang = firstCard.languageName;
        }
        if (!resolvedDiff && firstCard.difficultyRating) {
          resolvedDiff = firstCard.difficultyRating;
        }
      }

      if (!resolvedLang) {
        const userLang =
          localStorage.getItem("langloop_current_learning_language") ||
          localStorage.getItem("langloop_learning_language") ||
          currentAuthUser?.learningLanguage ||
          localStoredUser?.learningLanguage;
        if (userLang) {
          resolvedLang = userLang;
        }
      }

      if (!resolvedLang) {
        try {
          const langRes = await api.get("/languages");
          const languagesList = Array.isArray(langRes?.data) ? langRes.data : [];
          if (languagesList.length > 0) {
            resolvedLang =
              languagesList[0].languageName ||
              languagesList[0].name ||
              "English";
            resolvedIso = languagesList[0].isoCode || "";
            resolvedDiff =
              languagesList[0].proficiencyLevel ||
              languagesList[0].difficultyLevel ||
              "Beginner";
          }
        } catch (langErr) {}
      }

      if (currentRequestId === requestIdRef.current) {
        setTrackInfo({
          language: resolvedLang || "English",
          isoCode: resolvedIso || "",
          difficulty: resolvedDiff || "Beginner",
        });
      }

    } catch (err) {
      console.error("Failed to load study page data:", err);
      const status = err?.response?.status;
      if (status === 401) {
        // Handled by api interceptor
        return;
      }
      if (currentRequestId === requestIdRef.current) {
        setPageError(
          err?.response?.data?.message ||
          "Unable to load your study session."
        );
        try {
          dispatch(setStudyErrorAction("Unable to load your study session."));
        } catch (e) {}
      }
    } finally {
      if (currentRequestId === requestIdRef.current) {
        setLoading(false);
        isFetchingRef.current = false;
        try {
          dispatch(setStudyLoadingAction(false));
        } catch (e) {}
      }
    }
  }, [deckId, dispatch, isRestudyParam]);

  useEffect(() => {
    loadStudyPageData();
  }, [loadStudyPageData]);

  // Real New Cards vs Review Cards classification
  const metricsMap = React.useMemo(() => {
    const map = {};
    userMetrics.forEach((m) => {
      const cardId = m.flashcard?.id || m.flashcardId;
      if (cardId) map[cardId] = m;
    });
    return map;
  }, [userMetrics]);

  const newCardsCount = React.useMemo(() => {
    return dueCards.filter((c) => {
      const id = c.id || c.card?.id;
      const m = metricsMap[id];
      if (!m) return true; // never reviewed
      return (m.repetitionCount || 0) === 0 || (c.reviewCount || 0) === 0;
    }).length;
  }, [dueCards, metricsMap]);

  const reviewCardsCount = Math.max(0, dueCards.length - newCardsCount);
  const estimatedTimeMinutes = dueCards.length > 0 ? Math.max(1, Math.round(dueCards.length * 0.5)) : 0;

  // Real upcoming reviews grouping
  const upcomingReviews = React.useMemo(() => {
    const now = new Date();
    const tomorrowEnd = new Date(now.getTime() + 24 * 60 * 60 * 1000);

    let dueNowCount = dueCards.length;
    let dueTomorrowCount = 0;
    let laterCount = 0;

    userMetrics.forEach((m) => {
      if (!m.nextReviewDate) return;
      const rDate = Array.isArray(m.nextReviewDate)
        ? new Date(m.nextReviewDate[0], m.nextReviewDate[1] - 1, m.nextReviewDate[2])
        : new Date(m.nextReviewDate);

      if (rDate <= now) {
        // already counted in dueNow
      } else if (rDate <= tomorrowEnd) {
        dueTomorrowCount++;
      } else {
        laterCount++;
      }
    });

    return {
      dueNow: dueNowCount,
      dueTomorrow: dueTomorrowCount,
      later: laterCount,
      hasFutureData: dueTomorrowCount > 0 || laterCount > 0,
    };
  }, [dueCards.length, userMetrics]);

  // Start Study Session Handler
  const handleStartStudy = () => {
    if (dueCards.length === 0) return;
    stopPronunciation();
    clearVoiceError();
    setCurrentIndex(0);
    setShowAnswer(false);
    setScore(0);
    setAnswered(0);
    setCardReviews([]);
    setRatingError("");
    setCompletionError("");
    setSessionResult(null);
    setViewMode("studying");

    try {
      dispatch(
        setCurrentSession({
          deckId: deck?.id || null,
          totalCards: dueCards.length,
          startTime: new Date().toISOString(),
        })
      );
    } catch (e) {}
  };

  // Helper to pronounce text with browser SpeechSynthesis using detected/track language
  const handlePronounce = useCallback(
    (text, customCard = null, role = "front") => {
      if (!text) return;
      const targetCard = customCard || dueCards[currentIndex] || {};
      const cardLangDetails = resolveContentLanguage({
        text,
        role,
        card: targetCard,
        deck,
        trackInfo,
        currentLearningLanguage: authUser?.learningLanguage,
      });
      speakPronunciation(text, cardLangDetails);
    },
    [dueCards, currentIndex, deck, trackInfo, authUser?.learningLanguage, speakPronunciation]
  );

  // Stop previous speech on card transition or view mode change
  useEffect(() => {
    stopPronunciation();
    clearVoiceError();
  }, [currentIndex, viewMode, stopPronunciation, clearVoiceError]);

  // Submit Final Session Result (Primary completion API: POST /api/study/complete)
  const submitFinalSession = async (finalCorrect, finalTotal, allReviews) => {
    if (submittingCompletionRef.current || submittingCompletion) return;
    submittingCompletionRef.current = true;
    setSubmittingCompletion(true);
    setCompletionError("");

    const targetDeckId = deckId || deck?.id || localStorage.getItem("selectedDeckId");
    const isDueMode = !targetDeckId || String(targetDeckId) === "due";
    const reviewed = finalTotal;
    const correct = finalCorrect;
    const incorrect = Math.max(0, reviewed - correct);
    const accuracy = reviewed > 0 ? (correct / reviewed) * 100 : 0;

    const payload = {
      deckId: isDueMode ? null : Number(targetDeckId),
      totalCardsReviewed: reviewed,
      cardsReviewed: reviewed,
      totalQuestions: reviewed,
      correctAnswers: correct,
      score: correct,
      incorrectAnswers: incorrect,
      accuracyRate: Math.round(accuracy * 10) / 10,
      userId: userId || null,
      cardReviews: allReviews,
      reviews: allReviews,
    };

    try {
      let response = null;
      try {
        response = await completeStudy(payload);
      } catch (firstErr) {
        response = await api.post("/study-sessions", payload);
      }

      const savedSession = response?.data || {};
      const officialResult = {
        cardsReviewed: savedSession.cardsReviewed ?? savedSession.totalCardsReviewed ?? reviewed,
        correctAnswers: savedSession.correctAnswers ?? savedSession.score ?? correct,
        incorrectAnswers: savedSession.incorrectAnswers ?? incorrect,
        accuracyRate: savedSession.accuracyRate !== undefined && savedSession.accuracyRate !== null
          ? Math.round(savedSession.accuracyRate)
          : Math.round(accuracy),
      };

      setSessionResult(officialResult);
      if (savedSession && savedSession.id) {
        setPastSessions((prev) => [savedSession, ...prev]);
      }
      try {
        dispatch(setStudyResultAction(officialResult));
      } catch (e) {}

    } catch (err) {
      console.error("Session completion submission failed:", err);
      // Fall back to client calculation if network failed at the final step so user doesn't lose completion
      setSessionResult({
        cardsReviewed: reviewed,
        correctAnswers: correct,
        incorrectAnswers: incorrect,
        accuracyRate: Math.round(accuracy),
      });
      setCompletionError("Unable to complete your study session.");
    } finally {
      submittingCompletionRef.current = false;
      setSubmittingCompletion(false);
      setViewMode("completed");
    }
  };

  // SRS Rating Selection Handler (Sections 11, 12, 13, 15, 16)
  const handleRatingSubmit = async (rating) => {
    if (submittingRatingRef.current || submittingRating) return; // Prevent double submission
    submittingRatingRef.current = true;
    setSubmittingRating(true);
    setRatingError("");
    setPendingRating(rating);

    const isCorrect = rating === "good" || rating === "easy";
    const currentCard = dueCards[currentIndex];
    const cardId = currentCard?.id || currentCard?.card?.id;

    // Build review item conforming to CardReviewDto
    const reviewItem = {
      flashcardId: cardId,
      cardId: cardId,
      rating: rating,
      isCorrect: isCorrect,
      correct: isCorrect,
      quality: rating === "easy" ? 5 : rating === "good" ? 4 : rating === "hard" ? 3 : 1,
      userId: userId || null,
    };

    try {
      // 1. Send rating to backend SRS (POST /api/study/review)
      const reviewRes = await reviewFlashcard(cardId, isCorrect, rating);
      const updatedMetric = reviewRes?.data;

      // Update local metrics map so mastery badges reflect immediately
      if (updatedMetric && cardId) {
        setUserMetrics((prev) => {
          const filtered = prev.filter((m) => (m.flashcard?.id || m.flashcardId) !== cardId);
          return [...filtered, updatedMetric];
        });
      }

      // 2. Update progress counts
      const nextScore = isCorrect ? score + 1 : score;
      const nextAnswered = answered + 1;
      const updatedReviews = [...cardReviews, reviewItem];

      setScore(nextScore);
      setAnswered(nextAnswered);
      setCardReviews(updatedReviews);

      // 3. Move to next card or complete session
      if (currentIndex + 1 >= dueCards.length) {
        // Last card completed -> submit overall session
        await submitFinalSession(nextScore, nextAnswered, updatedReviews);
      } else {
        // Reset card UI for next card
        setCurrentIndex((prev) => prev + 1);
        setShowAnswer(false);
      }
    } catch (err) {
      console.error("SRS rating update failed:", err);
      // Keep current card visible, re-enable buttons, show error, allow Retry
      setRatingError("Unable to save your review.");
    } finally {
      submittingRatingRef.current = false;
      setSubmittingRating(false);
      setPendingRating(null);
    }
  };

  // Keyboard accessibility for study workspace (Section 25)
  useEffect(() => {
    if (viewMode !== "studying" || loading) return;

    const handleKeyDown = (e) => {
      // Do not trigger if typing in an input
      if (["INPUT", "TEXTAREA", "SELECT"].includes(e.target.tagName)) return;

      if (!showAnswer) {
        if (e.code === "Space" || e.code === "Enter") {
          e.preventDefault();
          setShowAnswer(true);
        }
      } else if (!submittingRating) {
        if (e.key === "1") {
          e.preventDefault();
          handleRatingSubmit("again");
        } else if (e.key === "2") {
          e.preventDefault();
          handleRatingSubmit("hard");
        } else if (e.key === "3") {
          e.preventDefault();
          handleRatingSubmit("good");
        } else if (e.key === "4") {
          e.preventDefault();
          handleRatingSubmit("easy");
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [viewMode, showAnswer, submittingRating, currentIndex, dueCards.length]);

  // Restart Study Session / Re-Study
  const handleRestart = async () => {
    stopPronunciation();
    clearVoiceError();
    setCompletionError("");
    setRatingError("");
    setSessionResult(null);
    setCurrentIndex(0);
    setShowAnswer(false);
    setScore(0);
    setAnswered(0);
    setCardReviews([]);

    const storedDeckId = localStorage.getItem("selectedDeckId");
    const currentSelectedDeckId = selectedDeckIdRef.current;
    const activeDeckId =
      deckId ||
      (currentSelectedDeckId ? String(currentSelectedDeckId) : null) ||
      (storedDeckId && storedDeckId !== "due" ? storedDeckId : null);

    if (activeDeckId && activeDeckId !== "due") {
      try {
        setLoading(true);
        let cards = [];
        try {
          const res = await api.get(`/decks/${activeDeckId}/cards`);
          cards = Array.isArray(res?.data) ? res.data : [];
        } catch (e) {
          try {
            const res = await api.get(`/study/due?deckId=${activeDeckId}&mode=restudy`);
            cards = Array.isArray(res?.data) ? res.data : [];
          } catch (err) {}
        }
        if (cards.length > 0) {
          setDueCards(cards);
          setViewMode("studying");
          setLoading(false);
          return;
        }
      } catch (err) {
        console.error("Failed to re-fetch cards for restart:", err);
      } finally {
        setLoading(false);
      }
    }

    if (dueCards.length > 0) {
      setViewMode("studying");
    } else {
      await loadStudyPageData();
      setViewMode("studying");
    }
  };

  // =========================================================
  // 1. LOADING STATE (SECTION 23 - SKELETON LOADERS)
  // =========================================================
  if (loading) {
    return (
      <div className="cinematic-study-layout study-now-page admin-dashboard-container">
        {/* Background Ambient Glow Lights */}
        <div className="admin-ambient-glow admin-glow-1" aria-hidden="true" />
        <div className="admin-ambient-glow admin-glow-2" aria-hidden="true" />
        <div className="admin-ambient-glow admin-glow-3" aria-hidden="true" />
        <main className="study-main-content study-now-container">
          <div className="study-page-header">
            <div>
              <div className="skeleton-pulse skeleton-header-title" />
              <div className="skeleton-pulse skeleton-header-sub" />
            </div>
          </div>
          <div className="skeleton-pulse skeleton-overview-card" />
          <div className="study-overview-secondary-grid">
            <div className="skeleton-pulse skeleton-secondary-card" />
            <div className="skeleton-pulse skeleton-secondary-card" />
          </div>
        </main>
      </div>
    );
  }

  // =========================================================
  // 2. ERROR STATE (SECTION 22)
  // =========================================================
  if (pageError && dueCards.length === 0) {
    return (
      <div className="cinematic-study-layout study-now-page admin-dashboard-container">
        {/* Background Ambient Glow Lights */}
        <div className="admin-ambient-glow admin-glow-1" aria-hidden="true" />
        <div className="admin-ambient-glow admin-glow-2" aria-hidden="true" />
        <div className="admin-ambient-glow admin-glow-3" aria-hidden="true" />
        <main className="study-main-content study-now-container">
          <div className="study-empty-card study-now-error-card">
            <div className="empty-state-icon-circle study-now-error-icon" style={{ borderColor: "#EF4444" }}>
              <span style={{ fontSize: "28px", color: "#EF4444" }}>⚠️</span>
            </div>
            <h2>Unable to load your study session.</h2>
            <p>{pageError}</p>
            <div className="empty-state-actions">
              <button
                type="button"
                className="study-btn-primary study-now-primary-button"
                onClick={loadStudyPageData}
              >
                Retry
              </button>
              <button
                type="button"
                className="study-btn-secondary study-now-back-button"
                onClick={() => navigate("/dashboard")}
              >
                Back to Dashboard
              </button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  // =========================================================
  // 3. STUDY WORKSPACE STATE (SECTIONS 7 - 16)
  // =========================================================
  if (viewMode === "studying" && dueCards.length > 0) {
    const currentCard = dueCards[currentIndex] || {};
    const cardId = currentCard.id || currentCard.card?.id;
    const frontText = getFrontText(currentCard);
    const backText = getBackText(currentCard);
    const pronunciation = getPronunciation(currentCard);
    const example = getExample(currentCard);
    const cardNumber = currentIndex + 1;
    const totalCount = dueCards.length;
    const progressPct = totalCount > 0 ? ((cardNumber) / totalCount) * 100 : 0;

    const existingMetric = metricsMap[cardId];
    const rawMastery = existingMetric?.masteryLevel || (existingMetric ? "LEARNING" : "NEW");
    const masteryLabel = rawMastery.toUpperCase();

    return (
      <div className="cinematic-study-layout study-now-page admin-dashboard-container">
        {/* Background Ambient Glow Lights */}
        <div className="admin-ambient-glow admin-glow-1" aria-hidden="true" />
        <div className="admin-ambient-glow admin-glow-2" aria-hidden="true" />
        <div className="admin-ambient-glow admin-glow-3" aria-hidden="true" />

        <main className="study-main-content study-now-container">
          <div className="study-workspace-container">

            {/* TOP CONTROLS & PROGRESS HEADER */}
            <header className="workspace-nav-bar study-now-topbar">
              <button
                type="button"
                className="workspace-exit-btn study-now-back-button"
                onClick={() => setViewMode("overview")}
                aria-label="Back to Overview"
              >
                <span>←</span>
                <span>{t.studyExitReview || "Exit Review"}</span>
              </button>

              <div className="workspace-deck-title study-now-header">
                <span className="study-session-heading">{t.studySessionTitle || "Study Session"}</span>
                <span className="study-header-sep">•</span>
                <span>{deck?.title || trackInfo.language}</span>
                <span className="study-difficulty-pill study-now-badge">
                  {trackInfo.difficulty}
                </span>
                {(isRestudyParam || (deckId && deckId !== "due")) && (
                  <span className="study-restudy-pill" style={{ display: "inline-flex", alignItems: "center", gap: "4px", padding: "2px 8px", borderRadius: "9999px", background: "rgba(99, 102, 241, 0.2)", color: "#818cf8", fontSize: "11px", fontWeight: "600", border: "1px solid rgba(129, 140, 248, 0.4)" }}>
                    🔄 {isTamil ? "மீள்பார்வை" : "Review"}
                  </span>
                )}
              </div>

              <div className="workspace-counter-pill study-now-progress-count" aria-live="polite">
                {cardNumber} / {totalCount}
              </div>
            </header>

            {/* PROGRESS BAR (SECTION 14) */}
            <div className="workspace-progress-track study-now-progress-bar" role="progressbar" aria-valuenow={cardNumber} aria-valuemin="1" aria-valuemax={totalCount}>
              <div
                className="workspace-progress-fill study-now-progress-fill"
                style={{ width: `${progressPct}%` }}
              />
            </div>

            {/* FLASHCARD WORKSPACE STAGE (SECTIONS 8, 9, 10) */}
            <section
              className={`study-flashcard-stage study-now-flashcard ${showAnswer ? "revealed" : ""}`}
              aria-label={`Flashcard ${cardNumber} of ${totalCount}`}
            >
              {/* Card Meta Indicator */}
              <div className="flashcard-top-indicator-row study-now-card-header">
                <span className="flashcard-stage-badge">
                  {deck?.title || trackInfo.language}
                </span>

                <div className="flashcard-top-right-meta" style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <span
                    className={`flashcard-mastery-tag ${
                      masteryLabel === "MASTERED" ? "mastered" : masteryLabel === "NEW" ? "new" : "learning"
                    }`}
                  >
                    {masteryLabel}
                  </span>
                  <span className="flashcard-stage-progress" style={{ fontSize: "12px", fontWeight: "700", color: "#38BDF8" }}>
                    {cardNumber} / {totalCount}
                  </span>
                </div>
              </div>

              {/* Front Content (Question / Term) */}
              <div className="flashcard-front-content study-now-card-content">
                <h2 className="flashcard-main-word study-now-front">
                  {frontText || "No content"}
                </h2>

                <div className="flashcard-audio-container">
                  <button
                    type="button"
                    className={`flashcard-audio-btn ${isSpeaking && speakingText === frontText ? "speaking" : ""}`}
                    onClick={() => handlePronounce(frontText, null, "front")}
                    title={
                      isSpeaking && speakingText === frontText
                        ? (isTamil ? "உச்சரிப்பை நிறுத்து" : "Stop pronunciation")
                        : (isTamil ? "உச்சரிப்பைக் கேள்" : "Listen to pronunciation")
                    }
                    aria-label={
                      isSpeaking && speakingText === frontText
                        ? (isTamil ? "உச்சரிப்பை நிறுத்து" : "Stop pronunciation")
                        : (isTamil ? "உச்சரிப்பைக் கேள்" : "Listen to pronunciation")
                    }
                  >
                    <span aria-hidden="true" className="flashcard-audio-icon">
                      {isSpeaking && speakingText === frontText ? "⏹" : "🔊"}
                    </span>
                    <span className="flashcard-audio-label">
                      {isSpeaking && speakingText === frontText
                        ? (isTamil ? "ஒலிக்கிறது..." : "Playing...")
                        : (isTamil ? "கேள்" : "Listen")}
                    </span>
                  </button>

                  {voiceError && (!errorText || errorText === frontText) && (
                    <div className="pronunciation-device-warning" role="alert">
                      <span aria-hidden="true">⚠️</span>
                      <span>{voiceError}</span>
                    </div>
                  )}
                </div>

                <p className="flashcard-recall-prompt study-now-hint">
                  {!showAnswer
                    ? (t.studyWhatDoesThisMean || "What does this mean?")
                    : (t.studyHowWellDidYouKnow || "How well did you know this?")}
                </p>
              </div>

              {/* Show Answer Action (Hidden after reveal) */}
              {!showAnswer && (
                <button
                  type="button"
                  className="flashcard-show-answer-btn study-now-show-answer"
                  onClick={() => setShowAnswer(true)}
                  aria-label="Show Answer"
                >
                  <span>👁 {t.studyShowAnswer || "Show Answer"}</span>
                  <span className="shortcut-kbd">Space</span>
                </button>
              )}

              {/* Answer Reveal Section (Section 9) */}
              {showAnswer && (
                <div className="flashcard-answer-revealed-section study-now-answer animate-reveal">
                  <span className="answer-badge-label">
                    {t.studyAnswer || "ANSWER"}
                  </span>

                  <h3 className="flashcard-back-word">
                    {backText || "No translation"}
                  </h3>

                  {backText && (
                    <div className="flashcard-audio-container flashcard-answer-audio-container">
                      <button
                        type="button"
                        className={`flashcard-audio-btn flashcard-answer-audio-btn ${
                          isSpeaking && speakingText === backText ? "speaking" : ""
                        }`}
                        onClick={() => handlePronounce(backText, null, "back")}
                        title={
                          isSpeaking && speakingText === backText
                            ? (isTamil ? "உச்சரிப்பை நிறுத்து" : "Stop pronunciation")
                            : (isTamil ? "உச்சரிப்பைக் கேள்" : "Listen to pronunciation")
                        }
                        aria-label={
                          isSpeaking && speakingText === backText
                            ? (isTamil ? "பதில் உச்சரிப்பை நிறுத்து" : "Stop answer pronunciation")
                            : (isTamil ? "பதில் உச்சரிப்பைக் கேள்" : "Listen to answer pronunciation")
                        }
                      >
                        <span aria-hidden="true" className="flashcard-audio-icon">
                          {isSpeaking && speakingText === backText ? "⏹" : "🔊"}
                        </span>
                        <span className="flashcard-audio-label">
                          {isSpeaking && speakingText === backText
                            ? (isTamil ? "ஒலிக்கிறது..." : "Playing...")
                            : (isTamil ? "கேள்" : "Listen")}
                        </span>
                      </button>

                      {voiceError && errorText === backText && (
                        <div className="pronunciation-device-warning" role="alert">
                          <span aria-hidden="true">⚠️</span>
                          <span>{voiceError}</span>
                        </div>
                      )}
                    </div>
                  )}

                  {pronunciation && (
                    <div className="flashcard-meta-block study-now-pronunciation">
                      <span className="flashcard-meta-title">{t.studyPronunciation || "Pronunciation:"}</span>
                      <span className="flashcard-meta-content">{pronunciation}</span>
                    </div>
                  )}

                  {example && (
                    <div className="flashcard-meta-block study-now-example">
                      <div className="flashcard-example-header" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "4px" }}>
                        <span className="flashcard-meta-title">{t.studyExample || "Example:"}</span>
                        <button
                          type="button"
                          className={`flashcard-example-audio-btn ${isSpeaking && speakingText === example ? "speaking" : ""}`}
                          onClick={() => handlePronounce(example, null, "example")}
                          title={
                            isSpeaking && speakingText === example
                              ? (isTamil ? "உச்சரிப்பை நிறுத்து" : "Stop")
                              : (isTamil ? "உச்சரிப்பைக் கேள்" : "Listen")
                          }
                          aria-label={
                            isSpeaking && speakingText === example
                              ? (isTamil ? "உதாரண உச்சரிப்பை நிறுத்து" : "Stop example pronunciation")
                              : (isTamil ? "உதாரண உச்சரிப்பைக் கேள்" : "Listen to example pronunciation")
                          }
                        >
                          <span aria-hidden="true">{isSpeaking && speakingText === example ? "⏹" : "🔊"}</span>
                          <span>
                            {isSpeaking && speakingText === example
                              ? (isTamil ? "ஒலிக்கிறது..." : "Playing...")
                              : (isTamil ? "கேள்" : "Listen")}
                          </span>
                        </button>
                      </div>
                      <blockquote className="flashcard-meta-content example-quote">"{example}"</blockquote>
                    </div>
                  )}
                </div>
              )}

              {/* Rating Actions (Sections 11, 12, 16) */}
              {showAnswer && (
                <div className="study-srs-rating-container study-now-actions">
                  <span className="srs-prompt-text">
                    {t.studyRatePrompt || "How well did you know this?"}
                  </span>

                  {ratingError && (
                    <div className="rating-error-banner" role="alert">
                      <span>{ratingError}</span>
                      <button
                        type="button"
                        className="rating-retry-btn"
                        onClick={() => handleRatingSubmit(pendingRating || "again")}
                      >
                        Retry
                      </button>
                    </div>
                  )}

                  <div className="srs-rating-buttons-grid study-now-rating-actions">
                    {/* Button 1: Again */}
                    <button
                      type="button"
                      className="srs-btn srs-btn-again study-now-again"
                      onClick={() => handleRatingSubmit("again")}
                      disabled={submittingRating}
                      aria-label="Again: I didn't remember."
                    >
                      <span className="srs-btn-name">{t.studyAgain || "Again"}</span>
                      <span className="srs-btn-desc">{t.studyAgainDesc || "I didn't remember."}</span>
                      <span className="srs-btn-key shortcut-kbd">1</span>
                    </button>

                    {/* Button 2: Hard */}
                    <button
                      type="button"
                      className="srs-btn srs-btn-hard"
                      onClick={() => handleRatingSubmit("hard")}
                      disabled={submittingRating}
                      aria-label="Hard: I remembered, but it was difficult."
                    >
                      <span className="srs-btn-name">{t.studyHard || "Hard"}</span>
                      <span className="srs-btn-desc">{t.studyHardDesc || "I remembered, but it was difficult."}</span>
                      <span className="srs-btn-key shortcut-kbd">2</span>
                    </button>

                    {/* Button 3: Good */}
                    <button
                      type="button"
                      className="srs-btn srs-btn-good study-now-easy"
                      onClick={() => handleRatingSubmit("good")}
                      disabled={submittingRating}
                      aria-label="Good: I remembered normally."
                    >
                      <span className="srs-btn-name">{t.studyGood || "Good"}</span>
                      <span className="srs-btn-desc">{t.studyGoodDesc || "I remembered normally."}</span>
                      <span className="srs-btn-key shortcut-kbd">3</span>
                    </button>

                    {/* Button 4: Easy */}
                    <button
                      type="button"
                      className="srs-btn srs-btn-easy"
                      onClick={() => handleRatingSubmit("easy")}
                      disabled={submittingRating}
                      aria-label="Easy: I remembered very easily."
                    >
                      <span className="srs-btn-name">{t.studyEasy || "Easy"}</span>
                      <span className="srs-btn-desc">{t.studyEasyDesc || "I remembered very easily."}</span>
                      <span className="srs-btn-key shortcut-kbd">4</span>
                    </button>
                  </div>
                </div>
              )}
            </section>

          </div>
        </main>
      </div>
    );
  }

  // =========================================================
  // 4. SESSION COMPLETION SCREEN (SECTIONS 17, 18)
  // =========================================================
  if (viewMode === "completed") {
    const totalReviewed = sessionResult?.cardsReviewed ?? dueCards.length;
    const correctCount = sessionResult?.correctAnswers ?? score;
    const incorrectCount = sessionResult?.incorrectAnswers ?? Math.max(0, totalReviewed - correctCount);
    const accuracy = sessionResult?.accuracyRate !== undefined
      ? sessionResult.accuracyRate
      : (totalReviewed > 0 ? Math.round((correctCount / totalReviewed) * 100) : 0);

    return (
      <div className="cinematic-study-layout study-now-page admin-dashboard-container">
        {/* Background Ambient Glow Lights */}
        <div className="admin-ambient-glow admin-glow-1" aria-hidden="true" />
        <div className="admin-ambient-glow admin-glow-2" aria-hidden="true" />
        <div className="admin-ambient-glow admin-glow-3" aria-hidden="true" />

        <main className="study-main-content study-now-container">
          <div className="study-complete-container">
            <div className="study-complete-glass-card study-now-complete-card">
              <div className="complete-glow-blob" aria-hidden="true" />

              <div className="complete-trophy-orb study-now-complete-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
                  <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
                  <path d="M4 22h16" />
                  <path d="M10 14.66V17c0 .55-.45 1-1 1H7" />
                  <path d="M14 14.66V17c0 .55.45 1 1 1h2" />
                  <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
                </svg>
              </div>

              <span className="complete-kicker study-now-badge completed">
                {t.studyGreatWork || "Great Work!"}
              </span>

              <h1 className="complete-title">
                {t.studySessionComplete || "Session Complete"}
              </h1>

              <div className="complete-cards-reviewed">
                {totalReviewed} / {totalReviewed}
              </div>

              <div className="complete-accuracy-line">
                {t.studyAccuracy || "Accuracy"}: {accuracy}%
              </div>

              {completionError && (
                <div className="rating-error-banner" role="alert" style={{ margin: "8px 0" }}>
                  <span>{completionError}</span>
                  <button
                    type="button"
                    className="rating-retry-btn"
                    onClick={() => submitFinalSession(score, answered, cardReviews)}
                    disabled={submittingCompletion}
                  >
                    {submittingCompletion ? "Saving..." : "Retry"}
                  </button>
                </div>
              )}

              {/* Metrics Grid */}
              <div className="complete-stats-row study-now-results">
                <div className="complete-stat-box highlight study-now-result-box highlight">
                  <strong>{accuracy}%</strong>
                  <span>{t.studyAccuracy || "Accuracy"}</span>
                </div>

                <div className="complete-stat-box success study-now-result-box">
                  <strong>{correctCount} Correct</strong>
                </div>

                <div className="complete-stat-box warn study-now-result-box">
                  <strong>{incorrectCount} Incorrect</strong>
                </div>
              </div>

              {/* Navigation CTAs */}
              <div className="complete-action-buttons study-now-complete-actions">
                <button
                  type="button"
                  className="study-btn-primary study-now-primary-button"
                  onClick={() => navigate("/dashboard")}
                  aria-label="Back to Dashboard"
                >
                  <span>{t.studyBackToDashboard || "Back to Dashboard"}</span>
                  <span>→</span>
                </button>

                <button
                  type="button"
                  className="study-btn-secondary study-now-secondary-button"
                  onClick={handleRestart}
                  aria-label="Study Again"
                >
                  <span>{t.studyStudyAgain || "Study Again"}</span>
                </button>
              </div>

            </div>
          </div>
        </main>
      </div>
    );
  }

  // =========================================================
  // 5. DEFAULT OVERVIEW STATE (SECTIONS 4, 5, 19, 20, 21)
  // =========================================================
  return (
    <div className="cinematic-study-layout study-now-page admin-dashboard-container">
      {/* Background Ambient Glow Lights */}
      <div className="admin-ambient-glow admin-glow-1" aria-hidden="true" />
      <div className="admin-ambient-glow admin-glow-2" aria-hidden="true" />
      <div className="admin-ambient-glow admin-glow-3" aria-hidden="true" />

      <main className="study-main-content study-now-container">

        {/* 1. STUDY HEADER (SECTION 4) */}
        <header className="study-page-header study-now-header">
          <div className="study-header-left">
            <div className="study-header-track-row">
              <span className="study-track-pill">
                <span className="study-track-dot" />
                {trackInfo.language}
              </span>
              <span className="study-difficulty-pill">
                {trackInfo.difficulty}
              </span>
            </div>

            <h1 className="study-page-title">
              {isTamil ? "படிப்பு" : "Study"}
            </h1>

            <p className="study-page-subtitle">
              {isTamil ? "உங்கள் தினசரி மறுபயிற்சிக்கு தயாரா?" : "Ready for your daily review?"}
            </p>

            <div className="study-header-due-badge">
              <span>{isTamil ? "இன்று" : "Today"}</span>
              <span>•</span>
              <span className="study-header-due-count">
                {dueCards.length} {isTamil ? "அட்டைகள் உள்ளன" : (dueCards.length === 1 ? "card due" : "cards due")}
              </span>
            </div>
          </div>

          <div className="study-header-actions">
            {dueCards.length > 0 && (
              <button
                type="button"
                className="study-btn-primary study-now-primary-button"
                onClick={handleStartStudy}
                aria-label={isTamil ? "படிப்பைத் தொடங்குங்கள்" : "Start Study"}
              >
                <span>{isTamil ? "படிப்பைத் தொடங்குங்கள்" : "Start Study"}</span>
                <span>→</span>
              </button>
            )}
          </div>
        </header>

        {/* 2. TODAY'S STUDY OVERVIEW OR EMPTY STATE (SECTIONS 5 & 21) */}
        {dueCards.length > 0 ? (
          <section className="today-study-overview-card" aria-label="Today's Study Overview">
            <div className="overview-ambient-glow" aria-hidden="true" />

            <div className="overview-header">
              <div>
                <span className="overview-badge">
                  <span>⚡</span>
                  <span>{isTamil ? "இடைவெளி மறுபயிற்சி தளம்" : "SPACED REPETITION WORKSPACE"}</span>
                </span>
                <h2 className="overview-title">
                  {isTamil ? "இன்றைய படிப்பு" : "Today's Study"}
                </h2>
              </div>
            </div>

            <div className="overview-main-metric">
              <span className="overview-main-count">{dueCards.length}</span>
              <span>{isTamil ? "அட்டைகள் மதிப்பாய்வுக்கு தயாராக உள்ளன" : "cards ready for review"}</span>
            </div>

            {/* Classification & Estimated Time */}
            {(userMetrics.length > 0 || estimatedTimeMinutes > 0) && (
              <div className="overview-breakdown-grid">
                {userMetrics.length > 0 && (
                  <>
                    <div className="overview-stat-tile">
                      <span className="overview-stat-label">{isTamil ? "புதிய அட்டைகள்" : "New Cards"}</span>
                      <span className="overview-stat-value cyan">{newCardsCount}</span>
                    </div>

                    <div className="overview-stat-tile">
                      <span className="overview-stat-label">{isTamil ? "மதிப்பாய்வு அட்டைகள்" : "Review Cards"}</span>
                      <span className="overview-stat-value purple">{reviewCardsCount}</span>
                    </div>
                  </>
                )}

                {estimatedTimeMinutes > 0 && (
                  <div className="overview-stat-tile">
                    <span className="overview-stat-label">{isTamil ? "மதிப்பிடப்பட்ட நேரம்" : "Estimated Time"}</span>
                    <span className="overview-stat-value amber">~{estimatedTimeMinutes} {isTamil ? "நிமிடம்" : "min"}</span>
                  </div>
                )}
              </div>
            )}

            <div className="overview-footer">
              <p className="overview-tip-text">
                {isTamil
                  ? "செயலில் நினைவு கூர்தல் மூலம் நீண்டகால நினைவாற்றலை வலுப்படுத்துங்கள். உங்கள் நிலையை சரியாக மதிப்பிடுங்கள்."
                  : "Strengthen long-term memory through active recall. Rate honestly to allow the SRS engine to calibrate review intervals."}
              </p>

              <button
                type="button"
                className="study-btn-primary"
                onClick={handleStartStudy}
                aria-label={isTamil ? "மறுபயிற்சியைத் தொடங்கவும்" : "Start Review"}
              >
                <span>{isTamil ? "மறுபயிற்சியைத் தொடங்கவும்" : "Start Review"}</span>
                <span>→</span>
              </button>
            </div>
          </section>
        ) : (
          /* EMPTY STATE (SECTION 21) */
          <section className="study-empty-card" aria-label="No Reviews Due">
            <div className="empty-state-icon-circle" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>

            <h2>
              {deckId && deckId !== "due"
                ? (isTamil ? "இந்த தொகுப்பில் இன்னும் அட்டைகள் இல்லை" : "No cards in this deck yet")
                : (isTamil ? "அனைத்து மறுபயிற்சிகளும் முடிந்துவிட்டன!" : "You're all caught up!")}
            </h2>
            <p>
              {deckId && deckId !== "due"
                ? (isTamil ? "இந்த தொகுப்பில் ஃபிளாஷ்கார்டுகள் எதுவும் இல்லை. அட்டைகளைச் சேர்க்கவும் அல்லது படிக்க வேறு தொகுப்பைத் தேர்ந்தெடுக்கவும்." : "This deck does not contain any flashcards yet. Add flashcards or choose another deck to study.")
                : (isTamil ? "தற்போது எந்த மறுபயிற்சியும் இல்லை. பின்னர் மீண்டும் வரவும்." : "No reviews are due right now. Come back later for more practice or explore decks to re-study any deck.")}
            </p>

            <div className="empty-state-actions">
              <button
                type="button"
                className="study-btn-primary"
                onClick={() => navigate("/dashboard")}
              >
                {isTamil ? "டேஷ்போர்டுக்குத் திரும்பு" : "Back to Dashboard"}
              </button>

              <button
                type="button"
                className="study-btn-secondary"
                onClick={() => navigate("/decks")}
              >
                {isTamil ? "தொகுப்புகளைப் பார்க்கவும்" : "View Decks"}
              </button>
            </div>
          </section>
        )}

        {/* 3. YOUR REVIEWS & RECENT SESSIONS (SECTIONS 19 & 20) */}
        <section className="study-overview-secondary-grid" aria-label="Reviews and History">
          {/* YOUR REVIEWS CARD (SECTION 20) */}
          <div className="secondary-glass-panel">
            <h3 className="secondary-panel-title">
              <span>📅</span>
              <span>{isTamil ? "உங்கள் மதிப்பாய்வுகள்" : "Your Reviews"}</span>
            </h3>

            <div className="review-schedule-pills">
              <div className="schedule-pill-item">
                <span className="schedule-pill-label">{isTamil ? "இப்போது மதிப்பாய்வு செய்ய வேண்டியவை" : "Due Now"}</span>
                <span className="schedule-pill-count" style={{ color: "#38BDF8" }}>
                  {upcomingReviews.dueNow}
                </span>
              </div>

              {upcomingReviews.hasFutureData && (
                <>
                  <div className="schedule-pill-item">
                    <span className="schedule-pill-label">{isTamil ? "நாளை" : "Due Tomorrow"}</span>
                    <span className="schedule-pill-count" style={{ color: "#818CF8" }}>
                      {upcomingReviews.dueTomorrow}
                    </span>
                  </div>

                  <div className="schedule-pill-item">
                    <span className="schedule-pill-label">{isTamil ? "பின்னர்" : "Later"}</span>
                    <span className="schedule-pill-count" style={{ color: "#18C98A" }}>
                      {upcomingReviews.later}
                    </span>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* RECENT STUDY SESSIONS TABLE (SECTION 19) */}
          <div className="secondary-glass-panel">
            <h3 className="secondary-panel-title">
              <span>📊</span>
              <span>{isTamil ? "சமீபத்திய படிப்பு அமர்வுகள்" : "Recent Study Sessions"}</span>
            </h3>

            {pastSessions.length > 0 ? (
              <div className="study-history-table-wrapper">
                <table className="study-history-table">
                  <thead>
                    <tr>
                      <th>{isTamil ? "தேதி" : "Date"}</th>
                      <th>{isTamil ? "அட்டைகள்" : "Cards"}</th>
                      <th>{isTamil ? "துல்லியம்" : "Accuracy"}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pastSessions.slice(0, 4).map((sess, idx) => {
                      const rawDate = sess.sessionDate || sess.startTime || sess.createdAt;
                      let dateStr = "Recent";
                      if (rawDate) {
                        const d = Array.isArray(rawDate)
                          ? new Date(rawDate[0], rawDate[1] - 1, rawDate[2])
                          : new Date(rawDate);
                        dateStr = d.toLocaleDateString(isTamil ? "ta-IN" : "en-US", {
                          month: "short",
                          day: "numeric",
                        });
                      }

                      const cards = sess.cardsReviewed ?? sess.totalCardsReviewed ?? 0;
                      const acc = sess.accuracyRate !== null && sess.accuracyRate !== undefined
                        ? Math.round(sess.accuracyRate)
                        : (cards > 0 ? Math.round(((sess.correctAnswers || 0) / cards) * 100) : 0);

                      return (
                        <tr key={sess.id || idx}>
                          <td>{dateStr}</td>
                          <td>{cards}</td>
                          <td>
                            <span
                              className={`history-accuracy-pill ${
                                acc >= 80 ? "high" : acc >= 60 ? "med" : "low"
                              }`}
                            >
                              {acc}%
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="history-empty-note">
                {isTamil ? "படிப்பு வரலாறு இன்னும் கிடைக்கவில்லை. மேலே உள்ள உங்கள் முதல் அமர்வை முடிக்கவும்!" : "Study history is not available yet. Complete your first session above!"}
              </p>
            )}
          </div>
        </section>

      </main>
    </div>
  );
}

export { StudyMode };
export default StudyMode;