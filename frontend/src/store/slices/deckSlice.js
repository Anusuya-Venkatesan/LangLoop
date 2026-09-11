import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  decks: [],
  items: [],
  selectedDeck: null,
  loading: false,
  error: null,
};

const deckSlice = createSlice({
  name: "deck",
  initialState,

  reducers: {
    setDecks: (state, action) => {
      const list = Array.isArray(action.payload) ? action.payload : [];
      state.decks = list;
      state.items = list;
    },

    addDeck: (state, action) => {
      if (!action.payload) return;
      if (!Array.isArray(state.decks)) state.decks = [];
      if (!Array.isArray(state.items)) state.items = [];
      state.decks.push(action.payload);
      state.items.push(action.payload);
    },

    updateDeck: (state, action) => {
      const updated = action.payload;
      if (!updated) return;
      const targetId = String(updated.id);

      if (Array.isArray(state.decks)) {
        const index = state.decks.findIndex(
          (deck) => String(deck?.id) === targetId
        );
        if (index !== -1) {
          state.decks[index] = { ...state.decks[index], ...updated };
        } else {
          state.decks.push(updated);
        }
      }

      if (Array.isArray(state.items)) {
        const index = state.items.findIndex(
          (deck) => String(deck?.id) === targetId
        );
        if (index !== -1) {
          state.items[index] = { ...state.items[index], ...updated };
        } else {
          state.items.push(updated);
        }
      }

      if (state.selectedDeck && String(state.selectedDeck?.id) === targetId) {
        state.selectedDeck = { ...state.selectedDeck, ...updated };
      }
    },

    removeDeck: (state, action) => {
      const targetId = String(action.payload);
      if (Array.isArray(state.decks)) {
        state.decks = state.decks.filter(
          (deck) => String(deck?.id ?? deck?.deckId ?? deck?._id ?? "") !== targetId
        );
      }
      if (Array.isArray(state.items)) {
        state.items = state.items.filter(
          (deck) => String(deck?.id ?? deck?.deckId ?? deck?._id ?? "") !== targetId
        );
      }
      if (
        state.selectedDeck &&
        String(state.selectedDeck?.id ?? state.selectedDeck?.deckId ?? state.selectedDeck?._id ?? "") === targetId
      ) {
        state.selectedDeck = null;
      }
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