// import React, { useEffect, useState } from "react";
// import { useNavigate } from "react-router-dom";
// import { useSelector, useDispatch } from "react-redux";
// import api from "../../services/api";

// function DeckList() {
//   const navigate = useNavigate();
//   const dispatch = useDispatch();

//   const authUser = useSelector((state) => state.auth?.user);

//   const reduxDecks = useSelector(
//     (state) => state.decks?.items || state.decks?.decks || []
//   );

//   const [decks, setDecks] = useState(reduxDecks);
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState("");

//   const role = authUser?.role;

//   const isLinguist =
//     role === "LINGUIST" ||
//     role === "ROLE_LINGUIST";

//   const fetchDecks = async () => {
//     try {
//       setLoading(true);
//       setError("");

//       const response = await api.get("/decks");

//       const data = Array.isArray(response.data)
//         ? response.data
//         : [];

//       setDecks(data);

//       /*
//        * Keep Redux updated if the reducer/action exists.
//        * The try/catch prevents this from breaking the component
//        * if the action is not available.
//        */
//       try {
//         dispatch({
//           type: "decks/setDecks",
//           payload: data,
//         });
//       } catch (e) {
//         // Ignore if reducer is not configured.
//       }
//     } catch (err) {
//       if (err.response?.status === 401) {
//         dispatch({ type: "auth/logout" });
//         localStorage.removeItem("langloop_token");
//         localStorage.removeItem("langloop_role");
//       }

//       setError(
//         err.response?.data?.message ||
//           "Failed to load decks."
//       );
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     /*
//      * If Redux already contains decks, show them immediately.
//      * Still fetch from backend so the list stays current.
//      */
//     if (Array.isArray(reduxDecks)) {
//       setDecks(reduxDecks);
//     }

//     fetchDecks();
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, []);

//   /*
//    * Keep local list synchronized with Redux changes.
//    * This is important for state-change/re-render tests.
//    */
//   useEffect(() => {
//     if (Array.isArray(reduxDecks)) {
//       setDecks(reduxDecks);
//     }
//   }, [reduxDecks]);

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
//     return <p>Loading decks...</p>;
//   }

//   return (
//     <div>
//       <h1>Study Decks</h1>

//       {error && (
//         <div>
//           <p role="alert">{error}</p>
//           <button
//             type="button"
//             onClick={fetchDecks}
//           >
//             Retry
//           </button>
//         </div>
//       )}

//       {isLinguist && (
//         <button
//           type="button"
//           onClick={() => navigate("/decks/create")}
//         >
//           + Create New Deck
//         </button>
//       )}

//       {decks.length === 0 ? (
//         <div>
//           <p>No Decks Found</p>

//           {isLinguist && (
//             <button
//               type="button"
//               onClick={() => navigate("/decks/create")}
//             >
//               Create Your First Deck
//             </button>
//           )}
//         </div>
//       ) : (
//         <div>
//           {decks.map((deck) => (
//             <div key={deck.id}>
//               <h2>{deck.title}</h2>

//               {deck.description && (
//                 <p>{deck.description}</p>
//               )}

//               <p>
//                 Public:{" "}
//                 {deck.isPublic ? "Yes" : "No"}
//               </p>

//               <button
//                 type="button"
//                 onClick={() =>
//                   navigate(`/decks/${deck.id}`)
//                 }
//               >
//                 View
//               </button>

//               <button
//                 type="button"
//                 onClick={() =>
//                   navigate(`/decks/${deck.id}/edit`)
//                 }
//               >
//                 Edit
//               </button>

//               <button
//                 type="button"
//                 onClick={() =>
//                   handleDelete(deck.id)
//                 }
//               >
//                 Delete
//               </button>
//             </div>
//           ))}
//         </div>
//       )}
//     </div>
//   );
// }

// // export default DeckList;

// export { DeckList };
// export default DeckList;
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import api from "../../services/api";

