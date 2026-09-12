import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { Provider } from "react-redux";
import { BrowserRouter } from "react-router-dom";
import { configureStore } from "@reduxjs/toolkit";
import UserAnalytics from "./UserAnalytics";
import api from "../../services/api";
import authReducer from "../../store/slices/authSlice";

jest.mock("../../services/api");

const createTestStore = (initialAuthState = {}) => {
  return configureStore({
    reducer: {
      auth: authReducer,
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

describe("User/Learner UI Analytics Dashboard", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    localStorage.clear();
  });

  test("1. Renders Page Header and 3 KPI Cards with Real Data", async () => {
    // Mock APIs
    api.get.mockImplementation((url) => {
      if (url === "/analytics/progress") {
        return Promise.resolve({
          data: {
            totalDecks: 4,
            totalFlashcards: 80,
            completedSessions: 5,
            retentionScore: 85.0,
            masteredCards: 12,
            dueCount: 6,
            streak: 3,
          },
        });
      }
      if (url === "/study/sessions" || url === "/study") {
        return Promise.resolve({
          data: [
            {
              id: 1,
              sessionDate: new Date().toISOString(),
              startTime: "2026-09-12T10:00:00",
              endTime: "2026-09-12T10:45:00",
              cardsReviewed: 20,
              correctAnswers: 18,
              incorrectAnswers: 2,
              accuracyRate: 90.0,
              deck: { id: 10, title: "Essential Vocabulary", description: "Core vocab words" },
            },
          ],
        });
      }
      if (url === "/retention") {
        return Promise.resolve({
          data: [
            {
              id: 101,
              masteryLevel: "MASTERED",
              retentionScore: 95.0,
              repetitionCount: 4,
              streak: 3,
              flashcard: { id: 501, question: "Hello", answer: "Bonjour" },
            },
          ],
        });
      }
      if (url === "/decks") {
        return Promise.resolve({
          data: [{ id: 10, title: "Essential Vocabulary", description: "Core words" }],
        });
      }
      return Promise.resolve({ data: [] });
    });

    renderWithProviders(<UserAnalytics />);

    // 1. Header
    expect(await screen.findByRole("heading", { name: /Analytics/i, level: 1 })).toBeInTheDocument();
    expect(
      screen.getByText("Your learning activity and performance at a glance")
    ).toBeInTheDocument();

    // 2. KPI Cards (wait for content to finish loading)
    expect(await screen.findByText("Cards Studied")).toBeInTheDocument();
    expect(screen.getAllByText("Study Time").length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText("Accuracy")).toBeInTheDocument();

    // Accuracy: 18/20 = 90%
    expect(screen.getAllByText("90%").length).toBeGreaterThanOrEqual(1);
  });

  test("2. Displays Study Activity Last 7 Days (Mon - Sun)", async () => {
    api.get.mockImplementation((url) => {
      if (url === "/analytics/progress") {
        return Promise.resolve({ data: { streak: 1 } });
      }
      if (url === "/study/sessions") {
        return Promise.resolve({
          data: [
            {
              id: 1,
              sessionDate: new Date().toISOString(),
              cardsReviewed: 10,
              correctAnswers: 9,
              deck: { id: 1, title: "Spanish Basics" },
            },
          ],
        });
      }
      return Promise.resolve({ data: [] });
    });

    renderWithProviders(<UserAnalytics />);

    expect(await screen.findByText("Study Activity")).toBeInTheDocument();
    expect(screen.getByText("Last 7 Days (Mon - Sun)")).toBeInTheDocument();

    // Verify all 7 days Mon - Sun are rendered
    ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].forEach((day) => {
      expect(screen.getByText(day)).toBeInTheDocument();
    });
  });

  test("3. Toggles Learning Trend between Weekly and Monthly", async () => {
    api.get.mockImplementation((url) => {
      if (url === "/study/sessions") {
        return Promise.resolve({
          data: [
            {
              id: 1,
              sessionDate: new Date().toISOString(),
              cardsReviewed: 15,
              correctAnswers: 12,
              deck: { id: 1, title: "French Verbs" },
            },
          ],
        });
      }
      return Promise.resolve({ data: [] });
    });

    renderWithProviders(<UserAnalytics />);

    expect(await screen.findByText("Learning Trend")).toBeInTheDocument();
    expect(screen.getByText("Week-over-week comparison")).toBeInTheDocument();

    const monthlyBtn = screen.getByRole("tab", { name: "Monthly" });
    fireEvent.click(monthlyBtn);

    expect(screen.getByText("Month-over-month comparison")).toBeInTheDocument();
  });

  test("4. Renders Skill Performance categories", async () => {
    api.get.mockImplementation((url) => {
      if (url === "/study/sessions") {
        return Promise.resolve({
          data: [
            {
              id: 1,
              sessionDate: new Date().toISOString(),
              cardsReviewed: 10,
              correctAnswers: 8,
              deck: { id: 1, title: "Advanced Grammar Rules", description: "Verb conjugations and grammar" },
            },
          ],
        });
      }
      return Promise.resolve({ data: [] });
    });

    renderWithProviders(<UserAnalytics />);

    expect(await screen.findByText("Skill Performance")).toBeInTheDocument();
    expect(screen.getByText("Vocabulary")).toBeInTheDocument();
    expect(screen.getByText("Grammar")).toBeInTheDocument();
    expect(screen.getByText("Phrases")).toBeInTheDocument();
    expect(screen.getByText("Conversation")).toBeInTheDocument();

    // Grammar should have 80% (8/10)
    expect(screen.getAllByText("80%").length).toBeGreaterThanOrEqual(1);
  });

  test("5. Displays Empty State when learner has no study history", async () => {
    api.get.mockImplementation(() => Promise.resolve({ data: [] }));

    renderWithProviders(<UserAnalytics />);

    expect(await screen.findByText("No study activity yet")).toBeInTheDocument();
    expect(
      screen.getByText("Start learning to see your study time, cards, accuracy, streak and progress here.")
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Start Learning/i })).toBeInTheDocument();
  });

  test("6. Displays Error State with Retry button on API failure", async () => {
    api.get.mockRejectedValue(new Error("Network Error"));

    renderWithProviders(<UserAnalytics />);

    expect(await screen.findByText("Unable to load analytics")).toBeInTheDocument();
    expect(screen.getByText("Please try again.")).toBeInTheDocument();

    const retryBtn = screen.getByRole("button", { name: /Retry/i });
    expect(retryBtn).toBeInTheDocument();
  });
});
