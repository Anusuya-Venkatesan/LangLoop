import React from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import Navbar from "./components/layout/Navbar";
import Login from "./components/auth/Login";
import Register from "./components/auth/Register";
import Dashboard from "./components/dashboard/Dashboard";
import CreateDeck from "./components/decks/CreateDeck";
import DeckDetails from "./components/decks/DeckDetails";
import DeckList from "./components/decks/DeckList";
import StudyMode from "./components/study/StudyMode";
import LanguageTracks from "./components/languages/LanguageTracks";

function App() {
  return (
    <BrowserRouter>
      <div className="ambient-glow-wrapper" aria-hidden="true">
        <div className="ambient-blob-1" />
        <div className="ambient-blob-2" />
        <div className="ambient-blob-3" />
      </div>

      <Navbar />

      <Routes>
        <Route
          path="/"
          element={<Navigate to="/login" replace />}
        />

        <Route
          path="/login"
          element={<Login />}
        />

        <Route
          path="/register"
          element={<Register />}
        />

        <Route
          path="/dashboard"
          element={<Dashboard />}
        />

        <Route
          path="/decks"
          element={<DeckList />}
        />

        <Route
          path="/decks/create"
          element={<CreateDeck />}
        />

        <Route
          path="/decks/:id/edit"
          element={<CreateDeck />}
        />

        <Route
          path="/decks/:id"
          element={<DeckDetails />}
        />

        <Route
          path="/languages"
          element={<LanguageTracks />}
        />

        <Route
          path="/study"
          element={<StudyMode />}
        />

        <Route
          path="/study/:deckId"
          element={<StudyMode />}
        />

        <Route
          path="*"
          element={<Navigate to="/login" replace />}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;