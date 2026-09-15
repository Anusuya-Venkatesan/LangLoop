// import React, { useState, useEffect, useMemo, useCallback } from "react";
// import { useNavigate } from "react-router-dom";
// import api from "../../services/api";
// import "./LinguistContentLibrary.css";

// // SVG Line Icons
// const Icons = {
//   Library: () => (
//     <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//       <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
//       <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
//     </svg>
//   ),
//   Flashcard: () => (
//     <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//       <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
//       <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
//     </svg>
//   ),
//   Lesson: () => (
//     <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//       <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
//       <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
//     </svg>
//   ),
//   Quiz: () => (
//     <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//       <circle cx="12" cy="12" r="10" />
//       <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
//       <line x1="12" y1="17" x2="12.01" y2="17" />
//     </svg>
//   ),
//   Conversation: () => (
//     <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//       <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
//     </svg>
//   ),
//   Listening: () => (
//     <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//       <path d="M3 18v-6a9 9 0 0 1 18 0v6" />
//       <path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z" />
//     </svg>
//   ),
//   Grammar: () => (
//     <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//       <polyline points="4 7 4 4 20 4 20 7" />
//       <line x1="9" y1="20" x2="15" y2="20" />
//       <line x1="12" y1="4" x2="12" y2="20" />
//     </svg>
//   ),
//   CheckCircle: () => (
//     <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//       <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
//       <polyline points="22 4 12 14.01 9 11.01" />
//     </svg>
//   ),
//   Draft: () => (
//     <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//       <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
//       <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
//     </svg>
//   ),
//   Archive: () => (
//     <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//       <polyline points="21 8 21 21 3 21 3 8" />
//       <rect x="1" y="3" width="22" height="5" />
//       <line x1="10" y1="12" x2="14" y2="12" />
//     </svg>
//   ),
//   Plus: () => (
//     <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
//       <line x1="12" y1="5" x2="12" y2="19" />
//       <line x1="5" y1="12" x2="19" y2="12" />
//     </svg>
//   ),
//   Upload: () => (
//     <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//       <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
//       <polyline points="17 8 12 3 7 8" />
//       <line x1="12" y1="3" x2="12" y2="15" />
//     </svg>
//   ),
//   Search: () => (
//     <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//       <circle cx="11" cy="11" r="8" />
//       <line x1="21" y1="21" x2="16.65" y2="16.65" />
//     </svg>
//   ),
//   Refresh: () => (
//     <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//       <polyline points="23 4 23 10 17 10" />
//       <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
//     </svg>
//   ),
//   Close: () => (
//     <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//       <line x1="18" y1="6" x2="6" y2="18" />
//       <line x1="6" y1="6" x2="18" y2="18" />
//     </svg>
//   ),
//   Edit: () => (
//     <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//       <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" />
//     </svg>
//   ),
//   Copy: () => (
//     <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//       <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
//       <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
//     </svg>
//   ),
//   FolderMove: () => (
//     <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//       <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
//       <polygon points="12 11 12 17 16 14" />
//     </svg>
//   ),
//   Trash: () => (
//     <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//       <polyline points="3 6 5 6 21 6" />
//       <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
//     </svg>
//   ),
//   MoreHorizontal: () => (
//     <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//       <circle cx="12" cy="12" r="1" />
//       <circle cx="19" cy="12" r="1" />
//       <circle cx="5" cy="12" r="1" />
//     </svg>
//   ),
//   Eye: () => (
//     <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//       <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
//       <circle cx="12" cy="12" r="3" />
//     </svg>
//   ),
//   Grid: () => (
//     <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//       <rect x="3" y="3" width="7" height="7" />
//       <rect x="14" y="3" width="7" height="7" />
//       <rect x="14" y="14" width="7" height="7" />
//       <rect x="3" y="14" width="7" height="7" />
//     </svg>
//   ),
//   List: () => (
//     <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//       <line x1="8" y1="6" x2="21" y2="6" />
//       <line x1="8" y1="12" x2="21" y2="12" />
//       <line x1="8" y1="18" x2="21" y2="18" />
//       <line x1="3" y1="6" x2="3.01" y2="6" />
//       <line x1="3" y1="12" x2="3.01" y2="12" />
//       <line x1="3" y1="18" x2="3.01" y2="18" />
//     </svg>
//   ),
//   Folders: () => (
//     <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//       <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
//     </svg>
//   ),
// };

// const getLanguageFlag = (langName, code) => {
//   if (!langName && !code) return "🌐";
//   const str = `${langName || ""} ${code || ""}`.toLowerCase();
//   if (str.includes("french") || str.includes("fr")) return "🇫🇷";
//   if (str.includes("spanish") || str.includes("es")) return "🇪🇸";
//   if (str.includes("german") || str.includes("de")) return "🇩🇪";
//   if (str.includes("japanese") || str.includes("ja") || str.includes("jp")) return "🇯🇵";
//   if (str.includes("mandarin") || str.includes("chinese") || str.includes("zh")) return "🇨🇳";
//   if (str.includes("italian") || str.includes("it")) return "🇮🇹";
//   if (str.includes("russian") || str.includes("ru")) return "🇷🇺";
//   if (str.includes("korean") || str.includes("ko")) return "🇰🇷";
//   if (str.includes("english") || str.includes("en")) return "🇬🇧";
//   return "🌐";
// };

// export default function LinguistContentLibrary() {
//   const navigate = useNavigate();

//   // Primary Data State
//   const [cards, setCards] = useState([]);
//   const [decks, setDecks] = useState([]);
//   const [languages, setLanguages] = useState([]);
//   const [analytics, setAnalytics] = useState(null);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState(null);

//   // Filter & Search State
//   const [searchQuery, setSearchQuery] = useState("");
//   const [selectedType, setSelectedType] = useState("all");
//   const [selectedLanguage, setSelectedLanguage] = useState("all");
//   const [selectedLevel, setSelectedLevel] = useState("all");
//   const [selectedDeck, setSelectedDeck] = useState("all");
//   const [selectedStatus, setSelectedStatus] = useState("all");
//   const [viewMode, setViewMode] = useState("grid"); // "grid" | "list" | "collections"

//   // Dropdown menus state (key: cardId)
//   const [openDropdownId, setOpenDropdownId] = useState(null);

//   // Modals state
//   const [showCreateModal, setShowCreateModal] = useState(false);
//   const [createStep, setCreateStep] = useState(1); // 1: choose type, 2: editor form or unsupported info
//   const [pickedContentType, setPickedContentType] = useState("FLASHCARD");

//   const [createForm, setCreateForm] = useState({
//     languageId: "",
//     deckId: "",
//     question: "",
//     answer: "",
//     pronunciationGuide: "",
//     difficultyRating: "BEGINNER",
//     exampleSentence: "",
//   });
//   const [createSubmitting, setCreateSubmitting] = useState(false);
//   const [createError, setCreateError] = useState("");

//   // Edit Modal state
//   const [showEditModal, setShowEditModal] = useState(false);
//   const [editingCard, setEditingCard] = useState(null);
//   const [editForm, setEditForm] = useState({
//     deckId: "",
//     question: "",
//     answer: "",
//     pronunciationGuide: "",
//     difficultyRating: "BEGINNER",
//     exampleSentence: "",
//     status: "PUBLISHED",
//   });
//   const [editSubmitting, setEditSubmitting] = useState(false);
//   const [editError, setEditError] = useState("");

//   // Move to Deck Modal
//   const [showMoveModal, setShowMoveModal] = useState(false);
//   const [movingCard, setMovingCard] = useState(null);
//   const [targetMoveDeckId, setTargetMoveDeckId] = useState("");
//   const [moveSubmitting, setMoveSubmitting] = useState(false);

//   // Archive Confirm Modal
//   const [showArchiveModal, setShowArchiveModal] = useState(false);
//   const [archivingCard, setArchivingCard] = useState(null);
//   const [archiveSubmitting, setArchiveSubmitting] = useState(false);

//   // Delete Confirm Modal
//   const [showDeleteModal, setShowDeleteModal] = useState(false);
//   const [deletingCard, setDeletingCard] = useState(null);
//   const [deleteSubmitting, setDeleteSubmitting] = useState(false);

//   // Details & Performance Modal
//   const [showDetailModal, setShowDetailModal] = useState(false);
//   const [detailCard, setDetailCard] = useState(null);

//   // CSV Import Modal
//   const [showImportModal, setShowImportModal] = useState(false);
//   const [importDeckId, setImportDeckId] = useState("");
//   const [importRows, setImportRows] = useState([]);
//   const [importFileName, setImportFileName] = useState("");
//   const [importErrors, setImportErrors] = useState([]);
//   const [importSubmitting, setImportSubmitting] = useState(false);
//   const [importError, setImportError] = useState("");

//   // Toast feedback
//   const [toast, setToast] = useState(null);

//   const showToast = useCallback((message, type = "success") => {
//     setToast({ message, type });
//     setTimeout(() => {
//       setToast(null);
//     }, 4500);
//   }, []);

//   // Close dropdown on click outside
//   useEffect(() => {
//     const handleOutsideClick = (e) => {
//       if (!e.target.closest(".more-actions-wrap")) {
//         setOpenDropdownId(null);
//       }
//     };
//     window.addEventListener("click", handleOutsideClick);
//     return () => window.removeEventListener("click", handleOutsideClick);
//   }, []);

//   // Load All Data from Backend
//   const loadLibraryData = useCallback(async () => {
//     setLoading(true);
//     setError(null);
//     try {
//       const [cardsRes, decksRes, langsRes, analyticsRes] = await Promise.allSettled([
//         api.get("/decks/cards"),
//         api.get("/decks"),
//         api.get("/languages"),
//         api.get("/analytics/linguist"),
//       ]);

//       const rawCards = cardsRes.status === "fulfilled" && Array.isArray(cardsRes.value?.data)
//         ? cardsRes.value.data
//         : [];
//       const rawDecks = decksRes.status === "fulfilled" && Array.isArray(decksRes.value?.data)
//         ? decksRes.value.data
//         : [];
//       const rawLangs = langsRes.status === "fulfilled" && Array.isArray(langsRes.value?.data)
//         ? langsRes.value.data
//         : [];
//       const rawAnalytics = analyticsRes.status === "fulfilled" && analyticsRes.value?.data
//         ? analyticsRes.value.data
//         : null;

