// import React, { useEffect, useState } from "react";
// import { useNavigate } from "react-router-dom";
// import { useSelector, useDispatch } from "react-redux";
// import api from "../../services/api";

// function DeckList() {
//   const navigate = useNavigate();
//   const dispatch = useDispatch();

//   const authUser = useSelector((state) => state.auth?.user);

//   // Supports both the actual Redux structure and the test/mock structure
//   const reduxDecks = useSelector(
//     (state) =>
//       state.deck?.decks ||
//       state.decks?.items ||
//       state.decks?.decks ||
//       []
//   );

//   const [decks, setDecks] = useState(
//     Array.isArray(reduxDecks) ? reduxDecks : []
//   );

//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState("");

//   const role = authUser?.role;

//   const isLinguist =
//     role === "LINGUIST" ||
//     role === "ROLE_LINGUIST";

//   const fetchDecks = async () => {
//     try {
//       // Do not replace already available Redux decks with loading screen
//       if (decks.length === 0) {
//         setLoading(true);
//       }

//       setError("");

//       const response = await api.get("/decks");

//       const data = Array.isArray(response.data)
//         ? response.data
//         : [];

//       setDecks(data);

//       // Keep Redux state updated when the real store supports it
//       try {
//         dispatch({
//           type: "deck/setDecks",
//           payload: data,
//         });
//       } catch (e) {
//         // Ignore if the action is not available
//       }
//     } catch (err) {
//       if (err.response?.status === 401) {
//         dispatch({ type: "auth/logout" });

//         localStorage.removeItem("token");
//         localStorage.removeItem("role");
//         localStorage.removeItem("user");
//       }

//       setError(
//         err.response?.data?.message ||
//           "Failed to load decks."
//       );
//     } finally {
//       setLoading(false);
//     }
//   };

//   // Keep local state synchronized with Redux
//   useEffect(() => {
//     if (Array.isArray(reduxDecks)) {
//       setDecks(reduxDecks);
//     }
//   }, [reduxDecks]);

//   // Fetch decks when the page loads
//   useEffect(() => {
//     fetchDecks();

//     // Prevent unnecessary dependency warning
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, []);

//   const handleDelete = async (id) => {
//     try {
//       const response = await api.delete(`/decks/${id}`);

//       const message =
//         typeof response.data === "string"
//           ? response.data
//           : "StudyDeck deleted successfully.";

//       window.alert(message);

//       setDecks((currentDecks) =>
//         currentDecks.filter(
//           (deck) => deck.id !== id
//         )
//       );
//     } catch (err) {
//       setError(
//         err.response?.data?.message ||
//           "Failed to delete deck."
//       );
//     }
//   };

//   if (loading && decks.length === 0) {
//     return (
//       <main className="decks-page">
//         <div className="decks-container">
//           <p className="decks-loading">
//             Loading decks...
//           </p>
//         </div>
//       </main>
//     );
//   }

//   return (
//     <main className="decks-page">
//       <div className="decks-container">

//         <h1>Flashcard Decks</h1>

//         <p className="decks-subtitle">
//           Browse community collections or master your personal decks.
//         </p>

//         {error && (
//           <div className="decks-error">
//             <p role="alert">{error}</p>

//             <button
//               type="button"
//               className="retry-button"
//               onClick={fetchDecks}
//             >
//               Retry
//             </button>
//           </div>
//         )}

//         {isLinguist && (
//           <div className="create-deck-area">
//             <button
//               type="button"
//               className="create-deck-button"
//               onClick={() =>
//                 navigate("/decks/create")
//               }
//             >
//               + Create New Deck
//             </button>
//           </div>
//         )}

//         {decks.length === 0 ? (
//           <div className="no-decks">
//             <p>No Decks Found</p>

//             {isLinguist && (
//               <button
//                 type="button"
//                 className="create-deck-button"
//                 onClick={() =>
//                   navigate("/decks/create")
//                 }
//               >
//                 Create Your First Deck
//               </button>
//             )}
//           </div>
//         ) : (
//           <div className="deck-grid">

