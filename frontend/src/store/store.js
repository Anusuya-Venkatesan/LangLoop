import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./slices/authSlice";
import deckReducer from "./slices/deckSlice";
import studyReducer from "./slices/studySlice";
import languageReducer from "./slices/languageSlice";

const store = configureStore({
  reducer: {
    auth: authReducer,
    deck: deckReducer,
    decks: deckReducer,
    study: studyReducer,
    language: languageReducer,
    languages: languageReducer,
  },
});

export { store };
export default store;