//       setCards(rawCards);
//       setDecks(rawDecks);
//       setLanguages(rawLangs);
//       setAnalytics(rawAnalytics);
//     } catch (err) {
//       console.error("Failed to load content library:", err);
//       setError("Unable to load Content Library from server.");
//     } finally {
//       setLoading(false);
//     }
//   }, []);

//   useEffect(() => {
//     loadLibraryData();
//   }, [loadLibraryData]);

//   // --------------------------------------------------------------------------
//   // OVERVIEW STATS (4 Cards - Strict Real Data)
//   // --------------------------------------------------------------------------
//   const overviewStats = useMemo(() => {
//     const total = cards.length;
//     let pub = 0;
//     let dft = 0;
//     let arc = 0;

//     cards.forEach((c) => {
//       const st = (c.status || "PUBLISHED").toUpperCase();
//       if (st === "DRAFT") dft++;
//       else if (st === "ARCHIVED") arc++;
//       else pub++;
//     });

//     return {
//       totalContent: total,
//       published: pub,
//       drafts: dft,
//       archived: arc,
//     };
//   }, [cards]);

//   // Performance mapping for cards
//   const cardPerformanceMap = useMemo(() => {
//     const map = new Map();
//     if (!analytics) return map;

//     // Deck stats lookup
//     const deckStatsMap = new Map();
//     if (Array.isArray(analytics.deckPerformance)) {
//       analytics.deckPerformance.forEach((dp) => {
//         deckStatsMap.set(dp.deckId, dp);
//       });
//     }

//     // Difficult and successful cards
//     const diffMap = new Map();
//     if (analytics.flashcardPerformance?.difficultCards) {
//       analytics.flashcardPerformance.difficultCards.forEach((dc) => diffMap.set(dc.id, dc));
//     }
//     const succMap = new Map();
//     if (analytics.flashcardPerformance?.successfulCards) {
//       analytics.flashcardPerformance.successfulCards.forEach((sc) => succMap.set(sc.id, sc));
//     }

//     cards.forEach((c) => {
//       const deckId = c.deckId || c.deck?.id;
//       const dStat = deckId ? deckStatsMap.get(deckId) : null;
//       const dCard = diffMap.get(c.id);
//       const sCard = succMap.get(c.id);

//       const attempts = c.reviewCount || 0;
//       let accuracy = null;
//       if (dCard && dCard.accuracy !== undefined) accuracy = dCard.accuracy;
//       else if (sCard && sCard.accuracy !== undefined) accuracy = sCard.accuracy;
//       else if (attempts > 0 && dStat && dStat.averageAccuracy !== undefined) {
//         accuracy = dStat.averageAccuracy;
//       }

//       map.set(c.id, {
//         attempts,
//         accuracy,
//         learnersCount: dStat ? dStat.learnersCount : 0,
//         deckTitle: c.deckTitle || c.deck?.title || "General Deck",
//         languageName: c.languageName || c.deck?.language?.languageName || "General",
//       });
//     });

//     return map;
//   }, [cards, analytics]);

//   // --------------------------------------------------------------------------
//   // FILTERING & SEARCHING (Real Data)
//   // --------------------------------------------------------------------------
//   const filteredCards = useMemo(() => {
//     return cards.filter((c) => {
//       // 1. Content Type Filter
//       if (selectedType !== "all") {
//         if (selectedType === "flashcard") {
//           // Cards are flashcards
//         } else {
//           // Other content types (Lesson, Quiz, Conversation, etc.) currently have 0 records
//           return false;
//         }
//       }

//       // 2. Language Filter
//       if (selectedLanguage !== "all") {
//         const cardLangName = String(c.languageName || c.deck?.language?.languageName || "").toLowerCase();
//         const cardLangId = String(c.languageId || c.deck?.language?.id || "");
//         if (cardLangId !== selectedLanguage && !cardLangName.includes(selectedLanguage.toLowerCase())) {
//           return false;
//         }
//       }

//       // 3. Level Filter
//       if (selectedLevel !== "all") {
//         const cardLevel = String(c.difficultyRating || c.level || "BEGINNER").toUpperCase();
//         if (cardLevel !== selectedLevel.toUpperCase()) {
//           return false;
//         }
//       }

//       // 4. Deck Filter
//       if (selectedDeck !== "all") {
//         const cardDeckId = String(c.deckId || c.deck?.id || "");
//         if (cardDeckId !== String(selectedDeck)) {
//           return false;
//         }
//       }

//       // 5. Status Filter
//       if (selectedStatus !== "all") {
//         const cardStatus = (c.status || "PUBLISHED").toUpperCase();
//         if (cardStatus !== selectedStatus.toUpperCase()) {
//           return false;
//         }
//       }

//       // 6. Search Query
//       if (searchQuery.trim()) {
//         const q = searchQuery.toLowerCase().trim();
//         const front = String(c.question || c.frontText || "").toLowerCase();
//         const back = String(c.answer || c.backText || "").toLowerCase();
//         const ex = String(c.exampleSentence || "").toLowerCase();
//         const deckTitle = String(c.deckTitle || c.deck?.title || "").toLowerCase();
//         const lang = String(c.languageName || c.deck?.language?.languageName || "").toLowerCase();

//         if (
//           !front.includes(q) &&
//           !back.includes(q) &&
//           !ex.includes(q) &&
//           !deckTitle.includes(q) &&
//           !lang.includes(q)
//         ) {
//           return false;
//         }
//       }

//       return true;
//     });
//   }, [cards, selectedType, selectedLanguage, selectedLevel, selectedDeck, selectedStatus, searchQuery]);

//   const isAnyFilterActive =
//     searchQuery.trim() !== "" ||
//     selectedType !== "all" ||
//     selectedLanguage !== "all" ||
//     selectedLevel !== "all" ||
//     selectedDeck !== "all" ||
//     selectedStatus !== "all";

//   const handleResetFilters = () => {
//     setSearchQuery("");
//     setSelectedType("all");
//     setSelectedLanguage("all");
//     setSelectedLevel("all");
//     setSelectedDeck("all");
//     setSelectedStatus("all");
//   };

//   // --------------------------------------------------------------------------
//   // CREATE CONTENT HANDLERS
//   // --------------------------------------------------------------------------
//   const handleOpenCreateModal = () => {
//     setCreateStep(1);
//     setPickedContentType("FLASHCARD");
//     setCreateError("");
//     setCreateForm({
//       languageId: languages.length > 0 ? String(languages[0].id) : "",
//       deckId: decks.length > 0 ? String(decks[0].id) : "",
//       question: "",
//       answer: "",
//       pronunciationGuide: "",
//       difficultyRating: "BEGINNER",
//       exampleSentence: "",
//     });
//     setShowCreateModal(true);
//   };

//   const handleSelectContentTypeOption = (typeKey) => {
//     setPickedContentType(typeKey);
//     setCreateStep(2);
//   };

//   const availableDecksForCreate = useMemo(() => {
//     if (!createForm.languageId) return decks;
//     return decks.filter(
//       (d) => String(d.language?.id) === String(createForm.languageId)
//     );
//   }, [decks, createForm.languageId]);

//   const handleSubmitCreateCard = async (status = "PUBLISHED") => {
//     if (!createForm.deckId) {
//       setCreateError("Please select a target deck.");
//       return;
//     }
//     if (!createForm.question.trim() || !createForm.answer.trim()) {
//       setCreateError("Front and Back content are required.");
//       return;
//     }

//     setCreateSubmitting(true);
//     setCreateError("");
//     try {
//       const payload = {
//         deckId: Number(createForm.deckId),
//         question: createForm.question.trim(),
//         answer: createForm.answer.trim(),
//         pronunciationGuide: createForm.pronunciationGuide.trim() || null,
//         exampleSentence: createForm.exampleSentence.trim() || null,
//         difficultyRating: createForm.difficultyRating,
//         status: status,
//       };

//       await api.post(`/decks/${createForm.deckId}/cards`, payload);
//       showToast(`Content ${status === "DRAFT" ? "draft saved" : "published"} successfully.`);
//       setShowCreateModal(false);
//       await loadLibraryData();
//     } catch (err) {
//       console.error("Failed to create content:", err);
//       setCreateError(err.response?.data?.message || "Failed to save content. Please check input fields.");
//     } finally {
//       setCreateSubmitting(false);
//     }
//   };

//   // --------------------------------------------------------------------------
//   // EDIT CONTENT HANDLERS
//   // --------------------------------------------------------------------------
//   const handleOpenEditModal = (card) => {
//     setEditingCard(card);
//     setEditError("");
//     setEditForm({
//       deckId: card.deckId || card.deck?.id || (decks.length > 0 ? decks[0].id : ""),
//       question: card.question || card.frontText || "",
//       answer: card.answer || card.backText || "",
//       pronunciationGuide: card.pronunciationGuide || "",
//       difficultyRating: card.difficultyRating || card.level || "BEGINNER",
//       exampleSentence: card.exampleSentence || "",
//       status: card.status || "PUBLISHED",
//     });
//     setOpenDropdownId(null);
//     setShowEditModal(true);
//   };

//   const handleSubmitEditCard = async () => {
//     if (!editForm.question.trim() || !editForm.answer.trim()) {
//       setEditError("Front and Back content cannot be empty.");
//       return;
//     }

//     setEditSubmitting(true);
//     setEditError("");
//     try {
//       const payload = {
//         deckId: editForm.deckId ? Number(editForm.deckId) : undefined,
//         question: editForm.question.trim(),
//         answer: editForm.answer.trim(),
//         pronunciationGuide: editForm.pronunciationGuide.trim() || null,
//         exampleSentence: editForm.exampleSentence.trim() || null,
//         difficultyRating: editForm.difficultyRating,
//         status: editForm.status,
//       };

//       await api.put(`/decks/cards/${editingCard.id}`, payload);
//       showToast("Content updated successfully.");
//       setShowEditModal(false);
//       await loadLibraryData();
//     } catch (err) {
//       console.error("Failed to update content:", err);
//       setEditError(err.response?.data?.message || "Failed to update content. Please try again.");
//     } finally {
//       setEditSubmitting(false);
//     }
//   };

