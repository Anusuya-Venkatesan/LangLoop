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