//             {decks.map((deck) => (
//               <div
//                 key={deck.id}
//                 className="deck-card"
//               >
//                 <h2>{deck.title}</h2>

//                 {deck.description && (
//                   <p className="deck-description">
//                     {deck.description}
//                   </p>
//                 )}

//                 <p className="deck-owner">
//                   Created by:{" "}
//                   {deck.user?.username ||
//                     deck.createdBy?.username ||
//                     "You"}
//                 </p>

//                 <div className="deck-meta">
//                   <span>
//                     {deck.cardCount ?? 0} Cards
//                   </span>

//                   <span>
//                     {deck.level || "BEGINNER"}
//                   </span>
//                 </div>

//                 <div className="deck-actions">

//                   <button
//                     type="button"
//                     className="study-button"
//                     onClick={() =>
//                       navigate(`/study/${deck.id}`)
//                     }
//                   >
//                     Study Now
//                   </button>

//                   <button
//                     type="button"
//                     className="manage-button"
//                     onClick={() =>
//                       navigate(`/decks/${deck.id}`)
//                     }
//                   >
//                     Manage Cards
//                   </button>

//                   <button
//                     type="button"
//                     className="delete-button"
//                     onClick={() =>
//                       handleDelete(deck.id)
//                     }
//                   >
//                     Delete
//                   </button>

//                 </div>
//               </div>
//             ))}

//           </div>
//         )}

//       </div>
//     </main>
//   );
// }

// export { DeckList };
// export default DeckList;





import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import api from "../../services/api";