//   // --------------------------------------------------------------------------
//   // DUPLICATE CONTENT
//   // --------------------------------------------------------------------------
//   const handleDuplicateCard = async (card) => {
//     setOpenDropdownId(null);
//     try {
//       await api.post(`/decks/cards/${card.id}/duplicate`);
//       showToast("Content duplicated successfully.");
//       await loadLibraryData();
//     } catch (err) {
//       console.error("Failed to duplicate card:", err);
//       showToast("Failed to duplicate content.", "error");
//     }
//   };

//   // --------------------------------------------------------------------------
//   // MOVE TO DECK
//   // --------------------------------------------------------------------------
//   const handleOpenMoveModal = (card) => {
//     setMovingCard(card);
//     setTargetMoveDeckId(String(card.deckId || card.deck?.id || ""));
//     setOpenDropdownId(null);
//     setShowMoveModal(true);
//   };

//   const handleConfirmMoveDeck = async () => {
//     if (!targetMoveDeckId || !movingCard) return;
//     setMoveSubmitting(true);
//     try {
//       await api.put(`/decks/cards/${movingCard.id}`, {
//         deckId: Number(targetMoveDeckId),
//         question: movingCard.question,
//         answer: movingCard.answer,
//         status: movingCard.status,
//       });
//       showToast("Content moved to target deck.");
//       setShowMoveModal(false);
//       await loadLibraryData();
//     } catch (err) {
//       console.error("Failed to move card:", err);
//       showToast("Failed to move content to new deck.", "error");
//     } finally {
//       setMoveSubmitting(false);
//     }
//   };

//   // --------------------------------------------------------------------------
//   // ARCHIVE & PUBLISH ACTIONS
//   // --------------------------------------------------------------------------
//   const handleOpenArchiveModal = (card) => {
//     setArchivingCard(card);
//     setOpenDropdownId(null);
//     setShowArchiveModal(true);
//   };

//   const handleConfirmArchive = async () => {
//     if (!archivingCard) return;
//     setArchiveSubmitting(true);
//     try {
//       await api.post(`/decks/cards/${archivingCard.id}/archive`);
//       showToast("Content archived successfully.");
//       setShowArchiveModal(false);
//       await loadLibraryData();
//     } catch (err) {
//       console.error("Failed to archive card:", err);
//       showToast("Failed to archive content.", "error");
//     } finally {
//       setArchiveSubmitting(false);
//     }
//   };

//   const handleQuickToggleStatus = async (card, newStatus) => {
//     setOpenDropdownId(null);
//     try {
//       await api.put(`/decks/cards/${card.id}`, {
//         deckId: card.deckId || card.deck?.id,
//         question: card.question,
//         answer: card.answer,
//         pronunciationGuide: card.pronunciationGuide,
//         exampleSentence: card.exampleSentence,
//         difficultyRating: card.difficultyRating,
//         status: newStatus,
//       });
//       showToast(`Content ${newStatus === "PUBLISHED" ? "published" : "moved to draft"} successfully.`);
//       await loadLibraryData();
//     } catch (err) {
//       console.error("Failed to change status:", err);
//       showToast("Failed to update status.", "error");
//     }
//   };

//   // --------------------------------------------------------------------------
//   // DELETE ACTION
//   // --------------------------------------------------------------------------
//   const handleOpenDeleteModal = (card) => {
//     setDeletingCard(card);
//     setOpenDropdownId(null);
//     setShowDeleteModal(true);
//   };

//   const handleConfirmDelete = async () => {
//     if (!deletingCard) return;
//     setDeleteSubmitting(true);
//     try {
//       await api.delete(`/decks/cards/${deletingCard.id}`);
//       showToast("Content deleted successfully.");
//       setShowDeleteModal(false);
//       await loadLibraryData();
//     } catch (err) {
//       console.error("Failed to delete card:", err);
//       showToast("Failed to delete content.", "error");
//     } finally {
//       setDeleteSubmitting(false);
//     }
//   };

//   // --------------------------------------------------------------------------
//   // DETAILS & PERFORMANCE VIEW
//   // --------------------------------------------------------------------------
//   const handleOpenDetails = (card) => {
//     setDetailCard(card);
//     setOpenDropdownId(null);
//     setShowDetailModal(true);
//   };

//   // --------------------------------------------------------------------------
//   // CSV IMPORT HANDLERS
//   // --------------------------------------------------------------------------
//   const handleOpenImportModal = () => {
//     setImportDeckId(decks.length > 0 ? String(decks[0].id) : "");
//     setImportRows([]);
//     setImportFileName("");
//     setImportErrors([]);
//     setImportError("");
//     setShowImportModal(true);
//   };

//   const handleCSVFileUpload = (e) => {
//     const file = e.target.files[0];
//     if (!file) return;

//     setImportFileName(file.name);
//     setImportErrors([]);
//     setImportError("");

//     const reader = new FileReader();
//     reader.onload = (event) => {
//       try {
//         const text = event.target.result;
//         const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
//         if (lines.length === 0) {
//           setImportError("The selected CSV file is empty.");
//           return;
//         }

//         const parsedRows = [];
//         const errors = [];

//         // Check if first line is header
//         let startIndex = 0;
//         const firstLineLower = lines[0].toLowerCase();
//         if (firstLineLower.includes("front") || firstLineLower.includes("question")) {
//           startIndex = 1;
//         }

//         for (let i = startIndex; i < lines.length; i++) {
//           const rowLine = lines[i];
//           // Basic CSV quote-aware splitting
//           const cols = rowLine.split(",").map((c) => c.trim().replace(/^"|"$/g, ""));
//           const front = cols[0] || "";
//           const back = cols[1] || "";
//           const pron = cols[2] || "";
//           const ex = cols[3] || "";
//           const lvl = cols[4] ? cols[4].toUpperCase() : "BEGINNER";

//           if (!front || !back) {
//             errors.push(`Row ${i + 1}: Missing required Front or Back text`);
//           } else {
//             parsedRows.push({
//               question: front,
//               answer: back,
//               pronunciationGuide: pron,
//               exampleSentence: ex,
//               difficultyRating: ["BEGINNER", "INTERMEDIATE", "ADVANCED"].includes(lvl) ? lvl : "BEGINNER",
//               status: "PUBLISHED",
//             });
//           }
//         }

//         setImportRows(parsedRows);
//         setImportErrors(errors);
//         if (parsedRows.length === 0 && errors.length > 0) {
//           setImportError("No valid rows could be extracted from this CSV file.");
//         }
//       } catch (err) {
//         console.error("CSV parsing error:", err);
//         setImportError("Failed to parse CSV file. Ensure it is encoded in UTF-8 format.");
//       }
//     };
//     reader.readAsText(file);
//   };

//   const handleExecuteImport = async () => {
//     if (!importDeckId) {
//       setImportError("Please choose a target deck for the imported content.");
//       return;
//     }
//     if (importRows.length === 0) {
//       setImportError("No valid content rows to import.");
//       return;
//     }

//     setImportSubmitting(true);
//     setImportError("");
//     try {
//       const payload = importRows.map((r) => ({
//         ...r,
//         deckId: Number(importDeckId),
//       }));

//       // Submit via batch endpoint
//       await api.post("/decks/cards/batch", payload);
//       showToast(`Successfully imported ${payload.length} content items.`);
//       setShowImportModal(false);
//       await loadLibraryData();
//     } catch (err) {
//       console.error("Failed to batch import cards:", err);
//       setImportError(err.response?.data?.message || "Failed to persist imported records to database.");
//     } finally {
//       setImportSubmitting(false);
//     }
//   };

//   return (
//     <div className="linguist-content-library-page" role="main">
//       {/* Ambient Glow */}
//       <div className="content-ambient-glow" aria-hidden="true">
//         <div className="ambient-blob blob-purple" />
//         <div className="ambient-blob blob-cyan" />
//         <div className="ambient-blob blob-indigo" />
//       </div>

//       {/* Toast Alert */}
//       {toast && (
//         <div className={`library-toast-alert ${toast.type}`} role="status">
//           <span>{toast.type === "success" ? "✓" : "⚠️"}</span>
//           <span>{toast.message}</span>
//         </div>
//       )}

//       {/* =====================================================================
//           1. PAGE HEADER (TITLE, SUBTITLE & TOP ACTIONS)
//       ===================================================================== */}
//       <header className="library-page-header">
//         <div className="header-title-group">
//           <div className="header-eyebrow-pill">
//             <span className="pulse-dot-green" />
//             <span>LINGUIST PORTAL · CONTENT MANAGEMENT</span>
//           </div>
//           <h1 className="header-main-title">Content Library</h1>
//           <p className="header-subtitle">Manage all your learning content</p>
//         </div>

//         <div className="header-top-actions">
//           <button
//             type="button"
//             className="btn-top-refresh"
//             onClick={loadLibraryData}
//             disabled={loading}
//             aria-label="Refresh content library"
//           >
//             <Icons.Refresh />
//             <span>Refresh</span>
//           </button>

//           <button
//             type="button"
//             className="btn-top-import"
//             onClick={handleOpenImportModal}
//           >
//             <Icons.Upload />
//             <span>Import Content</span>
//           </button>

//           <button
//             type="button"
//             className="btn-top-create"
//             onClick={handleOpenCreateModal}
//           >
//             <Icons.Plus />
//             <span>+ Create Content</span>
//           </button>
//         </div>
//       </header>

//       {/* =====================================================================
//           2. OVERVIEW STATS (4 CARDS - STRICT REAL DATA)
//       ===================================================================== */}
//       <section className="library-stats-grid" aria-label="Content statistics overview">
//         {/* Card 1: Total Content */}
//         <div className="stat-kpi-card">
//           <div className="kpi-icon-wrapper purple">
//             <Icons.Library />
//           </div>
//           <div className="kpi-content-box">
//             <span className="kpi-label">Total Content</span>
//             <div className="kpi-value-row">
//               <span className="kpi-value">{loading ? "..." : overviewStats.totalContent}</span>
//             </div>
//             <span className="kpi-subtext">Active learning items</span>
//           </div>
//         </div>

