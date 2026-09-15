import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import api from "../../services/api";
import { useLanguage, formatDifficulty } from "../../utils/translations";
import Languages from "./Languages";

const DEFAULT_ENGLISH_TRACKS = [
  {
    id: "default-en-beginner",
    name: "English • Beginner",
    languageName: "English",
    isoCode: "en",
    difficultyLevel: "BEGINNER",
    description: "Learn basic English vocabulary, phrases, and everyday communication.",
    isDefault: true,
  },
  {
    id: "default-en-intermediate",
    name: "English • Intermediate",
    languageName: "English",
    isoCode: "en",
    difficultyLevel: "INTERMEDIATE",
    description: "Improve your English vocabulary, grammar, and everyday conversation skills.",
    isDefault: true,
  },
  {
    id: "default-en-advanced",
    name: "English • Advanced",
    languageName: "English",
    isoCode: "en",
    difficultyLevel: "ADVANCED",
    description: "Develop advanced English vocabulary, fluency, and complex communication skills.",
    isDefault: true,
  },
];

const mergeTracks = (backendList) => {
  if (!Array.isArray(backendList) || backendList.length === 0) {
    return DEFAULT_ENGLISH_TRACKS;
  }

  const isDuplicate = (def) => {
    const defLevel = def.difficultyLevel.toLowerCase();
    return backendList.some((item) => {
      const itemName = (item.name || item.title || "").toLowerCase();
      const itemIso = (item.isoCode || item.code || "").toLowerCase();
      const itemLevel = (item.difficultyLevel || item.level || "").toLowerCase();

      if (itemIso === "en" && itemLevel === defLevel) return true;
      if (itemName.includes("english") && itemName.includes(defLevel)) return true;
      return false;
    });
  };

  const missingDefaults = DEFAULT_ENGLISH_TRACKS.filter((def) => !isDuplicate(def));
  return [...backendList, ...missingDefaults];
};

