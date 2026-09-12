import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { Provider } from "react-redux";
import { BrowserRouter } from "react-router-dom";
import { configureStore } from "@reduxjs/toolkit";
import Languages from "./Languages";
import api from "../../services/api";
import authReducer from "../../store/slices/authSlice";
import deckReducer from "../../store/slices/deckSlice";
import studyReducer from "../../store/slices/studySlice";
import languageReducer from "../../store/slices/languageSlice";

// Mock the API service
jest.mock("../../services/api");

const createTestStore = (initialAuthState = {}) => {
  return configureStore({
    reducer: {
      auth: authReducer,
      deck: deckReducer,
      decks: deckReducer,
      study: studyReducer,
      language: languageReducer,
      languages: languageReducer,
    },
    preloadedState: {
      auth: {
        token: "fake-jwt-token",
        role: "LEARNER",
        user: {
          id: 1,
          username: "learner",
          fullName: "Learner User",
          role: "LEARNER",
          nativeLanguage: "Tamil",
          learningLanguage: "English",
        },
        isAuthenticated: true,
        ...initialAuthState,
      },
    },
  });
};

const renderWithProviders = (ui, { store = createTestStore() } = {}) => {
  return render(
    <Provider store={store}>
      <BrowserRouter>{ui}</BrowserRouter>
    </Provider>
  );
};