//         {/* Card 2: Published */}
//         <div className="stat-kpi-card">
//           <div className="kpi-icon-wrapper emerald">
//             <Icons.CheckCircle />
//           </div>
//           <div className="kpi-content-box">
//             <span className="kpi-label">Published</span>
//             <div className="kpi-value-row">
//               <span className="kpi-value">{loading ? "..." : overviewStats.published}</span>
//             </div>
//             <span className="kpi-subtext">Available to learners</span>
//           </div>
//         </div>

//         {/* Card 3: Drafts */}
//         <div className="stat-kpi-card">
//           <div className="kpi-icon-wrapper amber">
//             <Icons.Draft />
//           </div>
//           <div className="kpi-content-box">
//             <span className="kpi-label">Drafts</span>
//             <div className="kpi-value-row">
//               <span className="kpi-value">{loading ? "..." : overviewStats.drafts}</span>
//             </div>
//             <span className="kpi-subtext">In progress / unpublished</span>
//           </div>
//         </div>

//         {/* Card 4: Archived */}
//         <div className="stat-kpi-card">
//           <div className="kpi-icon-wrapper gray">
//             <Icons.Archive />
//           </div>
//           <div className="kpi-content-box">
//             <span className="kpi-label">Archived</span>
//             <div className="kpi-value-row">
//               <span className="kpi-value">{loading ? "..." : overviewStats.archived}</span>
//             </div>
//             <span className="kpi-subtext">Inactive content</span>
//           </div>
//         </div>
//       </section>

//       {/* =====================================================================
//           3. CONTROLS: SEARCH, FILTERS & VIEW MODE
//       ===================================================================== */}
//       <section className="library-controls-card" aria-label="Content search and filter controls">
//         <div className="controls-top-row">
//           {/* Search Input */}
//           <div className="search-input-wrap">
//             <span className="search-icon-inside" aria-hidden="true">
//               <Icons.Search />
//             </span>
//             <input
//               type="text"
//               className="search-text-input"
//               placeholder="Search content by title, answer, language, or deck..."
//               value={searchQuery}
//               onChange={(e) => setSearchQuery(e.target.value)}
//               aria-label="Search content"
//             />
//             {searchQuery && (
//               <button
//                 type="button"
//                 className="search-clear-btn"
//                 onClick={() => setSearchQuery("")}
//                 aria-label="Clear search"
//               >
//                 ×
//               </button>
//             )}
//           </div>

//           {/* View Mode Toggle */}
//           <div className="view-mode-toggle-group" role="tablist" aria-label="View mode">
//             <button
//               type="button"
//               className={`view-mode-btn ${viewMode === "grid" ? "active" : ""}`}
//               onClick={() => setViewMode("grid")}
//               role="tab"
//               aria-selected={viewMode === "grid"}
//             >
//               <Icons.Grid />
//               <span>Grid</span>
//             </button>
//             <button
//               type="button"
//               className={`view-mode-btn ${viewMode === "list" ? "active" : ""}`}
//               onClick={() => setViewMode("list")}
//               role="tab"
//               aria-selected={viewMode === "list"}
//             >
//               <Icons.List />
//               <span>List</span>
//             </button>
//             <button
//               type="button"
//               className={`view-mode-btn ${viewMode === "collections" ? "active" : ""}`}
//               onClick={() => setViewMode("collections")}
//               role="tab"
//               aria-selected={viewMode === "collections"}
//             >
//               <Icons.Folders />
//               <span>Decks</span>
//             </button>
//           </div>
//         </div>

//         {/* Filters Row */}
//         <div className="controls-filters-row">
//           {/* Content Type */}
//           <div className="filter-select-group">
//             <label htmlFor="filter-content-type" className="filter-label">
//               Content Type
//             </label>
//             <select
//               id="filter-content-type"
//               className="filter-select-box"
//               value={selectedType}
//               onChange={(e) => setSelectedType(e.target.value)}
//             >
//               <option value="all">All Content Types</option>
//               <option value="flashcard">🎴 Flashcard (Active)</option>
//               <option value="lesson">📖 Lesson (Coming soon)</option>
//               <option value="quiz">❓ Quiz (Coming soon)</option>
//               <option value="conversation">💬 Conversation (Coming soon)</option>
//               <option value="listening">🎧 Listening (Coming soon)</option>
//               <option value="grammar">✍️ Grammar (Coming soon)</option>
//               <option value="media">🖼️ Media (Coming soon)</option>
//             </select>
//           </div>

//           {/* Language */}
//           <div className="filter-select-group">
//             <label htmlFor="filter-language" className="filter-label">
//               Language
//             </label>
//             <select
//               id="filter-language"
//               className="filter-select-box"
//               value={selectedLanguage}
//               onChange={(e) => setSelectedLanguage(e.target.value)}
//             >
//               <option value="all">🌐 All Languages</option>
//               {languages.map((lang) => (
//                 <option key={lang.id} value={String(lang.id)}>
//                   {getLanguageFlag(lang.languageName, lang.isoCode)} {lang.languageName}
//                 </option>
//               ))}
//             </select>
//           </div>

//           {/* Level */}
//           <div className="filter-select-group">
//             <label htmlFor="filter-level" className="filter-label">
//               Level
//             </label>
//             <select
//               id="filter-level"
//               className="filter-select-box"
//               value={selectedLevel}
//               onChange={(e) => setSelectedLevel(e.target.value)}
//             >
//               <option value="all">All Levels</option>
//               <option value="BEGINNER">Beginner</option>
//               <option value="INTERMEDIATE">Intermediate</option>
//               <option value="ADVANCED">Advanced</option>
//             </select>
//           </div>

//           {/* Deck / Collection */}
//           <div className="filter-select-group">
//             <label htmlFor="filter-deck" className="filter-label">
//               Deck / Collection
//             </label>
//             <select
//               id="filter-deck"
//               className="filter-select-box"
//               value={selectedDeck}
//               onChange={(e) => setSelectedDeck(e.target.value)}
//             >
//               <option value="all">All Decks</option>
//               {decks.map((d) => (
//                 <option key={d.id} value={String(d.id)}>
//                   {d.title} ({d.flashcardCount || (d.flashcards?.length) || 0} cards)
//                 </option>
//               ))}
//             </select>
//           </div>

//           {/* Status */}
//           <div className="filter-select-group">
//             <label htmlFor="filter-status" className="filter-label">
//               Status
//             </label>
//             <select
//               id="filter-status"
//               className="filter-select-box"
//               value={selectedStatus}
//               onChange={(e) => setSelectedStatus(e.target.value)}
//             >
//               <option value="all">All Statuses</option>
//               <option value="PUBLISHED">Published</option>
//               <option value="DRAFT">Draft</option>
//               <option value="ARCHIVED">Archived</option>
//             </select>
//           </div>
//         </div>

//         {/* Active Filters Summary */}
//         {isAnyFilterActive && (
//           <div className="active-filters-bar">
//             <span className="filter-results-count">
//               Showing <strong>{filteredCards.length}</strong> matching content items
//             </span>
//             <button
//               type="button"
//               className="btn-reset-filters"
//               onClick={handleResetFilters}
//             >
//               <Icons.Close />
//               <span>Clear all filters</span>
//             </button>
//           </div>
//         )}
//       </section>

//       {/* =====================================================================
//           4. MAIN CONTENT LISTING AREA
//       ===================================================================== */}
//       <section className="library-content-container" aria-label="Content items list">
//         {loading ? (
//           /* Loading Skeletons */
//           <div className="content-cards-grid">
//             {[1, 2, 3, 4, 5, 6].map((k) => (
//               <div key={k} className="library-content-card skeleton-card">
//                 <div className="skeleton-box" style={{ height: "24px", width: "40%", marginBottom: "14px" }} />
//                 <div className="skeleton-box" style={{ height: "20px", width: "80%", marginBottom: "8px" }} />
//                 <div className="skeleton-box" style={{ height: "16px", width: "60%", marginBottom: "20px" }} />
//                 <div className="skeleton-box" style={{ height: "40px", width: "100%", marginBottom: "16px" }} />
//                 <div className="skeleton-box" style={{ height: "30px", width: "100%" }} />
//               </div>
//             ))}
//           </div>
//         ) : error ? (
//           /* Error State */
//           <div className="library-error-state" role="alert">
//             <div className="error-icon-box">⚠️</div>
//             <h3 style={{ margin: "0 0 6px", color: "#ffffff" }}>Unable to Load Content Library</h3>
//             <p style={{ margin: "0 0 16px", color: "var(--cl-text-secondary)" }}>{error}</p>
//             <button
//               type="button"
//               className="btn-retry-load"
//               onClick={loadLibraryData}
//             >
//               <Icons.Refresh />
//               <span>Retry</span>
//             </button>
//           </div>
//         ) : filteredCards.length === 0 ? (
//           /* Empty State */
//           <div className="library-empty-state">
//             <div className="empty-icon-wrap">
//               <Icons.Library />
//             </div>
//             {isAnyFilterActive ? (
//               <>
//                 <h3 className="empty-state-title">No content matches your search</h3>
//                 <p className="empty-state-desc">
//                   Try adjusting or clearing your filters to discover learning content.
//                 </p>
//                 <button
//                   type="button"
//                   className="btn-top-create"
//                   style={{ marginTop: "12px" }}
//                   onClick={handleResetFilters}
//                 >
//                   Clear Filters
//                 </button>
//               </>
//             ) : selectedType !== "all" && selectedType !== "flashcard" ? (
//               <>
//                 <h3 className="empty-state-title">{selectedType.toUpperCase()} Content (Coming Soon)</h3>
//                 <p className="empty-state-desc">
//                   This content type is scheduled for an upcoming release. LangLoop currently manages interactive Flashcards inside Study Decks.
//                 </p>
//                 <button
//                   type="button"
//                   className="btn-top-create"
//                   style={{ marginTop: "12px" }}
//                   onClick={() => setSelectedType("flashcard")}
//                 >
//                   View Flashcard Content
//                 </button>
//               </>
//             ) : (
//               <>
//                 <h3 className="empty-state-title">No content yet</h3>
//                 <p className="empty-state-desc">
//                   Create your first learning content to get started. Organize cards into decks for learners to study.
//                 </p>
//                 <button
//                   type="button"
//                   className="btn-top-create"
//                   style={{ marginTop: "12px" }}
//                   onClick={handleOpenCreateModal}
//                 >
//                   <Icons.Plus />
//                   <span>+ Create Content</span>
//                 </button>
//               </>
//             )}
//           </div>
//         ) : viewMode === "collections" ? (
//           /* =================================================================
//              COLLECTIONS & DECKS VIEW
//           ================================================================= */
//           <div className="collections-grid">
//             {decks.map((deck) => {
//               const deckCards = cards.filter(
//                 (c) => String(c.deckId || c.deck?.id) === String(deck.id)
//               );
//               const langName = deck.language?.languageName || "General";
//               const langCode = deck.language?.isoCode || "";
//               const flag = getLanguageFlag(langName, langCode);
//               const isPublic = deck.visibility ? deck.visibility === "PUBLIC" : true;

