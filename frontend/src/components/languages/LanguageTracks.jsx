import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import api from "../../services/api";

function LanguageTracks() {
  const navigate = useNavigate();
  const user = useSelector((state) => state.auth?.user);
  const role = user?.role || localStorage.getItem("role") || "";
  const isLinguistOrAdmin = role === "LINGUIST" || role === "ADMIN";

  const [tracks, setTracks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [success, setSuccess] = useState("");

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [name, setName] = useState("");
  const [isoCode, setIsoCode] = useState("");
  const [difficultyLevel, setDifficultyLevel] = useState("BEGINNER");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [assigningTrackId, setAssigningTrackId] = useState(null);
  const [linguistIdInput, setLinguistIdInput] = useState("");

  const fetchTracks = async () => {
    try {
      setLoading(true);
      setError("");
      const res = await api.get("/languages");
      let list = [];
      if (Array.isArray(res.data)) {
        list = res.data;
      } else if (res.data && Array.isArray(res.data.languages)) {
        list = res.data.languages;
      } else if (res.data && Array.isArray(res.data.tracks)) {
        list = res.data.tracks;
      } else if (res.data && Array.isArray(res.data.content)) {
        list = res.data.content;
      } else if (res.data && Array.isArray(res.data.data)) {
        list = res.data.data;
      }
      setTracks(list);
    } catch (err) {
      console.error("Failed to load language tracks:", err);
      setError(
        err?.response?.data?.message ||
        err?.message ||
        "Failed to load language tracks."
      );
      setTracks([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTracks();
  }, []);

  const handleCreateTrack = async (e) => {
    e.preventDefault();
    if (!name.trim() || !isoCode.trim()) {
      setError("Track name and ISO code are required.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");
      await api.post("/languages", {
        name: name.trim(),
        isoCode: isoCode.trim().toLowerCase(),
        difficultyLevel,
        description: description.trim(),
      });
      setSuccess("Language track created successfully!");
      setName("");
      setIsoCode("");
      setDescription("");
      setShowCreateForm(false);
      fetchTracks();
    } catch (err) {
      console.error("Create track error:", err);
      setError(err?.response?.data?.message || "Failed to create language track.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleAssignLinguist = async (trackId) => {
    if (!linguistIdInput.trim()) {
      setError("Please enter a Linguist User ID.");
      return;
    }

    try {
      setError("");
      await api.post(`/languages/${trackId}/assign/${linguistIdInput.trim()}`);
      setSuccess("Linguist assigned successfully!");
      setAssigningTrackId(null);
      setLinguistIdInput("");
      fetchTracks();
    } catch (err) {
      console.error("Assign linguist error:", err);
      setError(err?.response?.data?.message || "Failed to assign linguist.");
    }
  };

  return (
    <main className="deck-list-page">
      <div className="deck-list-container">
        <section className="deck-list-header">
          <div>
            <h1>Language Tracks</h1>
            <p>Curated learning pathways created by linguists.</p>
          </div>

          <div style={{ display: "flex", gap: "10px" }}>
            {isLinguistOrAdmin && (
              <button
                type="button"
                className="create-deck-button"
                onClick={() => {
                  setShowCreateForm(!showCreateForm);
                  setError("");
                  setSuccess("");
                }}
              >
                {showCreateForm ? "✕ Cancel" : "+ Create Language Track"}
              </button>
            )}

            <button
              type="button"
              className="manage-cards-button"
              onClick={() => navigate("/decks")}
            >
              Back to Decks
            </button>
          </div>
        </section>

        {success && (
          <div style={{ marginBottom: "20px", padding: "12px 16px", borderRadius: "8px", background: "#ecfdf5", color: "#065f46", border: "1px solid #a7f3d0" }}>
            ✓ {success}
          </div>
        )}

        {error && (
          <div className="deck-form-error" style={{ marginBottom: "20px" }}>
            <span className="error-icon">!</span>
            <span>{error}</span>
          </div>
        )}

        {showCreateForm && (
          <section style={{ marginBottom: "30px", padding: "24px", borderRadius: "12px", background: "white", boxShadow: "0 2px 8px rgba(0,0,0,0.06)" }}>
            <h2 style={{ marginBottom: "16px" }}>New Language Track</h2>
            <form onSubmit={handleCreateTrack}>
              <div className="form-group" style={{ marginBottom: "16px" }}>
                <label htmlFor="trackName">Track Name *</label>
                <input
                  id="trackName"
                  type="text"
                  placeholder="e.g., Spanish for Beginners"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div style={{ display: "flex", gap: "16px", marginBottom: "16px" }}>
                <div className="form-group" style={{ flex: 1 }}>
                  <label htmlFor="isoCode">ISO Language Code *</label>
                  <input
                    id="isoCode"
                    type="text"
                    placeholder="e.g., es, fr, de, ja"
                    value={isoCode}
                    onChange={(e) => setIsoCode(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group" style={{ flex: 1 }}>
                  <label htmlFor="difficultyLevel">Difficulty Level</label>
                  <select
                    id="difficultyLevel"
                    value={difficultyLevel}
                    onChange={(e) => setDifficultyLevel(e.target.value)}
                    style={{ width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid #d1d5db" }}
                  >
                    <option value="BEGINNER">Beginner</option>
                    <option value="INTERMEDIATE">Intermediate</option>
                    <option value="ADVANCED">Advanced</option>
                  </select>
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: "20px" }}>
                <label htmlFor="description">Description</label>
                <textarea
                  id="description"
                  rows="3"
                  placeholder="Describe what learners will achieve with this track..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  style={{ width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid #d1d5db" }}
                />
              </div>

              <div style={{ display: "flex", gap: "12px" }}>
                <button
                  type="submit"
                  className="dashboard-primary-button"
                  disabled={submitting}
                >
                  {submitting ? "Creating..." : "Create Track"}
                </button>
                <button
                  type="button"
                  className="study-nav-button"
                  onClick={() => setShowCreateForm(false)}
                >
                  Cancel
                </button>
              </div>
            </form>
          </section>
        )}

        {loading ? (
          <div className="study-now-loading">
            <div className="study-now-spinner" />
            <p>Loading tracks...</p>
          </div>
        ) : tracks.length === 0 ? (
          <section className="deck-empty-state">
            <div className="deck-empty-icon">🌐</div>
            <h2>No Language Tracks Yet</h2>
            <p>Language tracks will appear here once created by linguists.</p>
            {isLinguistOrAdmin && (
              <button
                type="button"
                className="create-first-deck-button"
                onClick={() => setShowCreateForm(true)}
              >
                Create First Track
              </button>
            )}
          </section>
        ) : (
          <section className="deck-grid">
            {tracks.map((track) => {
              const linguistName = track.linguist?.username || track.linguist?.name || (track.linguistId ? `Linguist #${track.linguistId}` : "Unassigned");
              const level = (track.difficultyLevel || track.level || "BEGINNER").toLowerCase();

              return (
                <article key={track.id} className="deck-card">
                  <div className="deck-card-header">
                    <h2>{track.name || "Untitled Track"}</h2>
                    {track.isoCode && (
                      <span className="public-badge" style={{ textTransform: "uppercase" }}>
                        {track.isoCode}
                      </span>
                    )}
                  </div>

                  <p className="deck-description">
                    {track.description || "Comprehensive language track designed for learners."}
                  </p>

                  <div className="deck-card-meta">
                    <span className={`deck-level-badge ${level}`}>
                      <span className="level-dot" />
                      {level.charAt(0).toUpperCase() + level.slice(1)}
                    </span>

                    <span className="deck-card-count-badge">
                      👤 {linguistName}
                    </span>
                  </div>

                  {isLinguistOrAdmin && (
                    <div style={{ marginTop: "12px", borderTop: "1px solid #f3f4f6", paddingTop: "12px" }}>
                      {assigningTrackId === track.id ? (
                        <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                          <input
                            type="number"
                            placeholder="Linguist User ID"
                            value={linguistIdInput}
                            onChange={(e) => setLinguistIdInput(e.target.value)}
                            style={{ flex: 1, padding: "6px 10px", borderRadius: "6px", border: "1px solid #d1d5db" }}
                          />
                          <button
                            type="button"
                            className="dashboard-primary-button"
                            style={{ padding: "6px 12px", fontSize: "0.85rem" }}
                            onClick={() => handleAssignLinguist(track.id)}
                          >
                            Assign
                          </button>
                          <button
                            type="button"
                            className="study-nav-button"
                            style={{ padding: "6px 8px" }}
                            onClick={() => setAssigningTrackId(null)}
                          >
                            ✕
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          className="manage-cards-button"
                          style={{ width: "100%", textAlign: "center" }}
                          onClick={() => {
                            setAssigningTrackId(track.id);
                            setLinguistIdInput("");
                          }}
                        >
                          ⚙ Assign Linguist
                        </button>
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </section>
        )}
      </div>
    </main>
  );
}

export default LanguageTracks;