function DeckList() {
  const navigate = useNavigate();

  const authUser = useSelector((state) => state.auth?.user);
  const reduxDecks = useSelector(
    (state) => state.decks?.items || []
  );
  const reduxLoading = useSelector(
    (state) => state.decks?.loading || false
  );

  const [decks, setDecks] = useState(reduxDecks);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const role =
    authUser?.role ||
    localStorage.getItem("role") ||
    localStorage.getItem("langloop_role") ||
    "";

  const isLinguist =
    String(role).toUpperCase() === "LINGUIST";

  const normalizeDecks = (data) => {
    if (Array.isArray(data)) {
      return data;
    }

    if (Array.isArray(data?.decks)) {
      return data.decks;
    }

    if (Array.isArray(data?.content)) {
      return data.content;
    }

    return [];
  };

  const getCardCount = (deck) => {
    if (Array.isArray(deck?.flashcards)) {
      return deck.flashcards.length;
    }

    if (Array.isArray(deck?.cards)) {
      return deck.cards.length;
    }

    if (typeof deck?.cardCount === "number") {
      return deck.cardCount;
    }

    if (typeof deck?.flashcardCount === "number") {
      return deck.flashcardCount;
    }

    return 0;
  };

  const getLanguage = (deck) => {
    if (deck?.languageTrack) {
      return deck.languageTrack;
    }

    if (deck?.language) {
      return deck.language;
    }

    if (deck?.targetLanguage) {
      return deck.targetLanguage;
    }

    return "Language";
  };

  const fetchDecks = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/decks");

      const fetchedDecks = normalizeDecks(response?.data);

      setDecks(fetchedDecks);
    } catch (err) {
      console.error("Fetch decks error:", err);

      if (err?.response?.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("langloop_token");
        localStorage.removeItem("user");
        localStorage.removeItem("username");
        localStorage.removeItem("role");
        localStorage.removeItem("langloop_role");
      }

      setError(
        err?.response?.data?.message ||
          "Failed to load decks."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDecks();
  }, []);

  // useEffect(() => {
  //   if (Array.isArray(reduxDecks)) {
  //     setDecks(reduxDecks);
  //   }
  // }, [reduxDecks]);

  useEffect(() => {
  if (Array.isArray(reduxDecks) && reduxDecks.length > 0) {
    setDecks(reduxDecks);
  }
}, [reduxDecks]);

  const handleDelete = async (deckId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this deck?"
    );

    if (!confirmed) {
      return;
    }

    try {
      await api.delete(`/decks/${deckId}`);

      window.alert("StudyDeck deleted successfully.");

      setDecks((currentDecks) =>
        currentDecks.filter(
          (deck) => deck.id !== deckId
        )
      );
    } catch (err) {
      console.error("Delete deck error:", err);

      window.alert(
        err?.response?.data?.message ||
          "Failed to delete deck."
      );
    }
  };

  const visibleDecks = decks;

  if (
    (loading || reduxLoading) &&
    visibleDecks.length === 0
  ) {
    return (
      <main className="deck-list-page">
        <div className="deck-list-container">
          <p>Loading decks...</p>
        </div>
      </main>
    );
  }

  if (error && visibleDecks.length === 0) {
    return (
      <main className="deck-list-page">
        <div className="deck-list-container">
          <div className="deck-error-state">
            <h2>Unable to Load Decks</h2>

            <p>{error}</p>

            <button
              type="button"
              onClick={fetchDecks}
              className="retry-button"
            >
              Retry
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="deck-list-page">
      <div className="deck-list-container">

        <section className="deck-list-header">
          <div>
            <h1>My Study Decks</h1>

            <p>
              Create, manage and study your language
              learning decks.
            </p>
          </div>

          {isLinguist && (
            <button
              type="button"
              className="create-deck-button"
              onClick={() =>
                navigate("/decks/create")
              }
            >
              + Create New Deck
            </button>
          )}
        </section>

        {visibleDecks.length === 0 ? (
          <section className="deck-empty-state">
            <div className="deck-empty-icon">
              📚
            </div>

            <h2>No Decks Found</h2>

            <p>
              You don't have any study decks yet.
            </p>

            {isLinguist && (
              <button
                type="button"
                className="create-first-deck-button"
                onClick={() =>
                  navigate("/decks/create")
                }
              >
                Create Your First Deck
              </button>
            )}
          </section>
        ) : (
          <section className="deck-grid">
            {visibleDecks.map((deck) => (
              <article
                key={deck.id}
                className="deck-card"
              >

                <div className="deck-card-header">
                  <h2>
                    {deck.title || "Untitled Deck"}
                  </h2>

                  {(deck.isPublic ||
                    deck.public === true) && (
                    <span className="public-badge">
                      Public
                    </span>
                  )}
                </div>

                <p className="deck-description">
                  {deck.description ||
                    "No description available."}
                </p>

                <div className="deck-card-meta">
  <span
    className={`deck-level-badge ${
      deck.level
        ? deck.level.toLowerCase()
        : "beginner"
    }`}
  >
    {deck.level?.toLowerCase() === "advanced"
      ? "🔴 Advanced"
      : deck.level?.toLowerCase() === "intermediate"
      ? "🟡 Intermediate"
      : "🟢 Beginner"}
  </span>

  <span>
    📚{" "}
    {Array.isArray(deck.flashcards)
      ? deck.flashcards.length
      : Array.isArray(deck.cards)
      ? deck.cards.length
      : 0}{" "}
    cards
  </span>
</div>

                <div className="deck-card-actions">

                  <button
                    type="button"
                    className="study-deck-button"
                    onClick={() =>
                      navigate(
                        `/study/${deck.id}`
                      )
                    }
                  >
                    ▶ Study Now
                  </button>

                  <button
                    type="button"
                    className="manage-cards-button"
                    onClick={() =>
                      navigate(
                        `/decks/${deck.id}`
                      )
                    }
                  >
                    Manage Cards
                  </button>

                  {isLinguist && (
                    <>
                      <button
                        type="button"
                        className="edit-deck-button"
                        onClick={() =>
                          navigate(
                            `/decks/${deck.id}/edit`
                          )
                        }
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        className="delete-deck-button"
                        onClick={() =>
                          handleDelete(deck.id)
                        }
                      >
                        Delete
                      </button>
                    </>
                  )}
                </div>
              </article>
            ))}
          </section>
        )}

      </div>
    </main>
  );
}

export default DeckList;