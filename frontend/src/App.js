import React from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { useSelector } from "react-redux";

import Navbar from "./components/layout/Navbar";
import Login from "./components/auth/Login";
import Register from "./components/auth/Register";
import Dashboard from "./components/dashboard/Dashboard";
import AdminDashboard from "./components/dashboard/AdminDashboard";
import CreateDeck from "./components/decks/CreateDeck";
import DeckDetails from "./components/decks/DeckDetails";
import DeckList from "./components/decks/DeckList";
import StudyMode from "./components/study/StudyMode";
import LanguageTracks from "./components/languages/LanguageTracks";
import ProgressPage from "./components/dashboard/ProgressPage";
import UserAnalytics from "./components/dashboard/UserAnalytics";
import LinguistFlashcards from "./components/linguist/LinguistFlashcards";
import LinguistLearnerAnalytics from "./components/linguist/LinguistLearnerAnalytics";
import LinguistContentLibrary from "./components/linguist/LinguistContentLibrary";

function LinguistRoute({ children }) {
  const reduxUser = useSelector((state) => state.auth?.user);
  let storedUserRole = "";
  try {
    const parsed = JSON.parse(localStorage.getItem("user") || "{}");
    storedUserRole = parsed.role || "";
  } catch (e) {}

  const token = localStorage.getItem("token") || localStorage.getItem("langloop_token");
  if (!token) {
    return <Navigate to="/login" replace />;
  }

  const role = (
    reduxUser?.role ||
    storedUserRole ||
    localStorage.getItem("role") ||
    localStorage.getItem("langloop_role") ||
    ""
  ).toUpperCase();

  const isLinguistOrAdmin = role.includes("LINGUIST") || role.includes("ADMIN");
  if (!isLinguistOrAdmin) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}

function AdminRoute({ children }) {
  const reduxUser = useSelector((state) => state.auth?.user);
  let storedUserRole = "";
  try {
    const parsed = JSON.parse(localStorage.getItem("user") || "{}");
    storedUserRole = parsed.role || "";
  } catch (e) {}

  const token = localStorage.getItem("token") || localStorage.getItem("langloop_token");
  if (!token) {
    return <Navigate to="/login" replace />;
  }

  const role = (
    reduxUser?.role ||
    storedUserRole ||
    localStorage.getItem("role") ||
    localStorage.getItem("langloop_role") ||
    ""
  ).toUpperCase();

  const isAdmin = role.includes("ADMIN");
  if (!isAdmin) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}

function AnalyticsRoute() {
  const reduxUser = useSelector((state) => state.auth?.user);
  let storedUserRole = "";
  try {
    const parsed = JSON.parse(localStorage.getItem("user") || "{}");
    storedUserRole = parsed.role || "";
  } catch (e) {}

  const role = (
    reduxUser?.role ||
    storedUserRole ||
    localStorage.getItem("role") ||
    localStorage.getItem("langloop_role") ||
    ""
  ).toUpperCase();

  const isAdmin = role.includes("ADMIN");
  if (isAdmin) {
    return (
      <AdminRoute>
        <AdminDashboard initialNav="analytics" />
      </AdminRoute>
    );
  }

  const isLinguist = role.includes("LINGUIST");
  if (isLinguist) {
    return (
      <LinguistRoute>
        <LinguistLearnerAnalytics />
      </LinguistRoute>
    );
  }

  return <UserAnalytics />;
}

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
          path="/dashboard/progress"
          element={<ProgressPage />}
        />

        <Route
          path="/progress"
          element={<Navigate to="/dashboard/progress" replace />}
        />

        <Route
          path="/dashboard/analytics"
          element={<UserAnalytics />}
        />

        <Route
          path="/dashboard/study"
          element={<StudyMode />}
        />

        <Route
          path="/dashboard/decks"
          element={<DeckList />}
        />

        <Route
          path="/admin/users"
          element={
            <AdminRoute>
              <AdminDashboard initialNav="users" />
            </AdminRoute>
          }
        />

        <Route
          path="/users"
          element={
            <AdminRoute>
              <AdminDashboard initialNav="users" />
            </AdminRoute>
          }
        />

        <Route
          path="/admin/languages"
          element={
            <AdminRoute>
              <AdminDashboard initialNav="languages" />
            </AdminRoute>
          }
        />

        <Route
          path="/admin/decks"
          element={
            <AdminRoute>
              <AdminDashboard initialNav="decks" />
            </AdminRoute>
          }
        />

        <Route
          path="/admin/linguists"
          element={
            <AdminRoute>
              <AdminDashboard initialNav="linguists" />
            </AdminRoute>
          }
        />

        <Route
          path="/linguists"
          element={
            <AdminRoute>
              <AdminDashboard initialNav="linguists" />
            </AdminRoute>
          }
        />

        <Route
          path="/admin/analytics"
          element={
            <AdminRoute>
              <AdminDashboard initialNav="analytics" />
            </AdminRoute>
          }
        />

        <Route
          path="/analytics"
          element={<AnalyticsRoute />}
        />

        <Route
          path="/admin/reports"
          element={
            <AdminRoute>
              <AdminDashboard initialNav="reports" />
            </AdminRoute>
          }
        />

        <Route
          path="/reports"
          element={
            <AdminRoute>
              <AdminDashboard initialNav="reports" />
            </AdminRoute>
          }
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
          path="/flashcards"
          element={
            <LinguistRoute>
              <LinguistFlashcards />
            </LinguistRoute>
          }
        />

        <Route
          path="/linguist/flashcards"
          element={
            <LinguistRoute>
              <LinguistFlashcards />
            </LinguistRoute>
          }
        />

        <Route
          path="/linguist/analytics"
          element={
            <LinguistRoute>
              <LinguistLearnerAnalytics />
            </LinguistRoute>
          }
        />

        <Route
          path="/linguist/content-library"
          element={
            <LinguistRoute>
              <LinguistContentLibrary />
            </LinguistRoute>
          }
        />

        <Route
          path="/content-library"
          element={
            <LinguistRoute>
              <LinguistContentLibrary />
            </LinguistRoute>
          }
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