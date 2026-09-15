import React, { useState, useEffect, useMemo, useRef } from "react";
import { useDispatch } from "react-redux";
import api from "../../services/api";
import {
  setDecks as setDecksAction,
  addDeck as addDeckAction,
  updateDeck as updateDeckAction,
  removeDeck as removeDeckAction,
  setSelectedDeck as setSelectedDeckAction,
} from "../../store/slices/deckSlice";
import { useLanguage } from "../../utils/translations";
import "./DeckManagement.css";

// Flag emoji lookup
const ISO_FLAG_MAP = {
  en: "🇬🇧",
  es: "🇪🇸",
  fr: "🇫🇷",
  de: "🇩🇪",
  it: "🇮🇹",
  ja: "🇯🇵",
  ta: "🇮🇳",
  zh: "🇨🇳",
  ru: "🇷🇺",
  pt: "🇵🇹",
  hi: "🇮🇳",
  ko: "🇰🇷",
  ar: "🇸🇦",
  nl: "🇳🇱",
  tr: "🇹🇷",
  el: "🇬🇷",
  sv: "🇸🇪",
  pl: "🇵🇱",
  vi: "🇻🇳",
};

function getFlag(isoCode = "", name = "") {
  const code = (isoCode || "").toLowerCase().trim();
  if (ISO_FLAG_MAP[code]) return ISO_FLAG_MAP[code];

  const n = (name || "").toLowerCase();
  if (n.includes("english")) return "🇬🇧";
  if (n.includes("french") || n.includes("français")) return "🇫🇷";
  if (n.includes("spanish") || n.includes("español")) return "🇪🇸";
  if (n.includes("german") || n.includes("deutsch")) return "🇩🇪";
  if (n.includes("italian") || n.includes("italiano")) return "🇮🇹";
  if (n.includes("japanese")) return "🇯🇵";
  if (n.includes("tamil")) return "🇮🇳";
  if (n.includes("chinese")) return "🇨🇳";
  if (n.includes("russian")) return "🇷🇺";
  if (n.includes("portuguese")) return "🇵🇹";
  if (n.includes("hindi")) return "🇮🇳";
  if (n.includes("korean")) return "🇰🇷";
  if (n.includes("arabic")) return "🇸🇦";
  return "🌐";
}

