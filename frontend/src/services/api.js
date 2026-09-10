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
    const token = localStorage.getItem("token");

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
export const deleteFlashcard = (cardId) =>
  api.delete(`/decks/cards/${cardId}`);


// Languages
export const getLanguages = () =>
  api.get("/languages");

export const addLanguage = (data) =>
  api.post("/languages", data);

// Study
export const startStudy = (userId) =>
  api.post(`/study/start/${userId}`);

export const finishStudy = (sessionId) =>
  api.post(`/study/finish/${sessionId}`);

export const getStudySessions = () =>
  api.get("/study");

// Analytics
export const getProgress = () =>
  api.get("/analytics/progress");

export default api;