function LanguageTracks() {
  const navigate = useNavigate();
  const user = useSelector((state) => state.auth?.user);
  const { isTamil, t } = useLanguage();

  let storedUserRole = "";
  try {
    const parsed = JSON.parse(localStorage.getItem("user") || "{}");
    storedUserRole = parsed.role || "";
  } catch (e) {}

  const role =
    user?.role ||
    storedUserRole ||
    localStorage.getItem("role") ||
    localStorage.getItem("langloop_role") ||
    "";
  const isLinguistOrAdmin =
    String(role).toUpperCase() === "LINGUIST" ||
    String(role).toUpperCase() === "ROLE_LINGUIST" ||
    String(role).toUpperCase() === "ADMIN" ||
    String(role).toUpperCase() === "ROLE_ADMIN";

  const isAdmin =
    String(role).toUpperCase() === "ADMIN" ||
    String(role).toUpperCase() === "ROLE_ADMIN";

  const isLinguist =
    String(role).toUpperCase() === "LINGUIST" ||
    String(role).toUpperCase() === "ROLE_LINGUIST";

  const [linguistMode, setLinguistMode] = useState("learning");

  const [tracks, setTracks] = useState(DEFAULT_ENGLISH_TRACKS);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [success, setSuccess] = useState("");

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [name, setName] = useState("");
  const [isoCode, setIsoCode] = useState("");
  const [difficultyLevel, setDifficultyLevel] = useState("BEGINNER");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [assigningTrackId, setAssigningTrackId] = useState(null);
  const [linguistIdInput, setLinguistIdInput] = useState("");

  const fetchTracks = async () => {
    try {
      setError("");
      const res = await api.get("/languages");
      let list = [];
      if (Array.isArray(res.data)) {
        list = res.data;
      } else if (res.data && Array.isArray(res.data.languages)) {
        list = res.data.languages;
      } else if (res.data && Array.isArray(res.data.tracks)) {
        list = res.data.tracks;
      } else if (res.data && Array.isArray(res.data.content)) {
        list = res.data.content;
      } else if (res.data && Array.isArray(res.data.data)) {
        list = res.data.data;
      }

      setTracks(mergeTracks(list));
    } catch (err) {
      console.error("Failed to load language tracks from API:", err);
      // Retain default English tracks so page remains functional
      setTracks((curr) => (curr && curr.length > 0 ? curr : DEFAULT_ENGLISH_TRACKS));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAdmin) {
      navigate("/admin/languages", { replace: true });
    }
  }, [isAdmin, navigate]);

  useEffect(() => {
    fetchTracks();
  }, []);

  const handleCreateTrack = async (e) => {
    e.preventDefault();
    if (!name.trim() || !isoCode.trim()) {
      setActionError("Track name and ISO code are required.");
      return;
    }

    try {
      setSubmitting(true);
      setActionError("");
      await api.post("/languages", {
        name: name.trim(),
        isoCode: isoCode.trim().toLowerCase(),
        difficultyLevel,
        description: description.trim(),
      });
      setSuccess("Language track created successfully!");
      setName("");
      setIsoCode("");
      setDescription("");
      setShowCreateForm(false);
      fetchTracks();
    } catch (err) {
      console.error("Create track error:", err);
      setActionError(err?.response?.data?.message || "Failed to create language track.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleAssignLinguist = async (trackId) => {
    if (!linguistIdInput.trim()) {
      setActionError("Please enter a Linguist User ID.");
      return;
    }

    try {
      setActionError("");
      await api.post(`/languages/${trackId}/assign/${linguistIdInput.trim()}`);
      setSuccess("Linguist assigned successfully!");
      setAssigningTrackId(null);
      setLinguistIdInput("");
      fetchTracks();
    } catch (err) {
      console.error("Assign linguist error:", err);
      setActionError(err?.response?.data?.message || "Failed to assign linguist.");
    }
  };

  if (!isLinguistOrAdmin || (isLinguist && linguistMode === "learning")) {
    return <Languages onSwitchToTracks={() => setLinguistMode("tracks")} />;
  }

  return (
    <main className="deck-list-page languages-page">
      <div className="deck-list-container">

        {/* HEADER */}
        <section
          className="deck-list-header"
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-start",
          }}
        >
          {isLinguist ? (
            <button
              type="button"
              className="manage-cards-button secondary-button"
              onClick={() => setLinguistMode("learning")}
              style={{ alignSelf: "flex-start", marginBottom: "16px" }}
            >
              My language
            </button>
          ) : (
            <>
              <div className="deck-list-header-text">
                <h1>{t.tracksTitle}</h1>
                <p>{t.tracksSubtitle}</p>
              </div>

              <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", alignItems: "center" }}>
                {isLinguistOrAdmin && (
                  <button
                    type="button"
                    className="create-deck-button"
                    onClick={() => {
                      setShowCreateForm(!showCreateForm);
                      setActionError("");
                      setSuccess("");
                    }}
                    aria-label="+ Create Language Track"
                  >
                    {showCreateForm ? (isTamil ? "✕ ரத்து செய்" : "✕ Cancel") : t.tracksCreateBtn}
                  </button>
                )}

                <button
                  type="button"
                  className="manage-cards-button secondary-button"
                  onClick={() => navigate("/decks")}
                  aria-label="Back to Decks"
                >
                  {t.tracksBackToDecks}
                </button>
              </div>
            </>
          )}
        </section>

        {success && (
          <div
            className="deck-form-success"
            style={{
              marginBottom: "20px",
              padding: "12px 16px",
              borderRadius: "12px",
              background: "#ecfdf5",
              color: "#065f46",
              border: "1px solid #a7f3d0",
            }}
          >
            ✓ {success}
          </div>
        )}

        {actionError && (
          <div className="deck-form-error" style={{ marginBottom: "20px" }}>
            <span className="error-icon">!</span>
            <span>{actionError}</span>
          </div>
        )}

        {/* CREATE TRACK FORM */}
        {showCreateForm && (
          <section
            className="create-deck-section"
            style={{
              marginBottom: "30px",
              padding: "26px",
              borderRadius: "20px",
              background: "#ffffff",
              boxShadow: "0 4px 20px rgba(0,0,0,0.04)",
              border: "1px solid #e5e7eb",
            }}
          >
            <h2 style={{ marginBottom: "16px" }}>{t.tracksCreateFormTitle}</h2>
            <form onSubmit={handleCreateTrack}>
              <div className="form-group" style={{ marginBottom: "16px" }}>
                <label htmlFor="trackName">{t.tracksTrackName} *</label>
                <input
                  id="trackName"
                  type="text"
                  placeholder="e.g., Spanish for Beginners"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div style={{ display: "flex", gap: "16px", marginBottom: "16px", flexWrap: "wrap" }}>
                <div className="form-group" style={{ flex: 1, minWidth: "180px" }}>
                  <label htmlFor="isoCode">{t.tracksIsoLanguageCode} *</label>
                  <input
                    id="isoCode"
                    type="text"
                    placeholder="e.g., es, fr, de, ja"
                    value={isoCode}
                    onChange={(e) => setIsoCode(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group" style={{ flex: 1, minWidth: "180px" }}>
                  <label htmlFor="difficultyLevel">{t.tracksDifficultyLevel}</label>
                  <select
                    id="difficultyLevel"
                    value={difficultyLevel}
                    onChange={(e) => setDifficultyLevel(e.target.value)}
                    style={{ width: "100%", padding: "10px", borderRadius: "10px", border: "1px solid #d1d5db" }}
                  >
                    <option value="BEGINNER">{t.tracksBeginner}</option>
                    <option value="INTERMEDIATE">{t.tracksIntermediate}</option>
                    <option value="ADVANCED">{t.tracksAdvanced}</option>
                  </select>
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: "20px" }}>
                <label htmlFor="description">{t.tracksDescription}</label>
                <textarea
                  id="description"
                  rows="3"
                  placeholder="Describe what learners will achieve with this track..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  style={{ width: "100%", padding: "10px", borderRadius: "10px", border: "1px solid #d1d5db" }}
                />
              </div>

              <div style={{ display: "flex", gap: "12px" }}>
                <button
                  type="submit"
                  className="dashboard-primary-button"
                  disabled={submitting}
                >
                  {submitting ? t.tracksCreating : t.tracksCreateTrack}
                </button>
                <button
                  type="button"
                  className="study-nav-button secondary-button"
                  onClick={() => setShowCreateForm(false)}
                >
                  {t.tracksCancel}
                </button>
              </div>
            </form>
          </section>
        )}

        {/* LOADING STATE */}
        {loading && tracks.length === 0 ? (
          <div className="language-tracks-loading">
            <div className="deck-loading-spinner" />
            <p>{isTamil ? "மொழிக் கற்றல் பாதைகள் ஏற்றப்படுகின்றன..." : "Loading language tracks..."}</p>
          </div>
        ) : error && tracks.length === 0 ? (
          /* ERROR STATE */
          <section className="language-tracks-error-state">
            <div className="deck-empty-icon" style={{ color: "#e11d48", fontSize: "3rem", marginBottom: "12px" }}>
              ⚠️
            </div>
            <h2>{isTamil ? "மொழிக் கற்றல் பாதைகளை ஏற்றுவதில் தோல்வி" : "Unable to Load Language Tracks"}</h2>
            <p className="deck-empty-text">{error}</p>
            <button
              type="button"
              className="language-tracks-retry-button"
              onClick={fetchTracks}
            >
              {isTamil ? "மீண்டும் முயற்சி செய்" : "Retry"}
            </button>
          </section>
        ) : tracks.length === 0 ? (
          /* EMPTY STATE (ONLY IF NO TRACKS AND NO DEFAULTS) */
          <section className="deck-empty-state language-empty-state">
            <div className="deck-empty-icon" aria-hidden="true" style={{ fontSize: "3.5rem", marginBottom: "16px" }}>
              🌐
            </div>
            <h2>{t.tracksEmptyTitle}</h2>
            <p>{t.tracksEmptyDesc}</p>
            {isLinguistOrAdmin && (
              <button
                type="button"
                className="create-first-deck-button"
                onClick={() => setShowCreateForm(true)}
              >
                {t.tracksCreateBtn}
              </button>
            )}
          </section>
        ) : (
          /* LANGUAGE TRACKS GRID */
          <section className="language-tracks-grid deck-grid">
            {tracks.map((track, index) => {
              const rawName = track.name || track.languageName || track.title || track.language || "";
              const rawLevel = track.difficultyLevel || track.proficiencyLevel || track.level || "";
              const level = rawLevel.toLowerCase();

              // Clean language name: "English"
              const language =
                track.languageName ||
                track.language ||
                (rawName.toLowerCase().includes("english")
                  ? "English"
                  : rawName.includes("•")
                  ? rawName.split("•")[0].trim()
                  : "English");

              // Display Title: "English • Beginner", "English • Intermediate", "English • Advanced"
              let trackTitle = rawName;
              if (!trackTitle || trackTitle.toLowerCase() === "language track") {
                trackTitle = level
                  ? `${language} • ${level.charAt(0).toUpperCase() + level.slice(1)}`
                  : language;
              } else if (!trackTitle.includes("•") && level) {
                const formattedLevel = level.charAt(0).toUpperCase() + level.slice(1);
                if (!trackTitle.toLowerCase().includes(level)) {
                  trackTitle = `${trackTitle} • ${formattedLevel}`;
                }
              }

              // ISO code (uppercase EN)
              const iso = track.isoCode || track.code || "en";

              // Optional details from backend
              const creator = track.linguist || track.user || track.creator;
              const creatorName = creator?.fullName || creator?.username || creator?.name;
              const deckCount =
                Array.isArray(track.decks)
                  ? track.decks.length
                  : typeof track.deckCount === "number"
                  ? track.deckCount
                  : typeof track.decksCount === "number"
                  ? track.decksCount
                  : null;
              const formattedDate = track.createdAt
                ? new Date(track.createdAt).toLocaleDateString()
                : null;

              return (
                <article
                  key={track.id || `${trackTitle}-${index}`}
                  className="language-track-card deck-card"
                  style={{ animationDelay: `${index * 60}ms` }}
                >
                  {/* CARD HEADER */}
                  <div className="language-track-card-header">
                    <div className="language-track-header-left">
                      <div className="language-track-icon-badge">
                        <span className="language-track-icon-symbol" aria-hidden="true">🌐</span>
                      </div>
                      <div className="language-track-name-group">
                        <span className="language-track-lang-label">{language}</span>
                        <h2 className="language-track-title">{trackTitle}</h2>
                      </div>
                    </div>

                    {level && (
                      <span className={`deck-level-badge ${level}`}>
                        <span className="level-dot" />
                        {formatDifficulty(level, isTamil)}
                      </span>
                    )}
                  </div>

                  {/* CARD MIDDLE / DESCRIPTION */}
                  <div className="language-track-card-middle">
                    {track.description && (
                      <p className="language-track-description deck-description">
                        {track.description}
                      </p>
                    )}
                  </div>

                  {/* CARD BOTTOM / META */}
                  <div className="language-track-card-bottom">
                    {iso && (
                      <div className="language-track-iso-badge">
                        <span className="iso-label">{t.tracksIsoLabel}</span>
                        <span className="iso-code-tag">{iso.toUpperCase()}</span>
                      </div>
                    )}

                    {creatorName && (
                      <span className="language-track-meta-chip">
                        <span className="chip-label">{t.tracksLinguist}</span> {creatorName}
                      </span>
                    )}

                    {deckCount !== null && (
                      <span className="language-track-meta-chip">
                        📚 {t.tracksDecksCount(deckCount)}
                      </span>
                    )}

                    {formattedDate && (
                      <span className="language-track-meta-chip">
                        📅 {formattedDate}
                      </span>
                    )}
                  </div>

                  {/* CARD ACTION BUTTON */}
                  <div className="language-track-card-footer">
                    <button
                      type="button"
                      className="view-track-button dashboard-primary-button"
                      onClick={() => navigate("/decks")}
                      aria-label="View Track"
                    >
                      {t.tracksViewTrack}
                    </button>
                  </div>

                  {/* LINGUIST ASSIGNMENT (REAL BACKEND TRACKS ONLY - ADMIN ONLY) */}
                  {isAdmin && track.id && !track.isDefault && (
                    <div className="language-track-admin-actions">
                      {assigningTrackId === track.id ? (
                        <div style={{ display: "flex", gap: "8px", alignItems: "center", marginTop: "10px" }}>
                          <input
                            type="number"
                            placeholder="Linguist User ID"
                            value={linguistIdInput}
                            onChange={(e) => setLinguistIdInput(e.target.value)}
                            style={{ flex: 1, padding: "6px 10px", borderRadius: "8px", border: "1px solid #d1d5db" }}
                          />
                          <button
                            type="button"
                            className="dashboard-primary-button"
                            style={{ padding: "6px 12px", fontSize: "0.85rem" }}
                            onClick={() => handleAssignLinguist(track.id)}
                          >
                            {t.tracksAssign}
                          </button>
                          <button
                            type="button"
                            className="study-nav-button secondary-button"
                            style={{ padding: "6px 8px" }}
                            onClick={() => setAssigningTrackId(null)}
                          >
                            ✕
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          className="manage-cards-button secondary-button"
                          style={{ width: "100%", textAlign: "center", fontSize: "0.85rem", marginTop: "10px" }}
                          onClick={() => {
                            setAssigningTrackId(track.id);
                            setLinguistIdInput("");
                          }}
                        >
                          ⚙ {t.tracksAssignLinguist}
                        </button>
                      )}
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

export default LanguageTracks;