function DeckList() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const authUser = useSelector((state) => state.auth?.user);

  const reduxDecks = useSelector(
    (state) => state.decks?.items || state.decks?.decks || []
  );

  const [decks, setDecks] = useState(reduxDecks);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const role = authUser?.role;

  const isLinguist =
    role === "LINGUIST" ||
    role === "ROLE_LINGUIST";

  const fetchDecks = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/decks");

      const data = Array.isArray(response.data)
        ? response.data
        : [];

      setDecks(data);

      try {
        dispatch({
          type: "decks/setDecks",
          payload: data,
        });
      } catch (e) {
        // Ignore if reducer is not configured.
      }
    } catch (err) {
      if (err.response?.status === 401) {
        dispatch({ type: "auth/logout" });
        localStorage.removeItem("langloop_token");
        localStorage.removeItem("langloop_role");
      }

      setError(
        err.response?.data?.message ||
          "Failed to load decks."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (Array.isArray(reduxDecks)) {
      setDecks(reduxDecks);
    }

    fetchDecks();

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (Array.isArray(reduxDecks)) {
      setDecks(reduxDecks);
    }
  }, [reduxDecks]);

  const handleDelete = async (id) => {
    try {
      const response = await api.delete(`/decks/${id}`);

      const message =
        typeof response.data === "string"
          ? response.data
          : "StudyDeck deleted successfully.";

      window.alert(message);

      setDecks((currentDecks) =>
        currentDecks.filter(
          (deck) => deck.id !== id
        )
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to delete deck."
      );
    }
  };

  if (loading && decks.length === 0) {
    return (
      <main className="decks-page">
        <div className="decks-container">
          <h1>Flashcard Decks</h1>
          <p className="decks-loading">
            Loading decks...
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="decks-page">
      <div className="decks-container">

        {/* PAGE HEADER */}

        <h1>Flashcard Decks</h1>

        <p className="decks-subtitle">
          Browse community collections or master your personal decks.
        </p>


        {/* ERROR */}

        {error && (
          <div className="decks-error">
            <p role="alert">{error}</p>

            <button
              type="button"
              className="retry-button"
              onClick={fetchDecks}
            >
              Retry
            </button>
          </div>
        )}


        {/* CREATE DECK */}

        {isLinguist && (
          <div className="create-deck-area">
            <button
              type="button"
              className="create-deck-button"
              onClick={() =>
                navigate("/decks/create")
              }
            >
              + Create New Deck
            </button>
          </div>
        )}


        {/* NO DECKS */}

        {decks.length === 0 ? (
          <div className="no-decks">
            <p>No Decks Found</p>

            {isLinguist && (
              <button
                type="button"
                className="create-deck-button"
                onClick={() =>
                  navigate("/decks/create")
                }
              >
                Create Your First Deck
              </button>
            )}
          </div>
        ) : (

          /* DECK GRID */

          <div className="deck-grid">

            {decks.map((deck) => (
              <div
                className="deck-card"
                key={deck.id}
              >

                <h2>{deck.title}</h2>

                {deck.description && (
                  <p className="deck-description">
                    {deck.description}
                  </p>
                )}

                <p className="deck-owner">
                  By {deck.createdBy?.username || "You"}
                </p>

                <div className="deck-meta">

                  <span>
                    🟨 {deck.cardCount ?? 0} cards
                  </span>

                  <span>
                    📚 {deck.level || "BEGINNER"}
                  </span>

                </div>


                {/* ACTIONS */}

                <div className="deck-actions">

                  <button
                    type="button"
                    className="study-button"
                    onClick={() =>
                      navigate(`/decks/${deck.id}`)
                    }
                  >
                    Study Now
                  </button>

                  <button
                    type="button"
                    className="manage-button"
                    onClick={() =>
                      navigate(`/decks/${deck.id}`)
                    }
                  >
                    Manage Cards
                  </button>

                  <button
                    type="button"
                    className="delete-button"
                    onClick={() =>
                      handleDelete(deck.id)
                    }
                  >
                    Delete
                  </button>

                </div>

              </div>
            ))}

          </div>
        )}

      </div>
    </main>
  );
}

export { DeckList };
export default DeckList;