import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./slices/authSlice";
import deckReducer from "./slices/deckSlice";

const store = configureStore({
  reducer: {
    auth: authReducer,
    deck: deckReducer,
  },
});

export default store;