//               return (
//                 <div key={deck.id} className="deck-collection-card">
//                   <div>
//                     <div className="collection-header">
//                       <div>
//                         <span className="type-pill flashcard">Deck Collection</span>
//                         <h3 className="collection-title" style={{ marginTop: "8px" }}>{deck.title}</h3>
//                       </div>
//                       <span className={`status-pill ${isPublic ? "published" : "draft"}`}>
//                         {isPublic ? "Public" : "Private"}
//                       </span>
//                     </div>

//                     <p className="collection-desc">{deck.description || "No description provided."}</p>

//                     <div className="collection-stats-strip">
//                       <div>
//                         <div style={{ fontWeight: 800, color: "#ffffff" }}>{deckCards.length}</div>
//                         <div style={{ fontSize: "11px", color: "var(--cl-text-muted)" }}>Total Cards</div>
//                       </div>
//                       <div>
//                         <div style={{ fontWeight: 800, color: "#38bdf8" }}>{deck.capacity || 50}</div>
//                         <div style={{ fontSize: "11px", color: "var(--cl-text-muted)" }}>Capacity</div>
//                       </div>
//                       <div>
//                         <div style={{ fontWeight: 800, color: "#34d399" }}>{flag} {langName}</div>
//                         <div style={{ fontSize: "11px", color: "var(--cl-text-muted)" }}>Language</div>
//                       </div>
//                     </div>
//                   </div>

//                   <div className="collection-actions-row">
//                     <button
//                       type="button"
//                       className="btn-filter-collection"
//                       onClick={() => {
//                         setSelectedDeck(String(deck.id));
//                         setViewMode("grid");
//                       }}
//                     >
//                       View {deckCards.length} Cards →
//                     </button>

//                     <button
//                       type="button"
//                       className="btn-card-edit"
//                       onClick={() => {
//                         handleOpenCreateModal();
//                         setCreateForm((prev) => ({ ...prev, deckId: String(deck.id) }));
//                         setCreateStep(2);
//                       }}
//                     >
//                       <Icons.Plus />
//                       <span>Add Card</span>
//                     </button>
//                   </div>
//                 </div>
//               );
//             })}
//           </div>
//         ) : (
//           /* =================================================================
//              CONTENT CARDS (GRID OR LIST VIEW)
//           ================================================================= */
//           <div className={viewMode === "grid" ? "content-cards-grid" : "content-cards-list"}>
//             {filteredCards.map((card) => {
//               const status = (card.status || "PUBLISHED").toUpperCase();
//               const level = (card.difficultyRating || card.level || "BEGINNER").toUpperCase();
//               const perf = cardPerformanceMap.get(card.id) || {
//                 attempts: card.reviewCount || 0,
//                 accuracy: null,
//                 learnersCount: 0,
//                 deckTitle: card.deckTitle || card.deck?.title || "General",
//                 languageName: card.languageName || card.deck?.language?.languageName || "General",
//               };

//               const langFlag = getLanguageFlag(perf.languageName);

//               return (
//                 <article key={card.id} className="library-content-card">
//                   {/* Card Top Meta */}
//                   <div className="card-header-meta">
//                     <div className="meta-badges-left">
//                       <span className="type-pill flashcard">Flashcard</span>
//                       <span className={`status-pill ${status.toLowerCase()}`}>
//                         {status === "PUBLISHED" ? "Published" : status === "DRAFT" ? "Draft" : "Archived"}
//                       </span>
//                     </div>

//                     {/* More Menu Dropdown */}
//                     <div className="more-actions-wrap">
//                       <button
//                         type="button"
//                         className="btn-more-trigger"
//                         onClick={(e) => {
//                           e.stopPropagation();
//                           setOpenDropdownId(openDropdownId === card.id ? null : card.id);
//                         }}
//                         aria-label="Content actions menu"
//                       >
//                         <Icons.MoreHorizontal />
//                       </button>

//                       {openDropdownId === card.id && (
//                         <div className="dropdown-menu-glass">
//                           <button
//                             type="button"
//                             className="dropdown-item-btn"
//                             onClick={() => handleOpenDetails(card)}
//                           >
//                             <Icons.Eye />
//                             <span>View Details</span>
//                           </button>

//                           <button
//                             type="button"
//                             className="dropdown-item-btn"
//                             onClick={() => handleOpenEditModal(card)}
//                           >
//                             <Icons.Edit />
//                             <span>Edit Content</span>
//                           </button>

//                           <button
//                             type="button"
//                             className="dropdown-item-btn"
//                             onClick={() => handleDuplicateCard(card)}
//                           >
//                             <Icons.Copy />
//                             <span>Duplicate</span>
//                           </button>

//                           <button
//                             type="button"
//                             className="dropdown-item-btn"
//                             onClick={() => handleOpenMoveModal(card)}
//                           >
//                             <Icons.FolderMove />
//                             <span>Move to Deck</span>
//                           </button>

//                           {status === "DRAFT" ? (
//                             <button
//                               type="button"
//                               className="dropdown-item-btn"
//                               onClick={() => handleQuickToggleStatus(card, "PUBLISHED")}
//                             >
//                               <Icons.CheckCircle />
//                               <span>Publish</span>
//                             </button>
//                           ) : (
//                             <button
//                               type="button"
//                               className="dropdown-item-btn"
//                               onClick={() => handleQuickToggleStatus(card, "DRAFT")}
//                             >
//                               <Icons.Draft />
//                               <span>Move to Draft</span>
//                             </button>
//                           )}

//                           {status !== "ARCHIVED" ? (
//                             <button
//                               type="button"
//                               className="dropdown-item-btn"
//                               onClick={() => handleOpenArchiveModal(card)}
//                             >
//                               <Icons.Archive />
//                               <span>Archive</span>
//                             </button>
//                           ) : (
//                             <button
//                               type="button"
//                               className="dropdown-item-btn"
//                               onClick={() => handleQuickToggleStatus(card, "PUBLISHED")}
//                             >
//                               <Icons.CheckCircle />
//                               <span>Restore to Published</span>
//                             </button>
//                           )}

//                           <button
//                             type="button"
//                             className="dropdown-item-btn danger"
//                             onClick={() => handleOpenDeleteModal(card)}
//                           >
//                             <Icons.Trash />
//                             <span>Delete Content</span>
//                           </button>
//                         </div>
//                       )}
//                     </div>
//                   </div>

//                   {/* Card Content Body */}
//                   <div className="card-content-body">
//                     <h3 className="card-main-title">{card.question || card.frontText}</h3>
//                     <p className="card-translation-answer">{card.answer || card.backText}</p>

//                     {card.pronunciationGuide && (
//                       <div className="card-pronunciation-pill">
//                         {card.pronunciationGuide}
//                       </div>
//                     )}

//                     <div className="card-context-tags">
//                       <span className="context-tag lang">
//                         {langFlag} {perf.languageName}
//                       </span>
//                       <span className="context-tag deck">
//                         📁 {perf.deckTitle}
//                       </span>
//                       <span className="context-tag level">
//                         ⚡ {level.toLowerCase()}
//                       </span>
//                     </div>
//                   </div>

//                   {/* Real Performance Summary */}
//                   <div className="card-perf-row">
//                     <div className="perf-stat-group">
//                       <span className="stat-val">{perf.attempts}</span>
//                       <span className="stat-lbl">Attempts</span>
//                     </div>
//                     <div className="perf-stat-group">
//                       <span className="stat-val">
//                         {perf.accuracy !== null ? `${perf.accuracy}%` : "—"}
//                       </span>
//                       <span className="stat-lbl">Accuracy</span>
//                     </div>
//                     <div className="perf-stat-group">
//                       <span className="stat-val">{perf.learnersCount}</span>
//                       <span className="stat-lbl">Learners</span>
//                     </div>
//                   </div>

//                   {/* Bottom Footer Row */}
//                   <div className="card-bottom-row">
//                     <span className="card-date-meta">
//                       {card.createdAt
//                         ? new Date(card.createdAt).toLocaleDateString(undefined, {
//                             month: "short",
//                             day: "numeric",
//                           })
//                         : "Active"}
//                     </span>

//                     <div className="card-action-btns">
//                       <button
//                         type="button"
//                         className="btn-card-view"
//                         onClick={() => handleOpenDetails(card)}
//                         title="View Content Details"
//                       >
//                         <Icons.Eye />
//                       </button>
//                       <button
//                         type="button"
//                         className="btn-card-edit"
//                         onClick={() => handleOpenEditModal(card)}
//                       >
//                         <Icons.Edit />
//                         <span>Edit</span>
//                       </button>
//                     </div>
//                   </div>
//                 </article>
//               );
//             })}
//           </div>
//         )}
//       </section>

//       {/* =====================================================================
//           5. MODAL: CREATE CONTENT
//       ===================================================================== */}
//       {showCreateModal && (
//         <div className="library-modal-backdrop" role="dialog" aria-modal="true">
//           <div className="library-modal-window">
//             <div className="modal-header-row">
//               <div className="modal-title-wrap">
//                 <span className="modal-badge-eyebrow">Content Studio</span>
//                 <h2 className="modal-title">
//                   {createStep === 1 ? "What do you want to create?" : `Create ${pickedContentType.toLowerCase()}`}
//                 </h2>
//                 <p className="modal-subtitle">
//                   {createStep === 1
//                     ? "Select the content type to add to your learning curriculum"
//                     : "Configure learning parameters and target study deck"}
//                 </p>
//               </div>
//               <button
//                 type="button"
//                 className="modal-close-btn"
//                 onClick={() => setShowCreateModal(false)}
//                 aria-label="Close dialog"
//               >
//                 <Icons.Close />
//               </button>
//             </div>

