// import React from 'react';
// import ReactDOM from 'react-dom/client';
// import './index.css';
// import App from './App';
// import reportWebVitals from './reportWebVitals';

// const root = ReactDOM.createRoot(document.getElementById('root'));
// root.render(
//   <React.StrictMode>
//     <App />
//   </React.StrictMode>
// );

// // If you want to start measuring performance in your app, pass a function
// // to log results (for example: reportWebVitals(console.log))
// // or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
// reportWebVitals();

import { configureStore } from "@reduxjs/toolkit";

import authReducer from "./slices/authSlice";
import deckReducer from "./slices/deckSlice";
import languageReducer from "./slices/languageSlice";
import studyReducer from "./slices/studySlice";

const store = configureStore({
  reducer: {
    auth: authReducer,
    deck: deckReducer,
    language: languageReducer,
    study: studyReducer,
  },
});

export default store;