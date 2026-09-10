import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../../services/api";

const ISO_TO_LANGUAGE = {
  ta: "Tamil",
  en: "English",
  es: "Spanish",
  fr: "French",
  de: "German",
  hi: "Hindi",
  ja: "Japanese",
  zh: "Chinese",
  it: "Italian",
  pt: "Portuguese",
  ru: "Russian",
  ar: "Arabic",
  ko: "Korean",
  nl: "Dutch",
  el: "Greek",
  tr: "Turkish",
  vi: "Vietnamese",
  pl: "Polish",
  sv: "Swedish",
};

const DEFAULT_ENGLISH_TRACKS = [
  {
    id: "default-en-beginner",
    name: "English • Beginner",
    trackName: "English • Beginner",
    languageName: "English",
    language: "English",
    isoCode: "en",
    difficultyLevel: "BEGINNER",
    description: "Learn basic English vocabulary, phrases, and everyday communication.",
    isDefault: true,
  },
  {
    id: "default-en-intermediate",
    name: "English • Intermediate",
    trackName: "English • Intermediate",
    languageName: "English",
    language: "English",
    isoCode: "en",
    difficultyLevel: "INTERMEDIATE",
    description: "Improve your English vocabulary, grammar, and everyday conversation skills.",
    isDefault: true,
  },
  {
    id: "default-en-advanced",
    name: "English • Advanced",
    trackName: "English • Advanced",
    languageName: "English",
    language: "English",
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
      const itemName = (item.name || item.trackName || item.title || "").toLowerCase();
      const itemIso = (item.isoCode || item.code || "").toLowerCase();
      const itemLevel = (item.difficultyLevel || item.proficiencyLevel || item.level || "").toLowerCase();

      if (itemIso === "en" && itemLevel === defLevel) return true;
      if (itemName.includes("english") && itemName.includes(defLevel)) return true;
      return false;
    });
  };

  const missingDefaults = DEFAULT_ENGLISH_TRACKS.filter((def) => !isDuplicate(def));
  return [...backendList, ...missingDefaults];
};

const getLanguageForTrack = (track) => {
  if (!track) return "";
  if (track.languageName && typeof track.languageName === "string") {
    return track.languageName;
  }
  if (track.language && typeof track.language === "string") {
    return track.language;
  }
  if (track.language && typeof track.language === "object" && track.language.name) {
    return track.language.name;
  }
  const iso = (track.isoCode || track.code || "").toLowerCase();
  if (iso && ISO_TO_LANGUAGE[iso]) {
    return ISO_TO_LANGUAGE[iso];
  }
  const rawName = track.languageName || track.name || track.trackName || track.title || "";
  for (const [, langName] of Object.entries(ISO_TO_LANGUAGE)) {
    if (rawName.toLowerCase().includes(langName.toLowerCase())) {
      return langName;
    }
  }
  return rawName || "Language";
};

const getTrackDisplayName = (track) => {
  if (!track) return "Track";
  const rawName = track.trackName || track.name || track.title || "";
  const rawLevel = track.difficultyLevel || track.proficiencyLevel || track.level || "";
  const level = rawLevel ? rawLevel.toLowerCase() : "";
  const lang = getLanguageForTrack(track);

  if (rawName && rawName.includes("•")) {
    return rawName;
  }
  if (rawName && level && !rawName.toLowerCase().includes(level)) {
    const formattedLevel = level.charAt(0).toUpperCase() + level.slice(1);
    return `${rawName} • ${formattedLevel}`;
  }
  if (!rawName || rawName.toLowerCase() === "language track" || rawName.toLowerCase() === "track") {
    const formattedLevel = level ? level.charAt(0).toUpperCase() + level.slice(1) : "";
    return formattedLevel ? `${lang} • ${formattedLevel}` : lang;
  }
  return rawName;
};

