import React, { useState, useEffect, useMemo } from "react";
import { useLocation } from "react-router-dom";
import api from "../../services/api";
import "./LinguistFlashcards.css";

// SVG Line Icons for consistent LangLoop styling
const Icons = {
  Cards: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
      <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
    </svg>
  ),
  Published: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  ),
  Draft: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
  ),
  Archived: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="21 8 21 21 3 21 3 8" />
      <rect x="1" y="3" width="22" height="5" />
      <line x1="10" y1="12" x2="14" y2="12" />
    </svg>
  ),
  Plus: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  ),
  Upload: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="17 8 12 3 7 8" />
      <line x1="12" y1="3" x2="12" y2="15" />
    </svg>
  ),
  Search: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  ),
  Filter: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
    </svg>
  ),
  Edit: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" />
    </svg>
  ),
  Copy: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  ),
  Volume: () => (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
      <path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07" />
    </svg>
  ),
  Trash: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
    </svg>
  ),
  Close: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  ),
  ArrowRight: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="5" y1="12" x2="19" y2="12" />
      <polyline points="12 5 19 12 12 19" />
    </svg>
  ),
  Check: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  ),
  Restore: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="1 4 1 10 7 10" />
      <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" />
    </svg>
  ),
  Refresh: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="23 4 23 10 17 10" />
      <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
    </svg>
  ),
};

const getLanguageFlag = (name = "", code = "") => {
  const n = (name + " " + code).toLowerCase();
  if (n.includes("tamil") || n.includes("ta")) return "🇮🇳";
  if (n.includes("french") || n.includes("français") || n.includes("fr")) return "🇫🇷";
  if (n.includes("spanish") || n.includes("español") || n.includes("es")) return "🇪🇸";
  if (n.includes("german") || n.includes("deutsch") || n.includes("de")) return "🇩🇪";
  if (n.includes("italian") || n.includes("italiano") || n.includes("it")) return "🇮🇹";
  if (n.includes("japanese") || n.includes("nihongo") || n.includes("ja")) return "🇯🇵";
  if (n.includes("mandarin") || n.includes("chinese") || n.includes("zh")) return "🇨🇳";
  return "🌐";
};

