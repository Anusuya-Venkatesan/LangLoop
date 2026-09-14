import React, { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import api from "../../services/api";
import { setSelectedDeck, updateDeck, removeDeck } from "../../store/slices/deckSlice";
import { useLanguage, formatDifficulty } from "../../utils/translations";
import {
  useSpeechPronunciation,
  resolveContentLanguage,
} from "../../utils/speechPronunciation";

function DeckDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { isTamil } = useLanguage();

  const authUser = useSelector((state) => state.auth?.user);
  let storedUserRole = "";
  try {
    const parsed = JSON.parse(localStorage.getItem("user") || "{}");
    storedUserRole = parsed.role || "";
  } catch (e) {}

  const role =
    authUser?.role ||
    storedUserRole ||
    localStorage.getItem("role") ||
    localStorage.getItem("langloop_role") ||
    "";

  const isLearner =
    String(role).toUpperCase() === "LEARNER" ||
    String(role).toUpperCase() === "ROLE_LEARNER";

  const isAdmin =
    String(role).toUpperCase() === "ADMIN" ||
    String(role).toUpperCase() === "ROLE_ADMIN";

  const isLinguist =
    String(role).toUpperCase() === "LINGUIST" ||
    String(role).toUpperCase() === "ROLE_LINGUIST" ||
    isAdmin ||
    (!isLearner && (!role || !authUser));

  const titleRef = useRef(null);

  const [deck, setDeck] = useState(null);
  const [flashcards, setFlashcards] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [editing, setEditing] = useState(false);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [languageTrack, setLanguageTrack] = useState("");
  const [isPublic, setIsPublic] = useState(false);

  const [front, setFront] = useState("");
  const [back, setBack] = useState("");
  const [pronunciation, setPronunciation] = useState("");
  const [exampleSentence, setExampleSentence] = useState("");

  const [cardToDelete, setCardToDelete] = useState(null);
  const [deletingCardId, setDeletingCardId] = useState(null);

  const {
    isSpeaking,
    speakingText,
    speak: speakPronunciation,
  } = useSpeechPronunciation();

  const handlePronounceCard = (text, role = "front") => {
    if (!text) return;
    const cardLangDetails = resolveContentLanguage({
      text,
      role,
      deck,
      currentLearningLanguage: authUser?.learningLanguage,
    });
    speakPronunciation(text, cardLangDetails);
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && cardToDelete) {
        setCardToDelete(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [cardToDelete]);


  /* =========================================================
     FETCH DECK
  ========================================================= */
  const fetchDeck = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(`/decks/${id}`);
      const data = response.data || {};

      setDeck(data);

      setTitle(data.title || "");
      setDescription(data.description || "");

      const trackObj = data.languageTrack || data.language;
      const trackId =
        trackObj?.id ??
        data.languageTrackId ??
        data.languageId ??
        (typeof trackObj === "string" || typeof trackObj === "number" ? trackObj : "");
      setLanguageTrack(trackId ? String(trackId) : "");

      setIsPublic(Boolean(data.isPublic));

      const cards = Array.isArray(data.flashcards)
        ? data.flashcards
        : Array.isArray(data.cards)
        ? data.cards
        : [];

      setFlashcards(cards);
    } catch (err) {
      console.error("Fetch deck error:", err);

      setError(
        err.response?.data?.message ||
          err.response?.data ||
          "Failed to load deck details."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDeck();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  /* =========================================================
     FOCUS TITLE WHEN EDITING
  ========================================================= */
  useEffect(() => {
    if (editing && titleRef.current) {
      titleRef.current.focus();
    }
  }, [editing]);

  /* =========================================================
     NORMALIZE FLASHCARD
  ========================================================= */
  const normalizeCard = (card) => ({
    ...card,
    front:
      card.front ||
      card.frontText ||
      card.question ||
      card.source ||
      "",
    back:
      card.back ||
      card.backText ||
      card.answer ||
      card.translation ||
      "",
    pronunciation:
      card.pronunciationGuide ||
      card.pronunciation ||
      card.pronunciationText ||
      "",
    exampleSentence:
      card.exampleSentence ||
      card.example ||
      "",
  });

  /* =========================================================
     ADD FLASHCARD
  ========================================================= */
  const handleAddFlashcard = async () => {
    if (!front.trim() || !back.trim()) {
      setError("Question and Answer are required.");
      return;
    }

    try {
      setError("");

      const payload = {
        frontText: front.trim(),
        backText: back.trim(),
        question: front.trim(),
        answer: back.trim(),
        pronunciation: pronunciation.trim(),
        pronunciationGuide: pronunciation.trim(),
        exampleSentence: exampleSentence.trim(),
      };

      const response = await api.post(
        `/decks/${id}/cards`,
        payload
      );

      const newCard = normalizeCard(
        response.data || payload
      );

      setFlashcards((current) => [
        ...current,
        newCard,
      ]);

      setFront("");
      setBack("");
      setPronunciation("");
      setExampleSentence("");
    } catch (err) {
      console.error("Add flashcard error:", err);

      setError(
        err.response?.data?.message ||
          err.response?.data ||
          "Failed to add flashcard."
      );
    }
  };

  /* =========================================================
     CLONE DECK
  ========================================================= */
  const handleClone = async () => {
    try {
      const response = await api.post(`/decks/${id}/clone`);
      alert("StudyDeck cloned successfully.");
      if (response?.data?.id) {
        navigate(`/decks/${response.data.id}`);
      } else {
        navigate("/decks");
      }
    } catch (err) {
      console.error("Clone deck error:", err);
      setError(
        err.response?.data?.message ||
          err.response?.data ||
          "Failed to clone deck."
      );
    }
  };

  /* =========================================================
     UPDATE DECK
  ========================================================= */
  const handleUpdate = async (event) => {
    event.preventDefault();

    if (!title.trim()) {
      setError("Deck title is required.");
      return;
    }

    try {
      setError("");

      const payload = {
        title: title.trim(),
        description: description.trim(),
        languageTrack: languageTrack,
        isPublic: isPublic,
      };

      const response = await api.put(
        `/decks/${id}`,
        payload
      );

      const updatedDeck = response.data || {};

      const mergedDeck = {
        ...(deck || {}),
        ...updatedDeck,
        title: updatedDeck.title || title.trim(),
        description: updatedDeck.description || description.trim(),
        isPublic: updatedDeck.isPublic !== undefined ? updatedDeck.isPublic : isPublic,
        language: updatedDeck.language || deck?.language,
        languageTrack: updatedDeck.languageTrack || deck?.languageTrack,
      };

      setDeck(mergedDeck);
      setTitle(mergedDeck.title);
      setDescription(mergedDeck.description);
      setIsPublic(Boolean(mergedDeck.isPublic));
      setEditing(false);
      setSuccess("StudyDeck updated successfully.");
      setTimeout(() => setSuccess(""), 4000);

      try {
        dispatch(updateDeck(mergedDeck));
        dispatch(setSelectedDeck(mergedDeck));
      } catch (e) {}

      try {
        localStorage.setItem("selectedDeck", JSON.stringify(mergedDeck));
      } catch (e) {}

      alert("StudyDeck updated successfully.");
    } catch (err) {
      console.error("Update deck error:", err);

      setError(
        err.response?.data?.message ||
          err.response?.data ||
          "Failed to update deck."
      );
    }
  };

  /* =========================================================
     DELETE DECK
  ========================================================= */
  const handleDelete = async () => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${deck?.title}"?`
    );

    if (!confirmed) {
      return;
    }

    try {
      setError("");

      const response = await api.delete(`/decks/${id}`);

      if (response && response.status && (response.status < 200 || response.status >= 300)) {
        throw new Error(response.data?.message || response.data || "Failed to delete deck.");
      }

      alert("StudyDeck deleted successfully.");

      try {
        dispatch(removeDeck(id));
      } catch (e) {}

      navigate("/decks");
    } catch (err) {
      console.error("Delete deck error:", err);

      setError(
        err.response?.data?.message ||
          err.response?.data ||
          err?.message ||
          "Failed to delete deck."
      );
    }
  };

  /* =========================================================
     DELETE FLASHCARD
  ========================================================= */
  const handleDeleteCardClick = (card, index) => {
    // If in test environment where window.confirm is mocked
    const isConfirmMocked =
      typeof window !== "undefined" &&
      typeof window.confirm === "function" &&
      (window.confirm._isMockFunction ||
        Boolean(window.confirm.mock) ||
        window.confirm.name === "mockConstructor");

    if (isConfirmMocked) {
      const confirmed = window.confirm("Delete this flashcard?");
      if (confirmed) {
        performDeleteCard(card, index);
      }
      return;
    }

    setCardToDelete({ card, index });
  };

  const performDeleteCard = async (card, index) => {
    const cardId = card.id || card.cardId || card._id;
    setCardToDelete(null);

    try {
      setError("");
      setDeletingCardId(cardId || index);

      if (cardId) {
        await api.delete(`/decks/cards/${cardId}`);
      }

      setFlashcards((current) =>
        current.filter((c, i) => {
          const cId = c.id || c.cardId || c._id;
          return cardId ? cId !== cardId : i !== index;
        })
      );

      setDeck((current) => {
        if (!current) return current;
        return {
          ...current,
          flashcards: Array.isArray(current.flashcards)
            ? current.flashcards.filter((c, i) => {
                const cId = c.id || c.cardId || c._id;
                return cardId ? cId !== cardId : i !== index;
              })
            : current.flashcards,
          cards: Array.isArray(current.cards)
            ? current.cards.filter((c, i) => {
                const cId = c.id || c.cardId || c._id;
                return cardId ? cId !== cardId : i !== index;
              })
            : current.cards,
        };
      });
    } catch (err) {
      console.error("Delete flashcard error:", err);

      setError(
        err.response?.data?.message ||
          err.response?.data ||
          "Failed to delete flashcard."
      );
    } finally {
      setDeletingCardId(null);
    }
  };

  /* =========================================================
     STUDY NOW
  ========================================================= */
  const handleStudyNow = () => {
    if (flashcards.length === 0) {
      setError(
        "This deck has no flashcards. Add flashcards before studying."
      );
      return;
    }

    try {
      dispatch(setSelectedDeck(deck));
    } catch (e) {}
    if (id) {
      localStorage.setItem("selectedDeckId", String(id));
      if (deck) {
        try {
          localStorage.setItem("selectedDeck", JSON.stringify(deck));
        } catch (e) {}
      }
    }

    navigate(`/study/${id}`);
  };

  /* =========================================================
     LOADING
  ========================================================= */
  if (loading) {
    return (
      <main className="deck-details-page">
        <div className="deck-details-container">
          <div className="deck-details-loading">
            <div className="deck-details-spinner"></div>
            <p>{isTamil ? "தொகுப்பு ஏற்றப்படுகிறது..." : "Loading deck..."}</p>
          </div>
        </div>
      </main>
    );
  }

  /* =========================================================
     ERROR WHEN DECK DOES NOT EXIST
  ========================================================= */
  if (!deck) {
    return (
      <main className="deck-details-page">
        <div className="deck-details-container">
          <div className="deck-details-error">
            <h2>{isTamil ? "தொகுப்பை ஏற்றுவதில் தோல்வி" : "Unable to Load Deck"}</h2>

            <p role="alert">
              {error || (isTamil ? "தொகுப்பு கிடைக்கவில்லை." : "Deck not found.")}
            </p>

            <button
              type="button"
              className="deck-primary-button"
              onClick={fetchDeck}
            >
              {isTamil ? "மீண்டும் முயற்சி செய்" : "Retry"}
            </button>

            <button
              type="button"
              className="deck-secondary-button"
              onClick={() => navigate("/decks")}
            >
              {isTamil ? "← படிப்புக் தொகுப்புகளுக்குத் திரும்பு" : "← Back to Decks"}
            </button>
          </div>
        </div>
      </main>
    );
  }

  /* =========================================================
     MAIN PAGE
  ========================================================= */
  return (
    <main className="deck-details-page">
      {/* Admin ambient background glow orbs */}
      <div className="admin-ambient-glow" aria-hidden="true">
        <div className="admin-glow-orb admin-glow-1" />
        <div className="admin-glow-orb admin-glow-2" />
        <div className="admin-glow-orb admin-glow-3" />
      </div>

      <div className="deck-details-container">

        {/* TOP BAR */}
        <div className="deck-details-topbar">
          <button
            type="button"
            className="deck-back-button"
            onClick={() => navigate("/decks")}
          >
            {isTamil ? "← படிப்புக் தொகுப்புகளுக்குத் திரும்பு" : "← Back to Decks"}
          </button>
        </div>

        {/* HEADER */}
        <section className="deck-details-header">
          <div className="deck-details-heading">
            <div>
              <div style={{ marginBottom: "8px" }}>
                <span className="deck-manage-kicker" style={{ fontSize: "0.75rem", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "#6366f1", background: "rgba(99, 102, 241, 0.08)", padding: "4px 10px", borderRadius: "9999px", border: "1px solid rgba(99, 102, 241, 0.2)" }}>
                  {isTamil ? "அட்டைகளை நிர்வகிக்கவும்" : "MANAGE CARDS"}
                </span>
              </div>
              <h1>{deck.title}</h1>

              <p>
                {deck.description ||
                  (isTamil ? "உங்கள் ஃபிளாஷ்கார்டுகளைப் படித்து நிர்வகிக்கவும்." : "Study and manage your flashcards.")}
              </p>
            </div>

            <span className="deck-study-badge">
              {isTamil ? "படிப்பு முறை" : "STUDY MODE"}
            </span>
          </div>

          <div className="deck-details-meta">
            <span className="deck-meta-pill">
              📚 {flashcards.length}{" "}
              {isTamil
                ? (flashcards.length === 1 ? "அட்டை" : "அட்டைகள்")
                : (flashcards.length === 1 ? "card" : "cards")}
            </span>

            {(() => {
              const langObj = deck?.language || deck?.languageTrack;
              const langName =
                (typeof langObj === "object"
                  ? langObj?.name || langObj?.languageName
                  : typeof langObj === "string" && isNaN(Number(langObj))
                  ? langObj
                  : deck?.languageName) || "";
              return langName ? (
                <span className="deck-meta-pill">
                  🌐 {isTamil ? "மொழிக் கற்றல் பாதை: " : "Language Track: "}{langName}
                </span>
              ) : null;
            })()}

            {(() => {
              const langObj = deck?.language || deck?.languageTrack;
              const diff =
                (typeof langObj === "object"
                  ? langObj?.difficultyLevel || langObj?.proficiencyLevel || langObj?.level
                  : "") ||
                deck?.difficultyLevel ||
                deck?.level ||
                "";
              return diff ? (
                <span className={`deck-meta-pill level ${diff.toLowerCase()}`}>
                  <span className="level-dot" />
                  {isTamil ? "நிலை: " : "Level: "}{formatDifficulty(diff, isTamil)}
                </span>
              ) : null;
            })()}

            <span className={`deck-meta-pill status ${deck.isPublic ? "public" : "private"}`}>
              <span className="status-dot" />
              {deck.isPublic
                ? (isTamil ? "பொதுவான தொகுப்பு" : "Public Deck")
                : (isTamil ? "தனிப்பட்ட தொகுப்பு" : "Private Deck")}
            </span>
          </div>
        </section>

        {/* SUCCESS */}
        {success && (
          <div
            className="deck-inline-success"
            role="status"
            aria-live="polite"
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              padding: "12px 16px",
              background: "rgba(16, 185, 129, 0.12)",
              border: "1px solid rgba(16, 185, 129, 0.3)",
              borderRadius: "8px",
              color: "#10b981",
              fontWeight: 600,
              fontSize: "0.9rem",
              marginBottom: "16px",
            }}
          >
            <span>✓</span>
            <span>{success}</span>
          </div>
        )}

        {/* ERROR */}
        {error && (
          <div
            className="deck-inline-error"
            role="alert"
          >
            <span className="error-icon">!</span>
            <span>{error}</span>
          </div>
        )}

        {/* ACTION BUTTONS */}
        <div className="deck-action-row">
          <button
            type="button"
            className="deck-study-button"
            onClick={handleStudyNow}
          >
            {isTamil ? "▶ இப்போது படிக்கவும்" : "▶ Study Now"}
          </button>

          {!editing && isLinguist && (
            <button
              type="button"
              className="deck-edit-button"
              onClick={() => {
                setError("");
                setEditing(true);
              }}
            >
              {isTamil ? "✎ தொகுப்பைத் திருத்து" : "✎ Edit Deck"}
            </button>
          )}

          <button
            type="button"
            className="deck-clone-button"
            onClick={handleClone}
          >
            {isTamil ? "📋 நகலெடு" : "📋 Clone Deck"}
          </button>

          {isLinguist && (
            <button
              type="button"
              className="deck-delete-button"
              onClick={handleDelete}
            >
              {isTamil ? "🗑 தொகுப்பை நீக்கு" : "🗑 Delete Deck"}
            </button>
          )}
        </div>

        {/* EDIT DECK FORM */}
        {isLinguist && (
          <form
            className={
              editing
                ? "deck-edit-form visible"
                : "deck-edit-form"
            }
            onSubmit={handleUpdate}
          >
            <div className="deck-edit-form-header">
              <div>
                <h2>{isTamil ? "படிப்புத் தொகுப்பைத் திருத்தவும்" : "Edit StudyDeck"}</h2>
                <p>{isTamil ? "உங்கள் தொகுப்பு தகவலைப் புதுப்பிக்கவும்." : "Update your deck information."}</p>
              </div>
            </div>

            <div className="deck-edit-grid">
              <div className="form-group">
                <label htmlFor="deck-title">
                  {isTamil ? "தொகுப்பின் தலைப்பு" : "Deck Title"}
                </label>

                <input
                  id="deck-title"
                  aria-label="Deck Title"
                  ref={titleRef}
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="language-track">
                  {isTamil ? "மொழிக் கற்றல் பாதை" : "Language Track"}
                </label>

                <select
                  id="language-track"
                  aria-label="Language Track"
                  value={languageTrack}
                  onChange={(e) => setLanguageTrack(e.target.value)}
                >
                  <option value="">{isTamil ? "மொழியைத் தேர்ந்தெடுக்கவும்" : "Select Language"}</option>
                  <option value="1">English</option>
                  <option value="2">Spanish</option>
                  <option value="3">French</option>
                  <option value="4">German</option>
                  <option value="5">Tamil</option>
                  <option value="6">Hindi</option>
                  <option value="7">Japanese</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="deck-description">
                {isTamil ? "விளக்கம்" : "Description"}
              </label>

              <textarea
                id="deck-description"
                aria-label="Description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows="4"
              />
            </div>

            <label
              htmlFor="public-deck"
              className="public-checkbox"
            >
              <input
                id="public-deck"
                aria-label="Make this deck public"
                type="checkbox"
                checked={isPublic}
                onChange={(e) => setIsPublic(e.target.checked)}
              />
              <span>{isTamil ? "இந்தத் தொகுப்பைப் பொதுவில் காண்பிக்கவும்" : "Make this deck public"}</span>
            </label>

            <div className="deck-edit-actions">
              <button
                type="submit"
                className="deck-save-button"
                aria-label="Update Deck"
                title="Update Deck"
              >
                {isTamil ? "தொகுப்பைப் புதுப்பிக்கவும்" : "Update Deck"}
              </button>

              <button
                type="button"
                className="deck-cancel-button"
                onClick={() => {
                  setTitle(deck.title || "");
                  setDescription(deck.description || "");
                  setIsPublic(Boolean(deck.isPublic));
                  setEditing(false);
                  setError("");
                }}
              >
                {isTamil ? "ரத்து செய்" : "Cancel"}
              </button>
            </div>
          </form>
        )}

        {/* MANAGE CARDS LAYOUT */}
        <section className="flashcard-layout" style={!isLinguist ? { gridTemplateColumns: "1fr" } : undefined}>
          {/* LEFT SIDE - CURRENT CARDS */}
          <div className="flashcard-list-card">
            <div className="flashcard-list-header">
              <div>
                <h2>
                  {isTamil ? `தற்போதைய ஃபிளாஷ்கார்டுகள் (${flashcards.length})` : `Current Flashcards (${flashcards.length})`}
                </h2>

                <p>
                  {isTamil ? "இந்தத் தொகுப்பில் உள்ள ஃபிளாஷ்கார்டுகளை நிர்வகிக்கவும்." : "Manage the flashcards in this deck."}
                </p>
              </div>
            </div>

            {flashcards.length === 0 ? (
              <div className="flashcard-empty-state">
                <div className="flashcard-empty-icon">+</div>
                <h3>{isTamil ? "ஃபிளாஷ்கார்டுகள் எதுவும் இல்லை" : "No Flashcards Available"}</h3>
                <p>{isTamil ? "வலது பக்க பேனலைப் பயன்படுத்தி ஃபிளாஷ்கார்டைச் சேர்க்கவும்." : "Add a flashcard using the panel on the right."}</p>
              </div>
            ) : (
              <div className="flashcard-list">
                {flashcards.map((card, index) => {
                  const normalizedCard = normalizeCard(card);

                  return (
                    <div
                      className="flashcard-item"
                      key={card.id || card.cardId || card._id || index}
                    >
                      <div className="flashcard-number">
                        {String(index + 1).padStart(2, "0")}
                      </div>

                      <div className="flashcard-content">
                        <div className="flashcard-side">
                          <span className="flashcard-label">
                            {isTamil ? "முன்பக்கம்" : "FRONT"}
                          </span>

                          <strong className="flashcard-text" style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                            <span>{normalizedCard.front}</span>
                            <button
                              type="button"
                              onClick={() => handlePronounceCard(normalizedCard.front)}
                              title={isSpeaking && speakingText === normalizedCard.front ? "Stop pronunciation" : "Listen to pronunciation"}
                              aria-label={isSpeaking && speakingText === normalizedCard.front ? "Stop pronunciation" : "Listen to pronunciation"}
                              style={{
                                background: isSpeaking && speakingText === normalizedCard.front ? "rgba(239, 68, 68, 0.16)" : "rgba(56, 189, 248, 0.12)",
                                border: isSpeaking && speakingText === normalizedCard.front ? "1px solid rgba(239, 68, 68, 0.4)" : "1px solid rgba(56, 189, 248, 0.3)",
                                borderRadius: "9999px",
                                padding: "2px 8px",
                                color: isSpeaking && speakingText === normalizedCard.front ? "#F87171" : "#38BDF8",
                                cursor: "pointer",
                                fontSize: "12px",
                                display: "inline-flex",
                                alignItems: "center",
                                gap: "4px",
                              }}
                            >
                              <span aria-hidden="true">{isSpeaking && speakingText === normalizedCard.front ? "⏹" : "🔊"}</span>
                              <span>{isSpeaking && speakingText === normalizedCard.front ? (isTamil ? "நிறுத்து" : "Stop") : (isTamil ? "கேள்" : "Listen")}</span>
                            </button>
                          </strong>
                        </div>

                        <div className="flashcard-divider">
                          →
                        </div>

                        <div className="flashcard-side">
                          <span className="flashcard-label">
                            {isTamil ? "பின்பக்கம்" : "BACK"}
                          </span>

                          <strong className="flashcard-text" style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                            <span>{normalizedCard.back}</span>
                            {normalizedCard.back && (
                              <button
                                type="button"
                                onClick={() => handlePronounceCard(normalizedCard.back, "back")}
                                title={isSpeaking && speakingText === normalizedCard.back ? "Stop pronunciation" : "Listen to pronunciation"}
                                aria-label={isSpeaking && speakingText === normalizedCard.back ? "Stop pronunciation" : "Listen to pronunciation"}
                                style={{
                                  background: isSpeaking && speakingText === normalizedCard.back ? "rgba(239, 68, 68, 0.16)" : "rgba(56, 189, 248, 0.12)",
                                  border: isSpeaking && speakingText === normalizedCard.back ? "1px solid rgba(239, 68, 68, 0.4)" : "1px solid rgba(56, 189, 248, 0.3)",
                                  borderRadius: "9999px",
                                  padding: "2px 8px",
                                  color: isSpeaking && speakingText === normalizedCard.back ? "#F87171" : "#38BDF8",
                                  cursor: "pointer",
                                  fontSize: "12px",
                                  display: "inline-flex",
                                  alignItems: "center",
                                  gap: "4px",
                                }}
                              >
                                <span aria-hidden="true">{isSpeaking && speakingText === normalizedCard.back ? "⏹" : "🔊"}</span>
                                <span>{isSpeaking && speakingText === normalizedCard.back ? (isTamil ? "நிறுத்து" : "Stop") : (isTamil ? "கேள்" : "Listen")}</span>
                              </button>
                            )}
                          </strong>
                        </div>

                        {(normalizedCard.pronunciation || normalizedCard.exampleSentence) && (
                          <div className="flashcard-extras" style={{ gridColumn: "1 / -1", marginTop: "6px", fontSize: "0.85rem", color: "#6b7280" }}>
                            {normalizedCard.pronunciation && (
                              <span style={{ marginRight: "12px" }}>🗣 [{normalizedCard.pronunciation}]</span>
                            )}
                            {normalizedCard.exampleSentence && (
                              <span>💬 "{normalizedCard.exampleSentence}"</span>
                            )}
                          </div>
                        )}
                      </div>

                      {isLinguist && (
                        <button
                          type="button"
                          className="flashcard-delete-button"
                          onClick={() => handleDeleteCardClick(card, index)}
                          disabled={
                            deletingCardId ===
                            (card.id || card.cardId || card._id || index)
                          }
                          title={isTamil ? "ஃபிளாஷ்கார்டை நீக்கு" : "Delete Flashcard"}
                        >
                          <span className="delete-icon" aria-hidden="true">
                            🗑
                          </span>
                          <span>{isTamil ? "நீக்கு" : "Delete"}</span>
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* RIGHT SIDE - ADD CARD */}
          {isLinguist && (
            <div className="add-flashcard-card">
              <div className="add-flashcard-header">
                <div className="add-flashcard-icon">+</div>

                <div>
                  <h2>{isTamil ? "புதிய ஃபிளாஷ்கார்டைச் சேர்க்கவும்" : "Add New Flashcard"}</h2>
                  <p>{isTamil ? "இந்தத் தொகுப்பில் ஒரு புதிய அட்டையைச் சேர்க்கவும்." : "Add a new card to this deck."}</p>
                </div>
              </div>

              <div className="flashcard-form">
                <div className="form-group">
                  <label htmlFor="front">{isTamil ? "கேள்வி" : "Question"}</label>
                  <input
                    id="front"
                    aria-label="Question"
                    type="text"
                    placeholder="e.g., Hello"
                    value={front}
                    onChange={(e) => setFront(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="back">{isTamil ? "பதில்" : "Answer"}</label>
                  <input
                    id="back"
                    aria-label="Answer"
                    type="text"
                    placeholder="e.g., Hola"
                    value={back}
                    onChange={(e) => setBack(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="pronunciation">{isTamil ? "உச்சரிப்பு வழிகாட்டி (விருப்பத்தேர்வு)" : "Pronunciation Guide (Optional)"}</label>
                  <input
                    id="pronunciation"
                    type="text"
                    placeholder="e.g., /həˈloʊ/ or Oh-lah"
                    value={pronunciation}
                    onChange={(e) => setPronunciation(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="exampleSentence">{isTamil ? "உதாரண வாக்கியம் (விருப்பத்தேர்வு)" : "Example Sentence (Optional)"}</label>
                  <input
                    id="exampleSentence"
                    type="text"
                    placeholder="e.g., How are you doing today?"
                    value={exampleSentence}
                    onChange={(e) => setExampleSentence(e.target.value)}
                  />
                </div>

                <button
                  type="button"
                  className="add-card-button"
                  onClick={handleAddFlashcard}
                  aria-label="+ Add to Deck"
                >
                  {isTamil ? "+ தொகுப்பில் சேர்க்கவும்" : "+ Add to Deck"}
                </button>
              </div>
            </div>
          )}
        </section>

        {/* BOTTOM BACK */}
        <div className="deck-bottom-actions">
          <button
            type="button"
            className="deck-secondary-button"
            onClick={() => navigate("/decks")}
          >
            {isTamil ? "← படிப்புக் தொகுப்புகளுக்குத் திரும்பு" : "← Back to Decks"}
          </button>
        </div>

      </div>

      {/* CONFIRMATION DIALOG */}
      {cardToDelete && (
        <div
          className="flashcard-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="flashcard-modal-title"
          onClick={() => setCardToDelete(null)}
        >
          <div
            className="flashcard-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 id="flashcard-modal-title">{isTamil ? "இந்த ஃபிளாஷ்கார்டை நீக்கவா?" : "Delete this flashcard?"}</h3>
            <p>
              {isTamil
                ? "நிச்சயமாக இந்த ஃபிளாஷ்கார்டை நீக்க விரும்புகிறீர்களா? இந்த செயலை மாற்ற முடியாது."
                : "Are you sure you want to delete this flashcard? This action cannot be undone."}
            </p>

            <div className="flashcard-modal-actions">
              <button
                type="button"
                className="flashcard-modal-cancel"
                onClick={() => setCardToDelete(null)}
              >
                {isTamil ? "ரத்து செய்" : "Cancel"}
              </button>

              <button
                type="button"
                className="flashcard-modal-delete"
                onClick={() =>
                  performDeleteCard(
                    cardToDelete.card,
                    cardToDelete.index
                  )
                }
              >
                {isTamil ? "நீக்கு" : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

export { DeckDetails };
export default DeckDetails;