function CreateDeck() {
  const navigate = useNavigate();
  const { id } = useParams();

  const isEditMode = Boolean(id);
  const titleRef = useRef(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [selectedLanguage, setSelectedLanguage] = useState("");
  const [languageTrack, setLanguageTrack] = useState("");
  const [isPublic, setIsPublic] = useState(false);

  const [front, setFront] = useState("");
  const [back, setBack] = useState("");
  const [flashcards, setFlashcards] = useState([]);

  const [tracks, setTracks] = useState(DEFAULT_ENGLISH_TRACKS);
  const [loadingLanguages, setLoadingLanguages] = useState(false);
  const [languagesError, setLanguagesError] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingDeck, setLoadingDeck] = useState(false);
  const [error, setError] = useState("");

  // LOAD LANGUAGES FROM REAL API
  const fetchLanguages = async () => {
    try {
      setLoadingLanguages(true);
      setLanguagesError("");
      const response = await api.get("/languages");
      let list = [];
      if (Array.isArray(response.data)) {
        list = response.data;
      } else if (response.data && Array.isArray(response.data.languages)) {
        list = response.data.languages;
      } else if (response.data && Array.isArray(response.data.tracks)) {
        list = response.data.tracks;
      } else if (response.data && Array.isArray(response.data.content)) {
        list = response.data.content;
      } else if (response.data && Array.isArray(response.data.data)) {
        list = response.data.data;
      }

      setTracks(mergeTracks(list));
    } catch (err) {
      console.error("Failed to load languages:", err);
      setLanguagesError(
        err?.response?.data?.message || "Unable to load language tracks."
      );
      setTracks((curr) => (curr && curr.length > 0 ? curr : DEFAULT_ENGLISH_TRACKS));
    } finally {
      setLoadingLanguages(false);
    }
  };

  useEffect(() => {
    fetchLanguages();
  }, []);

  // UNIQUE LANGUAGES EXTRACTED FROM REAL TRACKS
  const uniqueLanguages = useMemo(() => {
    const set = new Set();
    tracks.forEach((t) => {
      const l = getLanguageForTrack(t);
      if (l) set.add(l);
    });
    return Array.from(set);
  }, [tracks]);

  // AUTO-SELECT LANGUAGE IF ONLY 1 EXISTS
  useEffect(() => {
    if (uniqueLanguages.length === 1 && !selectedLanguage) {
      setSelectedLanguage(uniqueLanguages[0]);
    }
  }, [uniqueLanguages, selectedLanguage]);

  // FILTERED TRACKS DEPENDING ON SELECTED LANGUAGE
  const filteredTracks = useMemo(() => {
    if (!selectedLanguage) {
      return tracks;
    }
    return tracks.filter((t) => getLanguageForTrack(t) === selectedLanguage);
  }, [tracks, selectedLanguage]);

  // SELECTED TRACK OBJECT FOR INFO CARD
  const selectedTrackObj = useMemo(() => {
    if (!languageTrack) return null;
    return tracks.find((t) => String(t.id) === String(languageTrack)) || null;
  }, [tracks, languageTrack]);

  // LOAD DECK FOR EDIT MODE
  useEffect(() => {
    if (!isEditMode) {
      return;
    }

    const loadDeck = async () => {
      try {
        setLoadingDeck(true);
        setError("");

        const response = await api.get(`/decks/${id}`);
        const deck = response.data || {};

        setTitle(deck.title || "");
        setDescription(deck.description || "");

        const trackObj = deck.languageTrack || deck.language;
        const trackId =
          trackObj?.id ??
          deck.languageTrackId ??
          deck.languageId ??
          (typeof trackObj === "string" || typeof trackObj === "number" ? trackObj : "");
        setLanguageTrack(trackId ? String(trackId) : "");

        if (trackObj && typeof trackObj === "object") {
          const lang = getLanguageForTrack(trackObj);
          if (lang) {
            setSelectedLanguage(lang);
          }
          setTracks((curr) => {
            if (curr.some((t) => String(t.id) === String(trackObj.id || trackId))) {
              return curr;
            }
            return [trackObj, ...curr];
          });
        }

        setIsPublic(Boolean(deck.isPublic));

        if (Array.isArray(deck.flashcards)) {
          setFlashcards(
            deck.flashcards.map((card) => ({
              ...card,
              front: card.front ?? card.question ?? "",
              back: card.back ?? card.answer ?? "",
            }))
          );
        }

        setTimeout(() => {
          if (titleRef.current) {
            titleRef.current.focus();
          }
        }, 0);
      } catch (err) {
        if (err.response?.status === 401) {
          localStorage.removeItem("token");
          localStorage.removeItem("langloop_token");
          localStorage.removeItem("role");
          localStorage.removeItem("langloop_role");
        }

        setError(
          err.response?.data?.message ||
            "Failed to load deck details."
        );
      } finally {
        setLoadingDeck(false);
      }
    };

    loadDeck();
  }, [id, isEditMode]);

  // SYNCHRONIZE SELECTED LANGUAGE IF TRACK IS ALREADY SELECTED (EDIT MODE)
  useEffect(() => {
    if (languageTrack && tracks.length > 0 && !selectedLanguage) {
      const matched = tracks.find((t) => String(t.id) === String(languageTrack));
      if (matched) {
        setSelectedLanguage(getLanguageForTrack(matched));
      }
    }
  }, [languageTrack, tracks, selectedLanguage]);

  // HANDLE LANGUAGE CHANGE
  const handleLanguageChange = (e) => {
    const newLang = e.target.value;
    setSelectedLanguage(newLang);
    setLanguageTrack(""); // Reset selected language track
  };

  // HANDLE TRACK CHANGE
  const handleTrackChange = (e) => {
    const trackId = e.target.value;
    setLanguageTrack(trackId);
    if (trackId) {
      const matched = tracks.find((t) => String(t.id) === String(trackId));
      if (matched) {
        setSelectedLanguage(getLanguageForTrack(matched));
      }
    }
  };

  // ADD FLASHCARD
  const handleAddFlashcard = () => {
    if (!front.trim() || !back.trim()) {
      return;
    }

    setFlashcards((current) => [
      ...current,
      {
        front: front.trim(),
        back: back.trim(),
        question: front.trim(),
        answer: back.trim(),
      },
    ]);

    setFront("");
    setBack("");
  };

  // REMOVE FLASHCARD
  const handleRemoveFlashcard = (index) => {
    setFlashcards((current) =>
      current.filter((_, i) => i !== index)
    );
  };

  // SUBMIT
  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!title.trim()) {
      setError("Deck title is required.");
      return;
    }

    if (!selectedLanguage || !languageTrack) {
      setError("Please select a language and language track.");
      return;
    }

    const payload = {
      title: title.trim(),
      description: description.trim(),
      languageTrack: languageTrack,
      isPublic: isPublic,
      flashcards: flashcards,
    };

    try {
      setLoading(true);

      if (isEditMode) {
        await api.put(`/decks/${id}`, payload);
        window.alert("StudyDeck updated successfully.");
      } else {
        const response = await api.post("/decks", payload);
        const createdDeck = response?.data;
        if (createdDeck?.id && Array.isArray(flashcards) && flashcards.length > 0) {
          for (const card of flashcards) {
            try {
              await api.post(`/decks/${createdDeck.id}/cards`, {
                question: card.front || card.question,
                answer: card.back || card.answer,
                frontText: card.front || card.question,
                backText: card.back || card.answer,
              });
            } catch (cardErr) {
              console.error("Error saving card:", cardErr);
            }
          }
        }
        window.alert("StudyDeck created successfully.");
      }

      navigate("/decks");
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("langloop_token");
        localStorage.removeItem("role");
        localStorage.removeItem("langloop_role");
      }

      setError(
        err.response?.data?.message ||
          (isEditMode
            ? "Failed to update deck."
            : "Failed to create deck.")
      );
    } finally {
      setLoading(false);
    }
  };

  // RETRY
  const handleRetry = () => {
    if (isEditMode) {
      window.location.reload();
    }
  };

  if (loadingDeck) {
    return (
      <main className="create-deck-page">
        <div className="create-deck-container">
          <div className="create-deck-loading">
            <div className="create-deck-loading-spinner" />
            <h1>Loading Deck</h1>
            <p>Please wait while we load your deck details...</p>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="create-deck-page">
      <div className="create-deck-container">

        {/* HEADER */}
        <section className="create-deck-header">
          <div className="create-deck-header-text">
            <button
              type="button"
              className="create-deck-back-button secondary-button"
              onClick={() => navigate("/decks")}
            >
              ← Back to Decks
            </button>

            <h1 className="create-deck-title">
              {isEditMode ? "Edit Deck" : "Create New Study Deck"}
            </h1>

            <p className="create-deck-subtitle">
              {isEditMode
                ? "Update your deck details and manage its flashcards."
                : "Create a personalized collection of flashcards for your language learning journey."}
            </p>
          </div>
        </section>

        {/* ERROR */}
        {error && (
          <div className="create-deck-error">
            <div className="create-deck-error-icon">!</div>

            <div>
              <strong>Something went wrong</strong>
              <p role="alert">{error}</p>
            </div>

            {isEditMode && (
              <button
                type="button"
                onClick={handleRetry}
              >
                Retry
              </button>
            )}
          </div>
        )}

        <form
          className="create-deck-form"
          onSubmit={handleSubmit}
        >

          {/* SECTION 01: BASIC INFORMATION */}
          <section className="create-deck-section">
            <div className="create-deck-section-heading">
              <div className="create-deck-section-number">
                01
              </div>

              <div>
                <h2>Deck Information</h2>
                <p>
                  Give your study deck a clear name and description.
                </p>
              </div>
            </div>

            <div className="create-deck-fields">
              <div className="create-deck-field create-deck-field-full">
                <label htmlFor="deck-title">
                  Deck Title
                </label>

                <input
                  ref={titleRef}
                  id="deck-title"
                  type="text"
                  placeholder="Enter deck title"
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  required
                />
              </div>

              <div className="create-deck-field create-deck-field-full">
                <label htmlFor="deck-description">
                  Description
                </label>

                <textarea
                  id="deck-description"
                  placeholder="Enter deck description"
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  rows="4"
                />
              </div>
            </div>
          </section>

          {/* SECTION 02: LANGUAGE & LANGUAGE TRACK */}
          <section className="create-deck-section">
            <div className="create-deck-section-heading">
              <div className="create-deck-section-number">
                02
              </div>

              <div>
                <h2>Language &amp; Language Track</h2>
                <p>
                  Select the language and learning track you want to practice.
                </p>
              </div>
            </div>

            {loadingLanguages && tracks.length === 0 ? (
              <p className="create-deck-lang-status">Loading language tracks...</p>
            ) : languagesError && tracks.length === 0 ? (
              <div className="create-deck-lang-error">
                <span>Unable to load language tracks.</span>
                <button
                  type="button"
                  className="create-deck-lang-retry"
                  onClick={fetchLanguages}
                >
                  Retry
                </button>
              </div>
            ) : tracks.length === 0 ? (
              <p className="create-deck-lang-status">No language tracks available.</p>
            ) : (
              <>
                <div className="create-deck-language-row">
                  {/* FIELD 1: LANGUAGE */}
                  <div className="create-deck-field">
                    <label htmlFor="language-select">
                      Language
                    </label>

                    <select
                      id="language-select"
                      value={selectedLanguage}
                      onChange={handleLanguageChange}
                      aria-label="Language"
                    >
                      <option value="">Select Language</option>
                      {uniqueLanguages.map((lang) => (
                        <option key={lang} value={lang}>
                          {lang}
                        </option>
                      ))}
                    </select>

                    <span className="create-deck-field-hint">Choose a language</span>
                  </div>

                  {/* FIELD 2: LANGUAGE TRACK */}
                  <div className="create-deck-field">
                    <label htmlFor="language-track">
                      Language Track
                    </label>

                    <select
                      id="language-track"
                      value={languageTrack}
                      onChange={handleTrackChange}
                      aria-label="Language Track"
                    >
                      <option value="">Select Language Track</option>
                      {filteredTracks.map((track) => (
                        <option key={track.id} value={String(track.id)}>
                          {getTrackDisplayName(track)}
                        </option>
                      ))}
                    </select>

                    <span className="create-deck-field-hint">Choose a learning track</span>
                  </div>
                </div>

                {/* TRACK INFORMATION CARD */}
                {selectedTrackObj && (
                  <div className="create-deck-track-card">
                    <div className="create-deck-track-card-header">
                      {getLanguageForTrack(selectedTrackObj) && (
                        <span className="create-deck-track-card-lang">
                          🌐 {getLanguageForTrack(selectedTrackObj)}
                        </span>
                      )}
                      {(selectedTrackObj.difficultyLevel ||
                        selectedTrackObj.proficiencyLevel ||
                        selectedTrackObj.level) && (
                        <span
                          className={`deck-level-badge ${(
                            selectedTrackObj.difficultyLevel ||
                            selectedTrackObj.proficiencyLevel ||
                            selectedTrackObj.level
                          ).toLowerCase()}`}
                        >
                          <span className="level-dot" />
                          {selectedTrackObj.difficultyLevel ||
                            selectedTrackObj.proficiencyLevel ||
                            selectedTrackObj.level}
                        </span>
                      )}
                    </div>

                    <h4 className="create-deck-track-card-title">
                      {getTrackDisplayName(selectedTrackObj)}
                    </h4>

                    {selectedTrackObj.description && (
                      <p className="create-deck-track-card-desc">
                        {selectedTrackObj.description}
                      </p>
                    )}

                    {(selectedTrackObj.isoCode || selectedTrackObj.code) && (
                      <div className="create-deck-track-card-footer">
                        <span className="create-deck-track-card-iso">
                          ISO Code: {(selectedTrackObj.isoCode || selectedTrackObj.code).toLowerCase()}
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </>
            )}
          </section>

          {/* SECTION 03: VISIBILITY */}
          <section className="create-deck-section">
            <div className="create-deck-section-heading">
              <div className="create-deck-section-number">
                03
              </div>

              <div>
                <h2>Visibility</h2>
                <p>
                  Choose whether other learners can discover this deck.
                </p>
              </div>
            </div>

            <label
              className={`create-deck-public-card ${isPublic ? "active" : ""}`}
              htmlFor="public-deck"
            >
              <div className="create-deck-checkbox-wrap">
                <input
                  id="public-deck"
                  type="checkbox"
                  checked={isPublic}
                  onChange={(event) => setIsPublic(event.target.checked)}
                />
                <span className="create-deck-custom-checkbox">✓</span>
              </div>

              <div className="create-deck-public-content">
                <strong>Make this deck public</strong>
                <span>
                  Allow other learners to discover and study this deck.
                </span>
              </div>

              <span className="create-deck-public-badge">
                {isPublic ? "PUBLIC" : "PRIVATE"}
              </span>
            </label>
          </section>

          {/* SECTION 04: FLASHCARDS */}
          <section className="create-deck-section create-deck-flashcards-section">
            <div className="create-deck-section-heading">
              <div className="create-deck-section-number">
                04
              </div>

              <div>
                <h2>Flashcards</h2>
                <p>
                  Add questions and answers to your study deck.
                </p>
              </div>
            </div>

            {/* ADD FLASHCARD */}
            <div className="create-deck-card-builder">
              <div className="create-deck-builder-header">
                <div>
                  <h3>Add a Flashcard</h3>
                  <p>Create a question and its corresponding answer.</p>
                </div>

                <span className="create-deck-card-count">
                  {flashcards.length}{" "}
                  {flashcards.length === 1 ? "card" : "cards"}
                </span>
              </div>

              <div className="create-deck-card-inputs">
                <div className="create-deck-field">
                  <label htmlFor="flashcard-front">
                    Front
                  </label>

                  <input
                    id="flashcard-front"
                    type="text"
                    placeholder="e.g., Hello"
                    value={front}
                    onChange={(event) => setFront(event.target.value)}
                  />
                </div>

                <div className="create-deck-field">
                  <label htmlFor="flashcard-back">
                    Back
                  </label>

                  <input
                    id="flashcard-back"
                    type="text"
                    placeholder="e.g., Hola"
                    value={back}
                    onChange={(event) => setBack(event.target.value)}
                  />
                </div>
              </div>

              <button
                type="button"
                className="create-deck-add-card-button"
                onClick={handleAddFlashcard}
              >
                + Add Flashcard
              </button>
            </div>

            {/* ADDED FLASHCARDS */}
            {flashcards.length > 0 && (
              <div className="create-deck-added-cards">
                <div className="create-deck-added-header">
                  <div>
                    <h3>Added Flashcards</h3>
                    <p>Review the cards before saving your deck.</p>
                  </div>

                  <span className="create-deck-total-count">{flashcards.length} total</span>
                </div>

                <div className="create-deck-card-list">
                  {flashcards.map((card, index) => (
                    <article
                      className="create-deck-flashcard-item"
                      key={index}
                    >
                      <div className="create-deck-flashcard-index">
                        {String(index + 1).padStart(2, "0")}
                      </div>

                      <div className="create-deck-flashcard-content">
                        <div className="create-deck-flashcard-column">
                          <span className="flashcard-col-label">Front</span>
                          <strong className="flashcard-col-text">
                            {card.front ?? card.question ?? ""}
                          </strong>
                        </div>

                        <div className="create-deck-flashcard-divider" />

                        <div className="create-deck-flashcard-column">
                          <span className="flashcard-col-label">Back</span>
                          <strong className="flashcard-col-text">
                            {card.back ?? card.answer ?? ""}
                          </strong>
                        </div>
                      </div>

                      <button
                        type="button"
                        className="create-deck-remove-button"
                        onClick={() => handleRemoveFlashcard(index)}
                        aria-label={`Remove flashcard ${index + 1}`}
                      >
                        Remove
                      </button>
                    </article>
                  ))}
                </div>
              </div>
            )}
          </section>

          {/* ACTIONS */}
          <section className="create-deck-actions">
            <div className="create-deck-actions-info">
              <span>✓</span>
              <p>
                {isEditMode
                  ? "Your changes will be saved to this deck."
                  : "Your deck will be added to My Study Decks."}
              </p>
            </div>

            <div className="create-deck-action-buttons">
              <button
                type="button"
                className="create-deck-cancel-button secondary-button"
                onClick={() => navigate("/decks")}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="create-deck-submit-button dashboard-primary-button"
                disabled={loading}
              >
                {loading
                  ? "Saving..."
                  : isEditMode
                  ? "Update Deck"
                  : "Create Deck"}
              </button>
            </div>
          </section>

        </form>
      </div>
    </main>
  );
}

export default CreateDeck;