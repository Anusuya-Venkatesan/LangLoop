import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  decks: [],
  selectedDeck: null,
  loading: false,
  error: null,
};

const deckSlice = createSlice({
  name: "deck",
  initialState,

  reducers: {
    setDecks: (state, action) => {
      state.decks = action.payload;
    },

    addDeck: (state, action) => {
      state.decks.push(action.payload);
    },

    updateDeck: (state, action) => {
      const index = state.decks.findIndex(
        (deck) => deck.id === action.payload.id
      );

      if (index !== -1) {
        state.decks[index] = action.payload;
      }
    },

    removeDeck: (state, action) => {
      state.decks = state.decks.filter(
        (deck) => deck.id !== action.payload
      );
    },

    setSelectedDeck: (state, action) => {
      state.selectedDeck = action.payload;
    },

    setLoading: (state, action) => {
      state.loading = action.payload;
    },

    setError: (state, action) => {
      state.error = action.payload;
    },

    clearError: (state) => {
      state.error = null;
    },
  },
});

export const {
  setDecks,
  addDeck,
  updateDeck,
  removeDeck,
  setSelectedDeck,
  setLoading,
  setError,
  clearError,
} = deckSlice.actions;

export default deckSlice.reducer;