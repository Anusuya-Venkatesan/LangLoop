import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:8080/api",
  headers: {
    "Content-Type": "application/json",
  },
});

// Add JWT token automatically to every protected request
api.interceptors.request.use(
  (config) => {
    const token =
      localStorage.getItem("token") ||
      localStorage.getItem("langloop_token") ||
      sessionStorage.getItem("token") ||
      sessionStorage.getItem("langloop_token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Handle unauthorized responses
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("role");
    }

    return Promise.reject(error);
  }
);

// Authentication
export const registerUser = (data) =>
  api.post("/auth/register", data);

export const loginUser = (data) =>
  api.post("/auth/login", data);

// Decks
export const getDecks = () =>
  api.get("/decks");

export const getDeckById = (id) =>
  api.get(`/decks/${id}`);

export const createDeck = (data) =>
  api.post("/decks", data);

export const updateDeck = (id, data) =>
  api.put(`/decks/${id}`, data);

export const deleteDeck = (id) =>
  api.delete(`/decks/${id}`);

// Flashcards
export const addFlashcard = (deckId, data) =>
  api.post(`/decks/${deckId}/cards`, data);

export const createFlashcard = (data) =>
  api.post("/decks/cards", data);

export const createFlashcardsBatch = (data) =>
  api.post("/decks/cards/batch", data);

export const getFlashcards = (deckId) =>
  api.get(`/decks/${deckId}/cards`);

export const getAllFlashcards = () =>
  api.get("/decks/cards");

export const updateFlashcard = (cardId, data) =>
  api.put(`/decks/cards/${cardId}`, data);

export const duplicateFlashcard = (cardId) =>
  api.post(`/decks/cards/${cardId}/duplicate`);

export const archiveFlashcard = (cardId) =>
  api.post(`/decks/cards/${cardId}/archive`);

export const deleteFlashcard = (cardId) =>
  api.delete(`/decks/cards/${cardId}`);

// Decks extended
export const cloneDeck = (id) =>
  api.post(`/decks/${id}/clone`);

// Languages
export const getLanguages = () =>
  api.get("/languages");

export const addLanguage = (data) =>
  api.post("/languages", data);

export const assignLinguist = (trackId, linguistId) =>
  api.post(`/languages/${trackId}/assign/${linguistId}`);

export const enrollLanguage = (trackId, data) =>
  api.post(`/languages/${trackId}/enroll`, data);

export const enrollLanguageCustom = (data) =>
  api.post("/languages/enroll", data);

export const getEnrolledLanguages = () =>
  api.get("/languages/enrolled");

// Study
export const startStudy = (userId) =>
  api.post(`/study/start/${userId}`);

export const finishStudy = (sessionId) =>
  api.post(`/study/finish/${sessionId}`);

export const completeStudy = (data) =>
  api.post("/study/complete", data);

export const getDueCards = (deckId, mode) => {
  const params = [];
  if (deckId) params.push(`deckId=${encodeURIComponent(deckId)}`);
  if (mode) params.push(`mode=${encodeURIComponent(mode)}`);
  const query = params.length > 0 ? `?${params.join("&")}` : "";
  return api.get(`/study/due${query}`);
};

export const getDeckStudyCards = (deckId) =>
  api.get(`/decks/${deckId}/cards`).catch(() => api.get(`/study/due?deckId=${deckId}&mode=restudy`));

export const getStudySessions = () =>
  api.get("/study");

export const getUserStudySessions = () =>
  api.get("/study/sessions");

// Retention Metrics
export const reviewFlashcard = (cardId, isCorrect, rating) =>
  api.post("/study/review", {
    flashcardId: cardId,
    cardId: cardId,
    isCorrect,
    correct: isCorrect,
    rating,
  });

export const getRetentionMetrics = () =>
  api.get("/retention");

export const getRetentionForCard = (cardId) =>
  api.get(`/retention/card/${cardId}`);

// Analytics
export const getProgress = () =>
  api.get("/analytics/progress");

export const getLinguistAnalytics = () =>
  api.get("/analytics/linguist");

export const getLearnerDetail = (userId) =>
  api.get(`/analytics/linguist/learner/${userId}`);

export default api;