//             {/* STEP 1: CONTENT TYPE PICKER */}
//             {createStep === 1 && (
//               <div className="type-picker-grid">
//                 {/* 1. Flashcard */}
//                 <div
//                   className="type-option-card active-type"
//                   onClick={() => handleSelectContentTypeOption("FLASHCARD")}
//                 >
//                   <div className="type-header-row">
//                     <span className="type-card-title">
//                       <Icons.Flashcard /> Flashcard
//                     </span>
//                     <span className="type-badge-pill supported">Supported</span>
//                   </div>
//                   <p className="type-card-desc">
//                     Spaced-repetition flashcard with pronunciation, examples, and adaptive retention.
//                   </p>
//                 </div>

//                 {/* 2. Lesson */}
//                 <div
//                   className="type-option-card"
//                   onClick={() => handleSelectContentTypeOption("LESSON")}
//                 >
//                   <div className="type-header-row">
//                     <span className="type-card-title">
//                       <Icons.Lesson /> Lesson
//                     </span>
//                     <span className="type-badge-pill coming-soon">Coming soon</span>
//                   </div>
//                   <p className="type-card-desc">
//                     Structured multi-part lesson with rich reading material and contextual vocabulary.
//                   </p>
//                 </div>

//                 {/* 3. Quiz */}
//                 <div
//                   className="type-option-card"
//                   onClick={() => handleSelectContentTypeOption("QUIZ")}
//                 >
//                   <div className="type-header-row">
//                     <span className="type-card-title">
//                       <Icons.Quiz /> Quiz
//                     </span>
//                     <span className="type-badge-pill coming-soon">Coming soon</span>
//                   </div>
//                   <p className="type-card-desc">
//                     Multiple choice comprehension questions and recall assessments.
//                   </p>
//                 </div>

//                 {/* 4. Conversation */}
//                 <div
//                   className="type-option-card"
//                   onClick={() => handleSelectContentTypeOption("CONVERSATION")}
//                 >
//                   <div className="type-header-row">
//                     <span className="type-card-title">
//                       <Icons.Conversation /> Conversation
//                     </span>
//                     <span className="type-badge-pill coming-soon">Coming soon</span>
//                   </div>
//                   <p className="type-card-desc">
//                     Interactive multi-speaker dialogues with translations and turn-by-turn speech.
//                   </p>
//                 </div>

//                 {/* 5. Listening */}
//                 <div
//                   className="type-option-card"
//                   onClick={() => handleSelectContentTypeOption("LISTENING")}
//                 >
//                   <div className="type-header-row">
//                     <span className="type-card-title">
//                       <Icons.Listening /> Listening Practice
//                     </span>
//                     <span className="type-badge-pill coming-soon">Coming soon</span>
//                   </div>
//                   <p className="type-card-desc">
//                     Audio listening comprehension with native pronunciation tracks.
//                   </p>
//                 </div>

//                 {/* 6. Grammar */}
//                 <div
//                   className="type-option-card"
//                   onClick={() => handleSelectContentTypeOption("GRAMMAR")}
//                 >
//                   <div className="type-header-row">
//                     <span className="type-card-title">
//                       <Icons.Grammar /> Grammar Lesson
//                     </span>
//                     <span className="type-badge-pill coming-soon">Coming soon</span>
//                   </div>
//                   <p className="type-card-desc">
//                     Syntax rules, conjugation tables, and sentence building guides.
//                   </p>
//                 </div>
//               </div>
//             )}

//             {/* STEP 2: FLASHCARD EDITOR FORM (SUPPORTED) */}
//             {createStep === 2 && pickedContentType === "FLASHCARD" && (
//               <form
//                 className="modal-form-body"
//                 onSubmit={(e) => {
//                   e.preventDefault();
//                   handleSubmitCreateCard("PUBLISHED");
//                 }}
//               >
//                 {createError && (
//                   <div className="csv-validation-errors" role="alert">
//                     {createError}
//                   </div>
//                 )}

//                 {/* Language & Target Deck */}
//                 <div className="modal-form-grid-2">
//                   <div className="form-field-group">
//                     <label htmlFor="create-lang-select" className="form-label">
//                       Language
//                     </label>
//                     <select
//                       id="create-lang-select"
//                       className="form-input-select"
//                       value={createForm.languageId}
//                       onChange={(e) => {
//                         const newLangId = e.target.value;
//                         setCreateForm((prev) => ({
//                           ...prev,
//                           languageId: newLangId,
//                           deckId: decks.find((d) => String(d.language?.id) === String(newLangId))?.id || "",
//                         }));
//                       }}
//                     >
//                       <option value="">Select Language</option>
//                       {languages.map((l) => (
//                         <option key={l.id} value={l.id}>
//                           {getLanguageFlag(l.languageName)} {l.languageName}
//                         </option>
//                       ))}
//                     </select>
//                   </div>

//                   <div className="form-field-group">
//                     <label htmlFor="create-deck-select" className="form-label">
//                       Target Deck <span className="field-required">*</span>
//                     </label>
//                     <select
//                       id="create-deck-select"
//                       className="form-input-select"
//                       required
//                       value={createForm.deckId}
//                       onChange={(e) => setCreateForm((prev) => ({ ...prev, deckId: e.target.value }))}
//                     >
//                       <option value="">Select Target Deck</option>
//                       {availableDecksForCreate.map((d) => (
//                         <option key={d.id} value={d.id}>
//                           {d.title}
//                         </option>
//                       ))}
//                     </select>
//                   </div>
//                 </div>

//                 {/* Front Content */}
//                 <div className="form-field-group">
//                   <label htmlFor="create-question-input" className="form-label">
//                     Front Content (Prompt / Word / Question) <span className="field-required">*</span>
//                   </label>
//                   <textarea
//                     id="create-question-input"
//                     className="form-input-textarea"
//                     rows={2}
//                     required
//                     placeholder="e.g., Bonjour or How do you ask for directions in French?"
//                     value={createForm.question}
//                     onChange={(e) => setCreateForm((prev) => ({ ...prev, question: e.target.value }))}
//                   />
//                 </div>

//                 {/* Back Content */}
//                 <div className="form-field-group">
//                   <label htmlFor="create-answer-input" className="form-label">
//                     Back Content (Answer / Translation / Meaning) <span className="field-required">*</span>
//                   </label>
//                   <textarea
//                     id="create-answer-input"
//                     className="form-input-textarea"
//                     rows={2}
//                     required
//                     placeholder="e.g., Hello or Où est la gare ?"
//                     value={createForm.answer}
//                     onChange={(e) => setCreateForm((prev) => ({ ...prev, answer: e.target.value }))}
//                   />
//                 </div>

//                 {/* Pronunciation & Difficulty */}
//                 <div className="modal-form-grid-2">
//                   <div className="form-field-group">
//                     <label htmlFor="create-pronunciation-input" className="form-label">
//                       Pronunciation Guide <span className="field-optional">(Optional)</span>
//                     </label>
//                     <input
//                       id="create-pronunciation-input"
//                       type="text"
//                       className="form-input-text"
//                       placeholder="e.g., /bɔ̃.ʒuʁ/ or [bon-zhoor]"
//                       value={createForm.pronunciationGuide}
//                       onChange={(e) => setCreateForm((prev) => ({ ...prev, pronunciationGuide: e.target.value }))}
//                     />
//                   </div>

//                   <div className="form-field-group">
//                     <label htmlFor="create-level-select" className="form-label">
//                       Difficulty Level
//                     </label>
//                     <select
//                       id="create-level-select"
//                       className="form-input-select"
//                       value={createForm.difficultyRating}
//                       onChange={(e) => setCreateForm((prev) => ({ ...prev, difficultyRating: e.target.value }))}
//                     >
//                       <option value="BEGINNER">Beginner</option>
//                       <option value="INTERMEDIATE">Intermediate</option>
//                       <option value="ADVANCED">Advanced</option>
//                     </select>
//                   </div>
//                 </div>

//                 {/* Example Sentence */}
//                 <div className="form-field-group">
//                   <label htmlFor="create-example-input" className="form-label">
//                     Example Sentence <span className="field-optional">(Optional)</span>
//                   </label>
//                   <textarea
//                     id="create-example-input"
//                     className="form-input-textarea"
//                     rows={2}
//                     placeholder="e.g., Bonjour, comment allez-vous aujourd'hui ?"
//                     value={createForm.exampleSentence}
//                     onChange={(e) => setCreateForm((prev) => ({ ...prev, exampleSentence: e.target.value }))}
//                   />
//                 </div>

//                 {/* Modal Footer */}
//                 <div className="modal-footer-actions">
//                   <button
//                     type="button"
//                     className="btn-modal-cancel"
//                     onClick={() => setCreateStep(1)}
//                   >
//                     ← Back to Types
//                   </button>

//                   <div className="modal-action-buttons-right">
//                     <button
//                       type="button"
//                       className="btn-modal-draft"
//                       onClick={() => handleSubmitCreateCard("DRAFT")}
//                       disabled={createSubmitting}
//                     >
//                       {createSubmitting ? "Saving..." : "Save Draft"}
//                     </button>
//                     <button
//                       type="submit"
//                       className="btn-modal-publish"
//                       disabled={createSubmitting}
//                     >
//                       {createSubmitting ? "Publishing..." : "Publish Content"}
//                     </button>
//                   </div>
//                 </div>
//               </form>
//             )}

//             {/* STEP 2: UNSUPPORTED CONTENT TYPE NOTICE */}
//             {createStep === 2 && pickedContentType !== "FLASHCARD" && (
//               <div className="modal-form-body">
//                 <div className="coming-soon-info-box">
//                   <div className="info-box-icon">🚀</div>
//                   <h3 className="info-box-title">
//                     {pickedContentType} Module (Coming Soon)
//                   </h3>
//                   <p className="info-box-text">
//                     LangLoop's core Spaced Repetition System (SRS) currently supports and persists interactive Flashcards organized into Study Decks. Dedicated persistence for multi-part {pickedContentType.toLowerCase()} modules will be released in an upcoming update.
//                   </p>
//                 </div>