function formatDisplayDate(rawDate) {
  if (!rawDate) return "—";
  try {
    let dateObj;
    if (Array.isArray(rawDate)) {
      dateObj = new Date(rawDate[0], (rawDate[1] || 1) - 1, rawDate[2] || 1);
    } else {
      dateObj = new Date(rawDate);
    }
    if (isNaN(dateObj.getTime())) return "—";
    return dateObj.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch (e) {
    return "—";
  }
}

function getCreatorName(deck) {
  if (!deck) return "—";
  if (deck.user) {
    return deck.user.fullName || deck.user.name || deck.user.username || "—";
  }
  if (deck.creator) {
    if (typeof deck.creator === "object") {
      return deck.creator.fullName || deck.creator.name || deck.creator.username || "—";
    }
    return String(deck.creator);
  }
  if (deck.mentorName) {
    return deck.mentorName;
  }
  return "—";
}

function getCreatorInitials(deck) {
  const name = getCreatorName(deck);
  if (!name || name === "—") return "AD";
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

function getDeckLanguage(deck) {
  if (!deck) return null;
  const langObj = deck.language || deck.languageTrack;
  if (typeof langObj === "object" && langObj !== null) {
    return {
      name: langObj.languageName || langObj.name || "",
      iso: langObj.isoCode || "",
      level: langObj.proficiencyLevel || langObj.difficultyLevel || langObj.level || "",
    };
  }
  if (typeof langObj === "string" && isNaN(Number(langObj))) {
    return { name: langObj, iso: "", level: "" };
  }
  if (deck.languageName) {
    return { name: deck.languageName, iso: "", level: deck.difficultyLevel || deck.level || "" };
  }
  return null;
}

function getFlashcardCount(deck) {
  if (!deck) return 0;
  if (Array.isArray(deck.flashcards)) return deck.flashcards.length;
  if (Array.isArray(deck.cards)) return deck.cards.length;
  if (typeof deck.flashcardCount === "number") return deck.flashcardCount;
  if (typeof deck.cardCount === "number") return deck.cardCount;
  return 0;
}

function getVisibility(deck) {
  if (!deck) return "PUBLIC";
  if (deck.visibility) return deck.visibility.toUpperCase();
  if (deck.isPublic !== undefined) return deck.isPublic ? "PUBLIC" : "PRIVATE";
  if (deck.public !== undefined) return deck.public ? "PUBLIC" : "PRIVATE";
  return "PUBLIC";
}

export default function DeckManagement({
  initialDecks = null,
  initialLanguages = null,
  onRefreshParent = null,
}) {
  const dispatch = useDispatch();
  const { isTamil } = useLanguage();

  // Core Data State
  const [decks, setDecks] = useState(Array.isArray(initialDecks) ? initialDecks : []);
  const [languages, setLanguages] = useState(Array.isArray(initialLanguages) ? initialLanguages : []);
  const [loading, setLoading] = useState(!initialDecks);
  const [fetchError, setFetchError] = useState("");

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState("");
  const [languageFilter, setLanguageFilter] = useState("ALL");
  const [visibilityFilter, setVisibilityFilter] = useState("ALL");
  const [sortBy, setSortBy] = useState("newest"); // newest, updated, az, cards
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(10);

  // Active Dropdown Menu
  const [activeMenuDeckId, setActiveMenuDeckId] = useState(null);

  // Details Drawer State
  const [selectedDeck, setSelectedDeck] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Flashcards Inspection State
  const [flashcardsDrawerOpen, setFlashcardsDrawerOpen] = useState(false);
  const [inspectingDeck, setInspectingDeck] = useState(null);
  const [inspectingCards, setInspectingCards] = useState([]);
  const [loadingCards, setLoadingCards] = useState(false);
  const [selectedFlashcard, setSelectedFlashcard] = useState(null);

  // Edit Deck Modal State
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingDeck, setEditingDeck] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editVisibility, setEditVisibility] = useState("PUBLIC");
  const [editLanguageTrackId, setEditLanguageTrackId] = useState("");
  const [editSubmitting, setEditSubmitting] = useState(false);

  // Delete Deck Modal State
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deletingDeck, setDeletingDeck] = useState(null);
  const [deleteSubmitting, setDeleteSubmitting] = useState(false);

  // Create Deck Modal State
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [newVisibility, setNewVisibility] = useState("PUBLIC");
  const [newLanguageTrackId, setNewLanguageTrackId] = useState("");
  const [newCardFront, setNewCardFront] = useState("");
  const [newCardBack, setNewCardBack] = useState("");
  const [createSubmitting, setCreateSubmitting] = useState(false);

  // Toast Notification
  const [toast, setToast] = useState(null); // { type: 'success' | 'error' | 'info', message: '' }
  const toastTimeoutRef = useRef(null);

  const showToast = (message, type = "success") => {
    if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
    setToast({ message, type });
    toastTimeoutRef.current = setTimeout(() => {
      setToast(null);
    }, 4000);
  };

  // Synchronize when initialDecks changes from parent
  useEffect(() => {
    if (Array.isArray(initialDecks)) {
      setDecks(initialDecks);
      setLoading(false);
    }
  }, [initialDecks]);

  useEffect(() => {
    if (Array.isArray(initialLanguages)) {
      setLanguages(initialLanguages);
    }
  }, [initialLanguages]);

  // Load Decks & Languages from API if not provided
  const loadDecksData = async () => {
    setLoading(true);
    setFetchError("");

    try {
      const [deckRes, langRes] = await Promise.all([
        api.get("/decks").catch(() => ({ data: [] })),
        languages.length === 0 ? api.get("/languages").catch(() => ({ data: [] })) : Promise.resolve({ data: languages }),
      ]);

      const fetchedDecks = Array.isArray(deckRes.data)
        ? deckRes.data
        : deckRes.data?.decks || [];
      setDecks(fetchedDecks);

      if (languages.length === 0) {
        const fetchedLangs = Array.isArray(langRes.data)
          ? langRes.data
          : langRes.data?.languages || [];
        setLanguages(fetchedLangs);
      }

      try {
        dispatch(setDecksAction(fetchedDecks));
      } catch (e) {}
    } catch (err) {
      console.error("Failed to load decks:", err);
      setFetchError("Unable to retrieve study decks. Please check your network or try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!initialDecks) {
      loadDecksData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Close menus on outside click or ESC key
  useEffect(() => {
    const handleGlobalClick = (e) => {
      if (!e.target.closest(".deck-action-cell")) {
        setActiveMenuDeckId(null);
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setActiveMenuDeckId(null);
        if (selectedFlashcard) setSelectedFlashcard(null);
        else if (flashcardsDrawerOpen) setFlashcardsDrawerOpen(false);
        else if (showDeleteModal) setShowDeleteModal(false);
        else if (showEditModal) setShowEditModal(false);
        else if (showCreateModal) setShowCreateModal(false);
        else if (drawerOpen) setDrawerOpen(false);
      }
    };

    document.addEventListener("mousedown", handleGlobalClick);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleGlobalClick);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [
    selectedFlashcard,
    flashcardsDrawerOpen,
    showDeleteModal,
    showEditModal,
    showCreateModal,
    drawerOpen,
  ]);

  // Available unique languages from existing decks & tracks
  const availableLanguagesList = useMemo(() => {
    const names = new Set();
    languages.forEach((l) => {
      const n = l.languageName || l.name;
      if (n) names.add(n);
    });
    decks.forEach((d) => {
      const l = getDeckLanguage(d);
      if (l && l.name) names.add(l.name);
    });
    return Array.from(names).sort();
  }, [languages, decks]);

  // Statistics Calculation (Real Data from existing API)
  const totalDecksCount = decks.length;
  const publicDecksCount = useMemo(
    () => decks.filter((d) => getVisibility(d) === "PUBLIC").length,
    [decks]
  );
  const privateDecksCount = useMemo(
    () => decks.filter((d) => getVisibility(d) === "PRIVATE").length,
    [decks]
  );
  const totalFlashcardsCount = useMemo(
    () => decks.reduce((sum, d) => sum + getFlashcardCount(d), 0),
    [decks]
  );

  // Animated Statistics Count-up
  const [animatedStats, setAnimatedStats] = useState({
    total: 0,
    public: 0,
    private: 0,
    flashcards: 0,
  });

  useEffect(() => {
    if (loading) return;

    const start = performance.now();
    const duration = 800;

    const animate = (time) => {
      const elapsed = time - start;
      const progress = Math.min(elapsed / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 3);

      setAnimatedStats({
        total: Math.round(ease * totalDecksCount),
        public: Math.round(ease * publicDecksCount),
        private: Math.round(ease * privateDecksCount),
        flashcards: Math.round(ease * totalFlashcardsCount),
      });

      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };

    const handle = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(handle);
  }, [loading, totalDecksCount, publicDecksCount, privateDecksCount, totalFlashcardsCount]);

  // Content Quality Calculation (Real data only)
  const qualityStats = useMemo(() => {
    if (decks.length === 0) return null;

    const decksWithCards = decks.filter((d) => getFlashcardCount(d) > 0).length;
    const completenessPct = Math.round((decksWithCards / decks.length) * 100);

    // Check if flashcards arrays are loaded
    const allLoadedCards = decks.flatMap((d) => (Array.isArray(d.flashcards) ? d.flashcards : []));

    let pronunciationPct = null;
    let exampleSentencePct = null;

    if (allLoadedCards.length > 0) {
      const withPron = allLoadedCards.filter(
        (c) => Boolean(c.pronunciationGuide || c.pronunciation)
      ).length;
      pronunciationPct = Math.round((withPron / allLoadedCards.length) * 100);

      const withEx = allLoadedCards.filter(
        (c) => Boolean(c.exampleSentence || c.example)
      ).length;
      exampleSentencePct = Math.round((withEx / allLoadedCards.length) * 100);
    }

    return {
      completenessPct,
      decksWithCards,
      totalDecks: decks.length,
      pronunciationPct,
      exampleSentencePct,
      totalLoadedCards: allLoadedCards.length,
    };
  }, [decks]);

  // Filtered & Sorted Decks
  const filteredDecks = useMemo(() => {
    let list = [...decks];

    // 1. Search Query Filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter((deck) => {
        const title = (deck.title || "").toLowerCase();
        const desc = (deck.description || "").toLowerCase();
        const creator = getCreatorName(deck).toLowerCase();
        const lang = getDeckLanguage(deck);
        const langName = (lang?.name || "").toLowerCase();

        return (
          title.includes(q) ||
          desc.includes(q) ||
          creator.includes(q) ||
          langName.includes(q)
        );
      });
    }

    // 2. Language Filter
    if (languageFilter !== "ALL") {
      list = list.filter((deck) => {
        const lang = getDeckLanguage(deck);
        return lang && lang.name.toLowerCase() === languageFilter.toLowerCase();
      });
    }

    // 3. Visibility Filter
    if (visibilityFilter !== "ALL") {
      list = list.filter((deck) => getVisibility(deck) === visibilityFilter);
    }

    // 4. Sorting
    list.sort((a, b) => {
      if (sortBy === "az") {
        return (a.title || "").localeCompare(b.title || "");
      }
      if (sortBy === "cards") {
        return getFlashcardCount(b) - getFlashcardCount(a);
      }
      if (sortBy === "updated") {
        const dateA = a.updatedAt ? new Date(Array.isArray(a.updatedAt) ? new Date(a.updatedAt[0], a.updatedAt[1]-1, a.updatedAt[2]) : a.updatedAt).getTime() : 0;
        const dateB = b.updatedAt ? new Date(Array.isArray(b.updatedAt) ? new Date(b.updatedAt[0], b.updatedAt[1]-1, b.updatedAt[2]) : b.updatedAt).getTime() : 0;
        return dateB - dateA;
      }
      // default: "newest"
      const dateA = a.createdAt ? new Date(Array.isArray(a.createdAt) ? new Date(a.createdAt[0], a.createdAt[1]-1, a.createdAt[2]) : a.createdAt).getTime() : (a.id || 0);
      const dateB = b.createdAt ? new Date(Array.isArray(b.createdAt) ? new Date(b.createdAt[0], b.createdAt[1]-1, b.createdAt[2]) : b.createdAt).getTime() : (b.id || 0);
      return dateB - dateA;
    });

    return list;
  }, [decks, searchQuery, languageFilter, visibilityFilter, sortBy]);

  // Pagination Slice
  const totalPages = Math.max(1, Math.ceil(filteredDecks.length / pageSize));
  const paginatedDecks = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredDecks.slice(start, start + pageSize);
  }, [filteredDecks, currentPage, pageSize]);

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, languageFilter, visibilityFilter, sortBy]);

  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    languageFilter !== "ALL" ||
    visibilityFilter !== "ALL" ||
    sortBy !== "newest";

  const clearAllFilters = () => {
    setSearchQuery("");
    setLanguageFilter("ALL");
    setVisibilityFilter("ALL");
    setSortBy("newest");
    setCurrentPage(1);
  };

  // Open Drawer Details
  const handleOpenDetails = (deck) => {
    setSelectedDeck(deck);
    setDrawerOpen(true);
    setActiveMenuDeckId(null);
  };

  // Open Flashcards Inspection
  const handleOpenFlashcards = async (deck) => {
    setInspectingDeck(deck);
    setFlashcardsDrawerOpen(true);
    setActiveMenuDeckId(null);
    setLoadingCards(true);

    try {
      if (Array.isArray(deck.flashcards) && deck.flashcards.length > 0) {
        setInspectingCards(deck.flashcards);
      } else {
        const res = await api.get(`/decks/${deck.id}/cards`);
        const cards = Array.isArray(res.data) ? res.data : [];
        setInspectingCards(cards);

        // Update deck flashcards in local state
        setDecks((prev) =>
          prev.map((d) => (String(d.id) === String(deck.id) ? { ...d, flashcards: cards } : d))
        );
      }
    } catch (err) {
      console.warn("Could not load deck cards:", err);
      setInspectingCards([]);
    } finally {
      setLoadingCards(false);
    }
  };

  // Open Edit Modal
  const handleOpenEdit = (deck) => {
    setEditingDeck(deck);
    setEditTitle(deck.title || "");
    setEditDescription(deck.description || "");
    setEditVisibility(getVisibility(deck));
    const langObj = deck.language || deck.languageTrack;
    const trackId = langObj?.id || deck.languageTrackId || deck.languageId || "";
    setEditLanguageTrackId(trackId ? String(trackId) : "");
    setShowEditModal(true);
    setActiveMenuDeckId(null);
  };

  // Submit Edit Deck
  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!editTitle.trim()) {
      showToast("Deck title is required.", "error");
      return;
    }

    setEditSubmitting(true);

    const payload = {
      title: editTitle.trim(),
      description: editDescription.trim(),
      visibility: editVisibility,
      isPublic: editVisibility === "PUBLIC",
    };

    if (editLanguageTrackId) {
      payload.languageTrackId = Number(editLanguageTrackId) || editLanguageTrackId;
    }

    try {
      const res = await api.put(`/decks/${editingDeck.id}`, payload);
      const updated = res.data || {};

      // Match language track object if available
      const matchedLang = languages.find(
        (l) => String(l.id) === String(editLanguageTrackId)
      );

      const mergedDeck = {
        ...editingDeck,
        ...updated,
        title: updated.title || payload.title,
        description: updated.description !== undefined ? updated.description : payload.description,
        visibility: updated.visibility || payload.visibility,
        isPublic: updated.isPublic !== undefined ? updated.isPublic : payload.isPublic,
        language: updated.language || matchedLang || editingDeck.language,
        languageTrack: updated.languageTrack || matchedLang || editingDeck.languageTrack,
        updatedAt: new Date().toISOString(),
      };

      // 1. Update local decks array immediately
      setDecks((prev) =>
        prev.map((d) => (String(d.id) === String(editingDeck.id) ? mergedDeck : d))
      );

      // 2. Update selected deck in drawer if open
      if (selectedDeck && String(selectedDeck.id) === String(editingDeck.id)) {
        setSelectedDeck(mergedDeck);
      }

      // 3. Update Redux store
      try {
        dispatch(updateDeckAction(mergedDeck));
        dispatch(setSelectedDeckAction(mergedDeck));
      } catch (err) {}

      // 4. Refresh parent
      if (onRefreshParent) onRefreshParent();

      showToast("StudyDeck updated successfully.", "success");
      setShowEditModal(false);
    } catch (err) {
      console.error("Update deck error:", err);
      showToast(err.response?.data?.message || "Failed to update study deck.", "error");
    } finally {
      setEditSubmitting(false);
    }
  };

  // Open Delete Modal
  const handleOpenDelete = (deck) => {
    setDeletingDeck(deck);
    setShowDeleteModal(true);
    setActiveMenuDeckId(null);
  };

  // Confirm Delete Deck
  const handleDeleteConfirm = async () => {
    if (!deletingDeck) return;

    setDeleteSubmitting(true);
    const targetId = deletingDeck.id;

    try {
      await api.delete(`/decks/${targetId}`);

      // 1. Remove from local decks state immediately
      setDecks((prev) => prev.filter((d) => String(d.id) !== String(targetId)));

      // 2. Close drawer if deleting currently viewed deck
      if (selectedDeck && String(selectedDeck.id) === String(targetId)) {
        setDrawerOpen(false);
        setSelectedDeck(null);
      }

      // 3. Close flashcards drawer if open for this deck
      if (inspectingDeck && String(inspectingDeck.id) === String(targetId)) {
        setFlashcardsDrawerOpen(false);
        setInspectingDeck(null);
      }

      // 4. Update Redux store
      try {
        dispatch(removeDeckAction(targetId));
      } catch (err) {}

      // 5. Refresh parent
      if (onRefreshParent) onRefreshParent();

      showToast("StudyDeck deleted successfully.", "success");
      setShowDeleteModal(false);
      setDeletingDeck(null);
    } catch (err) {
      console.error("Delete deck error:", err);
      showToast(err.response?.data?.message || "Failed to delete study deck.", "error");
    } finally {
      setDeleteSubmitting(false);
    }
  };

  // Clone Deck
  const handleCloneDeck = async (deck) => {
    setActiveMenuDeckId(null);
    try {
      const res = await api.post(`/decks/${deck.id}/clone`);
      const cloned = res.data;

      // Add to local state
      setDecks((prev) => [cloned, ...prev]);

      // Update Redux
      try {
        dispatch(addDeckAction(cloned));
      } catch (err) {}

      if (onRefreshParent) onRefreshParent();

      showToast("StudyDeck cloned successfully.", "success");
    } catch (err) {
      console.error("Clone deck error:", err);
      showToast(err.response?.data?.message || "Failed to clone deck.", "error");
    }
  };

  // Submit Create Deck
  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    if (!newTitle.trim()) {
      showToast("Deck title is required.", "error");
      return;
    }

    setCreateSubmitting(true);

    const payload = {
      title: newTitle.trim(),
      description: newDescription.trim(),
      visibility: newVisibility,
      isPublic: newVisibility === "PUBLIC",
    };

    if (newLanguageTrackId) {
      payload.languageTrackId = Number(newLanguageTrackId) || newLanguageTrackId;
    }

    try {
      const res = await api.post("/decks", payload);
      let created = res.data || { ...payload };

      // Add optional initial flashcard
      if (created.id && newCardFront.trim() && newCardBack.trim()) {
        try {
          const cardRes = await api.post(`/decks/${created.id}/cards`, {
            question: newCardFront.trim(),
            answer: newCardBack.trim(),
            frontText: newCardFront.trim(),
            backText: newCardBack.trim(),
          });
          if (cardRes?.data) {
            created = { ...created, flashcards: [cardRes.data] };
          }
        } catch (cardErr) {
          console.warn("Could not save initial card:", cardErr);
        }
      }

      // Add to local state
      setDecks((prev) => [created, ...prev]);

      // Update Redux
      try {
        dispatch(addDeckAction(created));
      } catch (err) {}

      if (onRefreshParent) onRefreshParent();

      showToast("StudyDeck created successfully.", "success");
      setNewTitle("");
      setNewDescription("");
      setNewVisibility("PUBLIC");
      setNewLanguageTrackId("");
      setNewCardFront("");
      setNewCardBack("");
      setShowCreateModal(false);
    } catch (err) {
      console.error("Create deck error:", err);
      showToast(err.response?.data?.message || "Failed to create study deck.", "error");
    } finally {
      setCreateSubmitting(false);
    }
  };

  return (
    <div className="deck-mgmt-page">
      {/* Floating Toast Notification */}
      {toast && (
        <div className={`deck-toast ${toast.type}`} role="status">
          <span>{toast.type === "success" ? "✓" : toast.type === "error" ? "✕" : "ℹ"}</span>
          <span>{toast.message}</span>
          <button
            type="button"
            className="deck-toast-close"
            onClick={() => setToast(null)}
            aria-label="Dismiss message"
          >
            ×
          </button>
        </div>
      )}

      {/* ====================================================================
          1. TOP HEADER & PRIMARY ACTION
          ==================================================================== */}
      <header className="deck-mgmt-header">
        <div className="deck-mgmt-title-group">
          <span className="deck-mgmt-eyebrow">
            <span className="deck-mgmt-eyebrow-dot" />
            {isTamil ? "நிர்வாகி தொகுப்பு மேலாண்மை" : "ADMIN CURATION CONSOLE"}
          </span>
          <h1 className="deck-mgmt-title">{isTamil ? "படிப்புக் தொகுப்புகள்" : "My Decks"}</h1>
          <p className="deck-mgmt-subtitle">
            {isTamil
              ? "கற்றல் தொகுப்புகள், ஃபிளாஷ்கார்டுகள், தெரிவுநிலை, மொழி பிரிவுகள் மற்றும் உள்ளடக்க தரத்தை நிர்வகிக்கவும்."
              : "Manage learning decks, flashcards, visibility, language categories, and content quality."}
          </p>
        </div>

        <div className="deck-mgmt-actions">
          <button
            type="button"
            className="deck-create-btn"
            onClick={() => setShowCreateModal(true)}
            aria-label="Create New Deck"
          >
            <span className="deck-create-icon">+</span>
            <span>{isTamil ? "புதிய தொகுப்பை உருவாக்கு" : "Create New Deck"}</span>
          </button>
        </div>
      </header>

      {/* ====================================================================
          2. STATISTICS CARDS (4 PREMIUM CARDS)
          ==================================================================== */}
      <section className="deck-stats-grid" aria-label="Deck Overview Metrics">
        {/* CARD 1: Total Decks */}
        <div
          className="deck-stat-card card-total"
          onClick={() => {
            setVisibilityFilter("ALL");
            setLanguageFilter("ALL");
          }}
          role="button"
          tabIndex={0}
        >
          <div className="deck-stat-top">
            <div className="deck-stat-icon-wrapper" aria-hidden="true">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="12 2 2 7 12 12 22 7 12 2" />
                <polyline points="2 17 12 22 22 17" />
                <polyline points="2 12 12 17 22 12" />
              </svg>
            </div>
            <span className="deck-stat-badge">{isTamil ? "அனைத்து தொகுப்புகள்" : "ALL DECKS"}</span>
          </div>
          <div className="deck-stat-body">
            <span className="deck-stat-label">{isTamil ? "மொத்த தொகுப்புகள்" : "Total Decks"}</span>
            <strong className="deck-stat-number">{loading ? "..." : animatedStats.total}</strong>
            <p className="deck-stat-hint">{isTamil ? "செயலில் உள்ள தொகுப்புகள்" : "Active curriculum modules"}</p>
          </div>
        </div>

        {/* CARD 2: Public Decks */}
        <div
          className="deck-stat-card card-public"
          onClick={() => setVisibilityFilter("PUBLIC")}
          role="button"
          tabIndex={0}
        >
          <div className="deck-stat-top">
            <div className="deck-stat-icon-wrapper" aria-hidden="true">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <line x1="2" y1="12" x2="22" y2="12" />
                <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
              </svg>
            </div>
            <span className="deck-stat-badge" style={{ color: "#34d399" }}>{isTamil ? "பொது பட்டியல்" : "CATALOG"}</span>
          </div>
          <div className="deck-stat-body">
            <span className="deck-stat-label">{isTamil ? "பொதுவான தொகுப்புகள்" : "Public Decks"}</span>
            <strong className="deck-stat-number">{loading ? "..." : animatedStats.public}</strong>
            <p className="deck-stat-hint">{isTamil ? "அனைத்து கற்பவர்களுக்கும் கிடைக்கும்" : "Available to all learners"}</p>
          </div>
        </div>

        {/* CARD 3: Private Decks */}
        <div
          className="deck-stat-card card-private"
          onClick={() => setVisibilityFilter("PRIVATE")}
          role="button"
          tabIndex={0}
        >
          <div className="deck-stat-top">
            <div className="deck-stat-icon-wrapper" aria-hidden="true">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
            </div>
            <span className="deck-stat-badge" style={{ color: "#c084fc" }}>{isTamil ? "தனிப்பயன்" : "CURATED"}</span>
          </div>
          <div className="deck-stat-body">
            <span className="deck-stat-label">{isTamil ? "தனிப்பட்ட தொகுப்புகள்" : "Private Decks"}</span>
            <strong className="deck-stat-number">{loading ? "..." : animatedStats.private}</strong>
            <p className="deck-stat-hint">{isTamil ? "வரையறுக்கப்பட்ட தொகுப்புகள்" : "Restricted or custom decks"}</p>
          </div>
        </div>

        {/* CARD 4: Flashcards */}
        <div
          className="deck-stat-card card-flashcards"
          onClick={() => setSortBy("cards")}
          role="button"
          tabIndex={0}
        >
          <div className="deck-stat-top">
            <div className="deck-stat-icon-wrapper" aria-hidden="true">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="4" width="20" height="16" rx="2" />
                <path d="M7 15h0" />
                <path d="M2 9.5h20" />
              </svg>
            </div>
            <span className="deck-stat-badge" style={{ color: "#38bdf8" }}>{isTamil ? "மொத்த அட்டைகள்" : "TOTAL CARDS"}</span>
          </div>
          <div className="deck-stat-body">
            <span className="deck-stat-label">{isTamil ? "ஃபிளாஷ்கார்டுகள்" : "Flashcards"}</span>
            <strong className="deck-stat-number">{loading ? "..." : animatedStats.flashcards}</strong>
            <p className="deck-stat-hint">{isTamil ? "சொற்களஞ்சியம் மற்றும் பயிற்சி உருப்படிகள்" : "Vocabulary & prompt items"}</p>
          </div>
        </div>
      </section>

      {/* ====================================================================
          3. FILTER & SEARCH ROW
          ==================================================================== */}
      <section className="deck-filter-bar">
        {/* Search */}
        <div className="deck-search-box">
          <svg className="deck-search-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="text"
            className="deck-search-input"
            placeholder={isTamil ? "தொகுப்புகள், உருவாக்கியவர்கள், மொழிகளைத் தேடுங்கள்..." : "Search decks, creators, languages..."}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Search decks, creators, languages"
          />
        </div>

        {/* Dropdown Filters */}
        <div className="deck-filter-controls">
          {/* Language Filter */}
          <select
            className="deck-glass-select"
            value={languageFilter}
            onChange={(e) => setLanguageFilter(e.target.value)}
            aria-label="Filter by Language"
          >
            <option value="ALL">{isTamil ? "அனைத்து மொழிகளும்" : "All Languages"}</option>
            {availableLanguagesList.map((lang) => (
              <option key={lang} value={lang}>
                {getFlag("", lang)} {lang}
              </option>
            ))}
          </select>

          {/* Visibility Filter */}
          <select
            className="deck-glass-select"
            value={visibilityFilter}
            onChange={(e) => setVisibilityFilter(e.target.value)}
            aria-label="Filter by Visibility"
          >
            <option value="ALL">{isTamil ? "அனைத்து தெரிவுநிலைகளும்" : "All Visibility"}</option>
            <option value="PUBLIC">{isTamil ? "பொதுவானது" : "Public"}</option>
            <option value="PRIVATE">{isTamil ? "தனிப்பட்டது" : "Private"}</option>
          </select>

          {/* Sort Filter */}
          <select
            className="deck-glass-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort decks"
          >
            <option value="newest">{isTamil ? "சமீபத்தியவை" : "Newest"}</option>
            <option value="updated">{isTamil ? "சமீபத்தில் புதுப்பிக்கப்பட்டது" : "Recently Updated"}</option>
            <option value="az">A – Z</option>
            <option value="cards">{isTamil ? "அதிக அட்டைகள்" : "Most Flashcards"}</option>
          </select>

          {hasActiveFilters && (
            <button
              type="button"
              className="deck-clear-filters-btn"
              onClick={clearAllFilters}
              aria-label="Clear all filters"
            >
              {isTamil ? "அழி" : "Clear"}
            </button>
          )}
        </div>
      </section>

      {/* ====================================================================
          4. MAIN STUDY DECKS TABLE
          ==================================================================== */}
      <section className="deck-table-section">
        <div className="deck-table-header-row">
          <h2 className="deck-table-title">{isTamil ? "படிப்புக் தொகுப்புகள்" : "Study Decks"}</h2>
          <span className="deck-table-count-label">
            {filteredDecks.length > 0
              ? (isTamil
                  ? `${filteredDecks.length} தொகுப்புகளில் ${(currentPage - 1) * pageSize + 1}–${Math.min(
                      currentPage * pageSize,
                      filteredDecks.length
                    )} காட்டுகிறது`
                  : `Showing ${(currentPage - 1) * pageSize + 1}–${Math.min(
                      currentPage * pageSize,
                      filteredDecks.length
                    )} of ${filteredDecks.length}`)
              : (isTamil ? "தொகுப்புகள் எதுவும் இல்லை" : "0 decks found")}
          </span>
        </div>

        <div className="deck-table-container">
          {loading ? (
            /* SKELETON LOADING STATE */
            <div style={{ padding: "24px", display: "flex", flexDirection: "column", gap: "16px" }}>
              {[1, 2, 3, 4, 5].map((idx) => (
                <div key={idx} className="deck-skeleton-shimmer" style={{ height: "48px", width: "100%" }} />
              ))}
            </div>
          ) : fetchError ? (
            /* ERROR STATE */
            <div className="deck-error-state">
              <h3 className="deck-error-title">{isTamil ? "தொகுப்புகளை ஏற்ற முடியவில்லை" : "Unable to load decks"}</h3>
              <p className="deck-error-desc">{fetchError}</p>
              <button type="button" className="deck-retry-btn" onClick={loadDecksData}>
                {isTamil ? "மீண்டும் முயற்சி செய்" : "Retry"}
              </button>
            </div>
          ) : filteredDecks.length === 0 ? (
            /* EMPTY STATE */
            <div className="deck-empty-state">
              <div className="deck-empty-icon-wrap" aria-hidden="true">
                📚
              </div>
              <h3 className="deck-empty-title">{isTamil ? "இன்னும் படிப்புக் தொகுப்புகள் இல்லை" : "No Study Decks Yet"}</h3>
              <p className="deck-empty-desc">
                {hasActiveFilters
                  ? (isTamil
                      ? "உங்கள் தற்போதைய தேடல் மற்றும் வடிகட்டி அளவுகோல்களுடன் எந்த தொகுப்புகளும் பொருந்தவில்லை. வடிப்பான்களை மீட்டமைக்கவும்."
                      : "No decks match your current search and filter criteria. Try resetting your filters.")
                  : (isTamil
                      ? "மொழி கற்றல் உள்ளடக்கத்தை உருவாக்க உங்கள் முதல் கற்றல் தொகுப்பை உருவாக்கவும்."
                      : "Create your first learning deck to start building language-learning content.")}
              </p>
              {hasActiveFilters ? (
                <button type="button" className="deck-clear-filters-btn" onClick={clearAllFilters}>
                  {isTamil ? "வடிப்பான்களை மீட்டமைக்கவும்" : "Reset Filters"}
                </button>
              ) : (
                <button
                  type="button"
                  className="deck-create-btn"
                  onClick={() => setShowCreateModal(true)}
                >
                  {isTamil ? "+ புதிய தொகுப்பை உருவாக்கு" : "+ Create New Deck"}
                </button>
              )}
            </div>
          ) : (
            /* ACTUAL DATA TABLE */
            <div className="deck-table-scroll-wrapper">
              <table className="deck-table">
                <thead>
                  <tr>
                    <th>{isTamil ? "தொகுப்பு" : "Deck"}</th>
                    <th>{isTamil ? "மொழி" : "Language"}</th>
                    <th>{isTamil ? "உருவாக்கியவர்" : "Creator"}</th>
                    <th>{isTamil ? "ஃபிளாஷ்கார்டுகள்" : "Flashcards"}</th>
                    <th>{isTamil ? "தெரிவுநிலை" : "Visibility"}</th>
                    <th>{isTamil ? "உருவாக்கப்பட்ட தேதி" : "Created Date"}</th>
                    <th>{isTamil ? "புதுப்பிக்கப்பட்ட தேதி" : "Updated Date"}</th>
                    <th style={{ textAlign: "right" }}>{isTamil ? "செயல்கள்" : "Actions"}</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedDecks.map((deck, idx) => {
                    const cardCount = getFlashcardCount(deck);
                    const lang = getDeckLanguage(deck);
                    const visibility = getVisibility(deck);
                    const creatorName = getCreatorName(deck);
                    const initials = getCreatorInitials(deck);

                    return (
                      <tr
                        key={deck.id || idx}
                        className="deck-table-row"
                        onClick={() => handleOpenDetails(deck)}
                      >
                        {/* Deck Title & Description */}
                        <td>
                          <div className="deck-title-cell">
                            <span className="deck-name-bold">{deck.title || (isTamil ? "பெயரிடப்படாத தொகுப்பு" : "Untitled Deck")}</span>
                            {deck.description && (
                              <span className="deck-desc-preview" title={deck.description}>
                                {deck.description}
                              </span>
                            )}
                          </div>
                        </td>

                        {/* Language & Level */}
                        <td>
                          {lang?.name ? (
                            <div className="deck-lang-level-wrap">
                              <span className="deck-lang-pill">
                                <span>{getFlag(lang.iso, lang.name)}</span>
                                <span>{lang.name}</span>
                              </span>
                              {lang.level && (
                                <span className="deck-level-pill">
                                  {lang.level}
                                </span>
                              )}
                            </div>
                          ) : (
                            <span style={{ color: "rgba(255, 255, 255, 0.45)" }}>—</span>
                          )}
                        </td>

                        {/* Creator */}
                        <td>
                          <div className="deck-creator-info">
                            <div className="deck-creator-avatar">{initials}</div>
                            <span className="deck-creator-text">{creatorName}</span>
                          </div>
                        </td>

                        {/* Flashcards */}
                        <td>
                          <span className="deck-cards-badge">
                            📚 {cardCount} {isTamil ? (cardCount === 1 ? "அட்டை" : "அட்டைகள்") : (cardCount === 1 ? "card" : "cards")}
                          </span>
                        </td>

                        {/* Visibility */}
                        <td>
                          <span className={`badge-visibility ${visibility.toLowerCase()}`}>
                            <span className="badge-vis-dot" />
                            {isTamil ? (visibility === "PUBLIC" ? "பொதுவானது" : "தனிப்பட்டது") : visibility}
                          </span>
                        </td>

                        {/* Created Date */}
                        <td>
                          <span className="deck-date-text">{formatDisplayDate(deck.createdAt)}</span>
                        </td>

                        {/* Updated Date */}
                        <td>
                          <span className="deck-date-text">
                            {formatDisplayDate(deck.updatedAt || deck.createdAt)}
                          </span>
                        </td>

                        {/* Actions */}
                        <td
                          className="deck-action-cell"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            className="deck-action-menu-btn"
                            onClick={() =>
                              setActiveMenuDeckId(
                                activeMenuDeckId === deck.id ? null : deck.id
                              )
                            }
                            aria-label={`Actions for ${deck.title}`}
                          >
                            •••
                          </button>

                          {/* Popover Action Menu */}
                          {activeMenuDeckId === deck.id && (
                            <div className="deck-action-popover" role="menu">
                              <button
                                type="button"
                                className="deck-action-item"
                                onClick={() => handleOpenDetails(deck)}
                              >
                                <span>👁</span>
                                <span>{isTamil ? "விவரங்களைக் காண்க" : "View Details"}</span>
                              </button>

                              <button
                                type="button"
                                className="deck-action-item"
                                onClick={() => handleOpenFlashcards(deck)}
                              >
                                <span>📚</span>
                                <span>{isTamil ? "ஃபிளாஷ்கார்டுகளைக் காண்க" : "View Flashcards"}</span>
                              </button>

                              <button
                                type="button"
                                className="deck-action-item"
                                onClick={() => handleOpenEdit(deck)}
                              >
                                <span>✎</span>
                                <span>{isTamil ? "தொகுப்பைத் திருத்து" : "Edit Deck"}</span>
                              </button>

                              <button
                                type="button"
                                className="deck-action-item"
                                onClick={() => handleCloneDeck(deck)}
                              >
                                <span>📋</span>
                                <span>{isTamil ? "தொகுப்பை நகலெடு" : "Clone Deck"}</span>
                              </button>

                              <button
                                type="button"
                                className="deck-action-item delete"
                                onClick={() => handleOpenDelete(deck)}
                              >
                                <span>🗑</span>
                                <span>{isTamil ? "தொகுப்பை நீக்கு" : "Delete Deck"}</span>
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination Controls */}
          {!loading && filteredDecks.length > pageSize && (
            <div className="deck-pagination-bar">
              <span className="deck-pagination-info">
                {isTamil
                  ? `பக்கம் ${currentPage} / ${totalPages} (மொத்தம் ${filteredDecks.length} தொகுப்புகள்)`
                  : `Page ${currentPage} of ${totalPages} (${filteredDecks.length} total decks)`}
              </span>

              <div className="deck-pagination-btns">
                <button
                  type="button"
                  className="deck-page-btn"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  aria-label="Previous Page"
                >
                  {isTamil ? "← முந்தையது" : "← Previous"}
                </button>

                {Array.from({ length: totalPages }).map((_, i) => {
                  const pNum = i + 1;
                  // Show current page, first, last, and immediate neighbors
                  if (
                    pNum === 1 ||
                    pNum === totalPages ||
                    Math.abs(pNum - currentPage) <= 1
                  ) {
                    return (
                      <button
                        key={pNum}
                        type="button"
                        className={`deck-page-btn ${currentPage === pNum ? "active" : ""}`}
                        onClick={() => setCurrentPage(pNum)}
                      >
                        {pNum}
                      </button>
                    );
                  }
                  if (pNum === 2 && currentPage > 3) {
                    return <span key={pNum} style={{ color: "#64748b", padding: "0 4px" }}>…</span>;
                  }
                  if (pNum === totalPages - 1 && currentPage < totalPages - 2) {
                    return <span key={pNum} style={{ color: "#64748b", padding: "0 4px" }}>…</span>;
                  }
                  return null;
                })}

                <button
                  type="button"
                  className="deck-page-btn"
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  aria-label="Next Page"
                >
                  {isTamil ? "அடுத்து →" : "Next →"}
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ====================================================================
          5. CONTENT QUALITY SECTION (REAL DATA ONLY)
          ==================================================================== */}
      {qualityStats && (
        <section className="deck-quality-section" aria-label="Content Quality Metrics">
          <div className="deck-quality-header">
            <div className="deck-quality-title-group">
              <h3 className="deck-quality-title">{isTamil ? "உள்ளடக்க தரம் மற்றும் முழுமை" : "Content Quality & Completeness"}</h3>
              <p className="deck-quality-subtitle">
                {isTamil
                  ? "பாடத்திட்டத்தில் உள்ள ஃபிளாஷ்கார்டு தரவுகளிலிருந்து கணக்கிடப்பட்ட உண்மையான புள்ளிவிவரங்கள்"
                  : "Real metrics calculated from available flashcard data across the curriculum"}
              </p>
            </div>
          </div>

          <div className="deck-quality-grid">
            {/* Metric 1: Decks with content */}
            <div className="deck-quality-card">
              <div className="deck-quality-metric-row">
                <span className="deck-quality-metric-name">{isTamil ? "முழுமையான உள்ளடக்கம்" : "Complete Content"}</span>
                <strong className="deck-quality-metric-pct">{qualityStats.completenessPct}%</strong>
              </div>
              <div className="deck-quality-bar-track">
                <div
                  className="deck-quality-bar-fill emerald"
                  style={{ width: `${qualityStats.completenessPct}%` }}
                />
              </div>
              <span style={{ fontSize: "0.74rem", color: "#64748b" }}>
                {isTamil
                  ? `${qualityStats.totalDecks} தொகுப்புகளில் ${qualityStats.decksWithCards} தொகுப்புகளில் ஃபிளாஷ்கார்டுகள் உள்ளன`
                  : `${qualityStats.decksWithCards} of ${qualityStats.totalDecks} decks contain flashcards`}
              </span>
            </div>

            {/* Metric 2: Pronunciation Guide (Rendered only if cards data present) */}
            {qualityStats.pronunciationPct !== null && (
              <div className="deck-quality-card">
                <div className="deck-quality-metric-row">
                  <span className="deck-quality-metric-name">{isTamil ? "உச்சரிப்பு வழிகாட்டிகள்" : "Pronunciation Guides"}</span>
                  <strong className="deck-quality-metric-pct">{qualityStats.pronunciationPct}%</strong>
                </div>
                <div className="deck-quality-bar-track">
                  <div
                    className="deck-quality-bar-fill"
                    style={{ width: `${qualityStats.pronunciationPct}%` }}
                  />
                </div>
                <span style={{ fontSize: "0.74rem", color: "#64748b" }}>
                  {isTamil ? "சொற்களஞ்சிய நினைவாற்றலுக்கான ஒலிப்பு வழிகாட்டிகள்" : "Phonetic guides for vocabulary retention"}
                </span>
              </div>
            )}

            {/* Metric 3: Example Sentences (Rendered only if cards data present) */}
            {qualityStats.exampleSentencePct !== null && (
              <div className="deck-quality-card">
                <div className="deck-quality-metric-row">
                  <span className="deck-quality-metric-name">{isTamil ? "உதாரண வாக்கியங்கள்" : "Example Sentences"}</span>
                  <strong className="deck-quality-metric-pct">{qualityStats.exampleSentencePct}%</strong>
                </div>
                <div className="deck-quality-bar-track">
                  <div
                    className="deck-quality-bar-fill amber"
                    style={{ width: `${qualityStats.exampleSentencePct}%` }}
                  />
                </div>
                <span style={{ fontSize: "0.74rem", color: "#64748b" }}>
                  {isTamil ? "சூழல் சார்ந்த பயன்பாட்டு வாக்கியங்கள்" : "Contextual usage sentences"}
                </span>
              </div>
            )}
          </div>
        </section>
      )}

      {/* ====================================================================
          6. RIGHT-SIDE VIEW DETAILS DRAWER
          ==================================================================== */}
      {drawerOpen && selectedDeck && (
        <div className="deck-drawer-overlay" onClick={() => setDrawerOpen(false)}>
          <aside
            className="deck-drawer"
            onClick={(e) => e.stopPropagation()}
            aria-label="Deck Details Drawer"
          >
            {/* Header */}
            <div className="deck-drawer-header">
              <div className="deck-drawer-title-area">
                <span className="deck-drawer-kicker">{isTamil ? "படிப்புத் தொகுப்பு விவரங்கள்" : "STUDY DECK SPECIFICATION"}</span>
                <h2 className="deck-drawer-title">{selectedDeck.title}</h2>
                <div className="deck-drawer-tags-row">
                  {(() => {
                    const l = getDeckLanguage(selectedDeck);
                    return l?.name ? (
                      <span className="deck-lang-pill">
                        {getFlag(l.iso, l.name)} {l.name}
                      </span>
                    ) : null;
                  })()}
                  {(() => {
                    const l = getDeckLanguage(selectedDeck);
                    return l?.level ? (
                      <span className="deck-level-pill">
                        {l.level}
                      </span>
                    ) : null;
                  })()}
                  <span className={`badge-visibility ${getVisibility(selectedDeck).toLowerCase()}`}>
                    <span className="badge-vis-dot" />
                    {isTamil ? (getVisibility(selectedDeck) === "PUBLIC" ? "பொதுவானது" : "தனிப்பட்டது") : getVisibility(selectedDeck)}
                  </span>
                </div>
              </div>

              <button
                type="button"
                className="deck-drawer-close-btn"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close Details Drawer"
              >
                ✕
              </button>
            </div>

            {/* Body */}
            <div className="deck-drawer-body">
              <div>
                <div className="deck-drawer-section-title">{isTamil ? "விளக்கம்" : "Description"}</div>
                <p className="deck-drawer-desc-text">
                  {selectedDeck.description || (isTamil ? "இந்த படிப்புத் தொகுப்பிற்கு விளக்கம் எதுவும் வழங்கப்படவில்லை." : "No description provided for this study deck.")}
                </p>
              </div>

              <div className="deck-drawer-divider" />

              <div>
                <div className="deck-drawer-section-title">{isTamil ? "தொகுப்பு தகவல்கள்" : "Deck Information"}</div>
                <div className="deck-drawer-meta-grid">
                  <div className="deck-drawer-meta-item">
                    <span className="deck-drawer-meta-label">{isTamil ? "ஃபிளாஷ்கார்டுகள்" : "Flashcards"}</span>
                    <span className="deck-drawer-meta-val">
                      📚 {getFlashcardCount(selectedDeck)} {isTamil ? "அட்டைகள்" : "cards"}
                    </span>
                  </div>

                  <div className="deck-drawer-meta-item">
                    <span className="deck-drawer-meta-label">{isTamil ? "தெரிவுநிலை" : "Visibility"}</span>
                    <span className="deck-drawer-meta-val">
                      {isTamil ? (getVisibility(selectedDeck) === "PUBLIC" ? "பொதுவானது" : "தனிப்பட்டது") : getVisibility(selectedDeck)}
                    </span>
                  </div>

                  <div className="deck-drawer-meta-item">
                    <span className="deck-drawer-meta-label">{isTamil ? "உருவாக்கியவர்" : "Creator"}</span>
                    <span className="deck-drawer-meta-val">
                      👤 {getCreatorName(selectedDeck)}
                    </span>
                  </div>

                  <div className="deck-drawer-meta-item">
                    <span className="deck-drawer-meta-label">{isTamil ? "தொகுப்பு ஐடி" : "Deck ID"}</span>
                    <span className="deck-drawer-meta-val">#{selectedDeck.id}</span>
                  </div>

                  <div className="deck-drawer-meta-item">
                    <span className="deck-drawer-meta-label">{isTamil ? "உருவாக்கப்பட்ட தேதி" : "Created Date"}</span>
                    <span className="deck-drawer-meta-val">
                      {formatDisplayDate(selectedDeck.createdAt)}
                    </span>
                  </div>

                  <div className="deck-drawer-meta-item">
                    <span className="deck-drawer-meta-label">{isTamil ? "புதுப்பிக்கப்பட்ட தேதி" : "Updated Date"}</span>
                    <span className="deck-drawer-meta-val">
                      {formatDisplayDate(selectedDeck.updatedAt || selectedDeck.createdAt)}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer Action Buttons */}
            <div className="deck-drawer-footer">
              <button
                type="button"
                className="deck-btn-primary"
                onClick={() => handleOpenFlashcards(selectedDeck)}
              >
                {isTamil ? "ஃபிளாஷ்கார்டுகளைக் காண்க" : "View Flashcards"}
              </button>

              <button
                type="button"
                className="deck-btn-secondary"
                onClick={() => handleOpenEdit(selectedDeck)}
              >
                {isTamil ? "தொகுப்பைத் திருத்து" : "Edit Deck"}
              </button>

              <button
                type="button"
                className="deck-btn-danger"
                onClick={() => handleOpenDelete(selectedDeck)}
              >
                {isTamil ? "தொகுப்பை நீக்கு" : "Delete Deck"}
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* ====================================================================
          7. FLASHCARDS INSPECTION MODAL
          ==================================================================== */}
      {flashcardsDrawerOpen && inspectingDeck && (
        <div className="deck-modal-backdrop" onClick={() => setFlashcardsDrawerOpen(false)}>
          <div
            className="deck-modal modal-large"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="flashcards-modal-title"
          >
            <div className="deck-modal-header">
              <div>
                <h3 id="flashcards-modal-title" className="deck-modal-title">
                  {isTamil ? `"${inspectingDeck.title}" இல் உள்ள ஃபிளாஷ்கார்டுகள்` : `Flashcards in "${inspectingDeck.title}"`}
                </h3>
                <span style={{ fontSize: "0.8rem", color: "#94a3b8" }}>
                  {inspectingCards.length} {isTamil ? "ஃபிளாஷ்கார்டுகள் ஆய்வு செய்யப்பட்டன" : (inspectingCards.length === 1 ? "flashcard inspected" : "flashcards inspected")}
                </span>
              </div>
              <button
                type="button"
                className="deck-modal-close-btn"
                onClick={() => setFlashcardsDrawerOpen(false)}
                aria-label="Close Flashcards View"
              >
                ✕
              </button>
            </div>

            <div className="deck-modal-body">
              {loadingCards ? (
                <div style={{ padding: "32px", display: "flex", flexDirection: "column", gap: "12px" }}>
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="deck-skeleton-shimmer" style={{ height: "40px", width: "100%" }} />
                  ))}
                </div>
              ) : inspectingCards.length === 0 ? (
                <div className="deck-empty-state" style={{ padding: "36px 16px" }}>
                  <div className="deck-empty-icon-wrap" style={{ width: "56px", height: "56px", fontSize: "1.4rem" }}>
                    🃏
                  </div>
                  <h4 style={{ margin: 0, color: "#ffffff", fontSize: "1.1rem" }}>{isTamil ? "இன்னும் ஃபிளாஷ்கார்டுகள் இல்லை" : "No Flashcards Yet"}</h4>
                  <p style={{ margin: 0, color: "#94a3b8", fontSize: "0.85rem" }}>
                    {isTamil ? "இந்த படிப்புத் தொகுப்பில் ஃபிளாஷ்கார்டுகள் எதுவும் பதிவு செய்யப்படவில்லை." : "This study deck doesn't have any flashcards registered in the system."}
                  </p>
                </div>
              ) : (
                <div className="deck-table-scroll-wrapper">
                  <table className="deck-cards-table">
                    <thead>
                      <tr>
                        <th style={{ width: "40px" }}>#</th>
                        <th>{isTamil ? "முன்பக்கம்" : "Front"}</th>
                        <th>{isTamil ? "பின்பக்கம்" : "Back"}</th>
                        <th>{isTamil ? "உச்சரிப்பு" : "Pronunciation"}</th>
                        <th>{isTamil ? "உதாரணம்" : "Example"}</th>
                        <th>{isTamil ? "சிரம நிலை" : "Difficulty"}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {inspectingCards.map((card, idx) => {
                        const front = card.question || card.frontText || card.front || "—";
                        const back = card.answer || card.backText || card.back || "—";
                        const pron = card.pronunciationGuide || card.pronunciation || "—";
                        const example = card.exampleSentence || card.example || "—";
                        const diff = card.difficultyRating || "BEGINNER";

                        return (
                          <tr
                            key={card.id || idx}
                            style={{ cursor: "pointer" }}
                            onClick={() => setSelectedFlashcard(card)}
                            title="Click to view card detail"
                          >
                            <td style={{ color: "#64748b", fontWeight: 700 }}>{idx + 1}</td>
                            <td style={{ color: "#ffffff", fontWeight: 600 }}>{front}</td>
                            <td style={{ color: "#7dd3fc" }}>{back}</td>
                            <td style={{ color: "#c084fc", fontStyle: "italic" }}>{pron}</td>
                            <td style={{ color: "#94a3b8", fontSize: "0.82rem" }}>{example}</td>
                            <td>
                              <span className={`card-diff-badge ${diff.toLowerCase()}`}>
                                {diff}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="deck-modal-footer">
              <button
                type="button"
                className="deck-btn-secondary"
                onClick={() => setFlashcardsDrawerOpen(false)}
              >
                {isTamil ? "மூடு" : "Close"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================
          8. FLASHCARD DETAIL MODAL
          ==================================================================== */}
      {selectedFlashcard && (
        <div className="deck-modal-backdrop" onClick={() => setSelectedFlashcard(null)} style={{ zIndex: 1100 }}>
          <div
            className="deck-modal modal-small"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
          >
            <div className="deck-modal-header">
              <h3 className="deck-modal-title">{isTamil ? "ஃபிளாஷ்கார்டு விவரம்" : "Flashcard Detail"}</h3>
              <button
                type="button"
                className="deck-modal-close-btn"
                onClick={() => setSelectedFlashcard(null)}
                aria-label="Close Flashcard Detail"
              >
                ✕
              </button>
            </div>

            <div className="deck-modal-body">
              <div className="deck-drawer-meta-item">
                <span className="deck-drawer-meta-label">{isTamil ? "முன்பக்கம்" : "Front"}</span>
                <span className="deck-drawer-meta-val" style={{ fontSize: "1.1rem", color: "#ffffff" }}>
                  {selectedFlashcard.question || selectedFlashcard.frontText || selectedFlashcard.front || "—"}
                </span>
              </div>

              <div className="deck-drawer-meta-item">
                <span className="deck-drawer-meta-label">{isTamil ? "பின்பக்கம்" : "Back"}</span>
                <span className="deck-drawer-meta-val" style={{ fontSize: "1.1rem", color: "#38bdf8" }}>
                  {selectedFlashcard.answer || selectedFlashcard.backText || selectedFlashcard.back || "—"}
                </span>
              </div>

              {(selectedFlashcard.pronunciationGuide || selectedFlashcard.pronunciation) && (
                <div className="deck-drawer-meta-item">
                  <span className="deck-drawer-meta-label">{isTamil ? "உச்சரிப்பு" : "Pronunciation"}</span>
                  <span className="deck-drawer-meta-val" style={{ color: "#c084fc", fontStyle: "italic" }}>
                    {selectedFlashcard.pronunciationGuide || selectedFlashcard.pronunciation}
                  </span>
                </div>
              )}

              {(selectedFlashcard.exampleSentence || selectedFlashcard.example) && (
                <div className="deck-drawer-meta-item">
                  <span className="deck-drawer-meta-label">{isTamil ? "உதாரண வாக்கியம்" : "Example Sentence"}</span>
                  <span className="deck-drawer-meta-val" style={{ fontSize: "0.88rem", color: "#cbd5e1" }}>
                    {selectedFlashcard.exampleSentence || selectedFlashcard.example}
                  </span>
                </div>
              )}

              {selectedFlashcard.difficultyRating && (
                <div className="deck-drawer-meta-item">
                  <span className="deck-drawer-meta-label">{isTamil ? "சிரம நிலை" : "Difficulty"}</span>
                  <span className="deck-drawer-meta-val">
                    {selectedFlashcard.difficultyRating}
                  </span>
                </div>
              )}

              {selectedFlashcard.reviewCount !== undefined && (
                <div className="deck-drawer-meta-item">
                  <span className="deck-drawer-meta-label">{isTamil ? "மதிப்பாய்வு எண்ணிக்கை" : "Review Count"}</span>
                  <span className="deck-drawer-meta-val">
                    {selectedFlashcard.reviewCount}
                  </span>
                </div>
              )}
            </div>

            <div className="deck-modal-footer">
              <button
                type="button"
                className="deck-btn-secondary"
                onClick={() => setSelectedFlashcard(null)}
              >
                {isTamil ? "மூடு" : "Close"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================
          9. EDIT DECK MODAL
          ==================================================================== */}
      {showEditModal && editingDeck && (
        <div className="deck-modal-backdrop" onClick={() => setShowEditModal(false)}>
          <div
            className="deck-modal"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-deck-title"
          >
            <div className="deck-modal-header">
              <h3 id="edit-deck-title" className="deck-modal-title">{isTamil ? "படிப்புத் தொகுப்பைத் திருத்து" : "Edit Study Deck"}</h3>
              <button
                type="button"
                className="deck-modal-close-btn"
                onClick={() => setShowEditModal(false)}
                aria-label="Close Edit Modal"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleEditSubmit}>
              <div className="deck-modal-body">
                <div className="deck-form-group">
                  <label htmlFor="edit-deck-title-input" className="deck-form-label">
                    {isTamil ? "தொகுப்பின் தலைப்பு *" : "Deck Title *"}
                  </label>
                  <input
                    id="edit-deck-title-input"
                    type="text"
                    className="deck-form-input"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    required
                    autoFocus
                  />
                </div>

                <div className="deck-form-group">
                  <label htmlFor="edit-deck-desc-input" className="deck-form-label">
                    {isTamil ? "விளக்கம்" : "Description"} <span className="deck-form-label-optional">{isTamil ? "(விருப்பத்தேர்வு)" : "(Optional)"}</span>
                  </label>
                  <textarea
                    id="edit-deck-desc-input"
                    className="deck-form-textarea"
                    value={editDescription}
                    onChange={(e) => setEditDescription(e.target.value)}
                  />
                </div>

                <div className="deck-form-row-two">
                  <div className="deck-form-group">
                    <label className="deck-form-label">{isTamil ? "தெரிவுநிலை" : "Visibility"}</label>
                    <div className="deck-visibility-toggle">
                      <button
                        type="button"
                        className={`deck-vis-option ${editVisibility === "PUBLIC" ? "selected public" : ""}`}
                        onClick={() => setEditVisibility("PUBLIC")}
                      >
                        <span>🌐</span> {isTamil ? "பொதுவானது" : "Public"}
                      </button>
                      <button
                        type="button"
                        className={`deck-vis-option ${editVisibility === "PRIVATE" ? "selected private" : ""}`}
                        onClick={() => setEditVisibility("PRIVATE")}
                      >
                        <span>🔒</span> {isTamil ? "தனிப்பட்டது" : "Private"}
                      </button>
                    </div>
                  </div>

                  <div className="deck-form-group">
                    <label htmlFor="edit-deck-track-select" className="deck-form-label">
                      {isTamil ? "மொழிக் கற்றல் பாதை" : "Language Track"}
                    </label>
                    <select
                      id="edit-deck-track-select"
                      className="deck-form-select"
                      value={editLanguageTrackId}
                      onChange={(e) => setEditLanguageTrackId(e.target.value)}
                    >
                      <option value="">{isTamil ? "மொழிக் கற்றல் பாதையைத் தேர்ந்தெடுக்கவும்" : "Select Language Track"}</option>
                      {languages.map((l) => (
                        <option key={l.id} value={String(l.id)}>
                          {getFlag(l.isoCode, l.languageName || l.name)} {l.languageName || l.name} (
                          {l.proficiencyLevel || l.difficultyLevel || "Beginner"})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div className="deck-modal-footer">
                <button
                  type="button"
                  className="deck-btn-secondary"
                  onClick={() => setShowEditModal(false)}
                  disabled={editSubmitting}
                >
                  {isTamil ? "ரத்து செய்" : "Cancel"}
                </button>
                <button
                  type="submit"
                  className="deck-btn-primary"
                  disabled={editSubmitting}
                >
                  {editSubmitting ? (isTamil ? "சேமிக்கிறது..." : "Saving...") : (isTamil ? "மாற்றங்களைச் சேமி" : "Save Changes")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ====================================================================
          10. DELETE DECK CONFIRMATION MODAL
          ==================================================================== */}
      {showDeleteModal && deletingDeck && (
        <div className="deck-modal-backdrop" onClick={() => setShowDeleteModal(false)}>
          <div
            className="deck-modal modal-small"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-deck-title"
          >
            <div className="deck-modal-header">
              <h3 id="delete-deck-title" className="deck-modal-title" style={{ color: "#f87171" }}>
                {isTamil ? "படிப்புத் தொகுப்பை நீக்கவா?" : "Delete Study Deck?"}
              </h3>
              <button
                type="button"
                className="deck-modal-close-btn"
                onClick={() => setShowDeleteModal(false)}
                aria-label="Close Delete Modal"
              >
                ✕
              </button>
            </div>

            <div className="deck-modal-body">
              <div className="deck-delete-confirm-box">
                <div className="deck-delete-icon-orb" aria-hidden="true">
                  ⚠️
                </div>
                <h4 className="deck-delete-heading">{isTamil ? "நிச்சயமாக நீக்க விரும்புகிறீர்களா?" : "Are you sure?"}</h4>
                <p className="deck-delete-msg">
                  {isTamil
                    ? "நிச்சயமாக இந்த படிப்புத் தொகுப்பை நீக்க விரும்புகிறீர்களா? இந்த செயலை மாற்ற முடியாது."
                    : "Are you sure you want to delete this study deck? This action cannot be undone."}
                </p>
                <div className="deck-delete-target-pill">{deletingDeck.title}</div>
              </div>
            </div>

            <div className="deck-modal-footer">
              <button
                type="button"
                className="deck-btn-secondary"
                onClick={() => setShowDeleteModal(false)}
                disabled={deleteSubmitting}
              >
                {isTamil ? "ரத்து செய்" : "Cancel"}
              </button>
              <button
                type="button"
                className="deck-btn-danger"
                onClick={handleDeleteConfirm}
                disabled={deleteSubmitting}
              >
                {deleteSubmitting ? (isTamil ? "நீக்குகிறது..." : "Deleting...") : (isTamil ? "தொகுப்பை நீக்கு" : "Delete Deck")}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================
          11. CREATE DECK MODAL
          ==================================================================== */}
      {showCreateModal && (
        <div className="deck-modal-backdrop" onClick={() => setShowCreateModal(false)}>
          <div
            className="deck-modal"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="create-deck-title"
          >
            <div className="deck-modal-header">
              <h3 id="create-deck-title" className="deck-modal-title">{isTamil ? "புதிய படிப்புத் தொகுப்பை உருவாக்கவும்" : "Create New Study Deck"}</h3>
              <button
                type="button"
                className="deck-modal-close-btn"
                onClick={() => setShowCreateModal(false)}
                aria-label="Close Create Modal"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateSubmit}>
              <div className="deck-modal-body">
                <div className="deck-form-group">
                  <label htmlFor="create-deck-title-input" className="deck-form-label">
                    {isTamil ? "தொகுப்பின் தலைப்பு *" : "Deck Title *"}
                  </label>
                  <input
                    id="create-deck-title-input"
                    type="text"
                    className="deck-form-input"
                    placeholder={isTamil ? "எ.கா. பிரெஞ்சு பயண அத்தியாவசியங்கள்" : "e.g. French Travel Essentials"}
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    required
                    autoFocus
                  />
                </div>

                <div className="deck-form-group">
                  <label htmlFor="create-deck-desc-input" className="deck-form-label">
                    {isTamil ? "விளக்கம்" : "Description"} <span className="deck-form-label-optional">{isTamil ? "(விருப்பத்தேர்வு)" : "(Optional)"}</span>
                  </label>
                  <textarea
                    id="create-deck-desc-input"
                    className="deck-form-textarea"
                    placeholder={isTamil ? "சொற்களஞ்சியம் அல்லது இலக்கணக் கருத்துகளின் சுருக்கமான விளக்கம்..." : "Brief description of the vocabulary or grammar concepts..."}
                    value={newDescription}
                    onChange={(e) => setNewDescription(e.target.value)}
                  />
                </div>

                <div className="deck-form-row-two">
                  <div className="deck-form-group">
                    <label className="deck-form-label">{isTamil ? "தெரிவுநிலை" : "Visibility"}</label>
                    <div className="deck-visibility-toggle">
                      <button
                        type="button"
                        className={`deck-vis-option ${newVisibility === "PUBLIC" ? "selected public" : ""}`}
                        onClick={() => setNewVisibility("PUBLIC")}
                      >
                        <span>🌐</span> {isTamil ? "பொதுவானது" : "Public"}
                      </button>
                      <button
                        type="button"
                        className={`deck-vis-option ${newVisibility === "PRIVATE" ? "selected private" : ""}`}
                        onClick={() => setNewVisibility("PRIVATE")}
                      >
                        <span>🔒</span> {isTamil ? "தனிப்பட்டது" : "Private"}
                      </button>
                    </div>
                  </div>

                  <div className="deck-form-group">
                    <label htmlFor="create-deck-track-select" className="deck-form-label">
                      {isTamil ? "மொழிக் கற்றல் பாதை" : "Language Track"}
                    </label>
                    <select
                      id="create-deck-track-select"
                      className="deck-form-select"
                      value={newLanguageTrackId}
                      onChange={(e) => setNewLanguageTrackId(e.target.value)}
                    >
                      <option value="">{isTamil ? "மொழிக் கற்றல் பாதையைத் தேர்ந்தெடுக்கவும்" : "Select Language Track"}</option>
                      {languages.map((l) => (
                        <option key={l.id} value={String(l.id)}>
                          {getFlag(l.isoCode, l.languageName || l.name)} {l.languageName || l.name} (
                          {l.proficiencyLevel || l.difficultyLevel || "Beginner"})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="deck-drawer-divider" />

                <div className="deck-form-group">
                  <label className="deck-form-label">
                    {isTamil ? "ஆரம்ப ஃபிளாஷ்கார்டு" : "Initial Flashcard"} <span className="deck-form-label-optional">{isTamil ? "(விருப்பத்தேர்வு)" : "(Optional)"}</span>
                  </label>
                  <div className="deck-form-row-two">
                    <input
                      type="text"
                      className="deck-form-input"
                      placeholder={isTamil ? "முன்பக்கம் / கேள்வி (எ.கா. Bonjour)" : "Front / Question (e.g. Bonjour)"}
                      value={newCardFront}
                      onChange={(e) => setNewCardFront(e.target.value)}
                    />
                    <input
                      type="text"
                      className="deck-form-input"
                      placeholder={isTamil ? "பின்பக்கம் / பதில் (எ.கா. Hello)" : "Back / Answer (e.g. Hello)"}
                      value={newCardBack}
                      onChange={(e) => setNewCardBack(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              <div className="deck-modal-footer">
                <button
                  type="button"
                  className="deck-btn-secondary"
                  onClick={() => setShowCreateModal(false)}
                  disabled={createSubmitting}
                >
                  {isTamil ? "ரத்து செய்" : "Cancel"}
                </button>
                <button
                  type="submit"
                  className="deck-btn-primary"
                  disabled={createSubmitting}
                >
                  {createSubmitting ? (isTamil ? "உருவாக்குகிறது..." : "Creating...") : (isTamil ? "தொகுப்பை உருவாக்கு" : "Create Deck")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