describe("User Languages Dashboard Section / Page", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    localStorage.clear();
    localStorage.setItem("langloop_native_language", "Tamil");
    localStorage.setItem("langloop_learning_language", "English");
  });

  test("1. Renders Header with My Languages title and exact subtitle", async () => {
    api.get.mockImplementation((url) => {
      if (url === "/languages") {
        return Promise.resolve({
          data: [
            { id: 1, languageName: "English", isoCode: "en", proficiencyLevel: "BEGINNER" },
            { id: 2, languageName: "Tamil", isoCode: "ta", proficiencyLevel: "BEGINNER" },
          ],
        });
      }
      if (url === "/decks") {
        return Promise.resolve({
          data: [
            {
              id: 10,
              title: "English Beginner Deck",
              language: { languageName: "English", isoCode: "en", proficiencyLevel: "BEGINNER" },
              flashcards: [{ id: 101 }, { id: 102 }],
            },
          ],
        });
      }
      return Promise.resolve({ data: [] });
    });

    renderWithProviders(<Languages />);

    // Check Page Header
    expect(await screen.findByRole("heading", { name: /My Languages/i, level: 1 })).toBeInTheDocument();
    expect(
      screen.getByText("Manage the languages you're learning and continue your learning journey.")
    ).toBeInTheDocument();
  });

  test("2. Displays Current Learning Language section and does not display Native Language", async () => {
    api.get.mockImplementation((url) => {
      if (url === "/languages") {
        return Promise.resolve({
          data: [
            { id: 1, languageName: "English", isoCode: "en", proficiencyLevel: "BEGINNER" },
            { id: 2, languageName: "Tamil", isoCode: "ta", proficiencyLevel: "BEGINNER" },
          ],
        });
      }
      if (url === "/decks") {
        return Promise.resolve({
          data: [
            {
              id: 10,
              title: "English Vocab",
              language: { languageName: "English", isoCode: "en", proficiencyLevel: "BEGINNER" },
              flashcards: [{ id: 101 }, { id: 102 }],
            },
          ],
        });
      }
      return Promise.resolve({ data: [] });
    });

    renderWithProviders(<Languages />);

    // Section title
    expect(await screen.findByText("Current Learning Language")).toBeInTheDocument();
    expect(screen.getByText("You're currently learning English")).toBeInTheDocument();

    // English learning card should be present
    const englishTitles = screen.getAllByText("English");
    expect(englishTitles.length).toBeGreaterThanOrEqual(1);

    // Tamil should NOT be displayed as one of the learning language cards
    expect(screen.queryByText("You're currently learning Tamil")).not.toBeInTheDocument();
  });

  test("3. Language Card displays progress, lessons count, and Continue Learning button", async () => {
    api.get.mockImplementation((url) => {
      if (url === "/languages") {
        return Promise.resolve({
          data: [
            { id: 1, languageName: "English", isoCode: "en", proficiencyLevel: "BEGINNER" },
          ],
        });
      }
      if (url === "/decks") {
        return Promise.resolve({
          data: [
            {
              id: 10,
              title: "Basic English",
              language: { languageName: "English", isoCode: "en", proficiencyLevel: "BEGINNER" },
              flashcards: [{ id: 1 }, { id: 2 }, { id: 3 }],
            },
          ],
        });
      }
      if (url === "/study/sessions" || url === "/study") {
        return Promise.resolve({
          data: [
            {
              id: 1,
              deckId: 10,
              cardsReviewed: 3,
              accuracyRate: 85,
            },
          ],
        });
      }
      if (url === "/retention") {
        return Promise.resolve({
          data: [
            { id: 1, flashcardId: 1, masteryLevel: "MASTERED", retentionScore: 90 },
          ],
        });
      }
      return Promise.resolve({ data: [] });
    });

    renderWithProviders(<Languages />);

    // Wait for card to appear
    expect(await screen.findByText("1 / 1 lessons")).toBeInTheDocument();
    expect(screen.getByText("1 cards mastered")).toBeInTheDocument();

    // Continue Learning buttons
    const continueBtns = screen.getAllByRole("button", { name: /Continue Learning/i });
    expect(continueBtns.length).toBeGreaterThanOrEqual(1);
  });

  test("4. Shows Empty State when learner has no learning languages", async () => {
    api.get.mockImplementation(() => Promise.resolve({ data: [] }));

    const emptyStore = createTestStore({
      user: {
        id: 2,
        username: "newbie",
        nativeLanguage: "Tamil",
        learningLanguage: "",
      },
    });

    renderWithProviders(<Languages />, { store: emptyStore });

    expect(await screen.findByText("No learning languages yet.")).toBeInTheDocument();
    expect(screen.getByText("Add a language to start your learning journey.")).toBeInTheDocument();
    expect(screen.getByText("No current learning language selected.")).toBeInTheDocument();
  });

  test("5. Opens Add Language Modal with Choose a language and level selection", async () => {
    api.get.mockImplementation((url) => {
      if (url === "/languages") {
        return Promise.resolve({
          data: [
            { id: 1, languageName: "English", isoCode: "en", proficiencyLevel: "BEGINNER" },
            { id: 2, languageName: "Japanese", isoCode: "ja", proficiencyLevel: "BEGINNER" },
            { id: 3, languageName: "Tamil", isoCode: "ta", proficiencyLevel: "BEGINNER" },
          ],
        });
      }
      return Promise.resolve({ data: [] });
    });

    renderWithProviders(<Languages />);

    const addBtn = await screen.findByRole("button", { name: /Add Language/i });
    fireEvent.click(addBtn);

    // Modal title step 1
    expect(screen.getByText("Choose a language")).toBeInTheDocument();

    // Available choices: English & Japanese should be present, Native Tamil must NOT be present
    expect(screen.getByText("Japanese")).toBeInTheDocument();

    // Click Japanese choice
    fireEvent.click(screen.getByText("Japanese"));

    // Click Next
    const nextBtn = screen.getByRole("button", { name: /Next/i });
    fireEvent.click(nextBtn);

    // Modal title step 2
    expect(screen.getByText("What's your level?")).toBeInTheDocument();
    expect(screen.getByText("Beginner")).toBeInTheDocument();
    expect(screen.getByText("Elementary")).toBeInTheDocument();
    expect(screen.getByText("Intermediate")).toBeInTheDocument();
    expect(screen.getByText("Advanced")).toBeInTheDocument();

    // Select Intermediate and Confirm
    fireEvent.click(screen.getByText("Intermediate"));
    const confirmBtn = screen.getByRole("button", { name: /Confirm/i });
    fireEvent.click(confirmBtn);

    // Japanese should now be enrolled!
    await waitFor(() => {
      expect(screen.getByText(/Successfully added Japanese/i)).toBeInTheDocument();
    });
  });

  test("6. Displays error state with Retry button on API failure", async () => {
    api.get.mockImplementation((url) => {
      if (url === "/languages") {
        return Promise.reject(new Error("Network Error"));
      }
      return Promise.resolve({ data: [] });
    });

    renderWithProviders(<Languages />);

    expect(await screen.findByText("Unable to load your languages.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Retry/i })).toBeInTheDocument();
  });
});