//                 <div className="modal-footer-actions">
//                   <button
//                     type="button"
//                     className="btn-modal-cancel"
//                     onClick={() => setCreateStep(1)}
//                   >
//                     ← Choose Another Type
//                   </button>

//                   <button
//                     type="button"
//                     className="btn-modal-publish"
//                     onClick={() => {
//                       setPickedContentType("FLASHCARD");
//                       setCreateStep(2);
//                     }}
//                   >
//                     Create Flashcard Instead
//                   </button>
//                 </div>
//               </div>
//             )}
//           </div>
//         </div>
//       )}

//       {/* =====================================================================
//           6. MODAL: EDIT CONTENT
//       ===================================================================== */}
//       {showEditModal && editingCard && (
//         <div className="library-modal-backdrop" role="dialog" aria-modal="true">
//           <div className="library-modal-window">
//             <div className="modal-header-row">
//               <div className="modal-title-wrap">
//                 <span className="modal-badge-eyebrow">Content Editor</span>
//                 <h2 className="modal-title">Edit Content</h2>
//               </div>
//               <button
//                 type="button"
//                 className="modal-close-btn"
//                 onClick={() => setShowEditModal(false)}
//                 aria-label="Close dialog"
//               >
//                 <Icons.Close />
//               </button>
//             </div>

//             {editError && (
//               <div className="csv-validation-errors" role="alert" style={{ marginBottom: "16px" }}>
//                 {editError}
//               </div>
//             )}

//             <form
//               className="modal-form-body"
//               onSubmit={(e) => {
//                 e.preventDefault();
//                 handleSubmitEditCard();
//               }}
//             >
//               {/* Target Deck & Status */}
//               <div className="modal-form-grid-2">
//                 <div className="form-field-group">
//                   <label htmlFor="edit-deck-select" className="form-label">
//                     Target Deck
//                   </label>
//                   <select
//                     id="edit-deck-select"
//                     className="form-input-select"
//                     value={editForm.deckId}
//                     onChange={(e) => setEditForm((prev) => ({ ...prev, deckId: e.target.value }))}
//                   >
//                     {decks.map((d) => (
//                       <option key={d.id} value={d.id}>
//                         {d.title}
//                       </option>
//                     ))}
//                   </select>
//                 </div>

//                 <div className="form-field-group">
//                   <label htmlFor="edit-status-select" className="form-label">
//                     Status
//                   </label>
//                   <select
//                     id="edit-status-select"
//                     className="form-input-select"
//                     value={editForm.status}
//                     onChange={(e) => setEditForm((prev) => ({ ...prev, status: e.target.value }))}
//                   >
//                     <option value="PUBLISHED">Published</option>
//                     <option value="DRAFT">Draft</option>
//                     <option value="ARCHIVED">Archived</option>
//                   </select>
//                 </div>
//               </div>

//               {/* Front Content */}
//               <div className="form-field-group">
//                 <label htmlFor="edit-question-input" className="form-label">
//                   Front Content (Prompt / Word) <span className="field-required">*</span>
//                 </label>
//                 <textarea
//                   id="edit-question-input"
//                   className="form-input-textarea"
//                   rows={2}
//                   required
//                   value={editForm.question}
//                   onChange={(e) => setEditForm((prev) => ({ ...prev, question: e.target.value }))}
//                 />
//               </div>

//               {/* Back Content */}
//               <div className="form-field-group">
//                 <label htmlFor="edit-answer-input" className="form-label">
//                   Back Content (Answer / Translation) <span className="field-required">*</span>
//                 </label>
//                 <textarea
//                   id="edit-answer-input"
//                   className="form-input-textarea"
//                   rows={2}
//                   required
//                   value={editForm.answer}
//                   onChange={(e) => setEditForm((prev) => ({ ...prev, answer: e.target.value }))}
//                 />
//               </div>

//               {/* Pronunciation & Difficulty */}
//               <div className="modal-form-grid-2">
//                 <div className="form-field-group">
//                   <label htmlFor="edit-pronunciation-input" className="form-label">
//                     Pronunciation Guide <span className="field-optional">(Optional)</span>
//                   </label>
//                   <input
//                     id="edit-pronunciation-input"
//                     type="text"
//                     className="form-input-text"
//                     value={editForm.pronunciationGuide}
//                     onChange={(e) => setEditForm((prev) => ({ ...prev, pronunciationGuide: e.target.value }))}
//                   />
//                 </div>

//                 <div className="form-field-group">
//                   <label htmlFor="edit-level-select" className="form-label">
//                     Difficulty Level
//                   </label>
//                   <select
//                     id="edit-level-select"
//                     className="form-input-select"
//                     value={editForm.difficultyRating}
//                     onChange={(e) => setEditForm((prev) => ({ ...prev, difficultyRating: e.target.value }))}
//                   >
//                     <option value="BEGINNER">Beginner</option>
//                     <option value="INTERMEDIATE">Intermediate</option>
//                     <option value="ADVANCED">Advanced</option>
//                   </select>
//                 </div>
//               </div>

//               {/* Example Sentence */}
//               <div className="form-field-group">
//                 <label htmlFor="edit-example-input" className="form-label">
//                   Example Sentence <span className="field-optional">(Optional)</span>
//                 </label>
//                 <textarea
//                   id="edit-example-input"
//                   className="form-input-textarea"
//                   rows={2}
//                   value={editForm.exampleSentence}
//                   onChange={(e) => setEditForm((prev) => ({ ...prev, exampleSentence: e.target.value }))}
//                 />
//               </div>

//               {/* Modal Footer */}
//               <div className="modal-footer-actions">
//                 <button
//                   type="button"
//                   className="btn-modal-cancel"
//                   onClick={() => setShowEditModal(false)}
//                 >
//                   Cancel
//                 </button>
//                 <button
//                   type="submit"
//                   className="btn-modal-publish"
//                   disabled={editSubmitting}
//                 >
//                   {editSubmitting ? "Saving Changes..." : "Save Changes"}
//                 </button>
//               </div>
//             </form>
//           </div>
//         </div>
//       )}

//       {/* =====================================================================
//           7. MODAL: MOVE TO DECK
//       ===================================================================== */}
//       {showMoveModal && movingCard && (
//         <div className="library-modal-backdrop" role="dialog" aria-modal="true">
//           <div className="library-modal-window">
//             <div className="modal-header-row">
//               <div className="modal-title-wrap">
//                 <span className="modal-badge-eyebrow">Organize Content</span>
//                 <h2 className="modal-title">Move to Another Deck</h2>
//               </div>
//               <button
//                 type="button"
//                 className="modal-close-btn"
//                 onClick={() => setShowMoveModal(false)}
//               >
//                 <Icons.Close />
//               </button>
//             </div>

//             <div className="modal-form-body">
//               <p style={{ margin: 0, fontSize: "14px", color: "var(--cl-text-secondary)" }}>
//                 Reassign <strong>"{movingCard.question}"</strong> to a different Study Deck in your curriculum.
//               </p>

//               <div className="form-field-group">
//                 <label htmlFor="move-deck-select" className="form-label">
//                   Target Destination Deck
//                 </label>
//                 <select
//                   id="move-deck-select"
//                   className="form-input-select"
//                   value={targetMoveDeckId}
//                   onChange={(e) => setTargetMoveDeckId(e.target.value)}
//                 >
//                   {decks.map((d) => (
//                     <option key={d.id} value={String(d.id)}>
//                       {d.title} ({d.language?.languageName || "General"})
//                     </option>
//                   ))}
//                 </select>
//               </div>

//               <div className="modal-footer-actions">
//                 <button
//                   type="button"
//                   className="btn-modal-cancel"
//                   onClick={() => setShowMoveModal(false)}
//                 >
//                   Cancel
//                 </button>
//                 <button
//                   type="button"
//                   className="btn-modal-publish"
//                   onClick={handleConfirmMoveDeck}
//                   disabled={moveSubmitting}
//                 >
//                   {moveSubmitting ? "Moving..." : "Confirm Move"}
//                 </button>
//               </div>
//             </div>
//           </div>
//         </div>
//       )}

//       {/* =====================================================================
//           8. MODAL: ARCHIVE CONFIRMATION
//       ===================================================================== */}
//       {showArchiveModal && archivingCard && (
//         <div className="library-modal-backdrop" role="dialog" aria-modal="true">
//           <div className="library-modal-window">
//             <div className="modal-header-row">
//               <div className="modal-title-wrap">
//                 <span className="modal-badge-eyebrow">Lifecycle Management</span>
//                 <h2 className="modal-title">Archive Content?</h2>
//               </div>
//               <button
//                 type="button"
//                 className="modal-close-btn"
//                 onClick={() => setShowArchiveModal(false)}
//               >
//                 <Icons.Close />
//               </button>
//             </div>

//             <div className="modal-form-body">
//               <p style={{ margin: 0, fontSize: "14px", color: "var(--cl-text-secondary)" }}>
//                 Archiving <strong>"{archivingCard.question}"</strong> removes it from active learner study sessions. You can restore it to published at any time.
//               </p>

//               <div className="modal-footer-actions">
//                 <button
//                   type="button"
//                   className="btn-modal-cancel"
//                   onClick={() => setShowArchiveModal(false)}
//                 >
//                   Cancel
//                 </button>
//                 <button
//                   type="button"
//                   className="btn-modal-publish"
//                   style={{ background: "#475569" }}
//                   onClick={handleConfirmArchive}
//                   disabled={archiveSubmitting}
//                 >
//                   {archiveSubmitting ? "Archiving..." : "Archive Content"}
//                 </button>
//               </div>
//             </div>
//           </div>
//         </div>
//       )}

//       {/* =====================================================================
//           9. MODAL: DELETE CONFIRMATION
//       ===================================================================== */}
//       {showDeleteModal && deletingCard && (
//         <div className="library-modal-backdrop" role="dialog" aria-modal="true">
//           <div className="library-modal-window">
//             <div className="modal-header-row">
//               <div className="modal-title-wrap">
//                 <span className="modal-badge-eyebrow" style={{ color: "#f87171" }}>Danger Zone</span>
//                 <h2 className="modal-title">Delete Content Permanently?</h2>
//               </div>
//               <button
//                 type="button"
//                 className="modal-close-btn"
//                 onClick={() => setShowDeleteModal(false)}
//               >
//                 <Icons.Close />
//               </button>
//             </div>