export default function LinguistFlashcards() {
  const location = useLocation();

  // Current logged-in user. Language assignments are tied to this real user.
  const [currentUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "{}");
    } catch (e) {
      return {};
    }
  });

  // Theme support
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem("langloop_theme") || "dark";
  });

  useEffect(() => {
    const current = document.documentElement.getAttribute("data-theme") || "dark";
    setTheme(current);
  }, []);

  // Main real data state
  const [cards, setCards] = useState([]);
  const [decks, setDecks] = useState([]);
  const [languages, setLanguages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Toast notification state
  const [toast, setToast] = useState(null);
  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  // Filter & Search state
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedLanguage, setSelectedLanguage] = useState("all");
  const [selectedDeck, setSelectedDeck] = useState("all");
  const [selectedLevel, setSelectedLevel] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("all");

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 12;

  // Modals state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showArchiveModal, setShowArchiveModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);

  // Active item for Edit / Archive
  const [currentCard, setCurrentCard] = useState(null);

  // Create Form State
  const [createForm, setCreateForm] = useState({
    languageId: "",
    deckId: "",
    question: "",
    answer: "",
    pronunciationGuide: "",
    exampleSentence: "",
    difficultyRating: "BEGINNER",
  });
  const [createSubmitting, setCreateSubmitting] = useState(false);
  const [createError, setCreateError] = useState("");

  // Edit Form State
  const [editForm, setEditForm] = useState({
    id: null,
    deckId: "",
    question: "",
    answer: "",
    pronunciationGuide: "",
    exampleSentence: "",
    difficultyRating: "BEGINNER",
    status: "PUBLISHED",
  });
  const [editSubmitting, setEditSubmitting] = useState(false);
  const [editError, setEditError] = useState("");

  // Bulk CSV Import State
  const [importDeckId, setImportDeckId] = useState("");
  const [importFileName, setImportFileName] = useState("");
  const [parsedRows, setParsedRows] = useState([]);
  const [importSubmitting, setImportSubmitting] = useState(false);
  const [importError, setImportError] = useState("");

  // Initial Load
  useEffect(() => {
    loadAllData();
    // Check URL parameters (e.g. ?create=true or ?deckId=...)
    const params = new URLSearchParams(location.search);
    if (params.get("create") === "true") {
      setShowCreateModal(true);
    }
    const deckParam = params.get("deckId");
    if (deckParam) {
      setSelectedDeck(deckParam);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.search]);

  const loadAllData = async () => {
    setLoading(true);
    setError("");

    try {
      // 1. Fetch Languages
      const langRes = await api.get("/languages").catch(() => ({ data: [] }));
      const langList = Array.isArray(langRes.data) ? langRes.data : [];
      setLanguages(langList);

      // 2. Fetch Decks
      const deckRes = await api.get("/decks").catch(() => ({ data: [] }));
      const deckList = Array.isArray(deckRes.data) ? deckRes.data : [];
      setDecks(deckList);

      // 3. Fetch All Flashcards
      let cardList = [];
      try {
        const cardsRes = await api.get("/decks/cards");
        if (Array.isArray(cardsRes.data)) {
          cardList = cardsRes.data;
        }
      } catch (cErr) {
        console.warn("Could not fetch /decks/cards directly, aggregating from decks:", cErr);
      }

      // If backend returned empty cards or failed, aggregate from decks' flashcard arrays
      if (cardList.length === 0 && deckList.length > 0) {
        const aggregated = [];
        deckList.forEach((d) => {
          if (Array.isArray(d.flashcards)) {
            d.flashcards.forEach((c) => {
              aggregated.push({
                ...c,
                deckId: d.id,
                deckTitle: d.title,
                languageName: d.language?.languageName || d.languageName,
                languageId: d.language?.id || d.languageId,
                difficultyRating: c.difficultyRating || d.level || "BEGINNER",
                status: c.status || "PUBLISHED",
              });
            });
          }
        });
        if (aggregated.length > 0) cardList = aggregated;
      }

      setCards(cardList);

      const editParam = new URLSearchParams(window.location.search).get("edit");
      if (editParam) {
        const target = cardList.find((c) => String(c.id) === String(editParam));
        if (target) {
          handleOpenEditModal(target);
        }
      }
    } catch (err) {
      console.error("Failed to load flashcard management data:", err);
      setError("Unable to load flashcards and decks. Please check your connection and retry.");
    } finally {
      setLoading(false);
    }
  };

  // Only language tracks assigned to the logged-in linguist.
  // The backend exposes the assigned linguist on each LanguageTrack as
  // track.user or track.linguist.
  const assignedLanguages = useMemo(() => {
    const role = String(currentUser?.role || currentUser?.authorities?.[0]?.authority || "").toUpperCase();

    // This page is the linguist workspace. For a non-linguist session,
    // keep the existing language list so the component remains reusable.
    if (!role.includes("LINGUIST")) {
      return languages;
    }

    const currentId = currentUser?.id ?? currentUser?.userId ?? currentUser?.user?.id ?? null;
    const currentUsername = String(
      currentUser?.username ?? currentUser?.user?.username ?? ""
    ).trim().toLowerCase();

    return languages.filter((track) => {
      const assignedUser = track?.user || track?.linguist;
      if (!assignedUser) return false;

      const assignedId = assignedUser?.id ?? assignedUser?.userId ?? null;
      const assignedUsername = String(assignedUser?.username || "").trim().toLowerCase();

      if (currentId != null && assignedId != null && String(currentId) === String(assignedId)) {
        return true;
      }

      if (currentUsername && assignedUsername && currentUsername === assignedUsername) {
        return true;
      }

      return false;
    });
  }, [languages, currentUser]);

  // Decks belonging to the languages assigned to the logged-in linguist.
  const assignedLanguageIds = useMemo(
    () => new Set(assignedLanguages.map((l) => String(l.id))),
    [assignedLanguages]
  );

  // Decks available for the create form must also belong to an assigned language.
  const linguistCreateDecks = useMemo(() => {
    return decks.filter((d) => {
      const languageId = d?.language?.id ?? d?.languageId;
      return languageId != null && assignedLanguageIds.has(String(languageId));
    });
  }, [decks, assignedLanguageIds]);

  // 4 Stats Cards Computations
  const totalCardsCount = cards.length;
  const publishedCardsCount = cards.filter(
    (c) => !c.status || c.status.toUpperCase() === "PUBLISHED"
  ).length;
  const draftCardsCount = cards.filter(
    (c) => c.status && c.status.toUpperCase() === "DRAFT"
  ).length;
  const archivedCardsCount = cards.filter(
    (c) => c.status && c.status.toUpperCase() === "ARCHIVED"
  ).length;

  // Decks available for selected create/filter language
  const availableDecksForFilter = useMemo(() => {
    if (selectedLanguage === "all") return decks;
    return decks.filter(
      (d) =>
        String(d.language?.id) === String(selectedLanguage) ||
        String(d.languageId) === String(selectedLanguage) ||
        String(d.language?.languageName).toLowerCase() === String(selectedLanguage).toLowerCase()
    );
  }, [decks, selectedLanguage]);

  const availableDecksForCreate = useMemo(() => {
    const assignedDecks = decks.filter((d) => {
      const languageId = d?.language?.id ?? d?.languageId;
      return languageId != null && assignedLanguageIds.has(String(languageId));
    });

    if (!createForm.languageId) return assignedDecks;

    return assignedDecks.filter(
      (d) =>
        String(d.language?.id) === String(createForm.languageId) ||
        String(d.languageId) === String(createForm.languageId) ||
        String(d.language?.languageName || "").toLowerCase() === String(createForm.languageId).toLowerCase()
    );
  }, [decks, createForm.languageId, assignedLanguageIds]);

  // Filtered Cards
  const filteredCards = useMemo(() => {
    return cards.filter((card) => {
      // 1. Search Query Filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchFront = (card.question || card.frontText || "").toLowerCase().includes(q);
        const matchBack = (card.answer || card.backText || "").toLowerCase().includes(q);
        const matchPron = (card.pronunciationGuide || "").toLowerCase().includes(q);
        const matchEx = (card.exampleSentence || "").toLowerCase().includes(q);
        const matchDeck = (card.deckTitle || "").toLowerCase().includes(q);
        const matchLang = (card.languageName || "").toLowerCase().includes(q);
        if (!matchFront && !matchBack && !matchPron && !matchEx && !matchDeck && !matchLang) {
          return false;
        }
      }

      // 2. Language Filter
      if (selectedLanguage !== "all") {
        const cLangId = card.languageId;
        const cLangName = (card.languageName || "").toLowerCase();
        const matchId = String(cLangId) === String(selectedLanguage);
        const matchName = cLangName === String(selectedLanguage).toLowerCase();
        if (!matchId && !matchName) return false;
      }

      // 3. Deck Filter
      if (selectedDeck !== "all") {
        if (String(card.deckId) !== String(selectedDeck)) return false;
      }

      // 4. Level Filter
      if (selectedLevel !== "all") {
        const cLevel = (card.difficultyRating || card.level || "").toUpperCase();
        if (cLevel !== selectedLevel.toUpperCase()) return false;
      }

      // 5. Status Filter
      if (selectedStatus !== "all") {
        const cStatus = (card.status || "PUBLISHED").toUpperCase();
        if (cStatus !== selectedStatus.toUpperCase()) return false;
      }

      return true;
    });
  }, [cards, searchQuery, selectedLanguage, selectedDeck, selectedLevel, selectedStatus]);

  // Reset pagination to page 1 on filter/search change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedLanguage, selectedDeck, selectedLevel, selectedStatus]);

  // Paginated Slices
  const totalPages = Math.max(1, Math.ceil(filteredCards.length / itemsPerPage));
  const paginatedCards = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredCards.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredCards, currentPage, itemsPerPage]);

  const isAnyFilterActive =
    Boolean(searchQuery.trim()) ||
    selectedLanguage !== "all" ||
    selectedDeck !== "all" ||
    selectedLevel !== "all" ||
    selectedStatus !== "all";

  const handleResetFilters = () => {
    setSearchQuery("");
    setSelectedLanguage("all");
    setSelectedDeck("all");
    setSelectedLevel("all");
    setSelectedStatus("all");
  };

  // --------------------------------------------------------------------------
  // CREATE FLASHCARD (SAVE DRAFT OR PUBLISH)
  // --------------------------------------------------------------------------
  const handleOpenCreateModal = () => {
    const firstAssignedLanguage = assignedLanguages[0];
    const firstAssignedLanguageId = firstAssignedLanguage?.id || "";

    const firstAssignedDeck =
      linguistCreateDecks.find((d) => {
        const deckLanguageId = d?.language?.id ?? d?.languageId;
        return String(deckLanguageId) === String(firstAssignedLanguageId);
      }) || linguistCreateDecks[0];

    setCreateForm({
      languageId: firstAssignedLanguageId,
      deckId: firstAssignedDeck?.id || "",
      question: "",
      answer: "",
      pronunciationGuide: "",
      exampleSentence: "",
      difficultyRating: "BEGINNER",
    });
    setCreateError("");
    setShowCreateModal(true);
  };

  const handleSubmitCreateCard = async (status = "PUBLISHED") => {
    if (!createForm.languageId || !assignedLanguageIds.has(String(createForm.languageId))) {
      setCreateError("Please choose a language assigned to your linguist account.");
      return;
    }

    const selectedCreateDeck = decks.find((d) => String(d.id) === String(createForm.deckId));
    const selectedDeckLanguageId =
      selectedCreateDeck?.language?.id ?? selectedCreateDeck?.languageId;

    if (
      !selectedCreateDeck ||
      selectedDeckLanguageId == null ||
      !assignedLanguageIds.has(String(selectedDeckLanguageId))
    ) {
      setCreateError("Please choose a deck from one of your assigned languages.");
      return;
    }

    if (!createForm.deckId) {
      setCreateError("Please choose a deck for this flashcard.");
      return;
    }
    if (!createForm.question.trim() || !createForm.answer.trim()) {
      setCreateError("Front question and back answer are required.");
      return;
    }

    setCreateSubmitting(true);
    setCreateError("");

    try {
      const payload = {
        deckId: Number(createForm.deckId),
        question: createForm.question.trim(),
        answer: createForm.answer.trim(),
        pronunciationGuide: createForm.pronunciationGuide.trim() || null,
        exampleSentence: createForm.exampleSentence.trim() || null,
        difficultyRating: createForm.difficultyRating || "BEGINNER",
        status: status,
      };

      const res = await api.post("/decks/cards", payload);
      const newCard = res.data;

      // Enhance with deck and language display names if needed
      const parentDeck = decks.find((d) => String(d.id) === String(createForm.deckId));
      const enhancedCard = {
        ...newCard,
        deckId: Number(createForm.deckId),
        deckTitle: parentDeck?.title || newCard.deckTitle || "Deck #" + createForm.deckId,
        languageName: parentDeck?.language?.languageName || parentDeck?.languageName || newCard.languageName,
        languageId: parentDeck?.language?.id || parentDeck?.languageId || newCard.languageId,
        difficultyRating: payload.difficultyRating,
        status: status,
      };

      setCards((prev) => [enhancedCard, ...prev]);
      setShowCreateModal(false);
      showToast(
        status === "DRAFT"
          ? "Draft saved successfully!"
          : "Flashcard published successfully!",
        "success"
      );
    } catch (err) {
      console.error("Create card error:", err);
      setCreateError(err.response?.data?.message || "Failed to create flashcard. Please try again.");
    } finally {
      setCreateSubmitting(false);
    }
  };

  // --------------------------------------------------------------------------
  // EDIT FLASHCARD
  // --------------------------------------------------------------------------
  const handleOpenEditModal = (card) => {
    setCurrentCard(card);
    setEditForm({
      id: card.id,
      deckId: card.deckId || (decks[0]?.id || ""),
      question: card.question || card.frontText || "",
      answer: card.answer || card.backText || "",
      pronunciationGuide: card.pronunciationGuide || "",
      exampleSentence: card.exampleSentence || "",
      difficultyRating: card.difficultyRating || card.level || "BEGINNER",
      status: card.status || "PUBLISHED",
    });
    setEditError("");
    setShowEditModal(true);
  };

  const handleSubmitEditCard = async () => {
    if (!editForm.question.trim() || !editForm.answer.trim()) {
      setEditError("Both question and answer are required.");
      return;
    }

    setEditSubmitting(true);
    setEditError("");

    try {
      const payload = {
        deckId: editForm.deckId ? Number(editForm.deckId) : undefined,
        question: editForm.question.trim(),
        answer: editForm.answer.trim(),
        pronunciationGuide: editForm.pronunciationGuide.trim() || null,
        exampleSentence: editForm.exampleSentence.trim() || null,
        difficultyRating: editForm.difficultyRating,
        status: editForm.status,
      };

      const res = await api.put(`/decks/cards/${editForm.id}`, payload);
      const updated = res.data;

      const parentDeck = decks.find((d) => String(d.id) === String(editForm.deckId));
      setCards((prev) =>
        prev.map((c) =>
          c.id === editForm.id
            ? {
                ...c,
                ...updated,
                deckId: editForm.deckId ? Number(editForm.deckId) : c.deckId,
                deckTitle: parentDeck?.title || c.deckTitle,
                languageName: parentDeck?.language?.languageName || parentDeck?.languageName || c.languageName,
                languageId: parentDeck?.language?.id || parentDeck?.languageId || c.languageId,
                difficultyRating: editForm.difficultyRating,
                status: editForm.status,
              }
            : c
        )
      );

      setShowEditModal(false);
      showToast("Flashcard updated successfully!", "success");
    } catch (err) {
      console.error("Update card error:", err);
      setEditError(err.response?.data?.message || "Failed to update flashcard.");
    } finally {
      setEditSubmitting(false);
    }
  };

  // --------------------------------------------------------------------------
  // DUPLICATE FLASHCARD
  // --------------------------------------------------------------------------
  const handleDuplicateCard = async (card) => {
    try {
      const res = await api.post(`/decks/cards/${card.id}/duplicate`);
      const duplicated = res.data;

      const enhanced = {
        ...duplicated,
        deckId: card.deckId,
        deckTitle: card.deckTitle,
        languageName: card.languageName,
        languageId: card.languageId,
        difficultyRating: card.difficultyRating,
        status: card.status || "PUBLISHED",
      };

      setCards((prev) => [enhanced, ...prev]);
      showToast(`Flashcard "${card.question}" duplicated!`, "success");
    } catch (err) {
      console.error("Duplicate card error:", err);
      showToast(err.response?.data?.message || "Failed to duplicate flashcard.", "error");
    }
  };

  // --------------------------------------------------------------------------
  // ARCHIVE FLASHCARD
  // --------------------------------------------------------------------------
  const handleOpenArchiveModal = (card) => {
    setCurrentCard(card);
    setShowArchiveModal(true);
  };

  const handleConfirmArchive = async () => {
    if (!currentCard) return;

    try {
      await api.post(`/decks/cards/${currentCard.id}/archive`);
      setCards((prev) =>
        prev.map((c) => (c.id === currentCard.id ? { ...c, status: "ARCHIVED" } : c))
      );
      setShowArchiveModal(false);
      showToast("Flashcard moved to Archived.", "success");
    } catch (err) {
      console.error("Archive card error:", err);
      showToast(err.response?.data?.message || "Failed to archive flashcard.", "error");
    }
  };

  // Unarchive / Restore
  const handleRestoreCard = async (card) => {
    try {
      await api.put(`/decks/cards/${card.id}`, {
        ...card,
        status: "PUBLISHED",
      });
      setCards((prev) =>
        prev.map((c) => (c.id === card.id ? { ...c, status: "PUBLISHED" } : c))
      );
      showToast("Flashcard restored to Published!", "success");
    } catch (err) {
      console.error("Restore card error:", err);
      showToast(err.response?.data?.message || "Failed to restore flashcard.", "error");
    }
  };

  // --------------------------------------------------------------------------
  // BULK CSV IMPORT
  // --------------------------------------------------------------------------
  const handleOpenImportModal = () => {
    setImportDeckId(decks[0]?.id || "");
    setImportFileName("");
    setParsedRows([]);
    setImportError("");
    setShowImportModal(true);
  };

  const handleCSVFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImportFileName(file.name);
    setImportError("");

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const text = evt.target?.result;
        if (typeof text !== "string") return;

        // Parse CSV text with quote handling
        const lines = text.split(/\r?\n/).filter((line) => line.trim().length > 0);
        if (lines.length === 0) {
          setImportError("The selected CSV file is empty.");
          return;
        }

        const parsed = [];
        let startIndex = 0;

        // Detect header row
        const firstLineCols = parseCSVLine(lines[0]);
        const isHeader =
          firstLineCols.some((col) =>
            /front|question|term|back|answer|meaning|pronunciation|example|level|difficulty/i.test(col)
          );

        if (isHeader) {
          startIndex = 1;
        }

        for (let i = startIndex; i < lines.length; i++) {
          const cols = parseCSVLine(lines[i]);
          if (cols.length < 2) continue; // Skip malformed empty lines

          const question = cols[0]?.trim() || "";
          const answer = cols[1]?.trim() || "";
          const pronunciation = cols[2]?.trim() || "";
          const example = cols[3]?.trim() || "";
          let level = (cols[4]?.trim() || "BEGINNER").toUpperCase();
          if (!["BEGINNER", "INTERMEDIATE", "ADVANCED"].includes(level)) {
            level = "BEGINNER";
          }

          const isValid = Boolean(question && answer);
          parsed.push({
            rowNumber: i + 1,
            question,
            answer,
            pronunciationGuide: pronunciation,
            exampleSentence: example,
            difficultyRating: level,
            isValid,
            error: !isValid ? "Both question and answer are required" : null,
          });
        }

        setParsedRows(parsed);
      } catch (err) {
        console.error("CSV Parse Error:", err);
        setImportError("Failed to parse CSV file. Please ensure it is UTF-8 encoded.");
      }
    };

    reader.readAsText(file, "UTF-8");
  };

  // Helper for CSV line split respecting quotes
  const parseCSVLine = (line) => {
    const result = [];
    let cur = "";
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      if (char === '"') {
        if (inQuotes && line[i + 1] === '"') {
          cur += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (char === "," && !inQuotes) {
        result.push(cur);
        cur = "";
      } else {
        cur += char;
      }
    }
    result.push(cur);
    return result;
  };

  const handleExecuteImport = async () => {
    if (!importDeckId) {
      setImportError("Please select a target deck for imported cards.");
      return;
    }

    const validRows = parsedRows.filter((r) => r.isValid);
    if (validRows.length === 0) {
      setImportError("No valid flashcard rows found to import.");
      return;
    }

    setImportSubmitting(true);
    setImportError("");

    try {
      const batchPayload = validRows.map((r) => ({
        deckId: Number(importDeckId),
        question: r.question,
        answer: r.answer,
        pronunciationGuide: r.pronunciationGuide || null,
        exampleSentence: r.exampleSentence || null,
        difficultyRating: r.difficultyRating || "BEGINNER",
        status: "PUBLISHED",
      }));

      const res = await api.post("/decks/cards/batch", batchPayload);
      const createdCards = Array.isArray(res.data) ? res.data : [];

      const targetDeck = decks.find((d) => String(d.id) === String(importDeckId));
      const enhancedCards = createdCards.map((c) => ({
        ...c,
        deckId: Number(importDeckId),
        deckTitle: targetDeck?.title || c.deckTitle,
        languageName: targetDeck?.language?.languageName || targetDeck?.languageName || c.languageName,
        languageId: targetDeck?.language?.id || targetDeck?.languageId || c.languageId,
        status: "PUBLISHED",
      }));

      setCards((prev) => [...enhancedCards, ...prev]);
      setShowImportModal(false);
      showToast(`Successfully imported ${validRows.length} flashcards!`, "success");
    } catch (err) {
      console.error("Batch import error:", err);
      setImportError(err.response?.data?.message || "Batch import failed. Please try again.");
    } finally {
      setImportSubmitting(false);
    }
  };

  // --------------------------------------------------------------------------
  // RENDER
  // --------------------------------------------------------------------------
  return (
    <main className="deck-list-page linguist-flashcards-page" data-theme={theme}>
      {/* Background Ambient Glows */}
      <div className="flashcards-ambient-glow" aria-hidden="true">
        <div className="ambient-blob blob-1" />
        <div className="ambient-blob blob-2" />
        <div className="ambient-blob blob-3" />
      </div>

      {/* Floating Toast Notification */}
      {toast && (
        <div className={`flashcards-toast-banner ${toast.type}`}>
          <span className="toast-icon">
            {toast.type === "success" ? <Icons.Check /> : "⚠️"}
          </span>
          <span className="toast-text">{toast.message}</span>
          <button
            type="button"
            className="toast-close"
            onClick={() => setToast(null)}
            aria-label="Dismiss notification"
          >
            ×
          </button>
        </div>
      )}

      <div className="flashcards-container">
        {/* ===================================================================
            1. TOP HEADER & PRIMARY ACTIONS
        =================================================================== */}
        <header className="flashcards-top-header">
          <div className="header-info-group">
            <div className="header-breadcrumbs">
              <span className="breadcrumb-pill">Linguist Workspace</span>
              <span className="breadcrumb-sep">/</span>
              <span className="breadcrumb-current">Flashcards</span>
            </div>
            <h1 className="header-title">Flashcards</h1>
            <p className="header-subtitle">
              Manage, curate, and create high-retention language learning cards
            </p>
          </div>

          <div className="header-actions-group">
            <button
              type="button"
              className="btn-create-flashcard"
              onClick={handleOpenCreateModal}
              id="btn-create-flashcard-header"
            >
              <Icons.Plus />
              <span>Create Flashcard</span>
            </button>

            <button
              type="button"
              className="btn-import-csv"
              onClick={handleOpenImportModal}
              id="btn-import-csv-header"
            >
              <Icons.Upload />
              <span>Import CSV</span>
            </button>
          </div>
        </header>

        {/* ===================================================================
            2. FOUR SUMMARY STATS CARDS
        =================================================================== */}
        <section className="flashcards-stats-grid" aria-label="Flashcard Overview Metrics">
          {/* Card 1: Total Cards */}
          <div className="stat-glass-card card-total">
            <div className="stat-card-icon-wrap icon-purple">
              <Icons.Cards />
            </div>
            <div className="stat-card-content">
              <span className="stat-card-label">Total Cards</span>
              <span className="stat-card-value">{totalCardsCount.toLocaleString()}</span>
              <span className="stat-card-note">Across all your active decks</span>
            </div>
          </div>

          {/* Card 2: Published */}
          <div className="stat-glass-card card-published">
            <div className="stat-card-icon-wrap icon-emerald">
              <Icons.Published />
            </div>
            <div className="stat-card-content">
              <span className="stat-card-label">Published</span>
              <span className="stat-card-value text-emerald">{publishedCardsCount.toLocaleString()}</span>
              <span className="stat-card-note">Live in learner study loops</span>
            </div>
          </div>

          {/* Card 3: Drafts */}
          <div className="stat-glass-card card-drafts">
            <div className="stat-card-icon-wrap icon-amber">
              <Icons.Draft />
            </div>
            <div className="stat-card-content">
              <span className="stat-card-label">Drafts</span>
              <span className="stat-card-value text-amber">{draftCardsCount.toLocaleString()}</span>
              <span className="stat-card-note">Pending review or revision</span>
            </div>
          </div>

          {/* Card 4: Archived */}
          <div className="stat-glass-card card-archived">
            <div className="stat-card-icon-wrap icon-slate">
              <Icons.Archived />
            </div>
            <div className="stat-card-content">
              <span className="stat-card-label">Archived</span>
              <span className="stat-card-value text-slate">{archivedCardsCount.toLocaleString()}</span>
              <span className="stat-card-note">Hidden from active sessions</span>
            </div>
          </div>
        </section>

        {/* ===================================================================
            3. SEARCH AND FILTER CONTROLS BAR
        =================================================================== */}
        <section className="flashcards-controls-card">
          <div className="controls-row-top">
            {/* Search Input */}
            <div className="search-field-wrapper">
              <span className="search-field-icon" aria-hidden="true">
                <Icons.Search />
              </span>
              <input
                type="text"
                className="search-field-input"
                placeholder="Search by question, answer, deck, or language..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search flashcards"
              />
              {searchQuery && (
                <button
                  type="button"
                  className="search-clear-btn"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search input"
                >
                  ×
                </button>
              )}
            </div>

            {/* Quick Refresh */}
            <button
              type="button"
              className="refresh-btn"
              onClick={loadAllData}
              title="Refresh flashcard list from server"
              disabled={loading}
              aria-label="Refresh list"
            >
              <Icons.Refresh />
              <span>Refresh</span>
            </button>
          </div>

          <div className="controls-row-filters">
            {/* Language Filter */}
            <div className="filter-select-group">
              <label htmlFor="filter-language" className="filter-label">
                Language
              </label>
              <select
                id="filter-language"
                className="filter-select"
                value={selectedLanguage}
                onChange={(e) => {
                  setSelectedLanguage(e.target.value);
                  setSelectedDeck("all"); // Reset deck filter if language changes
                }}
              >
                <option value="all">🌐 All Languages</option>
                {languages.map((lang) => (
                  <option key={lang.id} value={lang.id}>
                    {getLanguageFlag(lang.languageName, lang.code)} {lang.languageName}
                  </option>
                ))}
              </select>
            </div>

            {/* Deck Filter */}
            <div className="filter-select-group">
              <label htmlFor="filter-deck" className="filter-label">
                Deck
              </label>
              <select
                id="filter-deck"
                className="filter-select"
                value={selectedDeck}
                onChange={(e) => setSelectedDeck(e.target.value)}
              >
                <option value="all">📚 All Decks</option>
                {availableDecksForFilter.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.title}
                  </option>
                ))}
              </select>
            </div>

            {/* Level Filter */}
            <div className="filter-select-group">
              <label htmlFor="filter-level" className="filter-label">
                Level
              </label>
              <select
                id="filter-level"
                className="filter-select"
                value={selectedLevel}
                onChange={(e) => setSelectedLevel(e.target.value)}
              >
                <option value="all">All Levels</option>
                <option value="BEGINNER">Beginner</option>
                <option value="INTERMEDIATE">Intermediate</option>
                <option value="ADVANCED">Advanced</option>
              </select>
            </div>

            {/* Status Filter */}
            <div className="filter-select-group">
              <label htmlFor="filter-status" className="filter-label">
                Status
              </label>
              <select
                id="filter-status"
                className="filter-select"
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
              >
                <option value="all">All Statuses</option>
                <option value="PUBLISHED">Published</option>
                <option value="DRAFT">Draft</option>
                <option value="ARCHIVED">Archived</option>
              </select>
            </div>

            {/* Clear Filters Button */}
            {isAnyFilterActive && (
              <button
                type="button"
                className="btn-clear-filters"
                onClick={handleResetFilters}
              >
                <span>Clear Filters</span>
                <Icons.Close />
              </button>
            )}
          </div>

          {/* Active Filter Summary / Result Counter */}
          <div className="results-summary-row">
            <span className="results-count-text">
              Showing <strong>{filteredCards.length}</strong>{" "}
              {filteredCards.length === 1 ? "flashcard" : "flashcards"}
              {isAnyFilterActive && " (filtered)"}
            </span>
          </div>
        </section>

        {/* ===================================================================
            4. MAIN CARDS VIEW / ERROR / EMPTY / LOADING STATES
        =================================================================== */}
        {loading ? (
          <div className="flashcards-loading-wrap" aria-live="polite">
            <div className="loading-spinner-ring" />
            <p className="loading-text">Loading flashcards from database...</p>
          </div>
        ) : error ? (
          <div className="flashcards-error-state" role="alert">
            <div className="error-icon-box">⚠️</div>
            <h3 className="error-title">Unable to Load Flashcards</h3>
            <p className="error-desc">{error}</p>
            <button
              type="button"
              className="btn-retry-load"
              onClick={loadAllData}
            >
              <Icons.Refresh />
              <span>Retry</span>
            </button>
          </div>
        ) : filteredCards.length === 0 ? (
          /* Empty State */
          <div className="flashcards-empty-state">
            <div className="empty-icon-box">
              <Icons.Cards />
            </div>
            {isAnyFilterActive ? (
              <>
                <h3 className="empty-title">No Matching Flashcards Found</h3>
                <p className="empty-desc">
                  No cards matched your current search and filter criteria. Try broadening your filters or search terms.
                </p>
                <button
                  type="button"
                  className="btn-clear-filters-empty"
                  onClick={handleResetFilters}
                >
                  Clear All Filters
                </button>
              </>
            ) : (
              <>
                <h3 className="empty-title">No Flashcards Created Yet</h3>
                <p className="empty-desc">
                  Start building high-retention learning content by creating your first card or importing from a CSV spreadsheet.
                </p>
                <div className="empty-actions-row">
                  <button
                    type="button"
                    className="btn-create-flashcard"
                    onClick={handleOpenCreateModal}
                  >
                    <Icons.Plus />
                    <span>Create First Flashcard</span>
                  </button>
                  <button
                    type="button"
                    className="btn-import-csv"
                    onClick={handleOpenImportModal}
                  >
                    <Icons.Upload />
                    <span>Import from CSV</span>
                  </button>
                </div>
              </>
            )}
          </div>
        ) : (
          <>
            {/* Flashcard Cards Grid */}
            <div className="flashcards-cards-grid">
              {paginatedCards.map((card) => {
                const status = (card.status || "PUBLISHED").toUpperCase();
                const level = (card.difficultyRating || card.level || "BEGINNER").toUpperCase();
                const flag = getLanguageFlag(card.languageName);

                return (
                  <article
                    key={card.id}
                    className={`flashcard-item-card status-${status.toLowerCase()}`}
                  >
                    {/* Card Header: Status, Level & Language */}
                    <div className="card-item-header">
                      <div className="card-tags-left">
                        {/* Status Badge */}
                        <span className={`badge-status badge-status-${status.toLowerCase()}`}>
                          <span className="status-dot" />
                          {status}
                        </span>

                        {/* Level Badge */}
                        <span className={`badge-level badge-level-${level.toLowerCase()}`}>
                          {level}
                        </span>
                      </div>

                      {/* Language Flag & Name */}
                      <span className="card-lang-tag" title={card.languageName || "Language"}>
                        <span className="lang-flag">{flag}</span>
                        <span className="lang-name">{card.languageName || "Language"}</span>
                      </span>
                    </div>

                    {/* Card Body: Front & Back */}
                    <div className="card-item-body">
                      {/* Front Section */}
                      <div className="card-side-box front-side">
                        <span className="side-label">FRONT / QUESTION</span>
                        <h4 className="side-content front-text">
                          {card.question || card.frontText}
                        </h4>

                        {/* Pronunciation Guide if present */}
                        {card.pronunciationGuide && (
                          <div className="side-pronunciation">
                            <Icons.Volume />
                            <span>{card.pronunciationGuide}</span>
                          </div>
                        )}
                      </div>

                      {/* Flip Divider */}
                      <div className="card-divider-arrow" aria-hidden="true">
                        <Icons.ArrowRight />
                      </div>

                      {/* Back Section */}
                      <div className="card-side-box back-side">
                        <span className="side-label">BACK / ANSWER</span>
                        <p className="side-content back-text">
                          {card.answer || card.backText}
                        </p>
                      </div>

                      {/* Example Sentence if present */}
                      {card.exampleSentence && (
                        <div className="card-example-box">
                          <span className="example-label">Example:</span>
                          <span className="example-text">“{card.exampleSentence}”</span>
                        </div>
                      )}
                    </div>

                    {/* Card Footer: Metadata & Actions */}
                    <div className="card-item-footer">
                      <div className="card-deck-badge" title={`Belongs to ${card.deckTitle || "Deck"}`}>
                        <span className="deck-icon">📚</span>
                        <span className="deck-name">{card.deckTitle || "General Deck"}</span>
                      </div>

                      <div className="card-actions-toolbar">
                        {/* Edit Button */}
                        <button
                          type="button"
                          className="card-action-btn btn-edit"
                          onClick={() => handleOpenEditModal(card)}
                          title="Edit flashcard details"
                          aria-label={`Edit flashcard ${card.question}`}
                        >
                          <Icons.Edit />
                          <span className="action-btn-label">Edit</span>
                        </button>

                        {/* Duplicate Button */}
                        <button
                          type="button"
                          className="card-action-btn btn-copy"
                          onClick={() => handleDuplicateCard(card)}
                          title="Duplicate this flashcard"
                          aria-label={`Duplicate flashcard ${card.question}`}
                        >
                          <Icons.Copy />
                          <span className="action-btn-label">Duplicate</span>
                        </button>

                        {/* Archive or Restore Button */}
                        {status === "ARCHIVED" ? (
                          <button
                            type="button"
                            className="card-action-btn btn-restore"
                            onClick={() => handleRestoreCard(card)}
                            title="Restore card to Published"
                            aria-label={`Restore flashcard ${card.question}`}
                          >
                            <Icons.Restore />
                            <span className="action-btn-label">Restore</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="card-action-btn btn-archive"
                            onClick={() => handleOpenArchiveModal(card)}
                            title="Archive flashcard"
                            aria-label={`Archive flashcard ${card.question}`}
                          >
                            <Icons.Archived />
                            <span className="action-btn-label">Archive</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <nav className="flashcards-pagination-bar" aria-label="Flashcards Pagination">
                <button
                  type="button"
                  className="pagination-arrow-btn"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  aria-label="Previous Page"
                >
                  ‹ Previous
                </button>

                <div className="pagination-pages-list">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                    <button
                      key={pageNum}
                      type="button"
                      className={`pagination-page-num ${currentPage === pageNum ? "active" : ""}`}
                      onClick={() => setCurrentPage(pageNum)}
                    >
                      {pageNum}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  className="pagination-arrow-btn"
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  aria-label="Next Page"
                >
                  Next ›
                </button>
              </nav>
            )}
          </>
        )}
      </div>

      {/* =====================================================================
          5. MODAL: CREATE FLASHCARD (SAVE DRAFT / PUBLISH)
      ===================================================================== */}
      {showCreateModal && (
        <div className="flashcards-modal-backdrop" role="dialog" aria-modal="true">
          <div className="flashcards-modal-window">
            <div className="modal-header-row">
              <div className="modal-title-wrap">
                <span className="modal-badge-eyebrow">Content Creation</span>
                <h2 className="modal-title">Create New Flashcard</h2>
              </div>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setShowCreateModal(false)}
                aria-label="Close dialog"
              >
                <Icons.Close />
              </button>
            </div>

            {createError && (
              <div className="modal-error-alert" role="alert">
                {createError}
              </div>
            )}

            <form
              className="modal-form-body"
              onSubmit={(e) => {
                e.preventDefault();
                handleSubmitCreateCard("PUBLISHED");
              }}
            >
              {/* Language & Deck Selection */}
              <div className="modal-form-grid-2">
                <div className="form-field-group">
                  <label htmlFor="create-lang-select" className="form-label">
                    Language
                  </label>
                  <select
                    id="create-lang-select"
                    className="form-input-select"
                    value={createForm.languageId}
                    onChange={(e) => {
                      const newLangId = e.target.value;
                      setCreateForm((prev) => ({
                        ...prev,
                        languageId: newLangId,
                        deckId:
                          availableDecksForCreate.find(
                            (d) =>
                              String(d.language?.id) === String(newLangId) ||
                              String(d.languageId) === String(newLangId)
                          )?.id || "",
                      }));
                    }}
                  >
                    <option value="">Select Language</option>
                    {assignedLanguages.length === 0 ? (
                      <option value="" disabled>
                        No language assigned
                      </option>
                    ) : null}
                    {assignedLanguages.map((l) => (
                      <option key={l.id} value={l.id}>
                        {getLanguageFlag(l.languageName, l.isoCode || l.code)} {l.languageName || l.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-field-group">
                  <label htmlFor="create-deck-select" className="form-label">
                    Target Deck <span className="field-required">*</span>
                  </label>
                  <select
                    id="create-deck-select"
                    className="form-input-select"
                    required
                    value={createForm.deckId}
                    onChange={(e) => setCreateForm((prev) => ({ ...prev, deckId: e.target.value }))}
                  >
                    <option value="">Select Target Deck</option>
                    {availableDecksForCreate.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.title}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Front: Question / Target Word */}
              <div className="form-field-group">
                <label htmlFor="create-question-input" className="form-label">
                  Front (Question / Prompt / Word) <span className="field-required">*</span>
                </label>
                <textarea
                  id="create-question-input"
                  className="form-input-textarea"
                  rows={2}
                  required
                  placeholder="e.g., Bonjour or How do you say 'Thank you' in French?"
                  value={createForm.question}
                  onChange={(e) => setCreateForm((prev) => ({ ...prev, question: e.target.value }))}
                />
              </div>

              {/* Back: Answer / Meaning */}
              <div className="form-field-group">
                <label htmlFor="create-answer-input" className="form-label">
                  Back (Answer / Translation / Definition) <span className="field-required">*</span>
                </label>
                <textarea
                  id="create-answer-input"
                  className="form-input-textarea"
                  rows={2}
                  required
                  placeholder="e.g., Hello or Good day"
                  value={createForm.answer}
                  onChange={(e) => setCreateForm((prev) => ({ ...prev, answer: e.target.value }))}
                />
              </div>

              {/* Pronunciation & Level */}
              <div className="modal-form-grid-2">
                <div className="form-field-group">
                  <label htmlFor="create-pronunciation-input" className="form-label">
                    Pronunciation Guide <span className="field-optional">(Optional)</span>
                  </label>
                  <input
                    id="create-pronunciation-input"
                    type="text"
                    className="form-input-text"
                    placeholder="e.g., /bɔ̃.ʒuʁ/ or [bon-ZHOOR]"
                    value={createForm.pronunciationGuide}
                    onChange={(e) => setCreateForm((prev) => ({ ...prev, pronunciationGuide: e.target.value }))}
                  />
                </div>

                <div className="form-field-group">
                  <label htmlFor="create-level-select" className="form-label">
                    Difficulty Rating
                  </label>
                  <select
                    id="create-level-select"
                    className="form-input-select"
                    value={createForm.difficultyRating}
                    onChange={(e) => setCreateForm((prev) => ({ ...prev, difficultyRating: e.target.value }))}
                  >
                    <option value="BEGINNER">Beginner</option>
                    <option value="INTERMEDIATE">Intermediate</option>
                    <option value="ADVANCED">Advanced</option>
                  </select>
                </div>
              </div>

              {/* Example Sentence */}
              <div className="form-field-group">
                <label htmlFor="create-example-input" className="form-label">
                  Example Sentence <span className="field-optional">(Optional)</span>
                </label>
                <textarea
                  id="create-example-input"
                  className="form-input-textarea"
                  rows={2}
                  placeholder="e.g., Bonjour, comment allez-vous aujourd'hui ?"
                  value={createForm.exampleSentence}
                  onChange={(e) => setCreateForm((prev) => ({ ...prev, exampleSentence: e.target.value }))}
                />
              </div>

              {/* Modal Footer Actions */}
              <div className="modal-footer-actions">
                <button
                  type="button"
                  className="btn-modal-cancel"
                  onClick={() => setShowCreateModal(false)}
                  disabled={createSubmitting}
                >
                  Cancel
                </button>

                <div className="modal-action-buttons-right">
                  <button
                    type="button"
                    className="btn-modal-draft"
                    onClick={() => handleSubmitCreateCard("DRAFT")}
                    disabled={createSubmitting}
                  >
                    {createSubmitting ? "Saving..." : "Save Draft"}
                  </button>

                  <button
                    type="submit"
                    className="btn-modal-publish"
                    disabled={createSubmitting}
                  >
                    {createSubmitting ? "Publishing..." : "Publish Flashcard"}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =====================================================================
          6. MODAL: EDIT FLASHCARD
      ===================================================================== */}
      {showEditModal && currentCard && (
        <div className="flashcards-modal-backdrop" role="dialog" aria-modal="true">
          <div className="flashcards-modal-window">
            <div className="modal-header-row">
              <div className="modal-title-wrap">
                <span className="modal-badge-eyebrow">Card Editor</span>
                <h2 className="modal-title">Edit Flashcard</h2>
              </div>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setShowEditModal(false)}
                aria-label="Close dialog"
              >
                <Icons.Close />
              </button>
            </div>

            {editError && (
              <div className="modal-error-alert" role="alert">
                {editError}
              </div>
            )}

            <form
              className="modal-form-body"
              onSubmit={(e) => {
                e.preventDefault();
                handleSubmitEditCard();
              }}
            >
              {/* Deck & Status */}
              <div className="modal-form-grid-2">
                <div className="form-field-group">
                  <label htmlFor="edit-deck-select" className="form-label">
                    Deck
                  </label>
                  <select
                    id="edit-deck-select"
                    className="form-input-select"
                    value={editForm.deckId}
                    onChange={(e) => setEditForm((prev) => ({ ...prev, deckId: e.target.value }))}
                  >
                    {decks.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-field-group">
                  <label htmlFor="edit-status-select" className="form-label">
                    Status
                  </label>
                  <select
                    id="edit-status-select"
                    className="form-input-select"
                    value={editForm.status}
                    onChange={(e) => setEditForm((prev) => ({ ...prev, status: e.target.value }))}
                  >
                    <option value="PUBLISHED">Published</option>
                    <option value="DRAFT">Draft</option>
                    <option value="ARCHIVED">Archived</option>
                  </select>
                </div>
              </div>

              {/* Front */}
              <div className="form-field-group">
                <label htmlFor="edit-question-input" className="form-label">
                  Front (Question / Word) <span className="field-required">*</span>
                </label>
                <textarea
                  id="edit-question-input"
                  className="form-input-textarea"
                  rows={2}
                  required
                  value={editForm.question}
                  onChange={(e) => setEditForm((prev) => ({ ...prev, question: e.target.value }))}
                />
              </div>

              {/* Back */}
              <div className="form-field-group">
                <label htmlFor="edit-answer-input" className="form-label">
                  Back (Answer / Translation) <span className="field-required">*</span>
                </label>
                <textarea
                  id="edit-answer-input"
                  className="form-input-textarea"
                  rows={2}
                  required
                  value={editForm.answer}
                  onChange={(e) => setEditForm((prev) => ({ ...prev, answer: e.target.value }))}
                />
              </div>

              {/* Pronunciation & Level */}
              <div className="modal-form-grid-2">
                <div className="form-field-group">
                  <label htmlFor="edit-pronunciation-input" className="form-label">
                    Pronunciation Guide
                  </label>
                  <input
                    id="edit-pronunciation-input"
                    type="text"
                    className="form-input-text"
                    value={editForm.pronunciationGuide}
                    onChange={(e) => setEditForm((prev) => ({ ...prev, pronunciationGuide: e.target.value }))}
                  />
                </div>

                <div className="form-field-group">
                  <label htmlFor="edit-level-select" className="form-label">
                    Difficulty Rating
                  </label>
                  <select
                    id="edit-level-select"
                    className="form-input-select"
                    value={editForm.difficultyRating}
                    onChange={(e) => setEditForm((prev) => ({ ...prev, difficultyRating: e.target.value }))}
                  >
                    <option value="BEGINNER">Beginner</option>
                    <option value="INTERMEDIATE">Intermediate</option>
                    <option value="ADVANCED">Advanced</option>
                  </select>
                </div>
              </div>

              {/* Example Sentence */}
              <div className="form-field-group">
                <label htmlFor="edit-example-input" className="form-label">
                  Example Sentence
                </label>
                <textarea
                  id="edit-example-input"
                  className="form-input-textarea"
                  rows={2}
                  value={editForm.exampleSentence}
                  onChange={(e) => setEditForm((prev) => ({ ...prev, exampleSentence: e.target.value }))}
                />
              </div>

              {/* Modal Footer */}
              <div className="modal-footer-actions">
                <button
                  type="button"
                  className="btn-modal-cancel"
                  onClick={() => setShowEditModal(false)}
                  disabled={editSubmitting}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="btn-modal-publish"
                  disabled={editSubmitting}
                >
                  {editSubmitting ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =====================================================================
          7. MODAL: CONFIRM ARCHIVE
      ===================================================================== */}
      {showArchiveModal && currentCard && (
        <div className="flashcards-modal-backdrop" role="dialog" aria-modal="true">
          <div className="flashcards-modal-window modal-confirm-window">
            <div className="confirm-icon-box">
              <Icons.Archived />
            </div>
            <h2 className="confirm-title">Archive Flashcard?</h2>
            <p className="confirm-desc">
              Archived cards will no longer be served to learners in active study sessions. You can restore it to published at any time.
            </p>

            <div className="confirm-card-preview">
              <div className="preview-label">Front:</div>
              <div className="preview-val front">{currentCard.question || currentCard.frontText}</div>
              <div className="preview-label">Back:</div>
              <div className="preview-val back">{currentCard.answer || currentCard.backText}</div>
            </div>

            <div className="confirm-footer-actions">
              <button
                type="button"
                className="btn-modal-cancel"
                onClick={() => setShowArchiveModal(false)}
              >
                Cancel
              </button>

              <button
                type="button"
                className="btn-confirm-archive"
                onClick={handleConfirmArchive}
              >
                Archive Card
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          8. MODAL: BULK CSV IMPORT
      ===================================================================== */}
      {showImportModal && (
        <div className="flashcards-modal-backdrop" role="dialog" aria-modal="true">
          <div className="flashcards-modal-window modal-import-window">
            <div className="modal-header-row">
              <div className="modal-title-wrap">
                <span className="modal-badge-eyebrow">Batch Operations</span>
                <h2 className="modal-title">Bulk Import Flashcards (CSV)</h2>
              </div>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setShowImportModal(false)}
                aria-label="Close dialog"
              >
                <Icons.Close />
              </button>
            </div>

            {importError && (
              <div className="modal-error-alert" role="alert">
                {importError}
              </div>
            )}

            <div className="modal-form-body">
              {/* Target Deck */}
              <div className="form-field-group">
                <label htmlFor="import-deck-select" className="form-label">
                  Target Deck <span className="field-required">*</span>
                </label>
                <select
                  id="import-deck-select"
                  className="form-input-select"
                  required
                  value={importDeckId}
                  onChange={(e) => setImportDeckId(e.target.value)}
                >
                  <option value="">Choose target deck...</option>
                  {decks.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.title} ({d.language?.languageName || d.languageName || "General"})
                    </option>
                  ))}
                </select>
              </div>

              {/* CSV Upload Zone */}
              <div className="csv-dropzone-box">
                <input
                  type="file"
                  id="csv-file-input"
                  accept=".csv,text/csv"
                  className="csv-file-hidden"
                  onChange={handleCSVFileUpload}
                />
                <label htmlFor="csv-file-input" className="csv-dropzone-label">
                  <div className="dropzone-icon">
                    <Icons.Upload />
                  </div>
                  <span className="dropzone-text-primary">
                    {importFileName ? `Selected: ${importFileName}` : "Click or drag & drop .csv file here"}
                  </span>
                  <span className="dropzone-text-secondary">
                    UTF-8 encoded format. Columns: Question, Answer, Pronunciation, Example, Level
                  </span>
                </label>
              </div>

              {/* CSV Preview Table */}
              {parsedRows.length > 0 && (
                <div className="csv-preview-section">
                  <div className="preview-header-stats">
                    <span className="preview-count valid">
                      ✓ {parsedRows.filter((r) => r.isValid).length} Valid Cards
                    </span>
                    {parsedRows.some((r) => !r.isValid) && (
                      <span className="preview-count invalid">
                        ⚠ {parsedRows.filter((r) => !r.isValid).length} Invalid Rows
                      </span>
                    )}
                  </div>

                  <div className="csv-preview-table-wrap">
                    <table className="csv-preview-table">
                      <thead>
                        <tr>
                          <th>#</th>
                          <th>Question</th>
                          <th>Answer</th>
                          <th>Pronunciation</th>
                          <th>Level</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {parsedRows.slice(0, 8).map((row, idx) => (
                          <tr key={idx} className={row.isValid ? "row-valid" : "row-invalid"}>
                            <td>{row.rowNumber}</td>
                            <td>{row.question || <em className="text-muted">(missing)</em>}</td>
                            <td>{row.answer || <em className="text-muted">(missing)</em>}</td>
                            <td>{row.pronunciationGuide || "—"}</td>
                            <td>{row.difficultyRating}</td>
                            <td>
                              {row.isValid ? (
                                <span className="csv-status-valid">Ready</span>
                              ) : (
                                <span className="csv-status-error">{row.error}</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    {parsedRows.length > 8 && (
                      <div className="preview-more-note">
                        ...and {parsedRows.length - 8} more rows parsed.
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Import Modal Footer */}
              <div className="modal-footer-actions">
                <button
                  type="button"
                  className="btn-modal-cancel"
                  onClick={() => setShowImportModal(false)}
                  disabled={importSubmitting}
                >
                  Cancel
                </button>

                <button
                  type="button"
                  className="btn-modal-publish"
                  onClick={handleExecuteImport}
                  disabled={
                    importSubmitting ||
                    !importDeckId ||
                    parsedRows.filter((r) => r.isValid).length === 0
                  }
                >
                  {importSubmitting
                    ? "Importing Cards..."
                    : `Import ${parsedRows.filter((r) => r.isValid).length} Cards`}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
