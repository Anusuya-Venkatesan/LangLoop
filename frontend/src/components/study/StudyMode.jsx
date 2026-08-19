import { configureStore } from "@reduxjs/toolkit";

import authReducer from "../../store/slices/authSlice";
import deckReducer from "../../store/slices/deckSlice";
import languageReducer from "../../store/slices/languageSlice";
import studyReducer from "../../store/slices/studySlice";

const store = configureStore({
  reducer: {
    auth: authReducer,
    decks: deckReducer,
    language: languageReducer,
    study: studyReducer,
  },
});