//             <div className="modal-form-body">
//               <p style={{ margin: 0, fontSize: "14px", color: "var(--cl-text-secondary)" }}>
//                 Are you sure you want to delete <strong>"{deletingCard.question}"</strong>? This will permanently remove the record and any associated retention tracking. This action cannot be undone.
//               </p>

//               <div className="modal-footer-actions">
//                 <button
//                   type="button"
//                   className="btn-modal-cancel"
//                   onClick={() => setShowDeleteModal(false)}
//                 >
//                   Cancel
//                 </button>
//                 <button
//                   type="button"
//                   className="btn-modal-publish"
//                   style={{ background: "linear-gradient(135deg, #e11d48 0%, #be123c 100%)" }}
//                   onClick={handleConfirmDelete}
//                   disabled={deleteSubmitting}
//                 >
//                   {deleteSubmitting ? "Deleting..." : "Delete Permanently"}
//                 </button>
//               </div>
//             </div>
//           </div>
//         </div>
//       )}

//       {/* =====================================================================
//           10. MODAL: VIEW DETAILS & PERFORMANCE
//       ===================================================================== */}
//       {showDetailModal && detailCard && (
//         <div className="library-modal-backdrop" role="dialog" aria-modal="true">
//           <div className="library-modal-window wide">
//             <div className="modal-header-row">
//               <div className="modal-title-wrap">
//                 <span className="modal-badge-eyebrow">Content Inspection</span>
//                 <h2 className="modal-title">{detailCard.question || detailCard.frontText}</h2>
//                 <p className="modal-subtitle">
//                   {detailCard.deckTitle || detailCard.deck?.title || "General Deck"} ·{" "}
//                   {detailCard.languageName || detailCard.deck?.language?.languageName || "General"}
//                 </p>
//               </div>
//               <button
//                 type="button"
//                 className="modal-close-btn"
//                 onClick={() => setShowDetailModal(false)}
//               >
//                 <Icons.Close />
//               </button>
//             </div>

//             <div className="modal-form-body">
//               {/* Meaning & Details */}
//               <div style={{ padding: "16px", background: "rgba(10, 16, 32, 0.6)", borderRadius: "8px" }}>
//                 <div style={{ fontSize: "12px", color: "var(--cl-text-muted)", marginBottom: "4px" }}>
//                   TRANSLATION / MEANING:
//                 </div>
//                 <div style={{ fontSize: "16px", color: "#ffffff", fontWeight: 600 }}>
//                   {detailCard.answer || detailCard.backText}
//                 </div>

//                 {detailCard.pronunciationGuide && (
//                   <div style={{ marginTop: "10px" }}>
//                     <span style={{ fontSize: "12px", color: "var(--cl-text-muted)" }}>PRONUNCIATION: </span>
//                     <span style={{ fontFamily: "monospace", color: "#38bdf8" }}>
//                       {detailCard.pronunciationGuide}
//                     </span>
//                   </div>
//                 )}

//                 {detailCard.exampleSentence && (
//                   <div style={{ marginTop: "10px" }}>
//                     <span style={{ fontSize: "12px", color: "var(--cl-text-muted)" }}>EXAMPLE SENTENCE: </span>
//                     <span style={{ color: "var(--cl-text-secondary)", fontStyle: "italic" }}>
//                       "{detailCard.exampleSentence}"
//                     </span>
//                   </div>
//                 )}
//               </div>

//               {/* Real Performance Metrics */}
//               <div style={{ marginTop: "8px" }}>
//                 <h4 style={{ margin: "0 0 10px", fontSize: "14px", color: "var(--cl-text-secondary)" }}>
//                   Spaced Repetition Performance
//                 </h4>
//                 <div className="collection-stats-strip" style={{ margin: 0 }}>
//                   <div>
//                     <div style={{ fontSize: "20px", fontWeight: 800, color: "#ffffff" }}>
//                       {detailCard.reviewCount || 0}
//                     </div>
//                     <div style={{ fontSize: "11px", color: "var(--cl-text-muted)" }}>Total Reviews</div>
//                   </div>
//                   <div>
//                     <div style={{ fontSize: "20px", fontWeight: 800, color: "#34d399" }}>
//                       {cardPerformanceMap.get(detailCard.id)?.accuracy !== null
//                         ? `${cardPerformanceMap.get(detailCard.id)?.accuracy}%`
//                         : "—"}
//                     </div>
//                     <div style={{ fontSize: "11px", color: "var(--cl-text-muted)" }}>Average Accuracy</div>
//                   </div>
//                   <div>
//                     <div style={{ fontSize: "20px", fontWeight: 800, color: "#a78bfa" }}>
//                       {detailCard.difficultyRating || detailCard.level || "BEGINNER"}
//                     </div>
//                     <div style={{ fontSize: "11px", color: "var(--cl-text-muted)" }}>Difficulty Rating</div>
//                   </div>
//                 </div>
//               </div>

//               <div className="modal-footer-actions">
//                 <button
//                   type="button"
//                   className="btn-modal-cancel"
//                   onClick={() => setShowDetailModal(false)}
//                 >
//                   Close
//                 </button>
//                 <button
//                   type="button"
//                   className="btn-modal-publish"
//                   onClick={() => {
//                     setShowDetailModal(false);
//                     navigate("/linguist/analytics");
//                   }}
//                 >
//                   View in Learner Analytics →
//                 </button>
//               </div>
//             </div>
//           </div>
//         </div>
//       )}

//       {/* =====================================================================
//           11. MODAL: BULK CSV IMPORT
//       ===================================================================== */}
//       {showImportModal && (
//         <div className="library-modal-backdrop" role="dialog" aria-modal="true">
//           <div className="library-modal-window wide">
//             <div className="modal-header-row">
//               <div className="modal-title-wrap">
//                 <span className="modal-badge-eyebrow">Batch Ingestion</span>
//                 <h2 className="modal-title">Import Learning Content (CSV)</h2>
//                 <p className="modal-subtitle">
//                   Upload a UTF-8 CSV spreadsheet with columns: Front, Back, Pronunciation, Example, Level
//                 </p>
//               </div>
//               <button
//                 type="button"
//                 className="modal-close-btn"
//                 onClick={() => setShowImportModal(false)}
//               >
//                 <Icons.Close />
//               </button>
//             </div>

//             {importError && (
//               <div className="csv-validation-errors" role="alert" style={{ marginBottom: "16px" }}>
//                 {importError}
//               </div>
//             )}

//             <div className="modal-form-body">
//               {/* Target Deck Selection */}
//               <div className="form-field-group">
//                 <label htmlFor="import-target-deck" className="form-label">
//                   Destination Study Deck <span className="field-required">*</span>
//                 </label>
//                 <select
//                   id="import-target-deck"
//                   className="form-input-select"
//                   value={importDeckId}
//                   onChange={(e) => setImportDeckId(e.target.value)}
//                   required
//                 >
//                   <option value="">Select Destination Deck</option>
//                   {decks.map((d) => (
//                     <option key={d.id} value={String(d.id)}>
//                       {d.title} ({d.language?.languageName || "General"})
//                     </option>
//                   ))}
//                 </select>
//               </div>

//               {/* File Upload Box */}
//               <div className="csv-dropzone-box">
//                 <input
//                   type="file"
//                   id="csv-library-input"
//                   accept=".csv,text/csv"
//                   className="csv-file-hidden"
//                   onChange={handleCSVFileUpload}
//                 />
//                 <div className="dropzone-icon">
//                   <Icons.Upload />
//                 </div>
//                 <span className="dropzone-text-primary">
//                   {importFileName ? `Selected File: ${importFileName}` : "Click or drag & drop .csv file here"}
//                 </span>
//                 <span className="dropzone-text-secondary">
//                   UTF-8 formatted CSV with Front and Back columns
//                 </span>
//               </div>

//               {/* Validation Errors If Any */}
//               {importErrors.length > 0 && (
//                 <div className="csv-validation-errors">
//                   <div style={{ fontWeight: 700, marginBottom: "4px" }}>Validation Warnings:</div>
//                   {importErrors.slice(0, 5).map((err, idx) => (
//                     <div key={idx}>• {err}</div>
//                   ))}
//                   {importErrors.length > 5 && (
//                     <div>...and {importErrors.length - 5} more issues.</div>
//                   )}
//                 </div>
//               )}

//               {/* Preview Table */}
//               {importRows.length > 0 && (
//                 <div>
//                   <div style={{ fontSize: "13px", fontWeight: 600, color: "var(--cl-text-secondary)", marginBottom: "6px" }}>
//                     Previewing {importRows.length} valid rows ready to import:
//                   </div>
//                   <div className="csv-preview-table-wrap">
//                     <table className="csv-preview-table">
//                       <thead>
//                         <tr>
//                           <th>#</th>
//                           <th>Front (Question)</th>
//                           <th>Back (Answer)</th>
//                           <th>Pronunciation</th>
//                           <th>Level</th>
//                         </tr>
//                       </thead>
//                       <tbody>
//                         {importRows.slice(0, 10).map((r, i) => (
//                           <tr key={i}>
//                             <td>{i + 1}</td>
//                             <td>{r.question}</td>
//                             <td>{r.answer}</td>
//                             <td>{r.pronunciationGuide || "—"}</td>
//                             <td>{r.difficultyRating}</td>
//                           </tr>
//                         ))}
//                       </tbody>
//                     </table>
//                   </div>
//                 </div>
//               )}

//               {/* Modal Footer */}
//               <div className="modal-footer-actions">
//                 <button
//                   type="button"
//                   className="btn-modal-cancel"
//                   onClick={() => setShowImportModal(false)}
//                 >
//                   Cancel
//                 </button>
//                 <button
//                   type="button"
//                   className="btn-modal-publish"
//                   onClick={handleExecuteImport}
//                   disabled={importSubmitting || importRows.length === 0}
//                 >
//                   {importSubmitting ? "Importing to Database..." : `Import ${importRows.length} Items`}
//                 </button>
//               </div>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }
