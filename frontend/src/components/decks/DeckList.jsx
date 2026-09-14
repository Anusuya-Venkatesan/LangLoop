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
  const { isTamil, t, languageCode } = useLanguage();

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
  const [retentionMetrics, setRetentionMetrics] = useState([]);
  const [selectedLanguageFilter, setSelectedLanguageFilter] = useState("ALL");
  const [enrolledLanguages, setEnrolledLanguages] = useState([]);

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

  const getDeckProgress = (deck) => {
    const cards = deck?.flashcards || deck?.cards || [];
    const totalCards = cards.length || deck?.flashcardCount || deck?.cardCount || 0;
    if (totalCards === 0 || !Array.isArray(retentionMetrics) || retentionMetrics.length === 0) {
      return null;
    }
    const cardIdSet = new Set(cards.map((c) => c?.id).filter(Boolean));
    if (cardIdSet.size === 0) return null;

    let mastered = 0;
    let learning = 0;
    retentionMetrics.forEach((m) => {
      const cid = m?.flashcard?.id || m?.flashcardId;
      if (cid && cardIdSet.has(cid)) {
        const lvl = (m.masteryLevel || "").toUpperCase();
        const sc = m.retentionScore || 0;
        if (lvl === "MASTERED" || sc >= 80) mastered++;
        else if (lvl === "LEARNING" || sc > 0 || m.repetitionCount > 0) learning++;
      }
    });

    if (mastered === 0 && learning === 0) return null;
    return Math.min(100, Math.round(((mastered + learning) / totalCards) * 100));
  };

  const fetchDecks = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/decks");
      const fetchedDecks = normalizeDecks(response?.data);

      setDecks(fetchedDecks);

      try {
        const retRes = await api.get("/retention");
        if (Array.isArray(retRes?.data)) {
          setRetentionMetrics(retRes.data);
        }
      } catch (e) {}

      try {
        const elRes = await api.get("/languages/enrolled").catch(() => api.get("/languages/my"));
        if (Array.isArray(elRes?.data) && elRes.data.length > 0) {
          setEnrolledLanguages(elRes.data);
        } else {
          let savedLangs = [];
          try {
            const raw = localStorage.getItem("langloop_enrolled_languages");
            if (raw) savedLangs = JSON.parse(raw);
          } catch (e) {}
          if (savedLangs.length > 0) {
            setEnrolledLanguages(savedLangs);
          }
        }
      } catch (e) {}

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

  const visibleDecks = React.useMemo(() => {
    if (selectedLanguageFilter === "ALL") return decks;
    return decks.filter((d) => {
      const dLang = d.language?.languageName || d.language?.name || d.languageName || "";
      return dLang.toLowerCase() === selectedLanguageFilter.toLowerCase();
    });
  }, [decks, selectedLanguageFilter]);

  if ((loading || reduxLoading) && visibleDecks.length === 0) {
    return (
      <main className="deck-list-page my-decks-page-bg admin-dashboard-container">
        {/* Background Ambient Glow Lights */}
        <div className="admin-ambient-glow admin-glow-1" aria-hidden="true" />
        <div className="admin-ambient-glow admin-glow-2" aria-hidden="true" />
        <div className="admin-ambient-glow admin-glow-3" aria-hidden="true" />
        <div className="deck-list-container">
          <section className="my-decks-header-wrap deck-list-header">
            <div className="my-decks-header-top deck-list-header-text">
              <div>
                <h1 className="my-decks-title">{t.decksTitle || "My Decks"}</h1>
                <p className="my-decks-subtitle">
                  {t.decksSubtitle || "Continue your language learning journey and improve your skills every day."}
                </p>
                <div className="my-decks-accent-bar" />
              </div>
            </div>
          </section>

          <div className="my-decks-cards-grid deck-grid">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="dark-glass-deck-card dark-skeleton-card deck-card" aria-hidden="true">
                <div className="skeleton-icon-shimmer" />
                <div className="skeleton-line shimmer-title" />
                <div className="skeleton-line shimmer-desc" />
                <div className="skeleton-line shimmer-desc-short" />
                <div className="skeleton-badges-shimmer">
                  <span className="skeleton-pill" />
                  <span className="skeleton-pill" />
                </div>
                <div className="skeleton-footer-shimmer">
                  <span className="skeleton-line shimmer-small" />
                  <span className="skeleton-pill shimmer-btn" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    );
  }

  if (error && visibleDecks.length === 0) {
    return (
      <main className="deck-list-page my-decks-page-bg">
        <div className="deck-list-container">
          <section className="my-decks-header-wrap deck-list-header">
            <div className="my-decks-header-top deck-list-header-text">
              <div>
                <h1 className="my-decks-title">{t.decksTitle || "My Decks"}</h1>
                <p className="my-decks-subtitle">
                  {t.decksSubtitle || "Continue your language learning journey and improve your skills every day."}
                </p>
                <div className="my-decks-accent-bar" />
              </div>
            </div>
          </section>

          <div className="dark-decks-error-card deck-error-state">
            <div className="error-icon-box" aria-hidden="true">⚠️</div>
            <h2 className="error-card-title">{t.decksErrorTitle || "Unable to load your decks"}</h2>
            <p className="error-card-message" role="alert">{error}</p>

            <button
              type="button"
              onClick={fetchDecks}
              className="dark-retry-btn retry-button"
            >
              {t.decksRetry || "Retry"}
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="deck-list-page my-decks-page-bg admin-dashboard-container">
      {/* Background Ambient Glow Lights */}
      <div className="admin-ambient-glow admin-glow-1" aria-hidden="true" />
      <div className="admin-ambient-glow admin-glow-2" aria-hidden="true" />
      <div className="admin-ambient-glow admin-glow-3" aria-hidden="true" />
      <div className="deck-list-container">

        {/* HEADER */}
        <section className="my-decks-header-wrap deck-list-header">
          <div className="my-decks-header-top deck-list-header-text">
            <div>
              <h1 className="my-decks-title">{t.decksTitle || "My Decks"}</h1>
              <p className="my-decks-subtitle">
                {t.decksSubtitle || "Continue your language learning journey and improve your skills every day."}
              </p>
              <div className="my-decks-accent-bar" />
            </div>

            {isLinguist && (
              <button
                type="button"
                className="create-deck-button dark-premium-action-btn"
                onClick={() => navigate("/decks/create")}
                aria-label="+ Create New Deck"
              >
                {t.decksCreateBtn || "+ Create New Deck"}
              </button>
            )}
          </div>
        </section>

        {/* Language Filter Tabs */}
        {enrolledLanguages.length > 1 && (
          <div className="my-decks-filter-bar" style={{ marginBottom: "24px" }}>
            <button
              type="button"
              className={`my-decks-filter-btn ${selectedLanguageFilter === "ALL" ? "active" : ""}`}
              onClick={() => setSelectedLanguageFilter("ALL")}
            >
              All Decks ({decks.length})
            </button>
            {enrolledLanguages.map((lang, idx) => {
              const lName = lang.languageName || lang.name || lang;
              const count = decks.filter((d) => {
                const dl = d.language?.languageName || d.language?.name || d.languageName || "";
                return dl.toLowerCase() === lName.toLowerCase();
              }).length;
              return (
                <button
                  key={idx}
                  type="button"
                  className={`my-decks-filter-btn ${selectedLanguageFilter.toLowerCase() === lName.toLowerCase() ? "active" : ""}`}
                  onClick={() => setSelectedLanguageFilter(lName)}
                >
                  {lName} ({count})
                </button>
              );
            })}
          </div>
        )}

        {/* EMPTY STATE */}
        {visibleDecks.length === 0 ? (
          <section className="deck-empty-state dark-decks-empty-state">
            <div className="empty-state-icon-box" aria-hidden="true">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
              </svg>
            </div>

            <h2 className="empty-state-title">
              {t.decksEmptyLead || "No Decks Found"}
            </h2>

            <p className="empty-state-text">
              {t.decksEmptyDesc || "Your learning decks will appear here when they are available."}
            </p>

            {isLinguist && (
              <button
                type="button"
                className="create-first-deck-button dark-premium-action-btn"
                style={{ marginTop: "20px" }}
                onClick={() => navigate("/decks/create")}
                aria-label="Create Your First Deck"
              >
                {t.decksCreateFirst || "+ Create First Deck"}
              </button>
            )}
          </section>
        ) : (
          /* DECK GRID: Desktop 3-col, Tablet 2-col, Mobile 1-col */
          <section className="my-decks-cards-grid deck-grid">
            {visibleDecks.map((deck, index) => {
              const cardCount = getCardCount(deck);
              const realProgress = getDeckProgress(deck);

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
                  : deck.languageName || (isTamil ? "ஆங்கிலம்" : "English");

              const rawLevel =
                (typeof langObj === "object"
                  ? langObj?.difficultyLevel || langObj?.proficiencyLevel || langObj?.level
                  : "") ||
                deck.difficultyLevel ||
                deck.level ||
                "Beginner";
              const level = rawLevel ? rawLevel.toLowerCase() : "beginner";

              return (
                <article
                  key={deck.id || index}
                  className="dark-glass-deck-card deck-card"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  {/* Top-left Line-style Deck Icon */}
                  <div className="deck-icon-header-row">
                    <div className="deck-premium-icon-box" aria-hidden="true">
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                        <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                        <path d="M9 7h6" />
                        <path d="M9 11h6" />
                      </svg>
                    </div>

                    <span
                      className={`public-badge deck-public-pill ${
                        isDeckPublic ? "public" : "private"
                      }`}
                    >
                      {isDeckPublic ? (t.decksPublicBadge || "PUBLIC") : (t.decksPrivateBadge || "PRIVATE")}
                    </span>
                  </div>

                  {/* Deck Title */}
                  <h2 className="deck-card-title deck-title-heading">
                    {deck.title || "Untitled Deck"}
                  </h2>

                  {/* Description */}
                  <p className="deck-card-description deck-description" title={deck.description}>
                    {deck.description || "Learn everyday vocabulary and phrases."}
                  </p>

                  {/* Badges: Language + Level */}
                  <div className="deck-badges-row">
                    <span className="deck-premium-badge">{langName}</span>
                    <span className="deck-premium-badge">{formatDifficulty(level, languageCode)}</span>
                  </div>

                  {/* Real Progress (only if exists) */}
                  {realProgress !== null && realProgress > 0 && (
                    <div className="deck-premium-progress-block">
                      <div className="deck-progress-header-row">
                        <span className="deck-progress-label-text">{t.progressTitle || "Progress"}</span>
                        <span className="deck-progress-pct-text">{realProgress}%</span>
                      </div>
                      <div className="deck-premium-progress-track">
                        <div
                          className="deck-premium-progress-fill"
                          style={{ width: `${realProgress}%` }}
                        />
                      </div>
                    </div>
                  )}

                  {/* Card Footer */}
                  <div className="deck-card-premium-footer">
                    <span className="deck-card-count-text">
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <rect x="3" y="3" width="18" height="18" rx="2" />
                        <line x1="3" y1="9" x2="21" y2="9" />
                        <line x1="9" y1="21" x2="9" y2="9" />
                      </svg>
                      {cardCount} {t.decksCardCount ? t.decksCardCount(cardCount) : "Cards"}
                    </span>

                    <button
                      type="button"
                      className="deck-premium-action-btn study-deck-button"
                      onClick={() => handleStudyNow(deck)}
                      aria-label="Continue Learning"
                    >
                      <span>
                        {realProgress !== null && realProgress >= 100
                          ? (isTamil ? "மீண்டும் படிக்கவும்" : "Review Again")
                          : (t.decksStudyNow || "Study Now")}
                      </span>
                      <span className="deck-btn-arrow" aria-hidden="true">→</span>
                    </button>
                  </div>

                  {/* Linguist / Admin subtle actions */}
                  {isLinguist && (
                    <div className="deck-admin-subactions">
                      <button
                        type="button"
                        className="deck-subaction-btn manage-cards-button"
                        onClick={() => navigate(`/decks/${deck.id}`)}
                      >
                        Cards
                      </button>
                      <button
                        type="button"
                        className="deck-subaction-btn edit-deck-button"
                        onClick={() => navigate(`/decks/${deck.id}/edit`)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="deck-subaction-btn delete delete-deck-button"
                        onClick={() => handleDelete(deck.id)}
                      >
                        Delete
                      </button>
                      <button
                        type="button"
                        className="deck-subaction-btn clone-deck-button"
                        onClick={() => handleClone(deck.id)}
                      >
                        Clone
                      </button>
                    </div>
                  )}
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