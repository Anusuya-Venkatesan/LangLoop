// // import React from "react";
// // import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

// // import Navbar from "./components/layout/Navbar";
// // import Login from "./components/auth/Login";
// // import Register from "./components/auth/Register";
// // import Dashboard from "./components/dashboard/Dashboard";

// // import DeckDetails from "./components/decks/DeckDetails";

// // function App() {
// //   return (
// //     <BrowserRouter>
// //       <Navbar />

// //       <Routes>
// //         <Route path="/" element={<Navigate to="/login" replace />} />

// //         <Route path="/login" element={<Login />} />

// //         <Route path="/register" element={<Register />} />

// //         <Route path="/dashboard" element={<Dashboard />} />

// //         <Route path="/decks/:id" element={<DeckDetails />} />

// //         <Route path="*" element={<Navigate to="/login" replace />} />
// //       </Routes>
// //     </BrowserRouter>
// //   );
// // }

// // export default App;



// import React from "react";
// import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

// import Navbar from "./components/layout/Navbar";
// import Login from "./components/auth/Login";
// import Register from "./components/auth/Register";
// import Dashboard from "./components/dashboard/Dashboard";

// import CreateDeck from "./components/decks/CreateDeck";
// import DeckDetails from "./components/decks/DeckDetails";

// function App() {
//   return (
//     <BrowserRouter>
//       <Navbar />

//       <Routes>
//         <Route path="/" element={<Navigate to="/login" replace />} />

//         <Route path="/login" element={<Login />} />

//         <Route path="/register" element={<Register />} />

//         <Route path="/dashboard" element={<Dashboard />} />

//         <Route path="/decks/create" element={<CreateDeck />} />

//         <Route path="/decks/:id/edit" element={<CreateDeck />} />

//         <Route path="/decks/:id" element={<DeckDetails />} />

//         <Route path="*" element={<Navigate to="/login" replace />} />
//       </Routes>
//     </BrowserRouter>
//   );
// }

// export default App;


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

function App() {
  return (
    <BrowserRouter>
      <Navbar />

      <Routes>
        <Route
          path="/"
          element={
            <Navigate
              to="/login"
              replace
            />
          }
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
          path="/study/:deckId"
          element={<StudyMode />}
        />

        <Route
          path="*"
          element={
            <Navigate
              to="/login"
              replace
            />
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;