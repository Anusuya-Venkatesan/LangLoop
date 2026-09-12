import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import api from "../../services/api";
import { setSelectedDeck, setDecks as setDecksAction, removeDeck } from "../../store/slices/deckSlice";
import { useLanguage, formatDifficulty } from "../../utils/translations";
import "../dashboard/MyDecks.css";

function DeckList() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { isTamil, t } = useLanguage();

  const authUser = useSelector((state) => state.auth?.user);
  const reduxDecks = useSelector((state) => {
    if (Array.isArray(state.decks?.items) && state.decks.items.length > 0) {
      return state.decks.items;
    }
    if (Array.isArray(state.deck?.decks) && state.deck.decks.length > 0) {
      return state.deck.decks;
    }
    if (Array.isArray(state.decks?.decks) && state.decks.decks.length > 0) {
      return state.decks.decks;
    }
    if (Array.isArray(state.deck?.items) && state.deck.items.length > 0) {
      return state.deck.items;
    }
    return (
      state.deck?.decks ||
      state.decks?.items ||
      state.decks?.decks ||
      []
    );
  });
  const reduxLoading = useSelector(
    (state) => state.deck?.loading || state.decks?.loading || false
  );

  const [decks, setDecks] = useState(
    Array.isArray(reduxDecks) ? reduxDecks : []
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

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

  const normalizeDecks = (data) => {
    if (Array.isArray(data)) {
      return data;
    }

    if (Array.isArray(data?.decks)) {
      return data.decks;
    }

    if (Array.isArray(data?.content)) {
      return data.content;
    }

    return [];
  };

  const getCardCount = (deck) => {
    if (Array.isArray(deck?.flashcards)) {
      return deck.flashcards.length;
    }

    if (Array.isArray(deck?.cards)) {
      return deck.cards.length;
    }

    if (typeof deck?.cardCount === "number") {
      return deck.cardCount;
    }

    if (typeof deck?.flashcardCount === "number") {
      return deck.flashcardCount;
    }

    return 0;
  };

  const fetchDecks = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/decks");
      const fetchedDecks = normalizeDecks(response?.data);

      setDecks(fetchedDecks);

      try {
        dispatch(setDecksAction(fetchedDecks));
      } catch (e) {
        try {
          dispatch({
            type: "deck/setDecks",
            payload: fetchedDecks,
          });
        } catch (err) {}
      }
    } catch (err) {
      console.error("Fetch decks error:", err);

      if (err?.response?.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("langloop_token");
        localStorage.removeItem("user");
        localStorage.removeItem("username");
        localStorage.removeItem("role");
        localStorage.removeItem("langloop_role");
      }

      setError(
        err?.response?.data?.message ||
          "Failed to load decks."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDecks();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (Array.isArray(reduxDecks)) {
      setDecks(reduxDecks);
    }
  }, [reduxDecks]);

  const handleDelete = async (deckId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this deck?"
    );

    if (!confirmed) {
      return;
    }

    try {
      const response = await api.delete(`/decks/${deckId}`);

      if (response && response.status && (response.status < 200 || response.status >= 300)) {
        throw new Error(response.data?.message || response.data || "Failed to delete deck.");
      }

      window.alert("StudyDeck deleted successfully.");

      setDecks((currentDecks) =>
        currentDecks.filter(
          (deck) => String(deck.id ?? deck.deckId ?? "") !== String(deckId)
        )
      );

      try {
        dispatch(removeDeck(deckId));
      } catch (e) {}
    } catch (err) {
      console.error("Delete deck error:", err);

      window.alert(
        err?.response?.data?.message ||
          err?.response?.data ||
          err?.message ||
          "Failed to delete deck."
      );
    }
  };

  const handleClone = async (deckId) => {
    try {
      await api.post(`/decks/${deckId}/clone`);
      window.alert("StudyDeck cloned successfully.");
      fetchDecks();
    } catch (err) {
      console.error("Clone deck error:", err);
      window.alert(
        err?.response?.data?.message ||
          "Failed to clone deck."
      );
    }
  };

  const handleStudyNow = (deck) => {
    try {
      dispatch(setSelectedDeck(deck));
    } catch (e) {}
    if (deck?.id) {
      localStorage.setItem("selectedDeckId", String(deck.id));
      try {
        localStorage.setItem("selectedDeck", JSON.stringify(deck));
      } catch (e) {}
    }
    navigate(`/study/${deck.id}`);
  };

  const visibleDecks = decks;

  if ((loading || reduxLoading) && visibleDecks.length === 0) {
    return (
      <main className="deck-list-page">
        <div className="deck-list-container">
          <div className="deck-loading-state">
            <div className="deck-loading-spinner" />
            <p>{t.decksLoading}</p>
          </div>
        </div>
      </main>
    );
  }

  if (error && visibleDecks.length === 0) {
    return (
      <main className="deck-list-page">
        <div className="deck-list-container">
          <div className="deck-error-state">
            <h2>{t.decksErrorTitle}</h2>
            <p role="alert">{error}</p>

            <button
              type="button"
              onClick={fetchDecks}
              className="retry-button"
            >
              {t.decksRetry}
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="deck-list-page">
      <div className="deck-list-container">

        {/* HEADER */}
        <section className="deck-list-header">
          <div className="deck-list-header-text">
            <h1>{t.decksTitle}</h1>
            <p>{t.decksSubtitle}</p>
          </div>

          {isLinguist && (
            <button
              type="button"
              className="create-deck-button"
              onClick={() => navigate("/decks/create")}
              aria-label="+ Create New Deck"
            >
              {t.decksCreateBtn}
            </button>
          )}
        </section>

        {/* EMPTY STATE */}
        {visibleDecks.length === 0 ? (
          <section className="deck-empty-state">
            <div className="deck-empty-icon" aria-hidden="true">
              📚
            </div>

            <h2>{t.decksEmptyTitle}</h2>

            <p className="deck-empty-lead">{isTamil ? "படிப்புக் தொகுப்புகள் எதுவும் இல்லை" : "No Decks Found"}</p>

            <p>
              {isTamil ? "கற்கத் தொடங்க ஒரு தொகுப்பை உருவாக்கவும்." : "Create a deck to start learning."}
            </p>

            {isLinguist && (
              <button
                type="button"
                className="create-first-deck-button"
                onClick={() => navigate("/decks/create")}
                aria-label="Create Your First Deck"
              >
                {t.decksCreateFirst}
              </button>
            )}
          </section>
        ) : (
          /* DECK GRID */
          <section className="deck-grid">
            {visibleDecks.map((deck, index) => {
              const cardCount = getCardCount(deck);

              const isDeckPublic =
                deck.isPublic !== undefined
                  ? Boolean(deck.isPublic)
                  : deck.public !== undefined
                  ? Boolean(deck.public)
                  : String(deck.visibility).toUpperCase() === "PUBLIC";

              const langObj = deck.language || deck.languageTrack;
              const langName =
                typeof langObj === "object"
                  ? langObj?.name || langObj?.languageName
                  : typeof langObj === "string" && isNaN(Number(langObj))
                  ? langObj
                  : deck.languageName || "";

              const rawLevel =
                (typeof langObj === "object"
                  ? langObj?.difficultyLevel || langObj?.proficiencyLevel || langObj?.level
                  : "") ||
                deck.difficultyLevel ||
                deck.level ||
                "";
              const level = rawLevel ? rawLevel.toLowerCase() : "";

              return (
                <article
                  key={deck.id || index}
                  className="deck-card"
                  style={{ animationDelay: `${index * 60}ms` }}
                >
                  {/* CARD TOP */}
                  <div className="deck-card-header">
                    <div className="deck-card-header-left">
                      <span className="deck-card-top-icon" aria-hidden="true">
                        📚
                      </span>
                      <h2 className="deck-card-title">
                        {deck.title || "Untitled Deck"}
                      </h2>
                    </div>

                    <span
                      className={`public-badge ${
                        isDeckPublic ? "public" : "private"
                      }`}
                    >
                      {isDeckPublic ? (isTamil ? "பொது" : "PUBLIC") : (isTamil ? "தனிப்பட்டது" : "PRIVATE")}
                    </span>
                  </div>

                  {/* CARD BODY */}
                  <div className="deck-card-body">
                    <p className="deck-description">
                      {deck.description || (isTamil ? "விளக்கம் வழங்கப்படவில்லை." : "No description provided.")}
                    </p>

                    {(langName || level) && (
                      <div className="deck-associated-track">
                        {langName && (
                          <div className="deck-track-row">
                            <span className="deck-track-label">
                              {t.decksLanguageTrackLabel}
                            </span>
                            <span className="deck-track-value">
                              🌐 {langName}
                            </span>
                          </div>
                        )}
                        {level && (
                          <div className="deck-track-row">
                            <span className="deck-track-label">{t.decksLevelLabel}</span>
                            <span className={`deck-level-badge ${level}`}>
                              <span className="level-dot" />
                              {formatDifficulty(level, isTamil)}
                            </span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* METADATA */}
                  <div className="deck-card-meta">
                    <span className="deck-card-count-badge">
                      📚 {t.decksCardCount(cardCount)}
                    </span>

                    {langName && (
                      <span className="deck-meta-chip">
                        🌐 {langName}
                      </span>
                    )}

                    {level && (
                      <span className={`deck-level-badge ${level}`}>
                        <span className="level-dot" />
                        {formatDifficulty(level, isTamil)}
                      </span>
                    )}

                    <span
                      className={`deck-visibility-badge ${
                        isDeckPublic ? "public" : "private"
                      }`}
                    >
                      {isDeckPublic ? (isTamil ? "பொது" : "Public") : (isTamil ? "தனிப்பட்டது" : "Private")}
                    </span>
                  </div>

                  {/* ACTIONS */}
                  <div className="deck-card-actions">
                    <div className="deck-action-row primary-actions">
                      <button
                        type="button"
                        className="study-deck-button dashboard-primary-button"
                        onClick={() => handleStudyNow(deck)}
                        aria-label="Study Now"
                      >
                        ▶ {t.decksStudyNow}
                      </button>

                      {isLinguist && (
                        <button
                          type="button"
                          className="manage-cards-button secondary-button"
                          onClick={() => navigate(`/decks/${deck.id}`)}
                          aria-label="Manage Cards"
                        >
                          {t.decksManageCards}
                        </button>
                      )}
                    </div>

                    {isLinguist && (
                      <div className="deck-action-row admin-actions">
                        <button
                          type="button"
                          className="edit-deck-button"
                          onClick={() => navigate(`/decks/${deck.id}/edit`)}
                          aria-label="Edit"
                        >
                          {t.decksEdit}
                        </button>

                        <button
                          type="button"
                          className="delete-deck-button"
                          onClick={() => handleDelete(deck.id)}
                          aria-label="Delete"
                        >
                          {t.decksDelete}
                        </button>

                        <button
                          type="button"
                          className="clone-deck-button"
                          onClick={() => handleClone(deck.id)}
                          aria-label="Clone"
                        >
                          {t.decksClone}
                        </button>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </section>
        )}

      </div>
    </main>
  );
}

export { DeckList };
export default DeckList;