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

//   useEffect(() => {
//     if (Array.isArray(reduxDecks)) {
//       setDecks(reduxDecks);
//     }

//     fetchDecks();

//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, []);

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
//               onClick={() => navigate("/decks/create")}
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
//                   {deck.createdBy?.username || "You"}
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

//                   {/* T13: Study navigation */}
//                   <button
//                     type="button"
//                     className="study-button"
//                     onClick={() =>
//                       navigate(`/study/${deck.id}`)
//                     }
//                   >
//                     Study Now
//                   </button>

//                   {/* Manage Cards */}
//                   <button
//                     type="button"
//                     className="manage-button"
//                     onClick={() =>
//                       navigate(`/decks/${deck.id}`)
//                     }
//                   >
//                     Manage Cards
//                   </button>

//                   {/* Delete */}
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
import { useSelector, useDispatch } from "react-redux";
import api from "../../services/api";

function DeckList() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const authUser = useSelector((state) => state.auth?.user);

  const [decks, setDecks] = useState([]);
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
    } catch (err) {
      if (err.response?.status === 401) {
        dispatch({ type: "auth/logout" });

        localStorage.removeItem("token");
        localStorage.removeItem("role");
        localStorage.removeItem("user");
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
    fetchDecks();

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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

        <h1>Flashcard Decks</h1>

        <p className="decks-subtitle">
          Browse community collections or master your personal decks.
        </p>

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
          <div className="deck-grid">

            {decks.map((deck) => (
              <div
                key={deck.id}
                className="deck-card"
              >
                <h2>{deck.title}</h2>

                {deck.description && (
                  <p className="deck-description">
                    {deck.description}
                  </p>
                )}

                <p className="deck-owner">
                  Created by:{" "}
                  {deck.user?.username ||
                    deck.createdBy?.username ||
                    "You"}
                </p>

                <div className="deck-meta">
                  <span>
                    {deck.cardCount ?? 0} Cards
                  </span>

                  <span>
                    {deck.level || "BEGINNER"}
                  </span>
                </div>

                <div className="deck-actions">

                  <button
                    type="button"
                    className="study-button"
                    onClick={() =>
                      navigate(`/study/${deck.id}`)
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